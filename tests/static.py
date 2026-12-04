"""Verify every runtime module and stylesheet is available under a project subpath."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.request import urlopen
from urllib.parse import urljoin, urlsplit
import re
root=Path(__file__).resolve().parents[1]
s=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root.parent)))
Thread(target=s.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{s.server_port}/{root.name}/'
try:
    seen=set(); queue=[base]
    while queue:
        url=queue.pop()
        if url in seen: continue
        assert url.startswith(base),url
        seen.add(url)
        with urlopen(url) as r:
            mime=r.headers.get_content_type(); text=r.read().decode()
            if urlsplit(url).path.endswith('.js'): assert mime in ('text/javascript','application/javascript'),mime
            if urlsplit(url).path.endswith('.css'): assert mime=='text/css',mime
        for path in re.findall(r'(?:src=|href=|from\s*|new URL\()\s*[\'\"](\.[^\'\"]+)[\'\"]',text): queue.append(urljoin(url,path))
    assert len(seen)>=10,seen
    print(f'PASS: {len(seen)} static runtime URLs, correct MIME and relative paths')
finally:s.shutdown()
