import config from '../site.config.json' with {type:'json'};

const image = new URL('icons/share.png', config.siteUrl).href;
const alt = config.title + ' · ' + config.titleZh;
const absolute = path => new URL(path.replace(/^\//, ''), config.siteUrl).href;
const sections = {
  math: '课程目录、在线讲义与可下载的学习资料',
  problems: '按专题和题号查找原题、解答与证明方法',
  english: '考研英语一真题、逐段翻译与专项练习',
  search: '按标题、标签、正文或题号搜索书房中的公开资料',
  notes: '数学讲义、知识阅读器与课程资料',
  manage: '整理书房文章、附件与资料容量',
  knowledge: '在线阅读课程，复习定义、定理与例题，或下载离线版'
};

export function articleSummary(entry) {
  if (entry.description.trim()) return entry.description;
  const excerpt = entry.body.slice(0, 4000)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .split(/\r?\n/).map(line => line.trim())
    .find(line => line.length >= 16 && !/^(?:#|---|[|>!$]|~~~|~{3}|<|\\)/.test(line));
  return excerpt?.replace(/[*_$]/g,'') || [entry.title, entry.subject, entry.file_name].filter(Boolean).join(' · ');
}

export function sharing(path, title, description='') {
  const route = path.replace(/^\//,'');
  const url = absolute(route);
  const section = sections[route.split('/')[0]];
  const heading = route ? title.trim() || config.title : alt;
  const fallback = route ? heading + ' · ' + (section || config.titleZh + '的公开学习资料') + '。' : config.description;
  const text = (description.trim() || fallback).replace(/\s+/g,' ');
  const chars = Array.from(text);
  const summary = chars.length > 155 ? chars.slice(0,154).join('') + '…' : text;
  return {
    description:summary,
    'og:title':heading, 'og:description':summary, 'og:site_name':config.title,
    'og:locale':'zh_CN', 'og:type':/\/[a-f0-9]{24}\/$/.test(route)?'article':'website',
    'og:url':url, 'og:image':image, 'og:image:type':'image/png',
    'og:image:width':'1200', 'og:image:height':'630', 'og:image:alt':alt,
    'twitter:card':'summary_large_image', 'twitter:title':heading,
    'twitter:description':summary, 'twitter:image':image, 'twitter:image:alt':alt
  };
}

// Standalone readers and exam papers do not use the React document shell.
// Place the tags before their embedded fonts so crawlers see them immediately.
const escape = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const decode = s => s.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&');
export function shareStandalone(html, route, description='') {
  const head = html.slice(0,html.indexOf('</head>'));
  const title = head.match(/<title>([^<]+)<\/title>/i)?.[1];
  if (!title) throw new Error('分享标题缺失 ' + route);
  const existing = head.match(/<meta name="description" content="([^"]*)"\s*\/?>/i);
  const tags = sharing(route,decode(title).replace(/ · Coffee & Infinity$/, ''),existing ? decode(existing[1]) : description);
  const markup = Object.entries(tags)
    .filter(([key])=>!existing || key!=='description')
    .map(([key,value])=>'<meta '+(key.startsWith('og:')?'property':'name')+'="'+key+'" content="'+escape(value)+'">').join('');
  return html.replace('</title>',()=>'</title>'+markup);
}
