/** Junta favoritos remotos com os salvos no aparelho, sem repetir id. */
export function mergeFavoriteIds(remote: string[], local: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of [...remote, ...local]) {
    if (!id || seen.has(id)) continue;
    seen.add(id);
    result.push(id);
  }
  return result;
}

export function idsToAddRemotely(remote: string[], local: string[]): string[] {
  const remoteSet = new Set(remote);
  return local.filter((id) => id && !remoteSet.has(id));
}
