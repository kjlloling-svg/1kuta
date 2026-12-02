import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {themeTestServer} from './theme-test-server.mjs';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.KUTA_PLAYWRIGHT_PATH || 'C:/Users/KurtJohn/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const out='verification/home-about';
fs.mkdirSync(out,{recursive:true});
const server=await themeTestServer();
const {sqlite}=await import('./local-database.mjs');
const programIds=sqlite.prepare('SELECT id FROM programs ORDER BY id').all();
const authorId=sqlite.prepare('SELECT id FROM authors LIMIT 1').get().id;
for(let i=0;i<5;i++) {
  const id=Number(sqlite.prepare("INSERT INTO research_papers(slug,title,year,program_id,abstract,status,keywords) VALUES(?,?,?,?,?,'verified',?)").run(
    'home-layout-'+i,
    i%2?'A short paper title':'Research into campus learning outcomes '+('Verylongunbrokenresearchtitle'.repeat(8)),
    2020+i,programIds[i%programIds.length].id,
    i%2?'A concise abstract.':'An extensive abstract for a varied card. '.repeat(30),
    i%2?'[]':'["Campus research","Study outcomes","Learning"]',
  ).lastInsertRowid);
  sqlite.prepare('INSERT INTO research_paper_authors(paper_id,author_id,position) VALUES(?,?,0)').run(id,authorId);
}

