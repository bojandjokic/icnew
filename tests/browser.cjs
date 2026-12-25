/* Browser smoke: real HTML, Canvas2D, clicks, storage and title artwork.
   Run after installing Playwright and Chromium. No audio is played. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.txt':'text/plain; charset=utf-8','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;const errors=[];
 try{
  browser=await chromium.launch({headless:true,args:['--mute-audio']});
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  page.on('pageerror',err=>errors.push(err.message));
  await page.route('**/assets/audio/**',route=>route.fulfill({status:204,body:''}));
  await page.addInitScript(()=>{localStorage.ironMenuMusic='off';localStorage.ironSound='off';localStorage.ironLanguage='en';});
  await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.getElementById('menu')?.style.backgroundImage.includes('blob:'),{},{timeout:30000});
  await page.waitForFunction(()=>art.naturalWidth>0&&detail.naturalWidth>0&&rural.naturalWidth>0&&window.LivingRemastered?.ready()&&window.LivingGoods?.ready());
  await page.evaluate(()=>{
   for(const scale of [.76,.78,1])for(const slope of [0,Math.SQRT1_2,-Math.SQRT1_2]){
    const car={moving:true,d:14*scale,pos:[14*scale,0]}
    let contact
    for(let d=1;d<=14;d+=.25){
     const phase=9*teamPace(car,[d*scale,0],scale)
     const [x,y,lift]=hoofStep(phase,slope)
     const px=slope?d*Math.SQRT1_2+.86*x:d+x
     const py=d*slope/2+.19*slope*x+y
     contact??=[px,py]
     if(lift||Math.hypot(px-contact[0],py-contact[1])>1e-6)throw Error('Sliding hoof during stance')
    }
   }
  })
  const directions=await page.evaluate(()=>{
   const original=g,oldCtx=ctx,pad=document.createElement('canvas')
   pad.width=160;pad.height=140
   try{
    g=ctx=pad.getContext('2d')
    const frames=new Set()
    for(const merchant of [false,true])for(let i=0;i<8;i++){
     const angle=i*Math.PI/4,end=[60*Math.cos(angle),30*Math.sin(angle)]
     const heading=wagonHeading([0,0],end)
     if(wagonSector(heading)!==i||wagonSector(walkingPoint([[0,0],end],.5,true).heading)!==(i+4)%8)throw Error('Wrong wagon direction '+i)
     for(const d of [0,5]){
      g.clearRect(0,0,160,140)
      wagon(80,88,1,wagonPace(d),1,true,merchant,heading)
      frames.add(pad.toDataURL())
     }
    }
    return frames.size
   }finally{g=original;ctx=oldCtx}
  })
  assert.equal(directions,32,'Each wagon type, direction and stride should render distinctly')
  await page.locator('#menu button').filter({hasText:/Free play|Slobodna igra/i}).first().click();
  await page.waitForFunction(()=>document.getElementById('menu').hidden===true);
  await page.evaluate(()=>{
   v=0;
   const farm=[1,1,11,0],market=[-1,1,6,0];
   yard(farm).mode=2;s.build.push(farm,market);workforce();peopleRoll();tick98();inspect(s.build.indexOf(farm));
  });
  await page.getByRole('button',{name:'Rest pasture',exact:true}).click();
  assert.equal(await page.evaluate(()=>yard(s.build.find(b=>b[2]===11)).lkRest),true);
  await page.getByRole('button',{name:'Resume husbandry',exact:true}).click();
  assert.equal(await page.evaluate(()=>yard(s.build.find(b=>b[2]===11)).lkRest),false);
  await page.evaluate(()=>{s.r[21]=5;s.r[5]=100;openTab(1);});
  const market=page.locator('.lk-market-row').first();
  await market.getByRole('button',{name:/Sell/}).click();
  assert.equal(await page.evaluate(()=>s.r[21]),4,'one milk sold');
  await market.getByRole('button',{name:/Buy/}).click();
  assert.equal(await page.evaluate(()=>s.r[21]),5,'one milk bought');
  await page.evaluate(()=>{const farm=s.build.find(b=>b[2]===11);yard(farm).lkPasture=57;saveSlot(1,false);yard(farm).lkPasture=9;saveSlot(1,true);v=0;});
  assert.equal(await page.evaluate(()=>yard(s.build.find(b=>b[2]===11)).lkPasture),57);
  await page.evaluate(()=>{s.world.low=true;});
  await page.waitForTimeout(350);
  await page.evaluate(()=>{s.world.low=false;});
  await page.waitForTimeout(350);
  assert.ok(await page.evaluate(()=>LivingRemastered.stats().buildings>0&&LivingRemastered.stats().terrain>0&&LivingRemastered.stats().assets===7), "Remaster actually rendered in browser");
  assert.ok(await page.evaluate(()=>{const a=s.build[0],b=s.build.find(b=>b[2]===11);const path=lane(a,b);return !path.blocked&&LivingNavigation.noCross(path)&&JSON.stringify(path)===JSON.stringify(route98(a,b))&&LivingGoods.stats().sprites===16;}),"Shared safe route and goods atlas in browser");
  assert.deepEqual(errors,[],'No uncaught browser errors');
  console.log('PASS: real browser menu, title, farm and market controls, save restore, HD and performance rendering');
  if(process.env.IC2_SCREENSHOT)await page.screenshot({path:process.env.IC2_SCREENSHOT});
 }finally{if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
