"""Verify all local runtime modules, styles and art under a Pages project subpath."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.request import urlopen
from urllib.parse import urljoin, urlparse
import re, struct
root=Path(__file__).resolve().parents[1]
s=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root.parent)))
Thread(target=s.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{s.server_port}/{root.name}/'
try:
    seen=set(); queue=[base];pngs={}
    while queue:
        url=queue.pop()
        if url in seen: continue
        assert url.startswith(base),url
        seen.add(url);path=urlparse(url).path
        with urlopen(url) as r:
            mime=r.headers.get_content_type();raw=r.read()
            if path.endswith('.png'):
                assert mime=='image/png' and raw[:8]==b'\x89PNG\r\n\x1a\n',url
                pngs[Path(path).name]=struct.unpack('>II',raw[16:24]);continue
            if path.endswith('.js'): assert mime in ('text/javascript','application/javascript'),mime
            if path.endswith('.css'): assert mime=='text/css',mime
            text=raw.decode()
        for p in re.findall(r'(?:src=|href=|from\s*|new URL\(|url\()\s*[\'"](\.[^\'"`]+)[\'"]',text):
            if '${' in p or not re.search(r'\.(?:js|css|png)(?:\?|$)',p):continue
            # Inline JS CSS background paths resolve relative to HTML, not the module.
            queue.append(urljoin(base if p.startswith('./assets/') else url,p))
    assert pngs=={'creatures.png':(384,1088),'objects.png':(672,32),'icons.png':(320,224)},pngs
    print(f'PASS: {len(seen)} static runtime URLs with valid MIME, relative paths and 3 sprite atlases')
finally:s.shutdown()
