/* Handcrafted for the armv7s link spike: mirrors what tools/host-profile.ts
 * writeHostProfileHeader() emits for the ipodtouch4-dev profile (hosts/
 * ipodtouch4-dev/pocket.host.json), with the profile hash computed as
 * sha256(canonical profile-hash projection) over the same fields. */
#ifndef POCKET_COMPILED_PROFILE_H
#define POCKET_COMPILED_PROFILE_H
#include <stddef.h>
#include <stdint.h>
#include "pocket_runtime.h"
/* Physical primary panel; logicalViewports may offer several sizes. */
#define POCKET_PROFILE_WIDTH 640u
#define POCKET_PROFILE_HEIGHT 960u
/* The facts pocket_runtime_config.profile points at, with the hash and the
 * metadata a program passes beside them. tick_hz is the highest cadence. */
typedef struct pocket_compiled_profile {
    uint32_t struct_size;
    const pocket_profile_facts *facts;
    uint8_t profile_hash[32];
    uint32_t host_abi;
    uint32_t tick_hz;
    const char *id;
    const char *platform;
    const char *form;
    const char *animation;
    const uint32_t *cadences;
    size_t cadence_count;
    const char *const *presentations;
    size_t presentation_count;
    const char *const *capabilities;
    size_t capability_count;
} pocket_compiled_profile;
static const uint32_t pocket_profile_facts_data_display_logical[] = {320u, 480u, 480u, 320u};
static const pocket_profile_display pocket_profile_facts_data_display = {
    sizeof(pocket_profile_display), {640u, 960u}, pocket_profile_facts_data_display_logical, 2u, 2u};
static const uint32_t pocket_profile_facts_data_cadences[] = {60u};
static const char pocket_profile_id_data[] = "ipodtouch4-dev";
static const char pocket_profile_platform_data[] = "ios";
static const char pocket_profile_form_data[] = "takeover";
static const char pocket_profile_animation_data[] = "composited";
static const char *const pocket_profile_presentation_names[] = {"native"};
static const char *const pocket_profile_capability_names[] = {
    "input.touch", "io.offload", "text.glyphs.baked", "ui.physics"};
static const pocket_profile_facts pocket_profile_facts_data = {
    sizeof(pocket_profile_facts),
    (const uint8_t *)pocket_profile_id_data, 15u,
    60u, 16u,
    &pocket_profile_facts_data_display, NULL, NULL,
    pocket_profile_facts_data_cadences, 1u,
    (const uint8_t *)("input.touch\0" "io.offload\0" "text.glyphs.baked\0" "ui.physics\0"), 52u,
    (const uint8_t *)("native\0"), 7u,
    (const uint8_t *)pocket_profile_animation_data, 10u};
static const pocket_compiled_profile pocket_profile = {
    sizeof(pocket_compiled_profile), &pocket_profile_facts_data,
    {11,143,197,180,219,159,25,244,41,5,114,156,178,226,121,37,126,183,181,95,126,155,35,128,226,93,192,124,231,23,192,234},
    12u, 60u,
    pocket_profile_id_data, pocket_profile_platform_data, pocket_profile_form_data, pocket_profile_animation_data,
    pocket_profile_facts_data_cadences, 1u,
    pocket_profile_presentation_names, 1u,
    pocket_profile_capability_names, 4u};
#endif