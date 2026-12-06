#!/usr/bin/env python3
"""Hand-build a minimal, legal PocketJS .pkb bundle (plus the embedded
__pocket_js/__pocket_pak pair), mirroring exactly:
  engine/package/src/package_format.rs  (layout constants)
  engine/package/src/embedded.rs        (encode(): section kinds, JS NUL, hashes)
  engine/package/src/bundle.rs          (parse(): reserved zeros, strict layout,
                                          payloadHash = FNV-1a64 over payloads
                                          in table order incl. the JS NUL,
                                          footer  = FNV-1a64 over all bytes
                                          before it)
  contracts/spec/bundle.ts              (encodeBundle: same layout, TS side)
Pinned byte-for-byte against tests/fixtures/synthetic.pkb by
  verify_against_fixture() below (fixture = identity/plan/js/pak/icon bundle
  written by the official writer; we re-encode 4 of its sections and compare).
"""
import struct
import sys

MAGIC = 0x44424B50  # "PKBD" LE
VERSION = 1
HEADER_SIZE = 64
SECTION_SIZE = 16
ALIGN = 16
FOOTER_SIZE = 8
RESERVED_OFF = 56

SECTION_IDENTITY = 1
SECTION_PLAN = 2
SECTION_JS = 3
SECTION_PAK = 4

FNV_OFFSET = 0xCBF29CE484222325
FNV_PRIME = 0x100000001B3
MASK = (1 << 64) - 1

PAK_MAGIC = 0x4B504344  # "DCPK" LE
PAK_VERSION = 1
PAK_HEADER_SIZE = 32


def fnv1a64(chunks):
    h = FNV_OFFSET
    for chunk in chunks:
        for byte in chunk:
            h ^= byte
            h = (h * FNV_PRIME) & MASK
    return h


def align(value):
    return (value + ALIGN - 1) & ~(ALIGN - 1)


def identity_bytes(output, app_id, title):
    out = bytearray()
    for value in (output, app_id, title):
        raw = value.encode("utf-8")
        if len(raw) > 0xFFFF:
            raise ValueError("identity string too long")
        out += struct.pack("<H", len(raw)) + raw
    return bytes(out)


def minimal_pak():
    """A 32-byte header-only PAK, exactly what framework/compiler/pak.ts pack()
    writes for zero blobs (magic@0, version@4, 0@6, count@8=0, dirOffset@12=32,
    namesOffset@16=32, blobsOffset@20=32, total@24=32, 0@28).
    engine/package/src/pak.rs checked_entries() admits count=0; host.c demands
    the section be non-empty."""
    out = bytearray(PAK_HEADER_SIZE)
    struct.pack_into("<I", out, 0, PAK_MAGIC)
    struct.pack_into("<H", out, 4, PAK_VERSION)
    struct.pack_into("<H", out, 6, 0)
    struct.pack_into("<I", out, 8, 0)  # count
    struct.pack_into("<I", out, 12, PAK_HEADER_SIZE)  # directory offset
    struct.pack_into("<I", out, 16, PAK_HEADER_SIZE)  # names offset
    struct.pack_into("<I", out, 20, PAK_HEADER_SIZE)  # blobs offset
    struct.pack_into("<I", out, 24, PAK_HEADER_SIZE)  # total length
    struct.pack_into("<I", out, 28, 0)
    return bytes(out)


def encode_bundle(host_abi, profile_hash, sections):
    """sections: list of (kind, payload) sorted by kind (strictly increasing).
    JS payload must already carry its trailing NUL."""
    kinds = [kind for kind, _ in sections]
    if any(a >= b for a, b in zip(kinds, kinds[1:])):
        raise ValueError("section kinds must be strictly increasing")
    cursor = align(HEADER_SIZE + len(sections) * SECTION_SIZE)
    offsets = []
    for _, payload in sections:
        offsets.append(cursor)
        cursor = align(cursor + len(payload))
    total = cursor + FOOTER_SIZE
    out = bytearray(total)
    struct.pack_into("<I", out, 0, MAGIC)
    struct.pack_into("<I", out, 4, VERSION)
    struct.pack_into("<I", out, 8, host_abi)
    struct.pack_into("<I", out, 12, len(sections))
    struct.pack_into("<Q", out, 16, fnv1a64([payload for _, payload in sections]))
    out[24:56] = profile_hash
    # reserved header words (56..63) stay zero: bundle.rs parse() rejects else
    for index, ((kind, payload), offset) in enumerate(zip(sections, offsets)):
        entry = HEADER_SIZE + index * SECTION_SIZE
        struct.pack_into("<I", out, entry + 0, kind)
        struct.pack_into("<I", out, entry + 8, offset)
        struct.pack_into("<I", out, entry + 12, len(payload))
        out[offset : offset + len(payload)] = payload
    struct.pack_into("<Q", out, total - FOOTER_SIZE, fnv1a64([bytes(out[: total - FOOTER_SIZE])]))
    return bytes(out)


