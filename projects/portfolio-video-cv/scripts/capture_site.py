"""Public-site recordings only. No login, upload, external-link click or source mutation."""
from pathlib import Path
from datetime import datetime, timezone
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'captures'
OUT.mkdir(parents=True, exist_ok=True)
BASE = 'https://portfolio-gervais.vercel.app'
manifest = {'recordedAt': datetime.now(timezone.utc).isoformat(), 'source': BASE, 'kind': 'Real browser recordings; guided scrolling, no application functionality simulated.', 'recordings': []}

# Recording pauses are deliberate shot holds, not page-readiness assumptions.
def hold(page, ms):
    page.evaluate('(ms)=>new Promise(resolve=>{const end=performance.now()+ms; function tick(){if(performance.now()>=end)resolve();else requestAnimationFrame(tick)}requestAnimationFrame(tick)})', ms)

def move(page, selector=None, bottom=False):
    target = page.locator(selector).first.evaluate('(el)=>el.getBoundingClientRect().top+scrollY-110') if selector else page.evaluate('document.documentElement.scrollHeight-innerHeight') if bottom else 0
    page.evaluate('''({target})=>new Promise(resolve=>{const start=scrollY,t0=performance.now();function tick(now){const p=Math.min(1,(now-t0)/1600),e=p*p*(3-2*p);scrollTo(0,start+(target-start)*e);if(p<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)})''', {'target': target})

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge', headless=True)
    for device, viewport in [('desktop', {'width':1440,'height':900}), ('mobile', {'width':390,'height':844})]:
        for document, route in [('portfolio','/?lang=fr'),('cv','/cv.html?lang=fr')]:
            name = f'{device}-{document}'
            dest = OUT / f'{name}.webm'
            if dest.exists():
                raise FileExistsError(f'Refusing to overwrite {dest}')
            context = browser.new_context(viewport=viewport, device_scale_factor=1, reduced_motion='reduce', record_video_dir=str(OUT/'raw'), record_video_size=viewport)
            page = context.new_page()
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            response = page.goto(BASE+route, wait_until='load', timeout=60000)
            assert response.status == 200
            page.evaluate('document.fonts.ready')
            # Load actual offscreen images before recording their chapters.
            page.locator('img').evaluate_all('(els)=>els.forEach(el=>el.loading="eager")')
            page.evaluate('Promise.all(Array.from(document.images).map(im=>im.decode().catch(()=>{})))')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), name
            start = page.evaluate('performance.now()')
            markers=[]
            def mark(label):
                markers.append({'label':label,'secondsFromReady':round((page.evaluate('performance.now()')-start)/1000,3)})
            mark('intro'); hold(page,1800)
            page.screenshot(path=str(OUT/f'{name}-top.png'))
            if document=='portfolio':
                for section in ['projects','about','skills','resources','contact']:
                    mark(section); move(page, f'#{section}'); hold(page,1700)
                    if section=='projects':
                        for project in ['k1','archi','dataset','sovereign','asu','vigie']:
                            button = page.locator(f'[data-project="{project}"]').first
                            if not button.count(): continue
                            button.scroll_into_view_if_needed()
                            mark('project-'+project)
                            button.click()
                            dialog=page.locator('dialog[open]')
                            dialog.wait_for(state='visible')
                            dialog.locator('img').evaluate_all('(els)=>els.forEach(el=>el.loading="eager")')
                            page.evaluate('Promise.all(Array.from(document.querySelectorAll("dialog img")).map(im=>im.decode().catch(()=>{})))')
                            hold(page,1400)
                            if project in ['k1','archi','dataset']:
                                page.screenshot(path=str(OUT/f'{device}-{project}.png'))
                            # Record the whole project sheet, including galleries and limits.
                            page.evaluate('''()=>new Promise(resolve=>{const el=document.querySelector('dialog[open]'),max=el.scrollHeight-el.clientHeight,t0=performance.now();function tick(now){let p=Math.min(1,(now-t0)/3000);el.scrollTop=max*p;if(p<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)})''')
                            hold(page,700)
                            page.keyboard.press('Escape')
                page.screenshot(path=str(OUT/f'{name}-contact.png'))
            else:
                # Traverse the full online CV with overlapping viewport stops.
                total=page.evaluate('document.documentElement.scrollHeight-innerHeight')
                step=max(300,int(viewport['height']*.7))
                for y in range(step,int(total)+step,step):
                    mark('cv-'+str(min(y,int(total))))
                    page.evaluate('(y)=>scrollTo({top:y,behavior:"smooth"})',min(y,total))
                    hold(page,1800)
                page.screenshot(path=str(OUT/f'{name}-bottom.png'))
                move(page);hold(page,1000)
            mark('end')
            video=page.video
            record={'id':name,'url':BASE+route,'file':f'captures/{name}.webm','viewport':viewport,'markers':markers,'pageErrors':errors,'videoIncludesInitialLoad':True,'note':'Marker times relative to ready state, not exact encoded-video timestamps.'}
            context.close()
            video.save_as(str(dest))
            video.delete()
            manifest['recordings'].append(record)
            (OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
            print(name, dest.stat().st_size, 'bytes',len(markers),'markers',flush=True)
    browser.close()
print('Capture complete.',flush=True)
