#!/usr/bin/env python3
"""Self-contained audit fixtures. Network access is never needed."""
import contextlib
import importlib
import io
import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
from urllib.parse import quote

sys.dont_write_bytecode = True
checker = importlib.import_module('link-audit')
base = checker.BASE


def sitemap(path):
    return f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{base}{path}</loc></url></urlset>'.encode()


class AuditTests(unittest.TestCase):
    def test_local_routes_and_report(self):
        with tempfile.TemporaryDirectory() as temp, patch.object(checker, 'request', side_effect=AssertionError):
            root = Path(temp).resolve()
            (root/'sitemap.xml').write_bytes(sitemap('lesson/'))
            (root/'index.html').write_text(f"""
              <a href="lesson/?q=1#{quote('测试')}">Read</a>
              <a href="lesson/#missing">Bad anchor</a><a href="lesson/#top">Top</a>
              <a href="lesson/#:~:text=ok">Text</a><a href="file.pdf#page=4">PDF</a>
              <a href="https://example.com/">External</a><a href="mailto:editor@example.org">Email</a>
              <meta property="og:image" content="{base}card.png"/>
              <img src="data:image/png;base64,AAAA">
              <a href="/bad-prefix">Outside project</a>""")
            (root/'lesson').mkdir()
            (root/'lesson/index.html').write_text('<p id="测试">OK</p><link href="../test.css"/><img src="missing.jpg"/>')
            (root/'test.css').write_text("p{background:url('./card.png')}a{background:url('missing.png')}")
            (root/'file.pdf').touch()
            (root/'card.png').touch()
            (root/'orphan.html').write_text('<a href="unknown/">Broken</a>')
            audit = checker.Audit(root)
            audit.run()
            self.assertEqual({i['link'] for i in audit.issues},
                             {'lesson/#missing', 'missing.jpg', 'missing.png', 'unknown/', '/bad-prefix'})
            self.assertEqual(len(audit.ids), 3)
            self.assertEqual(audit.responses['https://example.com/'], 'offline')
            with patch.dict(os.environ, GITHUB_STEP_SUMMARY=str(root/'summary.md')), contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(checker.write_report(audit, root/'out'), 1)
            report = json.loads((root/'out/report.json').read_text())
            self.assertIn('HTTP 404', (root/'summary.md').read_text())
            self.assertEqual(report['issues'], audit.issues)
            self.assertIn(base+'lesson/', (root/'out/report.md').read_text())

    def test_live_recursion_only_inside_site(self):
        svg = 'math/cm/' + '1' * 64 + '.svg'
        resources = {
            checker.SITEMAP: (200, sitemap('orphan/')),
            base: (200, f'<link as="image" href="{svg}"><img src="{svg}"><a href="search/?q=a">A</a><a href="search/?q=b">B</a>'.encode()),
            base+'orphan/': (200, b'<a href="https://example.org/">Remote</a>'),
            base+'search/': (200, b'<a href="page/2/">Next</a>'),
            base+'search/page/2/': (200, b'<a href="https://bad.test/">404</a><a href="https://busy.test/">Busy</a>'),
            'https://example.org/': (200, b'<a href="https://ignore.test/">Not a site page</a>'),
            'https://bad.test/': (404, b''),
            'https://busy.test/': (429, b''),
        }

        def probe(url):
            status, data = resources[url]
            return status, url, data

        with patch.object(checker, 'probe', side_effect=probe) as mock:
            audit = checker.Audit()
            audit.run()
            self.assertEqual(mock.call_count, len(resources))
            self.assertEqual(audit.formulas, {base+svg})
            self.assertEqual([(i['level'], i['reason']) for i in audit.issues],
                             [('error', 'HTTP 404'), ('warning', 'HTTP 429')])

    def test_repo_files_checked_by_path_even_with_sparse_checkout(self):
        repo = checker.GITHUB_REPO
        with patch.object(checker.subprocess, 'check_output', return_value='content/notes/第一 讲.md\0README.md\0'.encode()):
            files = checker.tracked_files()
        audit = checker.Audit(files=files)
        edit = repo+'edit/main/'+quote('content/notes/第一 讲.md')
        new = repo+'new/main/content/notes?filename=test.md'
        missing = repo+'blob/main/content/notes/removed.md'
        with patch.object(checker, 'probe', side_effect=AssertionError):
            self.assertEqual(audit.github_probe(edit)[0], 200)
            self.assertEqual(audit.github_probe(new)[0], 200)
            self.assertEqual(audit.github_probe(missing)[0], 404)
        self.assertEqual(len(audit.repo_checks), 3)
        for link in [repo+'edit/other/README.md',repo+'pull/1',repo+'new/main/newdir',
                     'https://github.com/another/site/blob/main/README.md']:
            self.assertIsNone(checker.repository_status(link, files))

    def test_respect_github_rate_limit(self):
        audit = checker.Audit(files={'README.md'})
        link = checker.GITHUB_REPO+'pull/1'
        with patch.object(checker, 'probe', return_value=(429,link,b'')) as mock:
            self.assertEqual(audit.github_probe(link)[0],429)
            self.assertIn('限流', audit.github_probe(link+'0')[0])
            self.assertEqual(audit.github_probe(checker.GITHUB_REPO+'edit/main/README.md')[0],200)
            self.assertEqual(mock.call_count,1)

    def test_redirect_and_get_fallback(self):
        with patch.object(checker, 'request', side_effect=[
            (302, 'new.pdf', b''), (404, None, b''), (200, None, b'')
        ]) as request:
            self.assertEqual(checker.fetch(base+'old.pdf'), (200, base+'new.pdf', b''))
            self.assertEqual([call.args[1] for call in request.call_args_list], ['HEAD', 'HEAD', 'GET'])

    def test_unsafe_redirects_blocked(self):
        # No DNS or network traffic is generated for this test.
        with patch.object(checker.socket, 'getaddrinfo', return_value=[(0, 0, 0, '', ('127.0.0.1', 80))]):
            with self.assertRaises(ValueError):
                checker.request('http://loopback.test/', 'GET', True)
        for link in ('https://example.org:8443/', 'file:///etc/passwd', 'https://user:pass@example.org/'):
            with self.assertRaises(ValueError):
                checker.request(link, 'HEAD', False)


if __name__ == '__main__':
    unittest.main()