const closeTo=(actual,expected,message,tolerance=1)=>assert.ok(Math.abs(actual-expected)<=tolerance,`${message}: ${actual} versus ${expected}`);
const noOverflow=async(page,label)=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,label+' page overflow');
const rectangles=locator=>locator.evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};}));
const headerGeometry=page=>rectangles(page.locator('.site-header,.header-inner>.brand,.desktop-nav,.header-theme,.mobile-navigation').filter({visible:true}));
const uniformGrid=async(locator,label)=>{
  const cards=await rectangles(locator);
  assert.ok(cards.length>1,label+' is populated');
  for(const card of cards){closeTo(card.width,cards[0].width,label+' identical width');closeTo(card.height,cards[0].height,label+' identical height');}
  const rows=[];
  for(const card of cards){let row=rows.find(r=>Math.abs(r[0].y-card.y)<1);if(!row){row=[];rows.push(row);}row.push(card);}
  for(const row of rows)for(let i=1;i<row.length;i++)assert.ok(row[i].x>=row[i-1].right+7,label+' separated columns');
  for(let i=1;i<rows.length;i++)assert.ok(rows[i][0].y>=rows[i-1][0].bottom+7,label+' separated rows');
  return {columns:Math.max(...rows.map(r=>r.length)),width:cards[0].width,height:cards[0].height};
};
const axeCheck=async(page,selectors,label)=>{
  await page.addScriptTag({path:'node_modules/.design-audit-tools/node_modules/axe-core/axe.min.js'});
  const result=await page.evaluate(include=>axe.run({include},{runOnly:{type:'rule',values:['color-contrast','image-alt','link-name','button-name','heading-order','nested-interactive']}}),selectors);
  fs.writeFileSync(`${out}/axe-${label}.json`,JSON.stringify(result.violations,null,2));
  assert.deepEqual(result.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),[],label+' accessibility');
};
let browser;
const errors=[],matrix=[];
try {
  browser=await chromium.launch({channel:'chrome',headless:true});
  for(const width of [320,375,768,1024,1280,1440])for(const theme of ['light','dark']) {
    server.resetLimits();
    const context=await browser.newContext({viewport:{width,height:1000},colorScheme:theme,reducedMotion:'reduce'});
    await context.addInitScript(t=>localStorage.setItem('archive-theme',t),theme);
    const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
    await page.goto(server.base,{waitUntil:'load'});
    await page.locator('.research-learning').waitFor();
    assert.equal(await page.locator('h1').count(),1,'one homepage h1');
    assert.equal(await page.locator('.program-tile').count(),0,'old home program grid removed');
    assert.equal(await page.locator('.recent-section .paper-card').count(),3,'recent collection retained');
    const papers=await uniformGrid(page.locator('.recent-section .paper-card'),'recent paper grid');
    assert.ok(papers.columns<=2,'recent papers have spacious columns');
    if(width<=375){assert.equal(papers.columns,1);}
    const wrappers=await rectangles(page.locator('main>.section>.wrap,main>.kuta-welcome>.wrap,main>.purpose-band>.wrap'));
    assert.ok(wrappers.length>=5,'section containers found');
    for(const wrap of wrappers){closeTo(wrap.x,wrappers[0].x,'section left edges align');closeTo(wrap.width,wrappers[0].width,'section widths align');}
    const surfaces=await page.locator('.recent-section .paper-card').evaluateAll(es=>es.map(e=>({depth:getComputedStyle(e).boxShadow,glass:getComputedStyle(e).backdropFilter})));
    for(const surface of surfaces){assert.notEqual(surface.depth,'none','cards retain soft depth');assert.equal(surface.glass,'none','cards do not stack glass and soft depth');}
    await noOverflow(page,'home');
    const header=await headerGeometry(page);
    closeTo(header[0].height,width<1280?72:80,'header height preserved');
    await page.locator('.research-learning').screenshot({path:`${out}/home-learning-${width}-${theme}.png`});
    if(width===375||width===1440) {
      await page.screenshot({path:`${out}/home-${width}-${theme}.png`,fullPage:true});
      await axeCheck(page,['main'],`home-${width}-${theme}`);
      await context.addCookies([{name:server.cookie,value:server.sessions.public,url:server.base}]);
      await page.reload({waitUntil:'load'});
      assert.deepEqual(await headerGeometry(page),header,'header geometry preserved when signed in');
      if(width>=1280){await page.getByRole('button',{name:'Account menu',exact:true}).click();await page.getByRole('menuitem',{name:'Favorites',exact:true}).waitFor();await page.keyboard.press('Escape');}
      else {await page.getByRole('button',{name:'Menu',exact:true}).click();await page.locator('.mobile-user-account').getByRole('link',{name:'Favorites',exact:true}).waitFor();await page.keyboard.press('Escape');}
      await noOverflow(page,'signed-in home');
      await context.clearCookies();
    }
    // Exercise real browser animation with system motion enabled, then its accessible static mode.
    await page.emulateMedia({reducedMotion:'no-preference'});
    const track=page.locator('.marquee-track');
    await page.mouse.move(0,0);
    const start=await track.evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).m41);
    await page.waitForTimeout(160);
    const end=await track.evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).m41);
    assert.ok(end<start,'marquee moves right to left');
    assert.equal(await page.locator('.program-marquee button').count(),0);
    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await track.evaluate(e=>getComputedStyle(e).animationName),'none','reduced motion is static');
    assert.equal(await track.locator('ul[aria-hidden=true]').isVisible(),false);
    await noOverflow(page,'reduced-motion home');

    await page.goto(server.base+'/about',{waitUntil:'load'});
    assert.equal(await page.locator('.about-researchers>.about-person').count(),3,'researchers retained');
    assert.equal(await page.locator('.about-faculty,.about-leadership,#officials-title').count(),0,'faculty and campus officials removed');
    assert.equal(await page.locator('img[src*="/images/about/faculty/"]').count(),0,'no official portraits');
    const researchers=await uniformGrid(page.locator('.about-researchers>.about-person'),'researcher grid');
    await noOverflow(page,'about');
    await page.locator('#team').screenshot({path:`${out}/team-${width}-${theme}.png`});
    if(width===375||width===1440)await axeCheck(page,['#team'],`team-${width}-${theme}`);
    matrix.push({width,theme,paperColumns:papers.columns,researcherColumns:researchers.columns,passed:true});
    await context.close();console.log('PASS home and about team',width,theme);
  }
  assert.deepEqual(errors,[],'no browser errors');
  fs.writeFileSync(out+'/matrix.json',JSON.stringify(matrix,null,2));
  console.log('PASS 12 viewport/theme combinations: home layout, header state, marquee, contrast, and the About researcher grid with no faculty or campus officials.');
} finally {await browser?.close();await server.close();}
