#!/usr/bin/env python3
"""Phase⑦ 续 .pkb 验收:解析真 .pkb 的头/节表/载荷哈希,并与官方字节格式核对。

格式源:官方 contracts/spec/bundle.ts(以及我方 mkpkb.py 的 parse_bundle,
它逐字节钉在官方 fixture synthetic.pkb 上)。
布局: header 64B(magic/version/hostAbi/sectionCount/payloadHash/profileHash/reserved)
      节表 16B/节(kind/reserved/offset/size), 载荷 16 对齐连续排布,
      footer 8B = FNV-1a64(此前所有字节), payloadHash = FNV-1a64(各节载荷按表序)。
"""
import importlib.util
import json
import struct
import sys

MAGIC = 0x44424B50
HEADER_SIZE = 64
SECTION_SIZE = 16
ALIGN = 16
FOOTER_SIZE = 8
SECTION_NAMES = {1: "identity", 2: "plan", 3: "js", 4: "pak", 5: "icon",
                 6: "bytecode", 7: "hostInputs", 8: "workerJs", 9: "workerBytecode"}

FNV_OFFSET = 0xCBF29CE484222325
FNV_PRIME = 0x100000001B3
MASK = (1 << 64) - 1


def fnv1a64(data):
    h = FNV_OFFSET
    for byte in data:
        h ^= byte
        h = (h * FNV_PRIME) & MASK
    return h


def align(n):
    return (n + ALIGN - 1) & ~(ALIGN - 1)


def main(path):
    data = open(path, "rb").read()
    print(f"== file: {path} ({len(data)} bytes) ==")

    # ---- b. 64B header ----
    magic, version, host_abi, section_count = struct.unpack_from("<IIII", data, 0)
    payload_hash, = struct.unpack_from("<Q", data, 16)
    profile_hash = data[24:56]
    reserved = data[56:64]
    print(f"magic        = 0x{magic:08x} ({'PKBD ok' if magic == MAGIC else 'BAD'})")
    print(f"version      = {version}")
    print(f"hostAbi      = {host_abi}")
    print(f"sectionCount = {section_count}")
    print(f"payloadHash  = 0x{payload_hash:016x}")
    print(f"profileHash  = {profile_hash.hex()}")
    print(f"reserved     = {reserved.hex()} ({'zero ok' if reserved == bytes(8) else 'NONZERO'})")

    # ---- section table ----
    end = len(data) - FOOTER_SIZE
    table_end = HEADER_SIZE + section_count * SECTION_SIZE
    print(f"\n-- section table ({table_end} = 64 + {section_count}*16), payloads 16-aligned from {align(table_end)} --")
    sections = []
    next_payload = align(table_end)
    for i in range(section_count):
        entry = HEADER_SIZE + i * SECTION_SIZE
        # encodeBundle writes kind/reserved/offset/size each as u32 (offset/size
        # are u32 despite the docs' "absolute offset" wording — mkpkb.py pins it)
        kind, res, offset, size = struct.unpack_from("<IIII", data, entry)
        name = SECTION_NAMES.get(kind, f"kind{kind}")
        ok_offset = "ok" if offset == next_payload else f"MISMATCH(expected {next_payload})"
        print(f"[{i}] kind={kind:<2} {name:<11} offset={offset:<8} size={size:<8} reserved={res} {ok_offset}")
        sections.append((kind, offset, size))
        next_payload = align(offset + size)

    # ---- f. hash verification (payloadHash / footer) ----
    computed_payload = fnv1a64(b"".join(data[o:o + s] for _, o, s in sections))
    footer, = struct.unpack_from("<Q", data, end)
    computed_footer = fnv1a64(data[:end])
    print(f"\n-- hash check --")
    print(f"payloadHash  header=0x{payload_hash:016x} computed=0x{computed_payload:016x} "
          f"{'MATCH' if payload_hash == computed_payload else 'MISMATCH'}")
    print(f"footer       header=0x{footer:016x} computed=0x{computed_footer:016x} "
          f"{'MATCH' if footer == computed_footer else 'MISMATCH'}")
    print(f"payload end  {next_payload} vs payloadEnd {end} "
          f"{'ok(no trailing bytes)' if next_payload == end else 'TRAILING BYTES'}")

    # ---- strict cross-check: our mkpkb parser (pinned byte-for-byte vs official fixture) ----
    try:
        spec = importlib.util.spec_from_file_location(
            "mkpkb", "/home/hesper/homelab/pocketjs-ipad/upstream-spike/bundle/mkpkb.py")
        mkpkb = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mkpkb)
        info = mkpkb.parse_bundle(data)
        print(f"\n-- mkpkb.parse_bundle strict cross-check: PASS --")
        print(f"   host_abi={info['host_abi']} payload_hash=0x{info['payload_hash']:016x} "
              f"footer_hash=0x{info['footer_hash']:016x}")
        print(f"   sections={[(k, o, s) for k, o, s in info['sections']]}")
    except AssertionError as error:
        print(f"\n-- mkpkb.parse_bundle strict cross-check: FAIL: {error} --")
    except Exception as error:  # noqa: BLE001
        print(f"\n-- mkpkb.parse_bundle strict cross-check unavailable: {error!r} --")

    payloads = {kind: data[offset:offset + size] for kind, offset, size in sections}

    # ---- identity section ----
    if 1 in payloads:
        raw = payloads[1]
        fields, off = [], 0
        for _ in range(3):
            (n,) = struct.unpack_from("<H", raw, off)
            off += 2
            fields.append(raw[off:off + n].decode("utf-8"))
            off += n
        print(f"\n-- identity: output={fields[0]!r} id={fields[1]!r} title={fields[2]!r} (consumed {off}/{len(raw)}B) --")

    # ---- d. plan section ----
    if 2 in payloads:
        print("\n-- plan section (kind 2), full JSON --")
        try:
            print(json.dumps(json.loads(payloads[2].decode("utf-8")), indent=2, ensure_ascii=False))
        except Exception as error:  # noqa: BLE001
            print(f"(not JSON: {error!r}) raw head: {payloads[2][:200]!r}")

    # ---- e. pak section ----
    if 4 in payloads:
        pak = payloads[4]
        print(f"\n-- pak section (kind 4): {len(pak)} bytes --")
        print(f"   head 32 hex: {pak[:32].hex()}")
        if len(pak) >= 32:
            pmagic, pver, pflags, pcount, diroff, namesoff, blobsoff, total = struct.unpack_from("<IHHIIIII", pak, 0)
            print(f"   magic=0x{pmagic:08x} version={pver} flags={pflags} count={pcount} "
                  f"dir={diroff} names={namesoff} blobs={blobsoff} total={total}")
    else:
        print("\n-- pak section: ABSENT --")

    return sections, payloads


if __name__ == "__main__":
    main(sys.argv[1])