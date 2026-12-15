import * as fs from "node:fs";
import * as path from "node:path";
import * as os from "node:os";
import * as dotenv from "dotenv";

const MAX_PARENT_HOPS = 6;

export function loadDotenv(): void {
  let dir = process.cwd();
  for (let i = 0; i < MAX_PARENT_HOPS; i++) {
    const preferred = path.join(dir, ".env.mongobridge");
    if (fs.existsSync(preferred)) {
      dotenv.config({ path: preferred });
      return;
    }
    const fallback = path.join(dir, ".env");
    if (fs.existsSync(fallback)) {
      dotenv.config({ path: fallback });
      return;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  const home = path.join(os.homedir(), ".mongobridge.env");
  if (fs.existsSync(home)) dotenv.config({ path: home });
}

export const DB_ENV_VAR = "MONGOBRIDGE_DB";

export const PROFILE_ENV_VARS: Record<string, string> = {
  local: "MONGOBRIDGE_LOCAL_URI",
  staging: "MONGOBRIDGE_STAGING_URI",
  production: "MONGOBRIDGE_PRODUCTION_URI",
};

export function profileEnvVar(name: string): string | undefined {
  const key = name.toLowerCase();
  return Object.hasOwn(PROFILE_ENV_VARS, key)
    ? PROFILE_ENV_VARS[key]
    : undefined;
}

export function resolveProfile(name: string): string | undefined {
  const envVar = profileEnvVar(name);
  return envVar ? process.env[envVar] || undefined : undefined;
}

export function getDbName(): string | undefined {
  return process.env[DB_ENV_VAR] || undefined;
}
