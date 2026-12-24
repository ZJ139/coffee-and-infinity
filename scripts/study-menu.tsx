import React from 'react';
import {readFileSync} from 'node:fs';
import {renderToStaticMarkup} from 'react-dom/server';
import {StudyMenu} from '../src/ReaderHeader';
import config from '../site.config.json';

export const menuCss = readFileSync(new URL('../src/study-menu.css',import.meta.url),'utf8');
const base = new URL(config.siteUrl).pathname;
const menu = renderToStaticMarkup(<StudyMenu path="/english/"/>)
  .replaceAll('href="/', 'href="'+base);
const mast = '<div class="mast-inner">';

// The downloadable papers stay self-contained. Only online copies get the
// shared menu. Both verification passes compare the full, rendered HTML.
export function onlineExam(html:string) {
  if (!html.includes(mast) || !html.includes('</head>') || html.includes('id="study-menu"'))
    throw new Error('整卷练习页眉缺失或已含学习目录');
  return html.replace('</head>', () => '<style>'+menuCss+'@media print{.mast-inner .menu-button,#study-menu{display:none}}</style></head>')
    .replace(mast, () => mast+menu);
}
