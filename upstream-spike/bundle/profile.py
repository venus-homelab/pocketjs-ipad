#!/usr/bin/env python3
"""PocketJS host-profile projection: canonical JSON + sha256 profile hash,
and pocket_host_profile.h emitter, mirroring
  framework/src/profile.ts (hashPocketProfile/canonicalProfileJson)
  contracts/spec/profile.ts (profileHashProjection/canonicalJsonText)
  tools/profile-export.ts (compiledProfileHeader/profileFactsC)
Pinned against the hand-crafted
  ~/ios-armv7-builder/tmp/pjs-link/gen/pocket_host_profile.h
(ipodtouch4-dev) — see verify_ipodtouch4() below.
"""
import hashlib
import json
import sys

POCKET_BINDING_GENERATION = 12

INPUT_CLASS_BITS = {
    "input.buttons": 1 << 0,
    "input.analog.left": 1 << 1,
    "input.analog.right": 1 << 1,
    "input.axis.relative": 1 << 2,
    "input.pointer": 1 << 3,
    "input.scroll": 1 << 3,
    "input.touch": 1 << 4,
    "input.touch.auxiliary": 1 << 4,
    "input.text": 1 << 5,
    "input.ime": 1 << 5,
    "input.motion.gravity": 1 << 6,
    "input.motion.inertial": 1 << 6,
    "input.motion.geomagnetic": 1 << 6,
}


def input_classes_for_capabilities(capabilities):
    classes = 0
    for capability in capabilities:
        classes |= INPUT_CLASS_BITS.get(capability, 0)
    return classes


def profile_hash_projection(profile):
    """contracts/spec/profile.ts profileHashProjection():
    id, platform, form, cadences (sorted asc), display (whole), capabilities
    (sorted by UTF-16 code unit)."""
    return {
        "id": profile["id"],
        "platform": profile["platform"],
        "form": profile["form"],
        "cadences": sorted(profile["cadences"]),
        "display": profile["display"],
        "capabilities": sorted(profile["capabilities"], key=lambda s: [ord(c) for c in s]),
    }


def canonical_json_text(value):
    """contracts/spec/profile.ts canonicalJsonText(): object keys sorted by
    UTF-16 code-unit order, arrays in order, JSON.stringify number/text rules
    (surrogate pairs are single chars in Python, matching JS strings here)."""

    def encode(value):
        if value is None or isinstance(value, bool):
            return "true" if value is True else ("false" if value is False else "null")
        if isinstance(value, str):
            return json.dumps(value, ensure_ascii=False)
        if isinstance(value, int):
            return str(value)
        if isinstance(value, float):
            if value != value or value in (float("inf"), float("-inf")):
                raise ValueError("profile identity contains a non-finite number")
            return json.dumps(value, ensure_ascii=False)
        if isinstance(value, list):
            return "[" + ",".join(encode(item) for item in value) + "]"
        if isinstance(value, dict):
            keys = sorted(value.keys(), key=lambda s: [ord(c) for c in s])
            return "{" + ",".join(
                json.dumps(k, ensure_ascii=False) + ":" + encode(value[k]) for k in keys
            ) + "}"
        raise ValueError(f"profile identity contains {type(value)}")

    return encode(value)


def profile_hash(profile):
    """sha256 of the canonical projection text (UTF-8, no newline)."""
    return hashlib.sha256(
        canonical_json_text(profile_hash_projection(profile)).encode("utf-8")
    ).digest()


# ---------------------------------------------------------------- C emitter

def c_bytes(text):
    """tools/profile-export.ts cBytes(): every byte as \\xHH."""
    return '"' + "".join(f"\\x{b:02x}" for b in text.encode("utf-8")) + '"'


def c_text(text):
    """tools/profile-export.ts cText(): printable ASCII without " \\ ? as
    written, else cBytes."""
    printable = all(0x20 <= ord(c) <= 0x7E for c in text)
    if printable and not any(c in text for c in '"\\?'):
        return f'"{text}"'
    return c_bytes(text)


def exported_facts(profile):
    display = profile["display"]
    return {
        "cadences": sorted(profile["cadences"], reverse=True),  # TS: right - left
        "animation": display["animation"],
        "presentations": list(display["presentations"]),
        "capabilities": sorted(set(profile["capabilities"])),
    }


