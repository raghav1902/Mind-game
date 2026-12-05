const { firefox, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');

async function verify(engine) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({viewport:{width:320,height:760},hasTouch:true});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto('http://localhost:4173/');
    await page.getByRole('button',{name:'Start Level 1'}).tap();
    await page.getByRole('button',{name:'4',exact:true}).tap();
    await page.getByText(/Correct\. 2 \+ 2/).waitFor();
    await page.getByRole('button',{name:'Play puzzle'}).tap();
    const answer=await page.evaluate(async()=>(await (await fetch('./campaign.json')).json())[0].puzzle.answer[0]);
    await page.getByRole('button',{name:answer,exact:true}).tap();
    await page.getByText(/1-day streak · Today complete/).waitFor();
    await page.getByRole('button',{name:'World map'}).tap();
    await page.getByRole('button',{name:'Achievements',exact:true}).tap();
    const badge=page.getByRole('progressbar',{name:'First Step progress'});
    assert.equal(await badge.getAttribute('value'),'1');
    await page.getByRole('button',{name:'Mindfinity home'}).tap();
    await page.reload();
    await page.getByRole('heading',{name:'1-day streak'}).waitFor();
    for(const width of [320,768,1440]){
      await page.setViewportSize({width,height:800});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      assert.equal(await page.locator('.streakStrip li').count(),7);
    }
    assert.deepEqual(errors,[]);
    console.log(engine.name()+' passed touch onboarding, campaign completion, streak persistence, achievement progress and responsive home.');
  } finally { await browser.close(); }
}
(async()=>{for(const engine of [firefox,webkit])await verify(engine)})().catch(error=>{console.error(error);process.exitCode=1});

