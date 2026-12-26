#!/usr/bin/env python3
"""Offline: python3 scripts/link-audit.py --dist dist. Published site: add --live instead."""
import argparse
import collections
import concurrent.futures
import gzip
import http.client
import ipaddress
import json
import os
import re
import socket
import ssl
import subprocess
import time
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote, unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((ROOT / 'site.config.json').read_text(encoding='utf8'))
BASE = CONFIG['siteUrl']
GITHUB_REPO = 'https://github.com/' + CONFIG['repository'] + '/'
SITEMAP = urljoin(BASE, 'sitemap.xml')
TLS = ssl.create_default_context()
LIMIT = 96_000_000  # larger than the site's 90 MB single-reader limit
FORMULA = re.compile(r'math/(?:[^/]+/)?[0-9a-f]{64}\.svg$')


def css_urls(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    for match in re.finditer(r'''(?:url\(\s*["']?|@import\s+["'])([^'"()\s]+)''', css, re.I):
        if not match[1].startswith(('#', 'data:')):
            yield match[1]


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.links, self.base = set(), [], None
        self.in_style = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get('id'):
            self.ids.add(a['id'])
        if tag == 'a' and a.get('name'):
            self.ids.add(a['name'])
        if tag == 'base':
            self.base = self.base or a.get('href')
            return
        self.in_style = tag == 'style'
        for key in ('href', 'src', 'action', 'poster', 'formaction', 'xlink:href'):
            if a.get(key):
                image = tag == 'img' or (tag == 'link' and a.get('as') == 'image')
                self.links.append((a[key], image))
        if 'url(' in (a.get('style') or ''):
            self.links.extend((u, False) for u in css_urls(a['style']))
        if tag == 'object' and a.get('data'):
            self.links.append((a['data'], False))
        if a.get('srcset') and 'data:' not in a['srcset']:
            self.links.extend((s.split()[0], False) for s in a['srcset'].split(',') if s.strip())
        if tag == 'meta' and a.get('content'):
            if (a.get('property') or a.get('name')) in ('og:image', 'twitter:image'):
                self.links.append((a['content'], False))
            if (a.get('http-equiv') or '').lower() == 'refresh':
                target = re.search(r';\s*url\s*=\s*(.*)', a['content'], re.I)
                if target:
                    self.links.append((target[1].strip('"\''), False))

    def handle_data(self, data):
        if self.in_style:
            self.links.extend((u, False) for u in css_urls(data))

    def handle_endtag(self, tag):
        if tag == 'style':
            self.in_style = False


def public_ip(host, port):
    # Resolve each redirect separately and connect to the vetted IP, keeping HTTPS SNI.
    addresses = socket.getaddrinfo(host, port, type=socket.SOCK_STREAM)
    ips = [ipaddress.ip_address(item[4][0]) for item in addresses]
    if not ips or not all(ip.is_global and not ip.is_multicast and not ip.is_reserved for ip in ips):
        raise ValueError('跳过非公网地址')
    return str(min(ips, key=lambda ip: ip.version))


def request(url, method, body):
    u = urlsplit(url)
    if u.scheme not in ('http', 'https') or u.username is not None or not u.hostname:
        raise ValueError('不安全的目标地址')
    port = 443 if u.scheme == 'https' else 80
    if u.port not in (None, port):
        raise ValueError('跳过非标准端口')
    host = u.hostname.encode('idna').decode()
    address = public_ip(host, port)
    conn = (http.client.HTTPSConnection(host, timeout=12, context=TLS) if port == 443
            else http.client.HTTPConnection(host, timeout=12))
    conn._create_connection = lambda *args, **kwargs: socket.create_connection((address, port), 12)
    try:
        path = quote(u.path or '/', safe="/%:;,@!$&'()*+=-._~")
        if u.query:
            path += '?' + quote(u.query, safe="/%:;,@!$&'()*+=-._~?")
        conn.request(method, path, headers={
            'User-Agent': 'Coffee-Infinity-Link-Audit/1.0 (+' + BASE + ')',
            'Accept-Encoding': 'gzip' if body else 'identity',
        })
        response = conn.getresponse()
        data = b''
        if body and response.status == 200:
            reader = gzip.GzipFile(fileobj=response) if response.getheader('Content-Encoding') == 'gzip' else response
            data = reader.read(LIMIT + 1)
            if len(data) > LIMIT:
                raise ValueError('页面超过检查上限')
        return response.status, response.getheader('Location'), data
    finally:
        conn.close()


def fetch(url):
    original = url
    for _ in range(6):
        path = urlsplit(url).path
        body = url.startswith(BASE) and (path.endswith(('/', '.html', '.css')) or url == SITEMAP)
        status, location, data = request(url, 'GET' if body else 'HEAD', body)
        if not body and status in (400, 403, 404, 405, 410, 501):
            status, location, data = request(url, 'GET', False)  # some servers reject HEAD
        if 300 <= status < 400 and location:
            url = urljoin(url, location)
            if url != original and url == BASE + '404.html':
                return 404, url, b''
            continue
        return status, url, data
    raise ValueError('重定向次数过多')


def local(root, url):
    path = (root / unquote(url[len(BASE):])).resolve()
    if path.is_dir():
        path /= 'index.html'
        url = url.rstrip('/') + '/'
    if not path.resolve().is_relative_to(root) or not path.is_file():
        return 404, url, b''
    return 200, url, path.read_bytes() if path.suffix in ('.css', '.html') or url == SITEMAP else b''


def probe(url):
    for attempt in range(2):
        try:
            status, final, data = fetch(url)
            if status < 500 or attempt:
                return status, final, data
        except (OSError, EOFError, http.client.HTTPException) as exc:
            if attempt:
                return str(exc), url, b''
        except ValueError as exc:
            return str(exc), url, b''
        time.sleep(1)


def tracked_files():
    # Reading the commit tree works in Actions' sparse checkout, without
    # fetching the contents of every paper, or logging in to the web editor.
    names = subprocess.check_output(
        ['git', 'ls-tree', '-r', '--name-only', '-z', 'HEAD'], cwd=ROOT)
    return {name.decode('utf-8') for name in names.split(b'\0') if name}


def repository_status(url, files):
    if files is None or not url.startswith(GITHUB_REPO):
        return None
    relative = urlsplit(url).path[len(urlsplit(GITHUB_REPO).path):]
    match = re.fullmatch(r'(edit|blob|new)/main/(.+)', relative)
    if not match:
        return None
    path = unquote(match[2])
    if match[1] == 'new':
        # New-file links can also create a directory not present yet.
        return 200 if any(k.startswith(path.rstrip('/')+'/') for k in files) else None
    return 200 if path in files else 404


class Audit:
    def __init__(self, root=None, files=None):
        self.files = files
        self.repo_checks = {}
        self.github_next = 0
        self.github_limited = False
        self.root = root
        self.targets = collections.defaultdict(set)
        self.ids = {}
        self.issues = []
        self.formulas = set()
        self.responses = {}

    def issue(self, source, link, reason, level='error'):
        self.issues.append(dict(level=level, source=source, link=link, reason=reason))

    def add(self, source, href, base=None, image=False):
        href = href.strip()
        if not href or href.lower().startswith(('mailto:', 'tel:', 'data:', 'blob:', 'javascript:')):
            return
        try:
            u = urlsplit(urljoin(base or source, href))
            if u.scheme not in ('http', 'https') or not u.hostname or u.username is not None:
                raise ValueError()
            _ = u.port
        except ValueError:
            self.issue(source, '(无法解析或含登录信息)', '无效链接')
            return
        target = u._replace(fragment='').geturl()
        if target.startswith(BASE):
            target = u._replace(fragment='', query='').geturl()
            if not self.root and image and FORMULA.fullmatch(target[len(BASE):]):
                self.formulas.add(target)
                return
        elif u.netloc == urlsplit(BASE).netloc:
            self.issue(source, href, '超出项目部署路径')
            return
        self.targets[target].add((source, href, unquote(u.fragment.split(':~:')[0])))

    def inspect(self, target, result):
        status, final, data = result
        self.responses[target] = status
        if status != 200 or not target.startswith(BASE) or not final.startswith(BASE):
            return
        if target == SITEMAP:
            try:
                urls = ET.fromstring(data).findall('.//{*}loc')
                if not urls:
                    self.issue(target, target, '站点地图为空')
                for loc in urls:
                    self.add(target, loc.text or '')
            except ET.ParseError:
                self.issue(target, target, '站点地图格式错误')
        elif final.endswith('.css'):
            for url in css_urls(data.decode('utf8')):
                self.add(target, url, final)
        elif final.endswith(('/', '.html')):
            parser = Page()
            parser.feed(data.decode('utf8'))
            parser.close()
            self.ids[target] = parser.ids
            base = urljoin(final, parser.base or '')
            for href, image in parser.links:
                self.add(target, href, base, image)

    def github_probe(self, target):
        status = repository_status(target, self.files)
        if status is not None:
            self.repo_checks[target] = status
            return status, target, b''
        # The remaining commit and workflow links share a single rate budget.
        if self.github_limited:
            return 'GitHub 限流，本轮暂缓访问', target, b''
        delay = self.github_next - time.monotonic()
        if delay > 0:
            time.sleep(delay)
        result = probe(target)
        self.github_next = time.monotonic() + 1.5
        if result[0] == 429:
            self.github_limited = True
        return result

    def run(self):
        self.add(BASE, BASE)
        self.add(BASE, SITEMAP)
        if self.root:
            # Include unlinked pages, standalone readers and historical redirects.
            for ext in ('*.html', '*.css'):
                for file in self.root.rglob(ext):
                    rel = file.relative_to(self.root).as_posix()
                    if file.name == 'index.html':
                        rel = rel.removesuffix('index.html')
                    self.add(BASE, quote(rel) or './')
        deadline = time.monotonic() + 27 * 60
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            while pending := sorted(self.targets.keys() - self.responses.keys()):
                for i in range(0, len(pending), 24):
                    if not self.root and time.monotonic() > deadline:
                        raise TimeoutError('检查已超过 27 分钟，仅包含已访问目标')
                    batch = pending[i:i+24]
                    if self.root:
                        results = (local(self.root, t) if t.startswith(BASE) else ('offline', t, b'') for t in batch)
                    else:
                        normal = [t for t in batch if urlsplit(t).hostname != 'github.com']
                        running = {t: pool.submit(probe, t) for t in normal}
                        results = (running[t].result() if t in running else self.github_probe(t) for t in batch)
                    for target, result in zip(batch, results):
                        self.inspect(target, result)
        # Defer issues until all inbound links have been discovered.
        for target, refs in self.targets.items():
            status = self.responses[target]
            for source, href, anchor in refs:
                if status == 'offline':
                    continue
                if not isinstance(status, int) or not 200 <= status < 300:
                    level = 'error' if target.startswith(BASE) or status in (404, 410) else 'warning'
                    reason = f'HTTP {status}' if isinstance(status, int) else status
                    if target in self.repo_checks:
                        reason = '仓库中不存在该路径'
                    self.issue(source, href, reason, level)
                elif anchor and anchor.lower() != 'top' and target in self.ids and anchor not in self.ids[target]:
                    self.issue(source, href, '页面锚点不存在')
        self.issues.sort(key=lambda i: (i['level'], i['source'], i['link']))


def write_report(audit, directory):
    directory.mkdir(parents=True, exist_ok=True)
    errors = sum(i['level'] == 'error' for i in audit.issues)
    external = sum(not u.startswith(BASE) for u in audit.targets)
    checked = sum(s != 'offline' for s in audit.responses.values())
    summary = f'已解析 {len(audit.ids)} 页，去重检查 {checked} 个目标。{errors} 处错误，{len(audit.issues)-errors} 处待复核。'
    note = (f'离线检查所有页面和公式图片。跳过 {external} 个外部目标。' if audit.root else
            f'从站点地图和首页遍历，含 {external} 个外部目标。外链 404、410 计入错误，其他访问失败列入待复核。'
            f'逐公式 SVG 图片（{len(audit.formulas)} 个）由发布前的 verify 检查，不重复联网请求。')
    if audit.repo_checks:
        note += f' 其中 {len(audit.repo_checks)} 个本仓库文件或目录入口直接按 Git 提交中的路径核对。'
    report = dict(site=BASE, summary=summary, note=note, issues=audit.issues,
                  targets=audit.responses, repositoryPaths=audit.repo_checks)
    (directory/'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf8')
    lines = ['## Coffee & Infinity 全站链接检查', '', summary, '', note, '']
    if audit.issues:
        lines += ['| 级别 | 来源页面 | 链接 | 状态 |', '|---|---|---|---|']
        for item in audit.issues:
            fields = [item[key] for key in ('level', 'source', 'link', 'reason')]
            lines.append('| ' + ' | '.join('`' + re.sub(r'[`|\r\n]', ' ', f)[:280] + '`' for f in fields) + ' |')
    (directory/'report.md').write_text('\n'.join(lines)+'\n', encoding='utf8')
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf8') as stream:
            print('\n'.join(lines[:38]), '\n\n完整报告见本次运行的 link-audit 产物。', file=stream)
    print(summary)
    return int(errors > 0)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    modes = cli.add_mutually_exclusive_group()
    modes.add_argument('--live', action='store_true')
    modes.add_argument('--dist', type=Path, default=Path('dist'))
    cli.add_argument('--output', type=Path, default=Path('artifacts/link-audit'))
    args = cli.parse_args()
    audit = Audit(None if args.live else args.dist.resolve())
    try:
        if args.live and os.environ.get('GITHUB_ACTIONS') == 'true':
            audit.files = tracked_files()
        audit.run()
    except Exception as exc:
        audit.issue(BASE, '(检查中断)', str(exc))
        raise
    finally:
        failed = write_report(audit, args.output)
    raise SystemExit(failed)
