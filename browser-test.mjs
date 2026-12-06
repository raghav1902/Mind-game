import {spawn} from 'node:child_process';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {once} from 'node:events';

const origin = 'http://localhost:4173';
const profile = await mkdtemp(path.join(tmpdir(), 'mindfinity-qa-'));
const chrome = spawn(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new','--disable-gpu','--disable-background-networking','--no-first-run',
  '--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'
], {windowsHide:true,stdio:['ignore','ignore','pipe']});
const timeout = setTimeout(()=>{chrome.kill();process.exit(1)},45000);
let socket;
try {
  const endpoint = await new Promise((resolve,reject)=>{
    let log='';
    chrome.stderr.on('data',chunk=>{log+=chunk;const m=log.match(/DevTools listening on (ws:\/\/[^\s]+)/);if(m)resolve(new URL(m[1]))});
    chrome.once('exit',code=>reject(Error('Chrome exited: '+code)));chrome.once('error',reject);
  });
  const tabs=await (await fetch('http://'+endpoint.host+'/json/list')).json();
  socket=new WebSocket(tabs.find(tab=>tab.type==='page').webSocketDebuggerUrl);
  await once(socket,'open');
  let serial=0;const pending=new Map(),errors=[];
  socket.addEventListener('message',event=>{
    const msg=JSON.parse(event.data);
    if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails.text);
    const req=pending.get(msg.id);if(!req)return;
    pending.delete(msg.id);if(msg.error)req.reject(Error(msg.error.message));else req.resolve(msg.result);
  });
  function send(method,params={}) {
    const id=++serial;return new Promise((resolve,reject)=>{pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}))});
  }
  async function evaluate(expression) {
    const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  }
  async function until(test) {
    for(let i=0;i<100;i++){if(await evaluate(test))return;await new Promise(r=>setTimeout(r,75))}
    throw Error('Timed out waiting for '+test+' — '+await evaluate('document.body.innerText.slice(-900)'));
  }
  async function click(action){await evaluate('document.querySelector('+JSON.stringify('[data-act="'+action+'"]')+').click()')}
  await send('Runtime.enable');await send('Page.enable');await send('Network.enable');
  await send('Page.navigate',{url:origin});await until("document.querySelector('#onboardWizard')!==null");
  await evaluate("navigator.serviceWorker.ready.then(()=>true)");await until('!!navigator.serviceWorker.controller');
  await send('Emulation.setDeviceMetricsOverride',{width:360,height:780,mobile:true,deviceScaleFactor:1});
  assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  assert(await evaluate('getComputedStyle(document.querySelector("nav.tabBar")).display==="none"'));
  await evaluate("(()=>{const el=document.querySelector('#playerName');el.value='Player';el.dispatchEvent(new Event('input',{bubbles:true}));})()");
  await click('onbNext');await until("document.querySelector('#playerProfession')!==null");
  await evaluate("(()=>{const el=document.querySelector('#playerProfession');el.value='Student';el.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await click('onbNext');await until("document.querySelector('#experience')!==null");
  await evaluate("(()=>{const el=document.querySelector('#experience');el.value='Beginner';el.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await click('onbNext');await click('onbFinish');
  await until("document.querySelector('#onboardCelebrate')!==null");
  await click('onbEnterHub');
  await until("document.querySelectorAll('.modeCard').length===3");
  await until("document.querySelector('#appTour')!==null");
  for(const width of [320,768]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:700,mobile:true,deviceScaleFactor:1});
    for(const [i,selector] of ['.heroCopy [data-act=continue]','.heroCopy [data-act=expert]','.modeCard[data-act=practice]','nav [data-act=achievements]'].entries()){
      if(i)await click('tourNext');
      await until("(()=>{const r=document.querySelector('#tourRing').getBoundingClientRect(),t=document.querySelector("+JSON.stringify(selector)+").getBoundingClientRect(),c=document.querySelector('#appTour').getBoundingClientRect();return Math.abs(r.top-t.top+3)<1&&Math.abs(r.left-t.left+3)<1&&c.top>=0&&c.bottom<=innerHeight+1&&(c.bottom<=t.top||c.top>=t.bottom)})()");
    }
    for(let i=0;i<3;i++)await click('tourPrev');
  }
  await click('tourFinish');
  for (const width of [320,375,650,768,1024,1440]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:800,mobile:false,deviceScaleFactor:1});
    for(const page of ['home','worlds','practice','endless','daily','settings','achievements']){
      if(['practice','endless','daily'].includes(page))await click('home');
      await click(page);
      assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'),page+' overflow at '+width);
      if(page==='settings'){
        for(const sub of ['profile','preferences','gameplay','notifications','accessibility','privacy','help','about']){
          await click('setSub:'+sub);
          assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'),'settings:'+sub+' overflow at '+width);
          await click('settingsBack');
        }
      }
    }
    await click('home');
    await click('expert');if(await evaluate('document.querySelector("dialog").open'))await click('resume');
    assert(await evaluate("document.querySelector('.pageTitle').textContent==='Expert cross sums'"));
    assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'),'expert overflow at '+width);
    await click('home');
  }
  await send('Emulation.setDeviceMetricsOverride',{width:360,height:780,mobile:true,deviceScaleFactor:1});
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:700,mobile:true,deviceScaleFactor:1});
  await click('practice');
  await evaluate("const category=document.querySelector('#category');category.value='3';category.dispatchEvent(new Event('change',{bubbles:true}))");
  await evaluate("const mechanic=document.querySelector('#mechanic');mechanic.value='1';mechanic.dispatchEvent(new Event('change',{bubbles:true}))");
  await click('difficulty:3');await click('guided:0');await click('begin');
  if(await evaluate('document.querySelector("dialog").open'))await click('resume');
  assert(await evaluate("document.querySelectorAll('.logicClues li').length>=2"));
  assert(await evaluate("[...document.querySelectorAll('.wordBoard .tile')].every(el=>el.scrollWidth<=el.clientWidth+1 && el.scrollHeight<=el.clientHeight+1 && parseFloat(getComputedStyle(el).fontSize)>=16)"));
  assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  await click('home');
  await click('continue');await until("document.querySelector('dialog[open]')!==null");
  await click('example:3');assert.match(await evaluate('document.querySelector("#demoFeedback").textContent'),/Count/);
  await click('example:4');assert.match(await evaluate('document.querySelector("#demoFeedback").textContent'),/Correct/);
  await click('tutorialStart');
  for(const [width,height] of [[360,800],[412,915],[740,360]]){
    await send('Emulation.setDeviceMetricsOverride',{width,height,mobile:true,deviceScaleFactor:1});
    const layout=await evaluate("(()=>{const box=s=>document.querySelector(s).getBoundingClientRect();const stage=box('.boardStage'),title=box('.hud h1'),board=box('.boardViewport'),dock=box('.gameDock');return {top:title.top-stage.top,bottom:stage.bottom-board.bottom,overlap:board.bottom-dock.top,overflow:document.documentElement.scrollWidth-innerWidth}})()");
    assert(layout.overflow<=1 && layout.overlap<=1,JSON.stringify(layout));
    if(height>width)assert(layout.top<0 && layout.bottom>0,JSON.stringify(layout));
    console.log('Level 1 '+width+'x'+height,layout);
  }
  await click('rules');assert.match(await evaluate('document.querySelector("dialog").innerText'),/three stars/);
  await click('resume');await click('hint');assert.match(await evaluate('document.querySelector(".hintBox").innerText'),/change from|equal jumps/);
  const answer=await evaluate("fetch('./campaign.json').then(r=>r.json()).then(c=>c[0].puzzle.answer[0])");
  await evaluate("[...document.querySelectorAll('.choice')].find(el=>el.textContent==="+JSON.stringify(answer)+").click()");
  await until("document.querySelector('dialog[open]')?.textContent.includes('Puzzle complete!')");
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('mindfinity.v1')).stars[1]"),2);
  assert.match(await evaluate('document.querySelector("dialog").innerText'),/1-day streak/);
  for(const [width,height] of [[320,568],[740,360]]){
    await send('Emulation.setDeviceMetricsOverride',{width,height,mobile:true,deviceScaleFactor:1});
    assert(await evaluate("(()=>{const el=document.querySelector('dialog [data-act=next]'),r=el.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()"));
  }
  await click('next');await until("document.querySelector('.topTitle')?.textContent.includes('Level 2')");
  await click('worlds');
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:568,mobile:true,deviceScaleFactor:1});
  const mapPlay=await evaluate("document.querySelector('.mapPlay').textContent");
  assert.match(mapPlay,/Play Level 2/);
  assert(await evaluate("document.querySelectorAll('.levels button').length===20 && document.querySelector('.completedCell .lvlStars') && document.querySelector('.levels .current .ico')!==null"));
  assert(await evaluate("getComputedStyle(document.querySelector('.levels')).gridTemplateColumns.split(' ').length===5 && document.documentElement.scrollWidth<=innerWidth"));
  await click('mapNext');
  assert.equal(await evaluate("document.querySelector('.mapPaging h2').textContent"),'Levels 21–40');
  await click('mapPrev');
  async function selectMap(id,value){
    await evaluate(`{const el=document.getElementById('${id}');el.value='${value}';el.dispatchEvent(new Event('change',{bubbles:true}))}`);
  }
  await selectMap('mapMechanic',2);
  assert(await evaluate("[...document.querySelectorAll('.levels button')].every(el=>el.title==='Target Trail') && document.querySelector('.levels button')!==null"));
  assert.equal(await evaluate("document.querySelector('.mapPlay').textContent"),mapPlay);
  await selectMap('mapWorld',1);
  assert.match(await evaluate("document.querySelector('.mapLock').textContent"),/Complete Level 100/);
  assert(await evaluate("document.querySelectorAll('.levels button:disabled').length===20 && document.querySelector('#mapMechanic').value==='-1'"));
  await evaluate("document.querySelector('.mapPlay').click()");
  await until("document.querySelector('.topTitle')?.textContent==='Level 2'");
  await click('worlds');await click('home');
  assert(await evaluate("document.querySelectorAll('.streakStrip li').length===7 && document.querySelectorAll('.streakStrip .hit').length===1"));
  for (const [title, category, mechanic] of [['Missing Numbers',0,0],['Target Trail',0,2],['Domino Trail',6,0]]) {
    await click('practice');
    for (const [id,value] of [['category',category],['mechanic',mechanic]]) {
      await evaluate(`{const select=document.getElementById('${id}');select.value='${value}';select.dispatchEvent(new Event('change',{bubbles:true}))}`);
    }
    await click('guided:0');await click('begin');
    if(await evaluate('document.querySelector("dialog").open'))await click('resume');
    assert.equal(await evaluate("document.querySelector('.hud h1').textContent"),title);
    for (const [width,height] of [[320,568],[390,844],[412,915]]) {
      await send('Emulation.setDeviceMetricsOverride',{width,height,mobile:true,deviceScaleFactor:1});
      assert(await evaluate(`(() => {
        const board=document.querySelector('.boardPanel').getBoundingClientRect();
        const dock=document.querySelector('.gameDock').getBoundingClientRect();
        const tiles=document.querySelector('.boardViewport').getBoundingClientRect();
        const header=document.querySelector('header').getBoundingClientRect();
        const title=document.querySelector('.hud h1').getBoundingClientRect();
        return title.top-header.bottom<65 && Math.abs((tiles.top+tiles.bottom)/2-innerHeight/2)<innerHeight*.2 &&
          dock.bottom<=innerHeight && innerHeight-dock.bottom<30 && dock.top-board.bottom <= 12 && dock.top>=board.bottom &&
          document.querySelector('.feedbackSlot').getBoundingClientRect().height===0;
      })()`),title+' board-to-controls gap at '+width);
    }
    await click('hint');
    if(title==='Missing Numbers'){
      assert.equal(await evaluate("document.querySelectorAll('.jumpEndpoint').length"),2);
      assert.match(await evaluate("document.querySelector('.blankProgress').textContent"),/Blank 1 of/);
      assert.equal(await evaluate("document.querySelectorAll('.jumpArrow').length"),await evaluate("document.querySelectorAll('.puzzleBoard .tile').length-1"));
    }
    await send('Emulation.setDeviceMetricsOverride',{width:320,height:568,mobile:true,deviceScaleFactor:1});
    assert(await evaluate(`(() => {
      const hint=document.querySelector('.hintBox'),slot=hint.parentElement;
      return slot.scrollHeight<=slot.clientHeight+1 && hint.getBoundingClientRect().bottom<=document.querySelector('.boardTools').getBoundingClientRect().top;
    })()`),title+' hint clipping');
    await click('home');
  }
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  const tap=await evaluate("(()=>{const r=document.querySelector('nav [data-act=achievements]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[tap]});
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await until("document.querySelector('h1').textContent==='Progress'");
  const tree=await send('Accessibility.getFullAXTree');
  assert(tree.nodes.some(n=>n.role.value==='progressbar' && n.name.value==='First Step progress'));
  assert.match(await evaluate('document.querySelector("main").innerText'),/Reward collected/);
  await click('settings');
  await until("document.querySelectorAll('.setRow').length===8");
  await click('setSub:preferences');
  await until("document.querySelectorAll('.themeCard').length===5");
  await click('appearance:dark');
  await until("document.body.classList.contains('theme-midnight')");
  await click('appearance:light');
  await until("!document.body.classList.contains('theme-midnight')");
  await click('settingsBack');
  await click('setSub:help');
  await click('support:bug');
  await until("document.querySelector('#fbDiag')!==null");
  assert.equal(await evaluate("document.querySelector('#fbDiag').checked"),false);
  await click('resume');
  await click('home');
  await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await send('Page.reload');await until("document.querySelector('[data-act=continue]')?.textContent.includes('Continue playing')");
  await click('continue');await until("document.querySelector('.topTitle')?.textContent.includes('Level 2')");
  assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  assert.deepEqual(errors,[]);console.log('Chrome passed onboarding, rules, hint, scoring, mobile-width layout and offline reload into level 2.');
} finally {clearTimeout(timeout);socket?.close();chrome.kill()}







