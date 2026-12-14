"""Take review screenshots of the locally served site, with no external deliveries."""
import argparse
import json
import sys
from pathlib import Path
from urllib.parse import urlsplit
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'analysis/scripts/.deps'))
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

cli = argparse.ArgumentParser()
cli.add_argument('--base',default='http://127.0.0.1:4174')
cli.add_argument('--out',default='docs/showroom')
cli.add_argument('--widths',nargs='+',type=int,default=[1440,390,1366,360,1024,768,1920])
cli.add_argument('--full',action='store_true')
args=cli.parse_args()
out=ROOT / args.out
base=args.base
assert urlsplit(base).hostname in {'localhost','127.0.0.1'}
out.mkdir(exist_ok=True,parents=True)
errors=[]
records=[]
heights={1920:1080,1440:900,1366:768,1024:920,768:1024,390:844,360:800}

def capture(name, full=False):
    page.evaluate("""async () => {
        await document.fonts.ready;
        for (const i of document.images) i.loading='eager';
        await Promise.all(Array.from(document.images, i => i.decode().catch(()=>{})));
    }""")
    page.wait_for_timeout(120)
    result=page.evaluate("""() => ({
         overflow: document.documentElement.scrollWidth-innerWidth,
         badImages: [...document.images].filter(i=>!i.naturalWidth).map(i=>i.src),
         title: document.title
    })""")
    result.update(name=name,width=width)
    if result['overflow']>1 or result['badImages']: errors.append(result)
    records.append(result)
    page.screenshot(path=str(out/f'{width}-{name}.jpg'),quality=91,full_page=full,animations='disabled')

def go(path):
    page.goto(base+path,wait_until='load')
    page.locator('main h1').first.wait_for()
    page.evaluate('window.scrollTo(0,0)')

def sheet(name,labels):
    items=[out/f'{width}-{n}.jpg' for n in labels]
    frame=480 if width>740 else width
    cols=3 if width<=740 else 2
    height=round(heights[width]*frame/width)
    board=Image.new('RGB',(cols*frame, (height+22)*((len(items)+cols-1)//cols)),'#dadde3')
    draw=ImageDraw.Draw(board)
    for idx,file in enumerate(items):
        with Image.open(file) as im:
            im.thumbnail((frame-3,height),Image.Resampling.LANCZOS)
            x=(idx%cols)*frame
            y=(idx//cols)*(height+22)
            draw.text((x+3,y+3),file.stem,fill='#111111')
            board.paste(im,(x,y+21))
    board.save(out/f'{width}-{name}.jpg', quality=90)

with sync_playwright() as driver:
    browser=driver.chromium.launch()
    for width in args.widths:
        page=browser.new_page(viewport={'width':width,'height':heights[width]},reduced_motion='reduce',
                              color_scheme='light',has_touch=width<=1024)
        page.set_default_timeout(14000)
        page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort())
        page.on('pageerror', lambda e: errors.append([width,page.url,str(e)]))
        page.on('console', lambda m: errors.append([width,page.url,m.text]) if m.type=='error' else None)
        go('/')
        capture('home')
        if args.full and width in [1440,390]:
            capture('homepage',True)
            page.get_by_label('Next slide').click()
            capture('video-wall')
            page.get_by_label('Next slide').click()
            capture('letters')
        if width<=1160:
            page.get_by_label('Open menu',exact=True).click()
            page.locator('summary').first.click()
        else:
            page.locator('.desktop-nav > button').first.click()
        capture('menu')
        page.keyboard.press('Escape')
        page.get_by_label('Search products',exact=True).click()
        page.get_by_label('Search products and categories').fill('acrylic')
        capture('search')
        page.keyboard.press('Escape')
        for name,path in [('category','/category/led-video-wall'),('product','/product/led-running-display'),
                          ('quote','/contact?product=led-running-display'),('contact','/contact')]:
            go(path)
            capture(name)
            if args.full and width in [1440,390]:
                capture(name+'-full',True)
        sheet('pages',['home','menu','search','category','product','quote','contact'])
        if args.full and width in [1440,390]:
            for name,path in [('about','/about'),('simulator','/simulator'),('categories','/categories'),
                              ('videos','/videos'),('basket','/quote'),('gallery','/#gallery')]:
                if name=='gallery':
                    page.goto(base+'/')
                    page.locator('#gallery').evaluate('el=>el.scrollIntoView()')
                else: go(path)
                capture(name)
            sheet('more',['about','simulator','categories','videos','basket','gallery'])
        page.close()
        print('Captured',width,'errors',len(errors),flush=True)
    browser.close()

(out/'checks.json').write_text(json.dumps({'records':records,'errors':errors},indent=2),encoding='utf-8')
print('Screenshots:',len(records),'Errors:',len(errors),json.dumps(errors[:5]))
if errors: sys.exit(1)