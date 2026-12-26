// A fast browser fixture for tool changes. It needs no native TeX installation.
// Run with node --import tsx, in a fresh checkout, before a full build.
import {mkdir,cp,writeFile,readFile} from 'node:fs/promises';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Collection,Layout,MathOverview,searchPages,searchRoute} from '../src/components.tsx';
import {LatexLab} from '../src/LatexLab.tsx';
import {buildSearch} from './build-search.tsx';
import {menuCss,frameCss,frameCode} from './study-menu.tsx';
import config from '../site.config.json' with {type:'json'};

const base=new URL(config.siteUrl).pathname;
const prefix=html=>html.replace(/((?:href|src|action)=")\/(?!\/)/g,'$1'+base);
const text=name=>readFile('public/'+name,'utf8');
await mkdir('dist');
for (const name of ['latex','icons','fonts','reading.css','algebra-index.js','search-client.js','search-worker.js','search-filter.js','search-data.js','tiny-inflate.js','favicon.ico','favicon.svg','site.webmanifest']) {
  await cp('public/'+name,'dist/'+name,{recursive:true});
}
await writeFile('dist/fonts.css',(await text('fonts.css')).replaceAll('/fonts/',base+'fonts/'));
await writeFile('dist/reader.css',menuCss+'\n'+await text('reader.css')+'\n'+frameCss);
const site=[await text('link-selection.js'),frameCode,(await text('algebra-index.js')).replace(/^export /gm,''),await text('fragment-navigation.js'),await text('reader.js'),await text('site.js')];
await writeFile('dist/site.js',site.join('\n'));
await writeFile('dist/404.html','<!doctype html><title>404</title>');
async function page(path,title,body){
  await mkdir('dist'+path,{recursive:true});
  await writeFile('dist'+path+'index.html','<!doctype html>'+prefix(renderToStaticMarkup(h(Layout,{path,title},body))));
}
const client=await buildSearch('dist',[],prefix);
for(let i=1;i<=searchPages([]);i++)await page(searchRoute(i),'搜索书房',h(Collection,{items:[],page:i,client}));
await page('/latex/','LaTeX 编译器',h(LatexLab));
await page('/math/','数学',h(MathOverview,{items:[]}));
