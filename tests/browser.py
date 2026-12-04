"""Browser integration on a Pages-style subpath; requires Python Playwright + Chromium."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import os, re, json, subprocess, tempfile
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
    page.wait_for_function("""()=>{const c=document.querySelector('#map'),g=c.getContext('2d');const d=g.getImageData(Math.floor(c.width/2),Math.floor(c.height/2),1,1).data;return d[1]>d[0]&&d[1]>d[2]}""")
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
    # Actual controls and atlas requests, not only simulated engine commands.
    page.click('#new');page.select_option('#size','128');page.select_option('#generation','blank');page.click('#newForm button[type=submit]');page.wait_for_function("document.querySelector('#mapSize').textContent==='128 × 128'")
    b=page.locator('#map').bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
    page.locator('#brush').evaluate("e=>{e.value=32;e.dispatchEvent(new Event('input'))}");page.click('[data-terrain="3"]');page.mouse.click(x,y);page.wait_for_function("document.querySelector('#tileName').textContent==='平原'")
    page.locator('#brush').evaluate("e=>{e.value=5;e.dispatchEvent(new Event('input'))}");page.click('[data-i="species"]');assert page.locator('#palette .art-icon').count()==11
    page.locator('#spawnCount').fill('10');page.locator('#palette button').filter(has_text='人類').click();page.mouse.click(x,y);page.wait_for_function("Number(document.querySelector('#popCount').textContent)>0")
    page.click('[data-i="resources"]');assert page.locator('#palette .menu-icon').count()==25
    page.locator('#palette button').filter(has_text='木材').click();page.mouse.click(x,y)
    page.click('#select');page.mouse.click(x,y);page.wait_for_function("document.querySelector('#tileResources').textContent.includes('木材 500')")
    page.click('[data-i="climate"]');page.locator('#palette button').filter(has_text='降雨').click();page.mouse.click(x,y)
    page.click('[data-speed="10"]');page.wait_for_function("Number(document.querySelector('#nationCount').textContent)>0",timeout=20000)
    page.click('[data-speed="0"]');assert page.locator('#territory').evaluate("e=>e.classList.contains('active')")
    assert page.evaluate("async()=>{let paths=['./assets/creatures.png','./assets/objects.png','./assets/icons.png'];return (await Promise.all(paths.map(async p=>{let i=new Image();i.src=p;await i.decode();return i.naturalWidth>0}))).every(Boolean)}")
    print('PASS visual2: actual toolbar spawn, resource, weather, atlas loading and founding')

    page.reload();page.wait_for_function("document.querySelector('#tileHeight').textContent==='-120 m'");assert not errors,errors;assert not external,external
    print('PASS G01: reload and no external runtime requests')
    fixture=subprocess.check_output(['node','--input-type=module','-e', r'''
        import {LifeWorld} from './src/world/life.js';
        const world=new LifeWorld(128,'War test',{natural:false,mode:'peace'});
        world.paint({x:55,y:55,id:4,radius:50,shape:'square'});
        world.spawn(0,58,55,3);
        const red=world.found(world.units.slice());
        world.spawn(3,61,55,2);
        const defenders=world.units.slice(3), blue=world.found(defenders);
        for(const u of defenders){u.hp=8;u.nextAttack=200;u.equip=['longbow'];}
        world.units[1].job='soldier';world.units[1].x=59;world.units[1].equip=['longbow'];
        world.units[2].job='soldier';world.units[2].equip=['pulse carbine'];
        world.cities[0].structures.push({kind:'forge',x:55,y:55});
        world.diplomacy(red.id,blue.id,'war');
        console.log(JSON.stringify(world.save()));
    '''],cwd=root)
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'war.json';path.write_bytes(fixture)
        page.click('#saves');page.locator('#file').set_input_files(str(path))
        page.wait_for_function("document.querySelector('#worldName').textContent==='War test'")
    page.evaluate("""()=>{
      window.warColors=new Set();
      const stroke=CanvasRenderingContext2D.prototype.stroke;
      CanvasRenderingContext2D.prototype.stroke=function(...args){
        if(this.canvas.id==='map')warColors.add(this.strokeStyle);
        return stroke.apply(this,args);
      };
    }""")
    page.click('#lang')
    page.click('[data-speed="1"]')
    page.wait_for_function("warColors.has('#f5de9d') && warColors.has('#6ef6fa')")
    page.wait_for_function("document.querySelector('#events').textContent.includes('defeated Orc #')")
    page.wait_for_function("document.querySelector('#events').textContent.includes('captured City')")
    page.click('[data-speed="0"]')
    assert page.evaluate("""async ()=>{const {buildingIcon}=await import('./src/rendering/art.js');return new Set(['hall','house','forge'].map(buildingIcon)).size===3;}""")
    assert not errors,errors
    print('PASS war preview: arrow and pulse effects, individual defeats, timed capture and distinct buildings')
    browser.close()
server.shutdown()
