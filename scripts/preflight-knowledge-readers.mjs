// Exercise the real built Pages paths before the deployment artifact is uploaded.
import {createServer} from 'node:http';
import {execFileSync} from 'node:child_process';
import {mkdir,mkdtemp,readFile,rm,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join,extname,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import config from '../site.config.json' with {type:'json'};
import {verifyYauReader} from './verify-yau-reader.mjs';
import {verifyKnowledgeReaders} from './verify-knowledge-readers.mjs';

const output='artifacts/knowledge-readers';
await mkdir(output,{recursive:true});
const basePath=new URL(config.siteUrl).pathname;
const root=resolve('dist');
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer(async(req,res)=>{
  try{
    const path=new URL(req.url,'http://localhost').pathname;
    if(!path.startsWith(basePath))return res.writeHead(404).end();
    let file=resolve(root,decodeURIComponent(path.slice(basePath.length)));
    if(file!==root && !file.startsWith(root+sep))return res.writeHead(404).end();
    if((await stat(file)).isDirectory())file=join(file,'index.html');
    const data=await readFile(file);
    res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');
    res.end(data);
  }catch{res.writeHead(404).end();}
});
const runtime=await mkdtemp(join(tmpdir(),'knowledge-browser-'));
let browser;
try{
  let module=process.env.PLAYWRIGHT_MODULE;
  if(!module){
    // Use the same pinned Playwright as the live job, isolated from the site lockfile.
    execFileSync('npm',['install','--prefix',runtime,'--no-package-lock','--ignore-scripts','playwright-core@1.56.1'],{stdio:'inherit'});
    module=join(runtime,'node_modules/playwright-core/index.mjs');
  }
  const {chromium}=await import(pathToFileURL(module).href);
  const options=process.env.PLAYWRIGHT_MODULE?{}:{channel:'chrome'};
  browser=await chromium.launch(options);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  await verifyKnowledgeReaders(browser,'http://127.0.0.1:'+server.address().port+basePath,output);
  await verifyYauReader(browser,'http://127.0.0.1:'+server.address().port+basePath,output);
}finally{
  await browser?.close();
  server.close();
  await rm(runtime,{recursive:true,force:true});
}
