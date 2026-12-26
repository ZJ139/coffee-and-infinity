// GitHub Releases requires each attachment to be strictly smaller than 2 GiB.
// Normal Git objects have a separate 100 MiB limit. Neither sets Pages capacity.
export const MAX_FILE_BYTES = 2 ** 31 - 1;
export const MAX_REPOSITORY_FILE_BYTES = 100 * 2 ** 20;
export const ALLOWED_EXTENSIONS = ['pdf', 'md', 'txt', 'zip', 'rar', '7z'];

/** @param {number} bytes */
export function formatBytes(bytes) {
  if (!Number.isSafeInteger(bytes) || bytes < 0) throw new Error('文件大小无效');
  if (bytes >= 1_000_000_000) return `${(bytes / 1_000_000_000).toFixed(2)} GB`;
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(2)} MB`;
  if (bytes >= 1000) return `${(bytes / 1000).toFixed(1)} KB`;
  return `${bytes} B`;
}

/** @param {number} used @param {number} incoming */
export function validateCapacity(used, incoming = 0) {
  if (![used, incoming].every(n => Number.isSafeInteger(n) && n >= 0)) throw new Error('容量数据无效，请重新检查');
  if (incoming > MAX_FILE_BYTES) throw new Error('GitHub Releases 单个附件须小于 2 GiB（最多 2,147,483,647 字节）');
  if (!Number.isSafeInteger(used + incoming)) throw new Error('容量合计超出可精确统计的范围');
  return used + incoming;
}

// The meter expands in decimal GB steps. Its maximum is a display scale only.
/** @param {number} used */
export function meterBytes(used) {
  validateCapacity(used);
  let scale = 1_000_000_000;
  while (scale <= used && scale < Number.MAX_SAFE_INTEGER) scale = Math.min(scale * 2, Number.MAX_SAFE_INTEGER);
  return scale;
}

// Only aggregate byte counts are included in the public snapshot, never draft metadata.
/** @param {any} snapshot @param {number} publicBytes */
export function refreshedUsage(snapshot, publicBytes) {
  if (snapshot?.maxFileBytes !== MAX_FILE_BYTES) throw new Error('容量规则已更新，请刷新页面');
  if (snapshot.includesDrafts !== true) throw new Error('尚未取得包含草稿的容量快照，请等待完整发布');
  const {sourceBytes,releaseBytes,draftBytes,usedBytes} = snapshot;
  [sourceBytes, releaseBytes, draftBytes, usedBytes, publicBytes].forEach(value => validateCapacity(value));
  if (draftBytes > releaseBytes || usedBytes !== sourceBytes + releaseBytes || snapshot.meterBytes !== meterBytes(usedBytes)) {
    throw new Error('容量快照不一致，请稍后重试');
  }
  return validateCapacity(sourceBytes + draftBytes + publicBytes);
}

/** @param {{name: string, size: number}} file @param {number} used */
export function validateUpload(file, used) {
  if (!ALLOWED_EXTENSIONS.includes(file.name.split('.').pop()?.toLowerCase() || '')) throw new Error('请选择 PDF、Markdown、TXT、ZIP、RAR 或 7Z 文件');
  if (file.size === 0) throw new Error('不能上传空文件');
  validateCapacity(used, file.size);
}

/** Fetch every page; failures must never be mistaken for empty storage.
 * @param {string} repository
 * @param {{token?: string, fetcher?: typeof fetch}} options
 */
export async function fetchReleaseInventory(repository, {token, fetcher = fetch} = {}) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repository)) throw new Error('仓库名称无效');
  const headers = {Accept: 'application/vnd.github+json', ...(token ? {Authorization: `Bearer ${token}`} : {})};
  /** @param {string} resource */
  async function all(resource) {
    const items = [];
    for (let page = 1; ; page++) {
      const response = await fetcher(`https://api.github.com/repos/${repository}/${resource}?per_page=100&page=${page}`, {headers, cache: 'no-store', signal: AbortSignal.timeout(30_000)});
      if (!response.ok) throw new Error(`无法核对 GitHub 容量（HTTP ${response.status}），请稍后重试`);
      const batch = await response.json();
      if (!Array.isArray(batch)) throw new Error('GitHub 容量数据格式不正确');
      items.push(...batch);
      if (batch.length < 100) return items;
    }
  }
  const releases = await all('releases');
  const releaseIds = new Set(), seen = new Set();
  let usedBytes = 0, draftBytes = 0;
  for (const release of releases) {
    if (!Number.isSafeInteger(release?.id) || release.id <= 0 || releaseIds.has(release.id)) throw new Error('Release 编号无效或重复');
    releaseIds.add(release.id);
    if (typeof release.draft !== 'boolean') throw new Error('Release 草稿状态无效');
    // The release response includes assets. Reuse small complete arrays so hundreds
    // of ordinary one-file releases don't consume hundreds of anonymous API calls.
    // For large arrays (or absent payloads), explicitly enumerate every asset page.
    if (!Array.isArray(release.assets) || release.assets.length >= 100) release.assets = await all(`releases/${release.id}/assets`);
    for (const asset of release.assets) {
      if (!Number.isSafeInteger(asset?.id) || asset.id <= 0 || seen.has(asset.id)) throw new Error('附件编号无效或重复');
      if (!Number.isSafeInteger(asset.size) || asset.size < 0) throw new Error('附件大小无效');
      seen.add(asset.id);
      usedBytes = validateCapacity(usedBytes, asset.size);
      if (release.draft) draftBytes += asset.size;
    }
  }
  return {releases, usedBytes, draftBytes, assetCount: seen.size};
}
