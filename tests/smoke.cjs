/* Integration harness: native Canvas, real sprites, mocked HTML DOM and silent audio.
   Run with Node and @napi-rs/canvas installed. Browser UI still needs manual QA. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas,loadImage,Path2D,DOMMatrix}=require('@napi-rs/canvas');
const root=path.join(__dirname,'..'),ids=new Map(),timers=[];
function decorate(el,tag='div'){
 Object.assign(el,{tagName:tag.toUpperCase(),style:{},dataset:{},hidden:false,children:[],classList:{contains:()=>false,toggle(){},add(){},remove(){}},attributes:{},_html:'',textContent:'',value:'',scrollTop:0});
 el.append=el.appendChild=(...children)=>{el.children.push(...children);for(const child of children)if(child?.id)ids.set(child.id,child);return children[0];};
 el.setAttribute=(k,v)=>{el.attributes[k]=v;};el.getAttribute=k=>el.attributes[k];
 el.addEventListener=()=>{};el.removeEventListener=()=>{};el.remove=()=>{};el.focus=()=>{};el.scrollIntoView=()=>{};
 el.querySelectorAll=sel=>sel==='button'&&el.id==='languagePicker'?[element('button'),element('button')]:[];
 el.querySelector=sel=>sel.startsWith('#')?ids.get(sel.slice(1)):null;
 el.getBoundingClientRect=()=>({left:0,top:0,width:el.width||1280,height:el.height||800});
 el.insertAdjacentHTML=(_where,html)=>{for(const match of html.matchAll(/\bid=["']([^"']+)["']/g)){const id=match[1];if(!ids.has(id))make(id,html.slice(Math.max(0,match.index-10),match.index).includes('canvas')?'canvas':'div');}};
 Object.defineProperty(el,'innerHTML',{get:()=>el._html,set:html=>{el._html=String(html);el.children=[];el.insertAdjacentHTML('beforeend',el._html);}});
 el.showModal=()=>{el.open=true;};el.close=()=>{el.open=false;};
 return el;
}
function element(tag){return decorate(tag==='canvas'?createCanvas(300,150):{},tag);}
function make(id,tag='div'){const el=element(tag);el.id=id;ids.set(id,el);return el;}
const map=make('map','canvas');map.width=1280;map.height=800;make('mini','canvas').width=200;
for(const id of ['bar','panel','nav','note','menu','codeBox','codeForm','codeInput','codeMsg','codeTitle','codeOptions'])make(id);
ids.get('codeBox').hidden=true;
const localStorage={getItem(k){return this[k]??null},setItem(k,v){this[k]=String(v)},removeItem(k){delete this[k]}};
localStorage.ironMenuMusic='off';localStorage.ironSound='off';
const document={getElementById:id=>ids.get(id)||null,createElement:element,body:element('body'),documentElement:element('html'),addEventListener(){},createTreeWalker:()=>({nextNode:()=>null}),hidden:false,activeElement:null};
const fileNames=Array.from({length:13},(_,i)=>'assets/graphics/graphics-'+String(i+2).padStart(2,'0')+(i===7?'.png':'.webp'));
fileNames.push(...["buildings","nature","terrain","advanced","people","mill","bakery"].map(k=>"assets/graphics/remastered-"+k+".webp"));
fileNames.push("assets/graphics/remastered-goods.webp");
let imageIndex=0,loaded=[],onloads=[];
class Image{constructor(){
 const name=fileNames[imageIndex],image=loaded[imageIndex++];
 assert.ok(image,'Unexpected image constructor');
 Object.defineProperties(image,{naturalWidth:{get:()=>image.width},naturalHeight:{get:()=>image.height},src:{get:()=>name,set:file=>{assert.equal(file,name);if(image.onload)onloads.push(()=>image.onload());}}});return image;
}}
class Audio{constructor(){this.paused=true;this.readyState=0;}load(){}pause(){this.paused=true;}play(){this.paused=false;return Promise.resolve();}addEventListener(){}}
const sandbox={console,document,localStorage,Image,Audio,Path2D,DOMMatrix,innerWidth:1280,innerHeight:800,devicePixelRatio:1,performance,URL,Blob,Math,Date,JSON,Map,Set,WeakMap,fetch:async()=>{throw Error('network disabled in harness')},setTimeout:()=>0,clearTimeout(){},setInterval:fn=>{timers.push(fn);return 1;},clearInterval(){},requestAnimationFrame(){},cancelAnimationFrame(){},addEventListener(){},navigator:{},getComputedStyle:()=>({getPropertyValue:()=>''})};
sandbox.window=sandbox;sandbox.globalThis=sandbox;
(async()=>{
loaded=await Promise.all(fileNames.map(file=>loadImage(path.join(root,file))));
vm.createContext(sandbox);
function run(code){return vm.runInContext(code,sandbox,{timeout:30000});}
for(const name of ['game','living-kingdom','living-lighting','living-detail','living-visuals','living-remastered-atlas','living-remastered','living-navigation','living-goods-atlas','living-goods']){
 try{run(fs.readFileSync(path.join(root,'js',name+'.js'),'utf8'));}catch(e){console.error('Loading '+name);throw e;}
}
for(const cb of onloads)cb();
assert.equal(run('LivingRemastered.ready()'),true,'new atlases loaded');
assert.equal(run('art.naturalWidth'),1254,'base building atlas');
assert.equal(run('detail.naturalWidth'),1254,'forest atlas');
assert.equal(run('rural.naturalWidth'),1254,'rural atlas');
assert.notEqual(run('garment(17,0)[0]'),run('garment(17,1)[0]'),'individual clothing variation');
assert.equal(run('garment(18,0)[0]'),run('garment(18,2)[0]'),'military uniform retained');
const output=run(`(()=>{
 start(0);v=0;
 const farm=[1,1,11,0];s.build.push(farm);yard(farm).mode=2;
 workforce();peopleRoll();tick98();
 let y=yard(farm);
 const worker=staff98.get(farm);
 if(!worker)throw Error('Expected an assigned farmer');
 y.lkPasture=60;y.p=8*optionsFarm[2][1]-1;
 const old=y.stock; ruralTick(farm);
 if(!(y.stock>old&&y.stock-old<optionsFarm[2][2]))throw Error('Pasture yield not applied');
 y.lkRest=true;const progress=y.p; ruralTick(farm);if(y.p!==progress)throw Error('Rest advanced production');
 const previous=y.lkPasture;
 tick();if(y.lkPasture<=previous)throw Error('Rest did not restore pasture');
 if(duty98(farm)!=='pastureRest')throw Error('FSM pasture rest state');
 y.lkRest=false; if(duty98(farm)!=='husbandry')throw Error('FSM husbandry state');
 worker.skills120={11:300,5:18};worker.mind98.away=false;
 staff98.set(farm,worker);y.skill=0;const stock=y.stock;put(farm,20);
 if(y.stock-stock<27)throw Error('Master bonus not applied');
 if(LivingCareers.skill(worker,5)!==18)throw Error('Cross-job skill mixed');
 const market=[-1,1,6,0];s.build.push(market);workforce();peopleRoll();
 if(!count(6))throw Error('Expected functional market');
 s.r[5]=100;s.r[21]=5;const p=LivingEconomy.farmQuote(21);LivingEconomy.farmTrade(21,false);
 if(s.r[21]!==4||s.r[5]!==100+p)throw Error('Farm-market sale');
 const buy=LivingEconomy.farmQuote(21)+3;LivingEconomy.farmTrade(21,true);
 if(s.r[21]!==5||s.r[5]!==100+p-buy)throw Error('Farm-market purchase');
 const beforeGold=s.r[5],beforeMilk=s.r[21];
 LivingEconomy.farmTrade(999,true);
 if(s.r[5]!==beforeGold||s.r[21]!==beforeMilk)throw Error('Unlisted market item accepted');
 const c0=s.r[5];s.r[5]=0;LivingEconomy.farmTrade(21,true);
 if(s.r[21]!==beforeMilk)throw Error('Market overdraft');s.r[5]=c0;
 const snap=JSON.stringify(s);restoreState(snap);v=0;
 const restored=s.build.find(b=>b[2]===11);
 if(yard(restored).lkPasture!==y.lkPasture)throw Error('Pasture lost across save');
 s.storm=0;sceneStart();frame(performance.now());s.world.low=true;frame(performance.now()+16);s.world.low=false;
 const pixels=LivingVisuals.livestockFrame(2,1,3,false).getContext('2d').getImageData(0,0,168,120).data;
 if(!pixels.some((v,i)=>i%4===3&&v>0))throw Error('Livestock sprite empty');
 const remaster=LivingRemastered.stats();if(remaster.assets!==7||remaster.terrain<1||remaster.buildings<1||remaster.trees<1)throw Error("New artwork was not actually rendered");
 const day=s.day,resources=s.r.real.slice();
 v=1;for(let day=0;day<6;day++){for(let i=0;i<8;i++)cycles();tick();}v=0;
 if(s.r.real.some(n=>!Number.isFinite(n)||n<0))throw Error('Invalid resource ledger after simulation');
 return {loadedDay:day,finalDay:s.day,people:s.world.people.length,resources:resources.slice(0,8),remaster,cache:LivingVisuals.cacheSizes(),pasture:yard(restored).lkPasture};
})()`);
console.log('PASS:',JSON.stringify(output));
const bakeryArt=loaded[fileNames.indexOf("assets/graphics/remastered-bakery.webp")];
const bakeryCanvas=createCanvas(bakeryArt.width,bakeryArt.height),bakeryCtx=bakeryCanvas.getContext('2d');
bakeryCtx.drawImage(bakeryArt,0,0);
const aboveChimney=bakeryCtx.getImageData(0,0,285,40).data;
assert.ok(!aboveChimney.some((v,i)=>i%4===3&&v>0),"Static smoke still present above chimney");
const nav=run(`(()=>{
 start(0);v=0;let original=s.build[0];
 const bakery=[0,1,5,0],house=[1,0,0,0],mill=[1,1,4,0],smith=[2,1,15,0],market=[2,0,6,0],barn=[0,2,11,0],inn=[1,2,37,0],brick=[-1,0,24,0];
 s.build.push(bakery,house,mill,smith,market,barn,inn,brick);workforce();peopleRoll();LivingNavigation.ensure();
 let checked=0;
 for(const a of s.build)for(const b of s.build){
  const path=lane(a,b);if(path.blocked)throw Error("Unexpected unreachable dense village");
  if(!LivingNavigation.noCross(path))throw Error("Path crosses building: "+a.slice(0,3)+" to "+b.slice(0,3));
  const from=dock(a),to=dock(b);
  if(path[0].join()!==from.join()||path.at(-1).join()!==to.join())throw Error("Route uses wrong frontage");
  if(JSON.stringify(path)!==JSON.stringify(route98(a,b)))throw Error("Separate pedestrian and freight path");
  for(let n=0;n<=12;n++){const point=walkingPoint(path,n/12).p;if(!LivingNavigation.noCross([point,point]))throw Error("Walker inside lot");}
  checked++;
 }
 const f=LivingRemastered.features(bakery),vent=LivingRemastered.smokeAt(bakery),center=xy(bakery);
 if(Math.abs(vent[0]-center[0]-.105*f.width)>.001||Math.abs(vent[1]-center[1]-(19-.817*f.height))>.001)throw Error("Bakery chimney origin incorrect");
 // Observe actual particle gradient origins instead of relying on native
 // Canvas clearRect alpha semantics, which differ across Canvas versions.
 const smokeCalls=[],originalGradient=g.createRadialGradient;
 g.createRadialGradient=function(...args){smokeCalls.push(args);return originalGradient.apply(this,args);};
 try{
  chimney(bakery,0);if(smokeCalls.length)throw Error("Idle bakery emits smoke");
  chimney(bakery,15);
  if(smokeCalls.length!==15||!smokeCalls.some(([x,y])=>Math.abs(x-vent[0])<1&&Math.abs(y-vent[1])<3))throw Error("Bakery smoke does not begin at chimney opening");
 }finally{g.createRadialGradient=originalGradient;}
 const oldDoor=LivingNavigation.entry(bakery),oldPad=dock(bakery);bakery[20]=1;LivingNavigation.ensure();
 const mirrored=LivingRemastered.smokeAt(bakery),newDoor=LivingNavigation.entry(bakery),newPad=dock(bakery);
 if(Math.abs(mirrored[0]+vent[0]-2*center[0])>.001||Math.abs(newDoor[0]+oldDoor[0]-2*center[0])>.001||Math.abs(newPad[0]+oldPad[0]-2*center[0])>.001)throw Error("Mirrored feature did not follow sprite");
 bakery[20]=2;LivingNavigation.ensure();
 if(Math.abs(LivingRemastered.smokeAt(bakery)[1]-vent[1]-6)>.001)throw Error("Rotated chimney height wrong");
 bakery[20]=0;LivingNavigation.ensure();
 const centerHouse=xy(house),cleared=LivingNavigation.safeFoot(centerHouse);
 if(!LivingNavigation.noCross([cleared,cleared]))throw Error("Collision clearance failed");
 // All exit edges of castle enclosed. Blocked route must not cut through the wall.
 const walls=s.world.walls,keys=['0,0','1,0','0,1','1,1'];for(let key of keys)walls[key]=4;
 LivingNavigation.ensure();const closed=lane(original,smith);
 if(!closed.blocked||closed[0].join()!==closed.at(-1).join()||route98(original,smith)!==null)throw Error("Blocked route must wait");
 for(let key of keys)delete walls[key];LivingNavigation.ensure();
 // Old-save shipment contains an obsolete straight line; scene rebuild must reroute it.
 s.runs.push({n:s.build.indexOf(smith),kind:"ordinary",route:[xy(original),xy(smith)],age:1,len:10,qty:1,item:8,cart:0});
 sceneStart();if(!LivingNavigation.noCross(s.runs.at(-1).route))throw Error("Old shipment was not rerouted");
 if(!LivingGoods.ready()||LivingGoods.stats().sprites!==16)throw Error("Goods atlas failed");
 const before=LivingGoods.stats().drawn;
 for(const code of [2,3,4,12,14,20,21,22,23,24,25,26,27,28,29,61])loadGoods(code,0,0);
 showHandLoad(25);cube(0,0);sheaf(0,0);
 if(LivingGoods.stats().drawn-before<19)throw Error("New goods not used for actual quantities and carried loads");
 return {routesChecked:checked,goods:LivingGoods.stats(),bakeryChimney:vent,blockedRoute:closed.blocked};
})()`);
console.log('PASS navigation, sprite anchors and goods:',JSON.stringify(nav));
const gateProof=run(`(()=>{
 start(0);v=0;s.day=1;clock=0;s.encounter=null;s.world.raid=null;s.world.bear=null;
 const bakery=[2,0,5,0];s.build.push(bakery);s.world.gates={};
 for(let j=-radius;j<=radius;j++)s.world.walls['1,'+j]=4;
 s.world.gates['1,0']=true;LivingNavigation.ensure();
 const path=lane(s.build[0],bakery),gate=xy([1,0]);
 if(path.blocked||!path.some(p=>p.join()===gate.join())||!LivingNavigation.noCross(path))throw Error("Open gate not navigable");
 s.world.gates={};LivingNavigation.ensure();
 if(!lane(s.build[0],bakery).blocked)throw Error("Closed wall bypassed");
 return "open gate usable, closed wall respected";
})()`);
console.log('PASS:',gateProof);
const forest=run(`(()=>{
 start(0);v=0;s.day=1;clock=0;s.encounter=null;s.world.raid=null;s.world.bear=null;
 // Isolated forest past a dense cluster, with no manually laid roads.
 s.roads={};s.world.walls={};s.world.gates={};s.forest={};s.gameAnimals=[];
 const lumberjack=[0,1,1,0],hunter=[1,0,18,0],obstacles=[[1,1,0,0],[2,0,5,0],[2,1,4,0]];
 s.build.push(lumberjack,hunter,...obstacles);
 const targets=[[4,0],[4,1],[4,2]];
 for(const p of tiles){p.peak=false;p.k=targets.some(a=>a[0]===p.i&&a[1]===p.j)?"wood":"grass";}
 LivingNavigation.clear();
 const before=JSON.stringify(LivingNavigation.paintedPaths()),roads=JSON.stringify(s.roads);
 assignTree(lumberjack);hunting(hunter);
 const tree=yard(lumberjack).wood95,game=yard(hunter).tour95;
 for(const [b,trip] of [[lumberjack,tree],[hunter,game]]){
  if(!trip?.lkNature||!LivingNavigation.noCross(trip.path))throw Error("Forest worker route missing or crosses building");
  if(!trip.path.slice(1,-1).some(p=>tiles.some(t=>t.k==='grass'&&p.join()===xy([t.i,t.j]).join())))throw Error("Forest worker not using off-road ground");
  if(trip.path[0].join()!==dock(b).join())throw Error("Wrong forest expedition start");
  for(let n=0;n<=60;n++){const point=walkingPoint(trip.path,n/60).p;if(!LivingNavigation.noCross([point,point]))throw Error("Forest worker inside building");}
 }
 if(JSON.stringify(LivingNavigation.paintedPaths())!==before||JSON.stringify(s.roads)!==roads)throw Error("Forest trip creates a road");
 // A personal emergency retreat must also remain invisible as a road.
 const m={state:'forest'};(s.world.people??=[]).push({mind98:m});
 pause98(m,'safe',tree.path,6,0,false,true);
 if(JSON.stringify(LivingNavigation.paintedPaths())!==before)throw Error("Forest retreat creates a road");
 s.world.people.pop();
 // A newly constructed building over the tree prevents entry and resets the trip.
 const target=tree.target.slice();s.build.push([...target,0,0]);
 sceneStart();
 if(yard(lumberjack).wood95||lumberjack[6])throw Error("Obstructed forest destination not released");
 if(yard(hunter).tour95&&!LivingNavigation.noCross(yard(hunter).tour95.path))throw Error("Hunter not rerouted after construction");
 return {woodPoints:tree.path.length,hunterPoints:game.path.length,roadUnchanged:true,blockedTargetReleased:true};
})()`);
console.log('PASS forest expeditions:',JSON.stringify(forest));
if(process.env.IC2_SCREENSHOT){
 run(`(()=>{start(0);v=0;s.mapSeed=8713;setup();s.storm=0;s.day=4;clock=0;z=1.45;X=0;Y=25;
 s.build.push([-2,-1,0,0],[-1,-2,0,0],[1,-1,6,0],[1,0,4,0],[0,1,5,0],[2,0,11,0],[-2,1,17,0],[-1,2,2,0],[1,2,15,0],[2,1,3,0],[0,2,28,0]);
 yard(s.build.find(b=>b[2]===11)).mode=2;yard(s.build.find(b=>b[2]===3)).p=47;for(let b of s.build)if([2,3,5,11,15,17,28].includes(b[2]))yard(b).stock=10;yard(s.build.find(b=>b[2]===5)).p=15;workforce();peopleRoll();season=-1;frame(performance.now());})()`);
 fs.writeFileSync(process.env.IC2_SCREENSHOT,map.toBuffer('image/png'));
 if(process.env.IC2_CLASSIC_SCREENSHOT){run("LivingRemastered.setEnabled(false);frame(performance.now())");fs.writeFileSync(process.env.IC2_CLASSIC_SCREENSHOT,map.toBuffer('image/png'));assert.notEqual(fs.readFileSync(process.env.IC2_SCREENSHOT).compare(fs.readFileSync(process.env.IC2_CLASSIC_SCREENSHOT)),0,"Comparison must show real rendering changes");}
}
})().catch(error=>{console.error(error);process.exitCode=1;});
