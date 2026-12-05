const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({serviceWorkers:'block'});
  await page.route('**/app.js',async route=>{
    const original=await route.fetch();
    await route.fulfill({response:original,body:await original.text()+'\nexport {startGame,finish};'});
  });
  await page.goto('http://localhost:4173');
  for(const [width,height] of [[280,653],[320,568],[390,844],[412,915],[740,360],[768,1024]]){
   await page.setViewportSize({width,height});
   const report=await page.evaluate(async()=>{
    const {startGame,finish}=await import('/app.js'),levels=await (await fetch('/campaign.json')).json();
    const issues=[];
    for(const item of levels){
     startGame('adventure',item);
     document.querySelector('dialog[open]')?.close();
     const board=document.querySelector('.boardViewport');
     const clipped=[...document.querySelectorAll('.tile,.choice,.lead,.boardTools button,.hud,.answerPrompt,.target')].find(el=>el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2);
     if(document.documentElement.scrollWidth>innerWidth+1||board&&board.scrollWidth>board.clientWidth+1||clipped)issues.push([item.id,item.puzzle.title,clipped?.textContent]);
     finish();
     const dialog=document.querySelector('dialog[open]');
     dialog.querySelector('details').open=true;
     const buttons=[...dialog.querySelectorAll('.actions button')];
     for(const button of buttons){
       const rect=button.getBoundingClientRect();
       const range=document.createRange();range.selectNodeContents(button);
       const text=range.getBoundingClientRect();
       if(text.left<rect.left-1||text.right>rect.right+1||rect.bottom>innerHeight+1||rect.left<0||rect.right>innerWidth+1){
         issues.push([item.id,'completion',button.textContent]);break;
       }
     }
    }
    return {count:levels.length,issues};
   });
   console.log(width+'x'+height, report.count,'levels,',report.issues.length,'issues',JSON.stringify(report.issues.slice(0,10)));
   assert.equal(report.issues.length,0);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});

