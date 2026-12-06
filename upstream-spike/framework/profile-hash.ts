import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { hashPocketProfile, readPocketProfile } from "../pjs-upstream/framework/src/profile.ts";
import { POCKET_BINDING_GENERATION } from "../pjs-upstream/contracts/spec/binding-generation.ts";
const clone = resolve(import.meta.dir, "../pjs-upstream");
for (const id of ["ipad4-dev", "ipodtouch4-dev"]) {
  const path = resolve(clone, "hosts", id, "pocket.host.json");
  const doc = readPocketProfile(path, { builtin: true });
  console.log(id, "profileHash =", hashPocketProfile(doc));
}
console.log("POCKET_BINDING_GENERATION =", POCKET_BINDING_GENERATION);