def parse_bundle(data):
    """The reader-side checks of engine/package/src/bundle.rs Bundle::parse."""
    assert len(data) >= HEADER_SIZE + FOOTER_SIZE, "truncated"
    assert struct.unpack_from("<I", data, 0)[0] == MAGIC, "bad magic"
    assert struct.unpack_from("<I", data, 4)[0] == VERSION, "bad version"
    end = len(data) - FOOTER_SIZE
    footer = struct.unpack_from("<Q", data, end)[0]
    assert footer == fnv1a64([data[:end]]), "footer hash mismatch"
    assert struct.unpack_from("<I", data, RESERVED_OFF)[0] == 0
    assert struct.unpack_from("<I", data, RESERVED_OFF + 4)[0] == 0
    count = struct.unpack_from("<I", data, 12)[0]
    table_end = HEADER_SIZE + count * SECTION_SIZE
    assert table_end <= end, "section table overruns payloads"
    next_payload = align(table_end)
    previous = None
    hash = FNV_OFFSET
    for index in range(count):
        entry = HEADER_SIZE + index * SECTION_SIZE
        kind = struct.unpack_from("<I", data, entry)[0]
        assert previous is None or previous < kind, "kinds must increase"
        assert struct.unpack_from("<I", data, entry + 4)[0] == 0, "reserved word"
        offset = struct.unpack_from("<I", data, entry + 8)[0]
        assert offset == next_payload, f"section {index} offset {offset} != {next_payload}"
        previous = kind
        size = struct.unpack_from("<I", data, entry + 12)[0]
        assert offset + size <= end, "payload overruns"
        for byte in data[offset : offset + size]:
            hash ^= byte
            hash = (hash * FNV_PRIME) & MASK
        next_payload = align(offset + size)
    assert struct.unpack_from("<Q", data, 16)[0] == hash, "payload hash mismatch"
    assert next_payload == end, "trailing bytes before footer"
    return {
        "host_abi": struct.unpack_from("<I", data, 8)[0],
        "profile_hash": data[24:56],
        "payload_hash": struct.unpack_from("<Q", data, 16)[0],
        "footer_hash": footer,
        "sections": [
            (
                struct.unpack_from("<I", data, HEADER_SIZE + i * SECTION_SIZE)[0],
                struct.unpack_from("<I", data, HEADER_SIZE + i * SECTION_SIZE + 8)[0],
                struct.unpack_from("<I", data, HEADER_SIZE + i * SECTION_SIZE + 12)[0],
            )
            for i in range(count)
        ],
    }


# ------------------------------------------------------------------ artifacts

# Guest JS: same op pattern as the official host fixture
# tests/fixtures/native-program/program.c:116-124
#   ui.createNode(0) View; ui.setProp WIDTH 1 / HEIGHT 2 / BG_COLOR 64
#   (ABGR-packed u32; 0xff0000ff = opaque red); insert under ROOT_ID 1.
GUEST_JS = b"""\
var rect = ui.createNode(0);
ui.setProp(rect, 1, 200);
ui.setProp(rect, 2, 120);
ui.setProp(rect, 64, 0xff0000ff);
ui.insertBefore(1, rect, -1);
globalThis.frame = function (buttons, analog, touches, hits, surfaces) {};
"""

# The plan admission checks against the host facts (engine/package/src/
# admission.rs): rasterDensity 2 == facts, animation "composited" == facts,
# tickHz 60 divides a listed cadence, logical [1024,768] listed by the host,
# presentation "native" listed, every enabled feature a host capability.
PLAN = (
    b'{"animation":"composited","features":{},'
    b'"profile":{"tickHz":60},'
    b'"viewport":{"logical":[1024,768],"presentation":"native","rasterDensity":2}}'
)

IPAD4_PROFILE_HASH = bytes.fromhex("7eddb20e8e7d63f0df6d83b1e263084d682a60aa1b518c964d72a98c0d73bd4f")
HOST_ABI = 12


def build(outdir):
    import os

    os.makedirs(outdir, exist_ok=True)
    identity = identity_bytes("app", "dev.pocketjs.ipad4.rekt", "Rekt")
    js = GUEST_JS  # encode() appends exactly one NUL terminator
    pak = minimal_pak()
    bundle = encode_bundle(
        HOST_ABI,
        IPAD4_PROFILE_HASH,
        [
            (SECTION_IDENTITY, identity),
            (SECTION_PLAN, PLAN),
            (SECTION_JS, js + b"\0"),
            (SECTION_PAK, pak),
        ],
    )
    write = lambda name, data: (
        open(os.path.join(outdir, name), "wb").write(data),
        print(f"  {name}: {len(data)} bytes"),
    )
    print("[artifacts]")
    write("app.pkb", bundle)
    write("app.js", js)
    write("app.pak", pak)
    print("[self-parse]")
    info = parse_bundle(bundle)
    print(" ", info)
    return bundle


def verify_against_fixture():
    """Re-encode synthetic.pkb's identity/plan/js/pak sections with our writer
    and demand byte equality with the official fixture's own bytes."""
    fixture = open(
        "/home/hesper/ios-armv7-builder/tmp/pjs-upstream/engine/package/tests/"
        "fixtures/synthetic.pkb",
        "rb",
    ).read()
    info = parse_bundle(fixture)
    print("[official fixture synthetic.pkb]")
    print(" ", info)
    payloads = {}
    for kind, offset, size in info["sections"]:
        payloads[kind] = fixture[offset : offset + size]
    mine = encode_bundle(
        info["host_abi"],
        info["profile_hash"],
        [
            (SECTION_IDENTITY, payloads[SECTION_IDENTITY]),
            (SECTION_PLAN, payloads[SECTION_PLAN]),
            (SECTION_JS, payloads[SECTION_JS]),
            (SECTION_PAK, payloads[SECTION_PAK]),
        ],
    )
    # (mine is the same bundle without the icon section; its hashes differ by
    # design. The full re-encode below is the byte comparison.)
    full = encode_bundle(
        info["host_abi"],
        info["profile_hash"],
        sorted(payloads.items(), key=lambda item: item[0]),
    )
    assert full == fixture, "full bundle mismatch"
    print("  byte-identical re-encode of all 5 sections: OK")


if __name__ == "__main__":
    verify_against_fixture()
    print()
    build("/home/hesper/ios-armv7-builder/tmp/pjs-bundle/min-bundle")