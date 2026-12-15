import { PROFILE_ENV_VARS, profileEnvVar, resolveProfile } from "./env";

export function isMongoUri(s: string): boolean {
  return s.startsWith("mongodb://") || s.startsWith("mongodb+srv://");
}

export function uriWithoutDb(uri: string, _db?: string): string {
  uri = uri.replace(/\/$/, "");
  const queryIdx = uri.indexOf("?");
  const pathPart = queryIdx === -1 ? uri : uri.slice(0, queryIdx);
  const queryPart = queryIdx === -1 ? "" : uri.slice(queryIdx);
  const protoEnd = pathPart.indexOf("://");
  if (protoEnd === -1) return uri;
  const afterProto = pathPart.slice(protoEnd + 3);
  const slashIdx = afterProto.indexOf("/");
  if (slashIdx === -1) return pathPart + queryPart;
  const hostPart = afterProto.slice(0, slashIdx);
  return pathPart.slice(0, protoEnd + 3) + hostPart + queryPart;
}

export function uriWithDb(uri: string, db: string): string {
  return `${uriWithoutDb(uri, db).replace(/\/$/, "")}/${db}`;
}

export function resolveUriArg(spec: string): string {
  if (isMongoUri(spec)) return spec;
  const u = resolveProfile(spec);
  if (!u) {
    const envVar = profileEnvVar(spec);
    console.error(
      envVar
        ? `Error: profile '${spec}' has no address. Set ${envVar} in your env file or pass a full URI.`
        : `Error: unknown profile '${spec}'. Use one of ${Object.keys(PROFILE_ENV_VARS).join(", ")} or pass a full URI with --from / --to.`,
    );
    process.exit(1);
  }
  return u;
}
