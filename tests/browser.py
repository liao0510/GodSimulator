"""Browser integration on a Pages-style subpath; requires Python Playwright + Chromium."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import os, re, json, tempfile
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root.parent)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/{root.name}/'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or (None if os.environ.get('CI') else '/usr/bin/chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':900},accept_downloads=True)
    errors=[]; external=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:external.append(r.url) if not r.url.startswith(url) and not r.url.startswith('blob:') else None)
    page.on('dialog',lambda d:d.accept())
    page.goto(url); page.wait_for_function("document.querySelector('#tileHeight').textContent==='-120 m'")
    print('PASS G01: static subpath, modules and Worker loaded')
    for size in [128,512,1024,256]:
        page.click('#new');page.select_option('#size',str(size));page.click('#newForm button[type=submit]');page.wait_for_function(f"document.querySelector('#mapSize').textContent==='{size} × {size}'");page.wait_for_function("document.querySelector('#tileHeight').textContent==='-120 m'")
        assert page.locator('[data-speed="0"]').evaluate("e=>e.classList.contains('active')")
    print('PASS W01: all four sizes, initial deep sea and pause')
    b=page.locator('#map').bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
    page.click('[data-terrain="3"]');page.mouse.click(x,y);page.wait_for_function("document.querySelector('#tileName').textContent==='平原'")
    page.click('#raise');page.mouse.click(x,y);page.wait_for_function("document.querySelector('#tileHeight').textContent==='45 m'")
    page.click('#river');page.mouse.click(x,y);page.wait_for_function("document.querySelector('#tileHeight').textContent==='0 m'")
    page.click('#undo');page.wait_for_function("document.querySelector('#tileHeight').textContent==='45 m'")
    page.click('#square');page.click('[data-terrain="4"]');page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+50,y+20,steps=8);page.mouse.up();page.wait_for_function("document.querySelector('#tileName').textContent==='森林'")
    print('PASS W03: brush, river, height, drag and undo')
    zoom=page.locator('#zoom').inner_text();page.mouse.wheel(0,-300);page.wait_for_function(f"document.querySelector('#zoom').textContent!=={json.dumps(zoom)}");page.mouse.move(x,y);page.mouse.down(button='middle');page.mouse.move(x+40,y+30);page.mouse.up(button='middle');page.keyboard.down('d');page.wait_for_timeout(150);page.keyboard.up('d');page.click('#fit')
    page.click('[data-speed="10"]');page.wait_for_function("document.querySelector('#date').textContent!=='1年 1月 1日'");page.click('[data-speed="0"]');page.wait_for_function("document.querySelector('[data-speed=\"0\"]').classList.contains('active')");date=page.locator('#date').inner_text();page.wait_for_timeout(600);assert page.locator('#date').inner_text()==date
    print('PASS clock and camera controls')
    page.click('#lang');assert page.locator('#tileName').inner_text()=='Forest';page.click('#lang')
    page.click('#saves');page.click('#saveLocal');page.wait_for_function("document.querySelector('#toast').textContent==='存檔完成'");
    with page.expect_download() as d:page.click('#export')
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'world.json';d.value.save_as(path);save=json.loads(path.read_text());assert 4 in save['terrain'];assert save['tick']>0
        page.locator('#file').set_input_files(str(path));page.wait_for_function("!document.querySelector('#saveDialog').open")
        page.click('#saves');page.click('#loadLocal');page.wait_for_function("!document.querySelector('#saveDialog').open")
    print('PASS early storage: IndexedDB, JSON export/import/load, language switch')
    page.reload();page.wait_for_function("document.querySelector('#tileHeight').textContent==='-120 m'");assert not errors,errors;assert not external,external
    print('PASS G01: reload and no external runtime requests')
    page.click('#square')
    page.locator('#brush').evaluate("e=>{e.value=64;e.dispatchEvent(new Event('input'))}")
    page.click('[data-terrain="4"]')
    box=page.locator('#map').bounding_box()
    x=box['x']+box['width']/2;y=box['y']+box['height']/2
    page.mouse.click(x,y)
    page.wait_for_function("document.querySelector('#tileName').textContent==='森林'")
    page.click('button[data-i="resources"]')
    assert page.locator('#palette button .option-icon').count()==25
    page.locator('#palette button').filter(has_text='鐵礦').click()
    page.mouse.click(x+19,y)
    page.wait_for_function("document.querySelector('#tileResources').textContent.includes('鐵礦 · 500')")
    page.click('button[data-i="animals"]')
    assert page.locator('#palette button canvas').count()==23
    page.click('button[data-i="species"]')
    assert page.locator('#palette button canvas').count()==11
    assert page.evaluate("""async ()=>{
      const {sprite}=await import('./src/rendering/sprites.js');
      const ids=Array.from({length:34},(_,i)=>i);
      return new Set(ids.map(i=>sprite(i).toDataURL())).size===34&&
        ids.every(i=>new Set(['idle','walk','attack','work','fly','death'].map(p=>sprite(i,p,2).toDataURL())).size>=4);
    }""")
    page.fill('#spawnCount','24')
    page.locator('#palette button').filter(has_text=re.compile('^人類$')).click()
    page.mouse.click(x,y)
    page.wait_for_function("document.querySelector('#toast').textContent.includes('24 / 24')")
    page.evaluate("""()=>{
      window.spriteDraws=new Set();
      const draw=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
        if(this.canvas.id==='map'&&image.width===28&&image.height===24&&args[0]!==undefined){
          spriteDraws.add(args[1]);
        }
        return draw.call(this,image,...args);
      };
    }""")
    page.click('[data-speed="10"]')
    page.wait_for_function("Number(document.querySelector('#nationCount').textContent)>0")
    page.wait_for_function("window.spriteDraws.size>30")
    page.wait_for_function("document.querySelector('#events').textContent.includes('完成')",timeout=15000)
    page.click('[data-speed="0"]');page.click('#territory')
    assert page.locator('#territory').get_attribute('aria-pressed')=='true'
    page.click('#lang')
    assert page.locator('#palette button').filter(has_text=re.compile('^Human$')).count()==1
    assert page.locator('#events').get_by_text(re.compile('Human Kingdom|completed')).count()>0
    if os.environ.get('GOD_SCREENSHOT'):
        page.screenshot(path=os.environ['GOD_SCREENSHOT'])
    page.locator('#kingdomList button').first.click()
    page.wait_for_function("document.querySelector('#lifeDetail').textContent.includes('Hall')")
    assert int(page.locator('#zoom').inner_text().removesuffix('%'))>=600
    assert not errors,errors
    print('PASS life preview: 34 original sprites, icon menus, Ore placement, 10× sprite movement, founding, construction, territory toggle and English')
    browser.close()
server.shutdown()
