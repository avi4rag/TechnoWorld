"""Capture every generated page in both themes and check the responsive layouts."""
import argparse
import asyncio
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "analysis/scripts/.deps"))
from playwright.async_api import async_playwright


async def audit(base, fast=False, resume=False):
    out = ROOT / "docs/screenshots"
    out.mkdir(parents=True, exist_ok=True)
    routes = ["/" + p.parent.relative_to(ROOT / "dist").as_posix().strip(".") for p in (ROOT / "dist").rglob("index.html")]
    representatives = [u for u in routes if not u.startswith(("/category/", "/product/"))]
    representatives += [next(u for u in routes if u.startswith(prefix)) for prefix in ["/category/", "/product/"]]
    prior = json.loads((out/"checks.json").read_text()) if resume else {"checks":[]}
    complete = {(r["width"],r["theme"],r["path"]) for r in prior["checks"] if r["path"] != "/" and (not r["capture"] or (out/r["capture"]).exists()) and not r["broken"] and r["overflow"]<=1 and r["theme"] in ("light","dark")}
    errors = []
    summaries = [r for r in prior["checks"] if (r["width"],r["theme"],r["path"]) in complete]
    async with async_playwright() as runner:
        browser = await runner.chromium.launch(headless=True)
        work = asyncio.Queue()
        for width in [390,1440]:
            for theme in ["light","dark"]:
                for url in (representatives if fast else routes):
                    if (width,theme,url) not in complete: work.put_nowait((width,theme,url,True))
        for width in [360,768,1024,1366,1920]:
            for url in representatives:
                if (width,"light",url) not in complete: work.put_nowait((width,"light",url,False))
        async def worker():
            context = await browser.new_context(reduced_motion="reduce", device_scale_factor=1)
            page = await context.new_page()
            # Set the preference on this origin before each navigation. Stacking init
            # scripts would leave the final value dependent on their execution order.
            await page.goto(base, wait_until="domcontentloaded", timeout=90000)
            page.on("pageerror", lambda e: errors.append([page.url,"exception",str(e)]))
            page.on("console", lambda msg: errors.append([page.url,"console",msg.text]) if msg.type=="error" else None)
            while not work.empty():
                width,theme,url,capture = work.get_nowait()
                folder=out/(str(width)+"-"+theme)
                folder.mkdir(exist_ok=True)
                image=folder/((url.strip("/") or "home").replace("/","--")+".jpg")
                try:
                    await page.set_viewport_size({"width":width,"height":844 if width<768 else 960})
                    await page.evaluate("choice => localStorage.setItem('tw-theme', choice)", theme)
                    await page.goto(base+url,wait_until="networkidle",timeout=90000)
                    await page.locator("h1").first.wait_for(timeout=30000)
                    state=await page.evaluate("""async () => {
                      for (const i of document.images) i.loading='eager';
                      await Promise.all([...document.images].map(i=>i.decode().catch(()=>null)));
                      return {title:document.title, heading:document.querySelector('h1')?.textContent,
                        theme:document.documentElement.dataset.theme,
                        overflow:document.documentElement.scrollWidth-innerWidth,
                        broken:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src)};
                    }""")
                    if state["broken"] or state["overflow"]>1 or state["theme"]!=theme:
                        errors.append([url,width,theme,state])
                    if capture:
                        await page.screenshot(path=str(image),full_page=True,type="jpeg",quality=65,animations="disabled",timeout=60000)
                    summaries.append({"path":url,"width":width,"theme":theme,"capture":image.relative_to(out).as_posix() if capture else None,**state})
                except Exception as error:
                    errors.append([url,width,theme,str(error)])
                if len(summaries)%50==0: print("Checked",len(summaries),flush=True)
                work.task_done()
            await context.close()
        await asyncio.gather(*(worker() for _ in range(1 if resume else 4)))
        await browser.close()
    (out/("checks-templates.json" if fast else "checks.json")).write_text(json.dumps({"checks":summaries,"errors":errors},indent=2),encoding="utf-8")
    print("Checks",len(summaries),"Errors",len(errors),flush=True)
    if errors:
        print(json.dumps(errors[:8],ensure_ascii=True))
        sys.exit(1)


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--base",default="http://127.0.0.1:4173")
    parser.add_argument("--representative",action="store_true")
    parser.add_argument("--resume",action="store_true")
    args=parser.parse_args()
    asyncio.run(audit(args.base,args.representative,args.resume))