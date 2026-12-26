import {readdir,stat} from 'node:fs/promises';
import path from 'node:path';
import {fetchReleaseInventory,MAX_FILE_BYTES,MAX_REPOSITORY_FILE_BYTES,meterBytes,validateCapacity} from '../public/storage-policy.js';
import type {LibraryRelease} from './releases';

export interface StorageSummary {
  usedBytes:number; sourceBytes:number; releaseBytes:number; draftBytes:number;
  meterBytes:number; maxFileBytes:number; checkedAt:string; includesDrafts:boolean;
}
export async function measureContent(root:string):Promise<number> {
  let bytes=0;
  for(const item of await readdir(root,{withFileTypes:true})) {
    if(item.name.startsWith('.')||item.name==='README.md')continue;
    const file=path.join(root,item.name);
    if(item.isSymbolicLink())throw new Error('不接受符号链接');
    if(item.isDirectory()){bytes+=await measureContent(file);continue;}
    const info=await stat(file);
    if(info.size>MAX_REPOSITORY_FILE_BYTES)throw new Error(`普通 Git 文件不能超过 100 MiB，请改用 GitHub Releases 上传 ${item.name}`);
    bytes+=info.size;
  }
  return bytes;
}
export async function loadStorage(root:string,repository:string) {
  const token=process.env.GITHUB_TOKEN;
  if(process.env.GITHUB_ACTIONS==='true'&&!token)throw new Error('发布校验需要 GITHUB_TOKEN 以统计未发布附件');
  const sourceBytes=await measureContent(root);
  const inventory=await fetchReleaseInventory(repository,{token});
  const usedBytes=sourceBytes+inventory.usedBytes;
  validateCapacity(usedBytes);
  const summary:StorageSummary={usedBytes,sourceBytes,releaseBytes:inventory.usedBytes,draftBytes:inventory.draftBytes,meterBytes:meterBytes(usedBytes),maxFileBytes:MAX_FILE_BYTES,checkedAt:new Date().toISOString(),includesDrafts:!!token};
  return {summary,releases:inventory.releases as LibraryRelease[]};
}
