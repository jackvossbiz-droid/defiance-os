/**
 * v1: one system-user token from env for the single managed account.
 * TODO(v2): look up the org's encrypted OAuth token in meta_credentials by
 * accountId and refresh as needed. This function is the only swap point.
 */
export async function getMetaToken(_accountId?: string): Promise<string> {
  const token = process.env.META_SYSTEM_USER_TOKEN;
  if (!token) throw new Error('META_SYSTEM_USER_TOKEN is not set');
  return token;
}