def name_list(names):
    """NUL-terminated adjacent literals + total byte length."""
    if not names:
        return '""', 0
    literal = " ".join(c_text(name)[:-1] + '\\0"' for name in names)
    length = sum(len(name.encode("utf-8")) + 1 for name in names)
    return literal, length


def pair(viewport):
    return "{" + f"{viewport[0]}u, {viewport[1]}u" + "}"


def profile_facts_c(profile, symbol):
    display = profile["display"]
    facts = exported_facts(profile)

    def panel(name, surface, physical):
        flat = ", ".join(
            f"{value}u" for viewport in surface["logicalViewports"] for value in viewport
        )
        return (
            f"static const uint32_t {name}_logical[] = {{{flat}}};\n"
            "/* struct_size, physical, logical, logical_count, raster_density */\n"
            f"static const pocket_profile_display {name} = {{sizeof(pocket_profile_display), "
            f"{pair(physical)}, {name}_logical, {len(surface['logicalViewports'])}u, "
            f"{surface['rasterDensity']}u}};\n"
        )

    out = panel(f"{symbol}_display", display, profile["panel"]["primary"])
    if display.get("auxiliary"):
        out += panel(
            f"{symbol}_auxiliary", display["auxiliary"], profile["panel"]["auxiliary"]
        )
    dynamic = display.get("dynamicViewport")
    if dynamic:
        out += (
            f"static const pocket_profile_range {symbol}_dynamic = "
            f"{{sizeof(pocket_profile_range), {pair(dynamic['min'])}, {pair(dynamic['max'])}}};\n"
        )
    capabilities = name_list(facts["capabilities"])
    presentations = name_list(facts["presentations"])
    out += (
        f"static const uint32_t {symbol}_cadences[] = "
        f"{{{', '.join(f'{v}u' for v in facts['cadences'])}}};\n"
    )
    out += (
        "/* struct_size, id, id_length, tick_hz (highest cadence), input_classes, "
        "display, auxiliary, dynamic_viewport,\n"
        " * cadences, cadence_count, capabilities, capabilities_length, "
        "presentations, presentations_length, animation, animation_length */\n"
    )
    out += (
        f"static const pocket_profile_facts {symbol} = {{sizeof(pocket_profile_facts), "
        f"(const uint8_t *){c_bytes(profile['id'])}, {len(profile['id'].encode('utf-8'))}u, "
        f"{max(facts['cadences'])}u, "
        f"{input_classes_for_capabilities(profile['capabilities'])}u, &{symbol}_display, "
        f"{'&' + symbol + '_auxiliary' if display.get('auxiliary') else 'NULL'}, "
        f"{'&' + symbol + '_dynamic' if dynamic else 'NULL'},\n"
        f"    {symbol}_cadences, {len(facts['cadences'])}u, "
        f"(const uint8_t *){capabilities[0]}, {capabilities[1]}u, "
        f"(const uint8_t *){presentations[0]}, {presentations[1]}u, "
        f"(const uint8_t *){c_text(facts['animation'])}, "
        f"{len(facts['animation'].encode('utf-8'))}u}};\n"
    )
    return out


