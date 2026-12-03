import sys,asyncio
from playwright.async_api import async_playwright
async def main(html,out,w,h):
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':w,'height':h})
        import os
        await pg.goto('file://'+os.path.abspath(html))
        await pg.wait_for_timeout(300);await pg.screenshot(path=out,omit_background=True);await b.close()
if __name__=='__main__':asyncio.run(main(sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])))