def compiled_profile_header(profile, profile_hash_bytes, host_abi):
    """tools/profile-export.ts compiledProfileHeader()."""
    display = profile["display"]
    facts = exported_facts(profile)

    def strings(name, values):
        if not values:
            return f"static const char *const *const {name} = NULL;\n"
        return f"static const char *const {name}[] = {{{', '.join(c_text(v) for v in values)}}};\n"

    limits = profile.get("limits") or {}
    heap = (
        f"#define POCKET_PROFILE_HEAP_BYTES {limits['heapBytes']}u\n"
        if "heapBytes" in limits
        else ""
    )
    package = (
        f"#define POCKET_PROFILE_PACKAGE_BYTES {limits['packageBytes']}u\n"
        if "packageBytes" in limits
        else ""
    )
    return (
        "/* Generated by pocket host export; do not edit. */\n"
        "#ifndef POCKET_COMPILED_PROFILE_H\n"
        "#define POCKET_COMPILED_PROFILE_H\n"
        "#include <stddef.h>\n"
        "#include <stdint.h>\n"
        '#include "pocket_runtime.h"\n'
        "/* Physical primary panel; logicalViewports may offer several sizes. */\n"
        f"#define POCKET_PROFILE_WIDTH {profile['panel']['primary'][0]}u\n"
        f"#define POCKET_PROFILE_HEIGHT {profile['panel']['primary'][1]}u\n"
        f"{heap}{package}"
        "/* The facts pocket_runtime_config.profile points at, with the hash and the\n"
        " * metadata a program passes beside them. tick_hz is the highest cadence. */\n"
        "typedef struct pocket_compiled_profile {\n"
        "    uint32_t struct_size;\n"
        "    const pocket_profile_facts *facts;\n"
        "    uint8_t profile_hash[32];\n"
        "    uint32_t host_abi;\n"
        "    uint32_t tick_hz;\n"
        "    const char *id;\n"
        "    const char *platform;\n"
        "    const char *form;\n"
        "    const char *animation;\n"
        "    const uint32_t *cadences;\n"
        "    size_t cadence_count;\n"
        "    const char *const *presentations;\n"
        "    size_t presentation_count;\n"
        "    const char *const *capabilities;\n"
        "    size_t capability_count;\n"
        "} pocket_compiled_profile;\n"
        + profile_facts_c(profile, "pocket_profile_facts_data")
        + f"static const char pocket_profile_id_data[] = {c_bytes(profile['id'])};\n"
        f"static const char pocket_profile_platform_data[] = {c_bytes(profile['platform'])};\n"
        f"static const char pocket_profile_form_data[] = {c_bytes(profile['form'])};\n"
        f"static const char pocket_profile_animation_data[] = {c_text(facts['animation'])};\n"
        + strings("pocket_profile_presentation_names", facts["presentations"])
        + strings("pocket_profile_capability_names", facts["capabilities"])
        + "static const pocket_compiled_profile pocket_profile = {\n"
        "    sizeof(pocket_compiled_profile), &pocket_profile_facts_data, "
        f"{{{','.join(str(b) for b in profile_hash_bytes)}}},\n"
        f"    {host_abi}u, {max(facts['cadences'])}u, pocket_profile_id_data,\n"
        "    pocket_profile_platform_data, pocket_profile_form_data, "
        "pocket_profile_animation_data,\n"
        f"    pocket_profile_facts_data_cadences, {len(facts['cadences'])}u,\n"
        f"    pocket_profile_presentation_names, {len(facts['presentations'])}u,\n"
        f"    pocket_profile_capability_names, {len(facts['capabilities'])}u\n"
        "};\n"
        "#endif\n"
    )


IPAD4_PROFILE = {
    "format": "pocket-host/2",
    "id": "ipad4-dev",
    "platform": "ios",
    "form": "takeover",
    "cadences": [60],
    "display": {
        "logicalViewports": [[1024, 768], [768, 1024]],
        "presentations": ["native"],
        "rasterDensity": 2,
        "animation": "composited",
    },
    "panel": {"primary": [2048, 1536]},
    "capabilities": ["input.touch", "text.glyphs.baked"],
}


def verify_ipodtouch4():
    """The hand-crafted gen header for ipodtouch4-dev must match our emitter."""
    hand_path = "/home/hesper/ios-armv7-builder/tmp/pjs-link/gen/pocket_host_profile.h"
    profile = json.load(
        open("/home/hesper/ios-armv7-builder/tmp/pjs-upstream/hosts/ipodtouch4-dev/pocket.host.json")
    )
    digest = profile_hash(profile)
    print("ipodtouch4-dev canonical projection:")
    print(" ", canonical_json_text(profile_hash_projection(profile)))
    print("  sha256:", digest.hex())
    text = open(hand_path).read()
    marker = "{" + ",".join(str(b) for b in digest) + "}"
    ok = marker in text
    print(f"  hand-crafted header contains our hash {marker}: {ok}")
    assert ok, "profile-hash reproduction FAILED"
    print("PROFILE HASH REPRODUCTION: OK")


def main():
    verify_ipodtouch4()
    profile = IPAD4_PROFILE
    digest = profile_hash(profile)
    print("\nipad4-dev canonical projection:")
    print(" ", canonical_json_text(profile_hash_projection(profile)))
    print("  sha256:", digest.hex())
    header = compiled_profile_header(profile, digest, POCKET_BINDING_GENERATION)
    out = "/home/hesper/ios-armv7-builder/tmp/pjs-bundle/gen-ipad4/pocket_host_profile.h"
    import os

    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w") as handle:
        handle.write(header)
    print("wrote", out)


if __name__ == "__main__":
    sys.exit(main())