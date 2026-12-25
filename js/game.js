
const $=id=>document.getElementById(id),c=$('map');let g=c.getContext('2d',{alpha:false});const N=['Kuća','Drvarnica','Kamenolom','Njiva','Vodenica','Pekara','Tržnica','Kasarna','Kula','Zamak',''],cost=[[9,2],[12,0],[15,0],[10,0],[18,6],[14,5],[20,10],[25,15],[12,18],[45,45]],desc=['+5 stanovnika','Udvostručuje proizvodnju drveta · bonus se ne sabira','+2 kamena','11 žita po žetvi · 9 radnih dana','3 žita → 3 brašna','2 brašna → 6 hlebova za 8 dana','Otvara trgovinu','Obuka četa','+3 odbrane','+8 odbrane',''],R=['Drvo','Kamen','Žito','Brašno','Hleb','Zlato'],B=(s,f,a='')=>'<button '+buildAttrs(f,a)+' onclick="'+f+'">'+glyph(s,f)+s+'</button>'
N[4]='Mlin'
let s,tab=0,sel=-1,v=0,z=1.25,X=0,Y=0,t=0,hover,drag,seed=8,terrain,season=-1,msgTimer
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
let tiles=[]
for(let i=-13;i<=13;i++)for(let j=-13;j<=13;j++){
let d=Math.max(Math.abs(i),Math.abs(j)),water=i==7||i==8||i==6&&j>4
tiles.push({i,j,x:60*(i-j),y:30*(i+j),k:water&&j!=0?'river':!i||!j?'road':d>3&&rand()<(d>9?.66:.26)?'wood':'grass'})}
tiles.sort((a,b)=>a.y-b.y)
function reset(mode){s={mode,r:[43,4,0,0,90,0],day:0,army:0,rel:0,age:49,child:17,line:1,stage:0,storm:0,battle:null,loss:false,build:[[0,0,9]]};X=Y=0;z=1.25;sel=-1;tab=0}
let waiting=new Set(),required=0
let framePop=0;function population(){return framePop||Math.max(5,housing()-s.vacant)}
function workforce(){
s.finished??=0
let queue=[]
s.build.forEach((b,i)=>{
if(!i||b[3]||b[10])return
b[8]??=++s.finished
if(inside(b)&&!(capacity[b[2]]&&b[5]?.left===0))queue.push([b[8]-(b[11]?100000:0)+(s.world.cabinet?.auto[0]?(s.world.cabinet.priority?.[i]||0)*10000:0),b])
})
if(s.wall>=129){s.wallOrder??=++s.finished;queue.push([s.wallOrder,'wall'])}
queue.sort((a,b)=>a[0]-b[0])
required=queue.length+s.world.fleet;waiting=new Set(queue.slice(Math.max(0,population()-s.world.fleet-(s.cool.ill>s.day?2:0))).map(a=>a[1]))
let retreat=false
for(let b of waiting)if(b!='wall'&&b[7]){s.army+=b[7];b[7]=0;retreat=true}
if(retreat)territory()
}
function laborInfo(){
let total=population(),free=Math.max(0,total-required-reliefCount99())
return '<b>Stanovnici '+total+' · Potrebno '+required+'</b><br>'+(waiting.size?'<small style="color:#ffae79">Nedostaje '+waiting.size+' · Izgradi kuću</small>':'<small>Slobodno · '+free+'</small>')+'<hr>'
}
function laborDetails(){
return laborInfo()+'<small>Svaki završen objekat koristi jednog stanovnika. Kuća prima pet stanovnika, pa ostaju četiri za druge poslove.</small>'+Array.from(waiting,b=>'<p>'+(b=='wall'?'Bedem':N[b[2]]+' ('+b[0]+', '+b[1]+')')+' · čeka radnika</p>').join('')+'<hr>'
}

const count=k=>s.build.filter(b=>b[2]==k&&!b[3]&&inside(b)&&!b[10]&&!waiting.has(b)&&(!posts[k]||b==s.build[0]||b[7])).length,pop=population,def=()=>fortStrength()+count(56)+garrisons().reduce((a,b)=>a+(b[13]||[]).filter(n=>n>=4).length,0)+(count(22)+3*count(8)+8*count(9))*(s.wall>=129&&!waiting.has('wall')?2:1),year=()=>Math.floor(s.day/80),q=()=>Math.floor(s.day/20)%4
function say(str){$('note').hidden=false;$('note').dataset.raw=str;$('note').innerHTML=localText(String(str));clearTimeout(msgTimer);msgTimer=setTimeout(()=>$('note').hidden=true,4400)}
function start(m,chapter=0){if(m==2){return loadLocal()}else{reset(m);s.size=cfg.size;s.difficulty=cfg.diff;s.stage=chapter;s.mapSeed=m===1?41317+chapter*3389:1+Math.floor(Math.random()*1000000)}clock=0;setup();$('menu').hidden=true;syncScore();v=1;tab=s.battle?3:0;sel=-1;ui()}
function showCrownMenu(){if(document.body.classList.contains("film90"))cinema90();tactics.hidden=true;
 v=0;$('menu').hidden=false;syncScore();$('note').hidden=true
 $('menu').innerHTML=`<div class="gate">
 <svg class="diadem" viewBox="0 0 180 76" aria-hidden="true"><defs><linearGradient id="gilt" x2="0" y2="1"><stop stop-color="#fff2b8"/><stop offset=".55" stop-color="#d9a04a"/><stop offset="1" stop-color="#82501e"/></linearGradient></defs>
 <path fill="#681c17" stroke="#c39853" d="M47 50Q45 21 90 19Q135 21 133 50Z"/>
 <path fill="url(#gilt)" stroke="#ffdb88" d="M40 17L59 36L67 14L78 34L90 7L102 34L113 14L121 36L140 17L130 54Q90 45 50 54ZM50 58Q90 49 130 58V64Q90 55 50 64Z"/>
 <path fill="#9d2417" stroke="#ffdc96" stroke-width="2" d="M90 26l6 10-6 9-6-9z"/>
 <g fill="#ffe8a3"><circle cx="40" cy="16" r="3"/><circle cx="140" cy="16" r="3"/><circle cx="90" cy="6" r="4"/><circle cx="67" cy="13" r="2"/><circle cx="113" cy="13" r="2"/></g></svg>
 <h1>Iron <span>Crown II</span></h1>
 <p class="valley lk-version">Living Kingdom · Remastered</p>
 
 <nav class="royal">`+(!s.loss&&s.day?B('Nastavi','resume()'):'')+B('Kampanja','book120(5)')+B('Slobodna igra','start(0)')+B('Učitaj igru','start(2)')+`</nav>
 <div class="choices"><span>Veličina mape</span><span>Težina</span></div>`+choicePanel()+'</div><div class="signature">by Bojan Djokic 2026</div><div id="languagePicker" style="position:fixed;right:12px;top:24px;display:flex;gap:4px;z-index:10"><button lang="en" onclick="chooseLanguage(true)">English</button><button lang="sr" onclick="chooseLanguage(false)">Srpski</button></div>'
 $('menu').insertAdjacentHTML('beforeend','<button id="ironMusic" style="position:fixed;left:10px;top:24px;z-index:9;padding:8px;font-size:14px;width:auto;min-width:0" onclick="music()">♫</button>')
 stopFX();ui();if(english)translateUI();mountRollers()
 $('languagePicker').querySelectorAll('button').forEach((el,i)=>{el.textContent=i?'Srpski':'English';let active=i===+!english;el.setAttribute('aria-pressed',active);el.style.cssText='padding:8px;font-size:14px;min-width:0;width:auto;'+(active?'color:#ffe3a0;box-shadow:inset 0 0 0 2px #d9a551':'')})
 audioLabel()
}
function resume(){$('menu').hidden=true;syncScore();v=1;ui()}
async function save(){
 let data=JSON.stringify(s),ok=()=>say(L('Igra sačuvana na računaru.','Game saved to your computer.'))
 try{localStorage.ironCrown1=data}catch{}
 try{
  if(window.ironFS){if(!ironFS.save(data))throw Error();return ok()}
  let name='iron-crown-dan-'+s.day+'.json'
  if(window.showSaveFilePicker){
   let h=await showSaveFilePicker({id:'ironcrown',suggestedName:name,types:[{accept:{'application/json':['.json']}}]}),w=await h.createWritable()
   await w.write(data);await w.close();return ok()
  }
  let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  say(L('Snimak je preuzet u folder za preuzimanja: ','Save downloaded to your Downloads folder: ')+name)
 }catch(e){if(e.name!=='AbortError')say(L('Čuvanje nije uspelo.','Saving failed.'))}
}
function loadLocal(){
 if(!window.ironFS)return fileGame()
 let data=ironFS.load()
 if(!data)return fileGame()
 restoreState(data)
}
function food(){return s.r[4]+(s.r[13]||0)}
function eat(n){let amount=Math.min(n,s.r[13]);s.r[13]-=amount;s.world.fish=Math.min(s.r[13],s.world.fish||0);s.r[4]-=n-amount}
function pay(...a){if(a.some((n,i)=>n>(i==4?food():s.r[i]))){say('Nedovoljno resursa.');return false}a.forEach((n,i)=>i==4?eat(n):s.r[i]-=n);return true}
const duration=[6,7,8,3,10,8,8,12,14,24]
function stageName(p){return p<.18?'Temelji':p<.61?'Glavni radovi':p<.91?'Montaža':'Završni radovi'}
function work(){
if(!v||s.battle||s.loss||!$('menu').hidden)return
deliveryStep();catStep();s.footsteps=(s.footsteps||0)+v
if(s.wall&&s.wall<129){s.wall=Math.min(129,s.wall+v);if(s.wall==129){workforce();say('Bedem završen · Odbrana '+def());ui()}}
for(let b of s.build)if(b[3]>0&&inside(b)){
if(deliver(b))continue;buildAudio(b);b[3]=Math.max(0,b[3]-v*(1+Math.min(3,Math.max(0,pop()-required-reliefCount99()))*.14)*((s.learn[3]&&s.r[31]?1.5:1)*(s.learn[9]?1.25:1)))
if(!b[3]){villageFX(b,"finish");b[8]=++s.finished;workforce();say(N[b[2]]+(waiting.has(b)?' · Nema radnika. Izgradi kuću.':' · Gradnja završena.'));ui()}
}}
function limb(x,y,u,w,width,color){
g.save();g.translate(x,y);g.rotate(Math.atan2(w-y,u-x));rect(color,0,-width/2,Math.hypot(u-x,w-y),width);oval(color,0,0,width/2,width/2);g.restore()}
function noteCrew97(x,y){
 if(g.canvas!==c||!s?.world)return
 let m=g.getTransform(),r=screenDensity()
 heads97.push({x:(m.a*x+m.c*(y-35)+m.e)/r,y:(m.b*x+m.d*(y-35)+m.f)/r,p:{job:true}})
}
function builder(x,y,dir,f,job,walking=0,load=false){
noteCrew97(x,y)
let hit=Math.pow(.5-.5*Math.cos(f),2)
townsman(x,y,job==1?2:42,dir,walking?strideAngle(Math.hypot(31,8)*(f*.103%1),42,load):null,load?21:0,job==2?'':'hammer',f)
if(job!=2&&hit>.6)for(let n=0;n<9;n++){
let t=(hit-.6)*2.5;oval('rgba(244,216,171,'+(.5-t*.35)+')',x+dir*(19+(n-4)*t*2),y-3-t*(n%4+2)*2,1+t*2,1+t)}
}
function crew(f,p,top,k){
if(pop()-required-reliefCount99()>1&&p>.1)builder(-8,23,1,f+4,1);let u=(f*.103)%2,walk=u<1?u:2-u
for(let i=0;i<3;i++)cube(44-i*6,10+i*4)
for(let i=0;i<3;i++){rect('#69391c',-49,6+i*3,20,3);rect('#c78e54',-49,6+i*3,20,1)}
builder(-28,17,1,f,0)
builder(43-31*walk,18+4*walk,u<1?-1:1,f,2,1,u<1)
if(k!=3&&p>.22&&p<.94){
let deck=22-18*Math.max(1,Math.ceil((12-top)/18))-8
builder(23,deck,-1,f+2,1)}
}

function site(b){
let [i,j,k,left]=b,p=1-left/(8*duration[k]),x=(i-j)*60,y=(i+j)*30,h=[82,92,103,17,111,89,91,104,119,165][k]||110,r=k==9?56:45
let phase=(duration[k]*8-left+fraction())*.86
g.save();g.translate(x,y)
diamond('#39271999',3,4,r+7);diamond('#83603e',0,0,r+6)
for(let m=0;m<52;m++){let u=Math.sin(m*18)*19,w=Math.cos(m*7)*19;oval(m%2?'#593820':'#b69263',u+w,(u-w)/2,2,1)}
for(let a=0;a<4;a++)for(let m=0;m<Math.min(10,p*70+1);m++){
let u=(a%2?1:-1)*r*m/10,w=(a<2?-1:1)*(r-Math.abs(u))/2
diamond('#604e3d',u,w,6);diamond('#d1b892',u,w-2,5)}
if(b[12]){g.restore();return}let rise=Math.max(0,(p-.15)/.79),top=22-(h+27)*rise
if(rise>0){
g.save();g.beginPath();g.rect(-85,top,170,42-top);g.clip();g.translate(-x,-y);poseArt93(b,()=>building(b));g.restore()}
if(k!=3&&p>.1&&p<.96){
g.save();g.globalAlpha=Math.min(1,(.96-p)*12,(p-.1)*20)
let levels=Math.max(1,Math.ceil((12-top)/18))
for(let side of [-1,1]){
g.save();g.transform(side,-.32,0,1,0,22)
for(let a=0;a<levels;a++){
let d=-18*a
poly('#54351d',0,d,3,d,45,d-17,42,d-17)
rect('#452918',0,d-19,48,4);rect('#cf9757',0,d-19,48,1.6)}
for(let u of [1,23,44]){rect('#51301c',u,-18*levels-6,3,18*levels+8);rect('#d6a25e',u,-18*levels-6,1,18*levels+7)}
g.restore()}
g.restore()}
crew(phase,p,top,k)
rect('#21190fee',-34,27,68,15);rect('#ae8244',-32,39,64,2);rect('#ffe493',-32,39,64*p,2)
g.font='bold 10px Georgia';g.textAlign='center';g.fillStyle='#fff0c6';g.fillText(Math.floor(p*100)+'%',0,37)
g.restore()}
function tick(){
if(s.loss||s.battle)return
let r=s.r;s.day++;updateThreats109();if(s.storm)s.storm--
if(s.day%20===1&&Math.random()<.42){s.storm=8;say('Nevreme usporava rad i zaustavlja žetvu.')}
s.hungryDays=food()?0:(s.hungryDays||0)+1
daily();newDay();kingdomDay();councilDay();civicDay();


if(s.day%4==0){
industry(r)
r[5]+=Math.floor(pop()/5*s.tax)+(s.rel>=60?3:0)
let demand=(s.rationCarry||0)+pop()+troops(),due=Math.floor(demand/16)
s.rationCarry=demand%16
let served=Math.min(food(),due)
eat(served)
if(served<due){if(s.army)s.army--;else r[5]=Math.max(0,r[5]-5);say('Glad! Vojska dezertira ili riznica plaća pomoć.')}
}
if(s.day%80==0)royalYear()



day120();if(s.day%10==0&&s.world.auto!==false)try{if(localStorage.crownBackup)localStorage.crownThird=localStorage.crownBackup;if(localStorage.crownAuto)localStorage.crownBackup=localStorage.crownAuto;localStorage.crownAuto=JSON.stringify(s)}catch{if(!s.world.autoFail){s.world.autoFail=true;say("Automatsko čuvanje nije dostupno. Koristi izvoz partije.")}}
}
function trade(i,b){if(!count(6))return;let p=quote(i);if(b){if(s.r[i]+5<=space()&&pay(0,0,0,0,0,p+3)){s.r[i]+=5;marketMove(i,5)}}else if(s.r[i]>=5){s.r[i]-=5;s.r[5]+=p;realm120().sales=(realm120().sales||0)+p;marketMove(i,-5)}else say('Potrebno je 5 jedinica.');ui()}
function act(a){if((a==0||a==3)&&!count(7))return;if(a==3&&pay(0,0,0,0,5,0,0,0,0,1))s.army+=4;if(a==0&&pay(0,0,0,0,5,10))s.army+=3;if(a==1&&pay(0,0,0,0,0,15))s.rel=Math.min(100,s.rel+20);if(a==2&&s.rel>=20){s.rel-=20;s.r[4]+=15}ui()}
function openTab(i){tool='';confirmDelete=false;$('panel').scrollTop=0;farmIndex=-1;tab=i;sel=-1;ui()}
function pick(i){pose93=0;tool='';sound(390);farmIndex=-1;if(i==11)$('panel').scrollTop=0;sel=i==sel?-1:i;if(sel>=0)say(civicTitle(i)+' · '+civicDesc(i)+(ore[i]?' · Zalihe '+capacity[i]+' · Izaberi označeno nalazište.':''));ui()}
function ui(){commandBox();if(document.activeElement?.id==='portCargo'&&tab===7)return;
let show=$('menu').hidden;mini.hidden=!show
for(let id of ['bar','panel','nav'])$(id).hidden=!show
$('bar').style.display=show?'flex':'none';if(!show)return
$('bar').innerHTML='<b>♛ '+rankName()+'</b>'+[0,1,4,5,2,3,6,7,8,9].map(i=>'<span title="'+R[i]+'">'+(i==4?'🍲':symbols[i])+' <b>'+(freeItem(i)?'∞':i==4?food():s.r[i])+'</b></span>').join('')+'<span>♟ '+pop()+'　☺ '+s.mood+'%</span>'+'<span>'+['Proleće','Leto','Jesen','Zima'][q()]+' '+(1240+year())+' · '+(s.day%20+1)+'/20'+(s.storm?' ☁':'')+'</span><div>'+[0,1,3,6].map(i=>B(i?i+'×':'Ⅱ','v='+i+';ui()',v==i?'on':'')).join('')+'</div>'
$('nav').innerHTML=['Gradnja','Trgovina','Dvor','Vojska','Letopis','Zalihe','Nauka','Uprava'].map((n,i)=>B(n,'openTab('+(i==7?8:i)+')',tab==i?'on':'')).join('')+B('⌂','X=Y=0;z=1.25')+B('Sačuvaj','save()')+B(muted?(english?'FX off':'Efekti isklj.'):(english?'FX on':'Efekti uklj.'),'music()')+B('Meni','showCrownMenu()')
let b=s.battle,h='<h2>'+['Gradnja','Tržnica','Kuća Vranović','Posade','Letopis','Magacin','Biblioteka','Objekat','Uprava'][tab]+'</h2>'
h+='<small>'+(s.runs?.length?'Nosači · '+s.runs.length+'　Sa teretom · '+s.runs.filter(a=>a.qty).length+'<br>':'')+(s.mode?mission120():L('Slobodna igra','Free play'))+'</small>'+B('♛ '+L('Kraljevski zapisi','Royal records'),'book120()')+'<hr>'
if(tab==0&&sel==58)h+=B('Pronađi obalu','portGuide()');if(tab==0)h+=(group==2?B('⛏ Prospektor · zamak','inspect(0)'):'')+buildMenu()
if(tab==2)h+=citizenCard()+registry()+citizens()
if(tab==3)h+=s.patrol?'Konjička patrola je aktivna':B('Konjica · konj + oprema','patrolBuy()')
if(tab==4&&s.brush?.length)h+=B(s.brush[0].mountain?'Prikaži požar na planini':'Prikaži šumski požar','centerBrush()')
if(tab==4)h+=Object.keys(s.fire).map(n=>B('Ugasi požar · '+N[s.build[n][2]],'extinguish('+n+')')).join('')
if(tab==5)h+=supplyChains()+ledger();if(tab==5)h+='<p>Riba u zalihama hrane · '+(s.world.fish||0)+'</p>'+stores()
if(tab==6)h+=science()
if(tab==7)h+=info()
if(tab==1&&count(6))h+="Hleb u zamku · "+resourceNumber(4)+"<hr>"
if(tab==1)h+=count(6)?R.slice(0,5).map((n,i)=>n+' ×5'+B('Kupi '+(quote(i)+3),'trade('+i+',1)')+B('Prodaj '+quote(i),'trade('+i+',0)')+'<hr>').join(''):'Izgradi tržnicu.'
if(tab==2)h+='<hr>Sever · '+s.rel+'/100<p>'+(s.rel>=60?'Savez · +3 zlata na četiri dana':'Od 60 poena dobijaš saveznika.')+'</p>'+B('Daruj 15 zlata (+20)','act(1)')+B('Traži 15 hlebova (−20)','act(2)')
if(tab==3)h+=B('Gradnja utvrđenja','document.getElementById(\'forts\').scrollIntoView()')+military()+report()
if(tab==4)h+=laborDetails()+report()+'<b>Hrana u zamku · '+(freeItem(4)?'∞':food())+'</b><br><small>Hleb '+resourceNumber(4)+' · Ostala hrana '+resourceNumber(13)+'</small><hr>'+mineList()+'<b>Isporuke</b><br>'+s.build.map((b,n)=>{let j=s.runs.find(a=>a.n==n);return b[5]?.stock||b[5]?.input||j?'<small><b>'+N[b[2]]+'</b><br>'+summary(b)+'</small><hr>':''}).join('')+'<hr>'+'<b>Seča · '+timber()+' na 8 dana</b><hr>'+'<small>Zlatna linija označava granicu. Samo seča i lov mogu preći granicu. Koliba drvoseče traži čistinu uz šumu, a kamenolom nalazište kamena.</small><hr>'+(count(0)>=4?'Grad':'Selo')+' · '+pop()+' stanovnika<p>Njiva sazreva 6 dana, žetva traje 3 dana. Zimi i tokom nevremena rad miruje. Potrošnja se računa na 4 dana. Potrošnja je '+Math.ceil((pop()+troops())/10)+' jedinica hrane.</p>'+desc.map((d,i)=>!d?"":'<small>'+N[i]+' · '+d+'</small><br>').join('')+'<hr>Prevuci mapu · zumiraj točkićem · Esc otkazuje gradnju · razmak pauzira.'
if(tab==1&&count(6))h+=B('Prodaj odeću · 12 zlata','sellClothes()')
if(tab==1)h='<h2>Trgovina</h2>'+B('⇄ '+L('Trgovačke rute','Trade routes'),'showProvince(0,1)')+fleetDesk()+B('⚓ Izgradi luku','openTab(0);group=7;pick(58);portGuide()')+h+caravan();if(tab==8)h=civicPolicy()+cabinetPanel()+admin()+cartService()+council();if(tab==7&&s.build[selected])h=spinPanel93(s.build[selected])+identity(s.build[selected])+h;if(sel>=0)h=spinPanel93(null)+h;if(tab==3)h+=fortMenu()+regiments();$('panel').innerHTML=h;if(tab==7){portrait();portraitPlus()}if(english)translateUI()}
let ctx=g
function poly(color,...a){ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<a.length;i+=2)ctx.lineTo(a[i],a[i+1]);ctx.closePath();ctx.fill()}
function rect(color,...a){ctx.fillStyle=color;ctx.fillRect(...a)}
function oval(color,x,y,w,h){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,7);ctx.fill()}
function diamond(color,x,y,w){poly(color,x-w,y,x,y-w/2,x+w,y,x,y+w/2)}
const art=new Image()
art.src='assets/graphics/graphics-02.webp'
function sprite(k,roofId=k){
let n=[0,1,2,-1,-1,3,4,5,6,7,8][k]
if(n<0||!art.naturalWidth)return false
let row=Math.floor(n/3),sy=[0,412,776][row],h=[376,356,472][row],w=[89,100,109,0,0,98,101,111,98,140,145][k],H=w*h/408
if(clothCuts[k]){
g.save();g.beginPath();g.rect(-w/2-1,18-H,w+2,H+2)
for(let [a,b,c,d] of clothCuts[k])g.rect(-w/2+(a%418-5)*w/408,19-H+b*w/408,c*w/408,d*w/408)
g.clip('evenodd')}
if(k===5){
 // Clip the painted plume along the chimney rim. The live plume is drawn in world space.
 g.save();g.beginPath();g.moveTo(-49,-58);g.lineTo(-25,-58);g.lineTo(-19,-59);g.lineTo(-13,-58);g.lineTo(49,-58);g.lineTo(49,19);g.lineTo(-49,19);g.closePath();g.clip()
}
g.drawImage(art,n%3*418+5,sy,408,h,-w/2,19-H,w,H)
if(k===5)g.restore()
if(clothCuts[k]){g.restore();pennants(k,sy,w,H)}
dustRoof(roofId);spritePanes(k,n%3*418+5,sy,w,H)
if(k==0&&(g.canvas===c||s.build.length<=45))for(let a=0;a<10;a++){let f=(t*14+a*4)%40;g.globalAlpha*=1;oval('rgba(239,231,218,'+(.24-f*.006)+')',-w*.2+f*.5+Math.sin(f*.3)*2,19-H+(k?9:5)-f,2+f*.15,3+f*.14)}
return true}
function meadow(x,y){
for(let a=0;a<40;a++){
let i=rand()*54-27,j=rand()*54-27,u=x+i-j,b=y+(i+j)/2
oval(a%2?'#ffed9630':'#30401d18',u,b,rand()*9,rand()*4)
if(season==3)continue
for(let m=-1;m<=1;m++)poly(m?'#394a2490':'#eff59090',u,b,u+m*3,b-rand()*5,u+1,b)
if(rand()<.14)oval(rand()<.6?'#fff6d2':'#ffcb52',u,b-3,1.3,1)
}}
function grove(u,w,h){
let r=h*.32
for(let m=0;m<19;m++){
let x=u+(rand()-.5)*r*1.4,y=w-h*.35-m*h*.027,b=r*(.3+rand()*.38)
oval(['#284428','#394d23','#64351c','#546963'][season],x,y,b,b*.86)
for(let l=0;l<16;l++){
let a=x+(rand()-.58)*b*1.5,d=y-rand()*b
oval([['#57772c','#88a43c','#b5c957'],['#657720','#869338','#b7b849'],['#ab521b','#dd832b','#f0bb48'],['#89a3a5','#bed5dd','#f1fafb']][season][l%3],a,d,b*.27,b*.19)
}}}
let forestLayer=[]
function visibleForest(list){
let left=(-innerWidth*.43-X)/z,right=left+innerWidth/z,top=(-innerHeight*.53-Y)/z,bottom=top+innerHeight/z
for(let tree of forestLayer)if(tree[2]>left-58&&tree[2]<right+58&&tree[0]>top-12&&tree[0]<bottom+115)list.push([tree[0],()=>{g.save();g.translate(tree[2],tree[0]);g.transform(1,0,Math.sin(t*2+tree[2])*(s.storm?.085:.022),1,0,0);g.translate(-tree[2],-tree[0]);tree[1]();g.restore()}])
}
function land(){
season=q();seed=24;terrain=document.createElement('canvas');terrain.width=radius*240+240;terrain.height=radius*120+240;ctx=terrain.getContext('2d');ctx.translate(radius*120+120,radius*60+120)
for(let {x,y,k,i,j} of tiles){
let lake=k=='river',road=k=='road'&&j==0&&i>=6,base=lake?'#397886':road?'#be9e68':['#829549','#9f9d4b','#aa8041','#d1dad8'][season]
diamond(base,x,y,62)
diamond('rgba(42,54,24,'+rand()*.09+')',x,y,60)
for(let n=0;n<115;n++){let a=rand()-.5,b=rand()-.5;rect(rand()<.5?'#fff9bb38':'#121f242c',x+(a-b)*58,y+(a+b)*29,lake?9:2+rand()*3,lake||road?1:rand()*3)}
if(!lake&&!road)meadow(x,y)
if(road)for(let n=-26;n<28;n+=5)for(let m=-26;m<28;m+=6){let a=n+rand()*2,b=m+rand()*2;diamond(rand()<.5?'#efd2a072':'#80664760',x+a-b,y+(a+b)/2,4)}
if(road&&i>=7&&i<=8)for(let a=-28;a<=28;a+=5)poly('#805637',x+a-29,y+a/2+15,x+a+29,y+a/2-15,x+a+33,y+a/2-13,x+a-25,y+a/2+17)
}
forestLayer=[]
let crowns=new Map()
for(let {x,y,k,i,j} of tiles)if(k=='wood'&&!([i,j].join() in s.forest)){
let detailed=detail.naturalWidth&&season<2
for(let n=0;n<(detailed?2:5);n++){
if(detailed){
 let a=rand()<.54,h=60+rand()*44,w=h*(a?1:.81),u=x+(n?18:-18),b=y+n*12
 oval('#18251266',u+8,b,w*.43,10)
 forestLayer.push([b,()=>g.drawImage(detail,a?630:0,a?0:598,a?608:511,a?587:640,u-w/2,b-h,w,h),u])
}else{
 let u=x+rand()*64-32,b=y+n*6-12,h=28+rand()*52,leaf=rand()<.38,variant=Math.floor(rand()*12)+(leaf?12:0)
 oval('#1a25195c',u+9,b,21,6)
 if(!crowns.has(variant)){
 let pad=document.createElement('canvas');pad.width=160;pad.height=202
 let prev=ctx,rs=seed
 ctx=pad.getContext('2d');ctx.translate(80,196);ctx.scale(2,2)
 poly('#483324',-6,0,-2,-5,-1,-19,-9,-31,-1,-24,2,-38,2,-21,10,-30,3,-15,2,-4,6,0,0,-1)
 poly('#87603b',-3,0,-1,-6,0,-20,1,-6,0,-2)
 if(leaf)grove(0,0,80)
 else for(let a=0;a<4;a++){let r=80*(.29-a*.042),v=-6-a*14.4
 poly('#183c30',-r,v,0,v-30.4,r,v,0,v+6);poly(['#487434','#587339','#95652a','#f4f6f3'][season],-r,v,0,v-30.4,2,v-3,-7,v-6)}
 ctx=prev;seed=rs;crowns.set(variant,pad)
 }
 let pad=crowns.get(variant)
 forestLayer.push([b,()=>g.drawImage(pad,u-h/2,b-h*98/80,h,h*101/80),u])
}
}}
ctx=g}
const clothCuts={7:[[167,10,44,19],[348,46,44,20]],8:[[204,12,84,31]],9:[[623,6,66,22],[527,70,41,19],[733,83,42,20],[467,135,34,19],[788,135,39,18]]}
function rippleFlag(x,y,width,height,phase,paint){
let gust=(s.storm?1.4:.78)+.24*Math.sin(t*1.76),speed=t*(s.storm?8:5.4)
let n=Math.max(10,Math.ceil(width)),step=width/n
for(let j=0;j<n;j++){
let u=j/n,wave=phase+speed-u*5.8
let lift=height*gust*u*(.34*Math.sin(wave)+.12*Math.sin(wave*1.9)+.11*Math.sin(t*2))
paint(x+j*step,y+lift,step+.13,u,1/n,Math.cos(wave)*.11*u)
}}
function pennants(k,sy,w,H){
let scale=w/408,left=-w/2,top=19-H,sx=k==9?423:k==7?841:5
for(let [a,b,c,d] of clothCuts[k]){
rippleFlag(left+(a%418-5)*scale,top+b*scale,c*scale,d*scale,a*.12,(x,y,width,u,du,fold)=>{
g.drawImage(art,a+(k==7?836:0)+u*c,sy+b,c*du,d,x,y,width,d*scale*(1+fold))})
}}
function flag(x,y,col){
rect('#36271c',x,y-33,2,35);oval('#eab859',x+1,y-34,1.7,1.7)
rippleFlag(x+1.6,y-33,23,13,x*.17,(u,w,b,f,df,fold)=>{
let h=13*(1+fold)
rect(col,u,w,b,h)
rect(fold>0?'#ffdc963b':'#36141938',u,w,b,h)
rect('#ffcf78',u,w,b,.65)
if(f>.16&&f<.25)rect('#ffdc81',u,w+1,b,h-2)
else if(f<.49)rect('#ffdc81',u,w+5,b,1.4)
})}
function glowPane(x,y,w,h,a){
g.save();g.translate(x,y)
let rad=Math.max(w,h)*1.6
let light=g.createRadialGradient(0,0,0,0,0,rad)
light.addColorStop(0,'rgba(255,169,51,'+a*.58+')');light.addColorStop(1,'rgba(255,141,28,0)')
oval(light,0,0,rad,rad*.92)
g.globalAlpha*=a*.96
oval('#ffb038',0,-h*.22,w/2,h*.28)
rect('#ffd477',-w/2,-h*.22,w,h*.72)
if(w>=4){rect('#703817',-.36,-h*.45,.72,h*.95);rect('#773e20',-w/2,0,w,.65)}
g.restore()}
const housePanes={
0:[[41,66,7,13],[127,59,8,13],[86,104,6,9],[143,85,6,10]],
5:[[27,271,5,12],[111,241,6,10]],
7:[[500.4,247.5,1.8,7],[424.3,221,2.5,6],[389.1,308.8,2,6]],
8:[[100,456,2.3,11],[79,443,1.7,7]],
9:[[273,411,2,7],[259.2,471.4,2.5,10],[318.9,430,1.5,6],[200.5,462,1,5],[346.6,461,1.4,5]]
}
function spritePanes(k,sx,sy,w,H){
let a=darkness();if(a<.03)return
let scale=w/408
for(let [x,y,b,h] of housePanes[k]||[])glowPane((x*1254/540-sx)*scale-w/2,(y*1254/540-sy)*scale+19-H,b*2.322*scale,h*2.322*scale,a)}
function shopPanes(n){
let a=darkness();if(a<.03)return
let data={2:[[23,87,5,9]],4:[[81,47,5,9],[99,43,4,8]],5:[[37,70,10,11]],6:[[90,49,6,10],[64,49,6,9]],7:[[94,49,7,11]],10:[[21,72,4,9],[31,73,4,9],[39,74,4,9]],11:[[53,30,5,8],[103,55,4,9],[115,52,4,9]],12:[[24,84,5,15],[33,87,5,14],[43,89,5,14],[79,67,6,14]],13:[[43,37,5,12],[54,37,5,12],[92,96,4,10],[105,93,4,10]],14:[[34,44,6,9],[62,45,5,9],[80,38,6,9]]}
for(let [x,y,b,h] of data[n]||[])glowPane(-52+(x*2.322-3)*104/307,-83+(y*2.322-3)*104/307,b*.74,h*.74,a)}
const roofPlanes={
0:[[38,89,80,71,96,99,85,102,77,87,67,93,72,109,52,116]],
1:[[149,78,163,60,187,68,174,88],[192,72,202,64,212,75,205,79],[206,78,232,87,224,94,205,85]],
2:[[266,104,286,96,293,106,274,114]],
4:[[544,70,569,46,592,70,570,77],[529,108,544,99,560,103,547,114]],
5:[[657,91,709,75,724,96,714,99,698,87,683,110],[685,112,717,102,722,110,691,122]],
6:[[784,89,811,79,822,90,797,103],[814,104,832,92,851,98,838,114],[768,108,781,98,797,104,781,115]],
7:[[886,95,915,80,924,91,900,102],[926,76,960,87,958,96,929,87],[913,118,924,112,936,118,926,124],[916,70,925,61,935,70,925,74],[964,81,975,71,985,81,975,84]],
8:[[44,216,60,206,77,216,60,221]],
9:[[120,225,132,200,144,225],[142,204,152,178,164,204],[172,185,186,153,199,185],[161,228,176,195,189,228],[213,205,223,183,234,205],[231,225,244,200,255,225],[197,216,205,189,214,216]],
10:[[269,209,280,178,290,209],[299,177,306,153,312,177],[314,177,320,153,327,177],[335,209,345,177,355,209],[250,231,261,209,269,231],[357,231,366,208,375,231]],
11:[[417,226,452,215,477,249,440,264],[388,258,412,227,416,231,397,258],[447,264,472,255,485,265,462,275]],
12:[[537,241,564,231,585,240,557,249]],
15:[[889,255,906,239,914,241,896,254],[910,238,920,236,928,252,923,257],[934,230,956,224,972,240,943,249],[949,254,970,248,983,258,967,264]],
16:[[40,387,80,378,94,395,74,426,53,416],[17,418,37,390,39,397,23,418]],
17:[[166,402,183,384,216,395,198,416],[153,415,183,405,194,417,167,427]],
18:[[270,416,291,390,327,379,299,421],[330,380,354,416,349,416]],
19:[[417,393,454,382,471,406,425,420],[397,417,412,396,416,400,406,417]],
20:[[546,386,579,378,597,401,562,410],[518,413,540,403,549,406,531,418]],
21:[[667,387,706,376,726,402,710,406,700,393,690,398,695,410,683,414],[689,416,719,408,726,415,695,423]],
23:[[922,396,966,382,986,407,943,421],[898,417,919,398,922,402,905,418]],
24:[[69,557,89,550,109,565,91,574]],
25:[[184,545,212,537,232,558,202,567],[141,575,163,558,180,564,157,579]],
26:[[322,556,334,551,345,561,331,567]],
27:[[422,543,460,535,473,552,437,559],[428,576,471,565,485,574,442,586],[389,576,415,562,430,567,409,576]],
28:[[539,546,583,537,604,565,559,576],[517,571,532,548,536,552,523,572]],
29:[[646,560,663,530,706,531,687,564],[640,583,648,570,698,575,689,588]],
30:[[773,565,792,535,840,541,824,569],[763,575,778,565,796,568,778,580]],
31:[[920,566,957,557,971,569,931,578]],
32:[[13,725,33,702,82,695,56,728]],
33:[[161,705,215,693,236,716,181,727]],
34:[[302,695,337,692,360,713,329,721],[264,733,275,725,275,730]],
35:[[410,710,426,693,460,705,472,720,429,706],[389,732,408,719,416,731]],
36:[[556,725,585,729,604,745,576,745],[533,705,545,695,557,705]],
37:[[657,705,699,701,713,701,703,724,688,725,683,708,676,724,666,725],[643,743,704,744,693,755,654,752]],
38:[[791,703,834,696,850,717,806,730]]
}
const drifts=new Map()
function snowLevel(){
 let day=s.day%80+(clock+fraction())/8
 if(q()===3)return Math.min(1,(day-60)/15+(s.snowStorms||0)*.09)
 return s.day>=80&&day<4?1-day/4:0
}
function dustRoof(k,planes=roofPlanes[k]){
 if(!planes||!s)return
 let cover=snowLevel()
 if(cover<=0&&s.storm&&q()!==3&&!s.world.low){
 let ox=typeof k==='number'?k%8*125+62:0,oy=typeof k==='number'?Math.floor(k/8)*160+130:0
 g.save();g.translate(-ox,-oy)
 for(let pts of planes){let ys=pts.filter((_,i)=>i%2),grad=g.createLinearGradient(0,Math.min(...ys),4,Math.max(...ys)+1)
 grad.addColorStop(0,'#c4e8ff38');grad.addColorStop(1,'#15253252');g.fillStyle=grad;g.beginPath()
 for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()}
 g.restore()}
 if(cover<=0)return
 let key=k+'_'+Math.floor(cover*24),img=drifts.get(key)
 if(!img){
 let pad=document.createElement('canvas');pad.width=320;pad.height=340
 let pen=pad.getContext('2d'),ox=typeof k==='number'?k%8*125+62:0,oy=typeof k==='number'?Math.floor(k/8)*160+130:0
 pen.scale(2,2);pen.translate(80-ox,155-oy)
 let level=Math.floor(cover*24)/24
 for(let pts of planes){
 let xs=pts.filter((_,i)=>!(i%2)),ys=pts.filter((_,i)=>i%2),top=Math.min(...ys),low=Math.max(...ys)
 pen.save();pen.beginPath();for(let i=0;i<xs.length;i++)pen.lineTo(xs[i],ys[i]);pen.closePath();pen.clip()
 let grad=pen.createLinearGradient(0,top,6,low)
 grad.addColorStop(0,'#fcffff');grad.addColorStop(.68,'#e7f0f7');grad.addColorStop(1,'#9cb6d0')
 pen.fillStyle=grad
 let right=Math.max(...xs)
 for(let x=Math.min(...xs);x<right;x++)for(let y=top;y<=low;y++){
 let n=Math.sin(x*47+y*71)*4321;n-=Math.floor(n)
 let band=.34+.19*Math.sin(x*.33+y*.21)+.12*Math.sin(x*.74-y*.59)+.29*n-.14*(y-top)/(low-top)
 pen.globalAlpha=Math.min(.93,Math.max(0,(level-band)*3.6))*(.68+.30*n)
 if(pen.globalAlpha)pen.fillRect(x,y,1.02,1.02)
 }
 pen.globalAlpha=level*.42;pen.strokeStyle='#f4fcff';pen.lineWidth=1.25;pen.stroke();pen.restore()
 }
 img=pad;if(drifts.size>110)drifts.clear();drifts.set(key,img)
 }
 g.save();g.globalAlpha*=Math.min(1,cover*9);g.drawImage(img,-80,-155,160,170);g.restore()
}

function block(x,y,w,h,stone,roof){
g.save();g.translate(x,y)
let A=stone?'#cec3a5':'#ffe0a5',D=stone?'#726f68':'#946444'
poly(D,0,0,w,-w/2,w,-w/2-h,0,-h);poly(A,0,0,-w,-w/2,-w,-w/2-h,0,-h)
for(let i=0;i<h;i+=6)for(let j=-w;j<w-4;j+=8)rect((i+j)%5?'#25150e24':'#fffad533',j,-i-Math.abs(j)*.5-4,7,3)
for(let j of [-.92,-.52,0,.48,.91]){rect(stone?'#544e453d':'#593525',w*j-1,-h-Math.abs(w*j)/2,3,h);if(Math.abs(j)>.4&&Math.abs(j)<.6){rect('#291f1b',w*j-3,-h*.8-w/4,6,10);if(darkness()>.03)glowPane(w*j,-h*.8-w/4+5,4,8,darkness())}}
diamond('#4c4640',0,-h-w/2,w)
if(roof){let a=w+4,b=-h-w*1.65
poly(roof,0,b,-a,-h-a/2,0,-h+3,a,-h-a/2);poly('#1b11145c',0,b,0,-h+3,a,-h-a/2)
for(let i=.2;i<1;i+=.14)poly('#ffdd9a55',-a*i,b+(w*1.65-a/2)*i,0,b+(w*1.65+3)*i,0,b+(w*1.65+3)*i+1,-a*i,b+(w*1.65-a/2)*i+1)
dustRoof('block'+w+'_'+h,[[0,b,-a,-h-a/2,0,-h+3,a,-h-a/2]])
}else for(let j=-w;j<=w;j+=8){rect(A,j-2,-h-Math.abs(j)/2-6,5,8);rect(D,j+2,-h-Math.abs(j)/2-6,2,8)}
g.restore()}
function building([i,j,k]){
g.save();g.translate((i-j)*60,(i+j)*30);if(k===0)oval('#21191348',2,3,39,13);else oval('#21191352',10,1,49,17)
let red=k==10?'#24242c':'#a62d20'
if((k==0&&houseArt(i,j))||workshop(k,i,j)||craft(k)||sprite(k)){
// Keep the original painted sprites; only small, grounded production accents.
if(g.canvas===c&&[2,12,13,14].includes(k)){
 const b=s.build.find(a=>a[0]===i&&a[1]===j&&a[2]===k);
 if(b&&!b[3]&&!exhausted(b)&&working(b)){
  g.save();for(let n=0;n<4;n++){let f=(t*.35+n*.25)%1;g.globalAlpha*=1;oval('rgba(177,158,130,'+((1-f)*.13)+')',-9+f*7+n*2,8-f*12,1.5+f*3,1+f*2)}g.restore();
 }
}
g.restore();return}if(k==3){fieldArt(s.build.find(a=>a[0]==i&&a[1]==j&&a[2]==3))}
else if(k>=8){if(k>=9){block(0,-10,34,62,true,'#53607a');flag(0,-128,red);block(-31,0,17,55,true,'#46536b');block(31,0,17,55,true,'#46536b')}
block(0,14,24,k==8?68:38,true);rect('#322823',-7,-4,14,18);oval('#322823',0,-4,7,5);if(k==8)flag(0,-70,red)}
else{
let w=k==4?19:29,h=k==4?64:32
block(0,7,w,h,k==2||k==4||k==7,['#b65330','#82613d','#615853','','#994831','#cd6539','#8f2328','#425670'][k]);rect('#462e20',-6,-11,12,18);rect('#926137',-4,-9,8,16)
if(k==4){g.save();g.translate(-7,-52);g.rotate(sails115(i,j));for(let a=0;a<4;a++){g.rotate(Math.PI/2);rect('#473325',-1,0,3,45);rect('#fff2ca',1,11,9,33);for(let u=12;u<44;u+=6)rect('#836039',1,u,9,1)}g.restore()}
if([0,5,1].includes(k)){rect('#684f3a',11,-65,7,24);for(let a=0;a<5;a++){let f=(t*10+a*7)%35;oval('#f6efd644',15+f*.45,-65-f,3+f/6,4+f/7)}}
if(k==7)flag(0,-74,red)
if(k==6)for(let a=-25;a<26;a+=6)rect(a%4==-1?'#eec989':'#a53220',a,-19,6,11)
if(k==1||k==2)for(let a=0;a<8;a++)oval(k==1?'#a26c37':'#9b9589',23+a%4*6,5-Math.floor(a/4)*6,5,4)
}g.restore()}
const tasks=[4,5,12,13,14]
const xy=b=>[(b[0]-b[1])*60,(b[0]+b[1])*30]
const point=(b,x,y)=>{let [u,w]=xy(b);return [u+x,w+y]}
const mix=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*Math.max(0,Math.min(1,f)))
const door=b=>{
 let frame=entry91(b)
 if(frame)return offset93(b,(frame[0]+frame[1])/2,(frame[2]+frame[3])/2)
 return b[2]===5?offset93(b,6,9):offset93(b,-6,1)
}
const dock=b=>point(b,...pad93(b))
const detail=new Image()
detail.onload=()=>season=-1
detail.src='assets/graphics/graphics-03.webp'
const millMotion115=new WeakMap()
function sails115(i,j){
 const b=s.build.find(a=>a[0]===i&&a[1]===j&&a[2]===4)
 if(!b||b[3])return 0
 let a=millMotion115.get(b)
 if(!a){a={last:t,angle:0};millMotion115.set(b,a)}
 const dt=Math.max(0,Math.min(.18,t-a.last));a.last=t
 if(working(b)&&!s.battle&&!(s.cool.revolt>s.day)){
  const milling=b[5]?.p>0&&!absent98(b)
  a.angle=(a.angle+dt*(milling?2.65:.57)*(s.storm?1.18:1))%(2*Math.PI)
 }
 return a.angle
}
function workshop(k,i,j){
if(!detail.naturalWidth)return false
if(k==1){g.drawImage(detail,518,603,735,645,-54,-77,108,96);dustRoof(1);return true}
if(k!=4)return false
g.drawImage(detail,68,1,451,589,-38,-88,80,106);dustRoof(4);if(darkness()>.03){glowPane(15,-29,3.6,6,darkness());glowPane(20,-10,3.5,6,darkness())}
g.save();g.translate(15,-50)
g.rotate(sails115(i,j))
for(let a=0;a<4;a++){g.rotate(Math.PI/2);rect('#46291a',-2,0,4,47);rect('#be894f',-1,1,1,45);poly('#fff1cc',2,12,11,15,12,46,2,46);for(let u=15;u<47;u+=5)rect('#976640',2,u,10,1);rect('#71492c',10,15,1,32)}
oval('#462c1c',0,0,5,5);oval('#d5a066',-1,-1,3,3);g.restore();return true}
const rawBatchFactor=2
function timberYield111(c,amount){
 if(!s.storm)return amount
 const units=amount*(blizzard()?15:18)+(c.timberRemainder111||0)
 c.timberRemainder111=units%20
 return Math.floor(units/20)
}
function timber(){return rawBatchFactor*2*(count(17)||1)*3*(count(1)?2:1)*(count(17)||count(1)?1:0)}
function wallStart(){
if(s.wall||s.battle)return
if(pay(24,36)){s.wall=1;sel=-1;X=Y=0;say('Gradnja zida · 16 dana');ui()}}
function wallMenu(){return s.wall?(s.wall>=129?waiting.has('wall')?'<p>Bedem · čeka radnika</p>':'<p>Bedem · odbrana ×2</p>':'<p>Bedem · '+Math.floor((s.wall-1)/128*100)+'%</p>'):B('Zaštitni zid · 24 / 36','wallStart()')+'<small>Oko zamka · 16 dana · +100% odbrane</small><hr>'}
function wall(front){
if(!s.wall)return
let h=Math.ceil(21*Math.min(1,s.wall/129))
g.save()
for(let m of [-1,1]){
g.save();g.transform(m,front?-.5:.5,0,1,0,front?37:-37)
for(let a=front?11:0;a<74;a+=7){
rect('#413e3a',a,1-h,7,h+2)
for(let j=0;j<h;j+=5)rect(['#827769','#a59b87','#bcb29a'][(a+j)%3],a,1-h+j,6.6,Math.min(4.5,h-j))
rect('#e5d9b7',a,-h,7,2)
if(s.wall>=129&&a%2)rect('#b8aa90',a,-h-5,6,6)
}
g.restore()
if(front){block(m*70,2,13,h+9,true);if(s.wall==129)flag(m*70,-h-16,'#a52e20')}
}
if(front){let lift=gatesShut()?21:3;for(let i=-9;i<10;i+=3)rect('#392619',i,34-h,2,lift);for(let m of [-1,1])block(m*14,35,7,h+5,true);rect('#55402e',-12,30-h,24,5);rect('#d9c59a',-12,29-h,24,2)}
g.restore()}
const cachedRoads=new Map()
function lane(home,b){
let id=[home[0],home[1],home[2],face93(home),b[0],b[1],b[2],face93(b)].join()
if(!cachedRoads.has(id)){
 let route=findRoad(home,b)
 route.splice(1,0,...approach93(home).reverse())
 route.splice(route.length-1,0,...approach93(b))
 cachedRoads.set(id,route)
}
let base=cachedRoads.get(id),result=base.slice();if(base.blocked)result.blocked=true;return result}
function findRoad(home,b,busy){
let path=directLane(home,b)

let lake=new Set(tiles.filter(p=>p.k=='river'&&!s.roads[p.i+','+p.j]).map(p=>[p.i,p.j].join()))
function wet(i,j,u,w){
let a=Math.max(i,u),d=Math.max(j,w)
return i==u?lake.has([a,d].join())&&lake.has([a+1,d].join()):lake.has([a,d].join())&&lake.has([a,d+1].join())
}
let queue=[[home.slice(0,2)]],seen=new Set([home.slice(0,2).join()])
for(let route of queue){
let [i,j]=route.at(-1)
if(i==b[0]&&j==b[1])return [path[0],...route.map(a=>point(a,0,s.world.gates?.[a.join()]?0:30)),dock(b)]
let next=[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]
next.sort((a,d)=>near(a,b)-near(d,b)+(s.roads[d.join()]||0)-(s.roads[a.join()]||0))
for(let [x,y] of next){
let id=[x,y].join()
if(Math.abs(x)>radius||Math.abs(y)>radius||seen.has(id)||busy?.has(point([x,y],0,30).join())||s.world.walls[id]&&!s.world.gates?.[id]||wet(i,j,x,y))continue
seen.add(id);queue.push([...route,[x,y]])
}}
path.blocked=true;return path}
function directLane(home,b){
let pts=[home[2]==9&&!face93(home)?point(home,0,17):dock(home),point(home,0,30)],i=home[0],j=home[1]
while(i!=b[0]||j!=b[1]){
if(Math.abs(b[0]-i)>=Math.abs(b[1]-j))i+=Math.sign(b[0]-i)
else j+=Math.sign(b[1]-j)
pts.push([(i-j)*60,(i+j)*30+30])
}
pts.push(dock(b));return pts}
let streets=[],streetKey='',paving
function roads(list){
let key=roadEra()+"|"+s.build.map(b=>b.slice(0,3).join()+!!b[3]).join("|")+s.runs.filter(j=>j.kind=="grain").map(j=>j.n+"-"+j.to).join(",")
if(key!=streetKey){
streetKey=key;streets=[];let done=new Set()
paving=document.createElement('canvas');paving.width=radius*240+240;paving.height=radius*120+240
ctx=paving.getContext('2d');ctx.translate(radius*120+120,radius*60+120)
s.build.forEach((b,n)=>{
if(!n||!inside(b))return
let route=lane(s.build[0],b);streets.push({route,b,n})
let routes=[route],hub=warehouse(b);if(hub&&hub!==b&&b[2] in output)routes.push(lane(hub,b))
if(b[2]==3){
let j=s.runs.find(a=>a.kind=="grain"&&a.n==n)
if(j)routes.push(j.fieldRoute||j.route)
else {let m=nearestMill(b);if(m)routes.push(lane(b,m))}}
for(let route of routes)if(route&&!route.blocked)for(let u=1;u<route.length;u++){
let A=route[u-1],D=route[u];let id=A.join()+'|'+D.join()
if(done.has(id))continue
done.add(id)
let l=Math.max(1,Math.ceil(Math.hypot(A[0]-D[0],A[1]-D[1])/3))
for(let a=0;a<=l;a++){
let [x,y]=mix(A,D,a/l)
let era=roadEra()
oval('#49332399',x,y,12+era,6.5+era*.45);oval(['#c49c64','#ae956f','#786f61','#56555a'][era],x,y,10+era,5+era*.5)
if(era===1)for(let m of [-1,1])oval('#775d4044',x+4*m,y-2*m,2,1)
}
if(roadEra()>=2){
let dir=Math.sign((D[1]-A[1])*(D[0]-A[0]))||1,royal=roadEra()==3
for(let i=0;i<l;i+=2){for(let j=-2;j<=2;j++){
let [x,y]=mix(A,D,(i+Math.abs(j)%2)/l),u=x+j*3,w=y-j*1.5*dir
diamond(royal?(Math.abs(j)==2?'#d7c296':(i+j)%3?'#a9adb0':'#c3c7c5'):(i+j)%3?'#aea28c':'#8f8575',u,w,5.8)
oval('#ffffff44',u,w-1,1.8,.5)}}}
else for(let a=0;a<l*3;a++){
let [x,y]=mix(A,D,a/(3*l)),f=Math.sin(a*31+x*12)*4
oval(a%3?'#f5d79b88':'#60442e77',x+f,y+Math.sin(a*8)*4,1.9,1)
}
}})
ctx=g
}
drawRegion(paving)
}
const output={1:0,17:0,2:1,3:2,11:2,4:3,5:4,12:6,13:5,14:7,15:8,16:9}
const freight=[20,21,2,3,4,13,12,14,22,23]
const lumber=b=>b[2]==1||b[2]==17
function yard(b){return b[5]??={p:0,stock:0}}
function put(b,amount){if(amount>0){let c=yard(b);if(!capacity[b[2]]){c.bonus=(c.bonus||0)+amount*[0,.10,.20,.35][grade120(c.skill)];amount+=Math.floor(c.bonus);c.bonus%=1}if(b[2]===5)realm120().bread=(realm120().bread||0)+amount
if(b[2]===13)realm120().gold=(realm120().gold||0)+amount
c.stock+=amount;let a=govt();a.output=(a.output||0)+amount}}
function migrate(){s.forest??={};season=-1;
if(!s.forest112){
 for(const key in s.forest)if(s.forest[key]>0)s.forest[key]=Math.ceil(s.forest[key]*renewal/192)
 s.forest112=true
}
if(!s.freight){
for(let b of s.build)if(b[2]==4&&b[5])b[5].stock=0
s.runs=(s.runs||[]).filter(a=>a.age>=a.len).map(a=>({...a,item:4,qty:6,route:lane(s.build[0],s.build[a.n])}))
s.freight=1
}
s.runs??=[]
for(let b of s.build)if(lumber(b))assignTree(b)
}
const renewal=2*20*8 // two seasons, 20 days each, eight simulation steps per day
function expedition95(b,hunt){
 const c=yard(b),w=s.world||{},block=new Set(s.build.filter(a=>a!==b&&a[3]!==-1).map(a=>a.slice(0,2).join()))
 const land=new Map(),animals=new Map(),busy=new Set()
 for(let a of s.build)if(a!==b&&a[3]!==-1)busy.add(hunt?a[5]?.prey:a[6]?.join())
 if(hunt)s.gameAnimals.forEach((a,i)=>{if(!a.rest&&!busy.has(i))animals.set([a.x,a.y-19].join(),i)})
 for(let p of tiles){
 let id=[p.i,p.j].join()
 if(!block.has(id)&&!p.peak&&(p.k!=='river'||s.roads?.[id])&&(!w.walls?.[id]||w.gates?.[id]&&!gatesShut()))land.set(id,p)
 }
 let root={i:b[0],j:b[1],n:0},queue=[root],seen=new Set([b.slice(0,2).join()]),pool=[]
 for(let a of queue)for(let [i,j] of [[a.i+1,a.j],[a.i,a.j+1],[a.i-1,a.j],[a.i,a.j-1]]){
 let id=[i,j].join(),p=land.get(id)
 if(!p||seen.has(id))continue
 let node={i,j,n:a.n+1,prev:a,id,prey:animals.get([p.x,p.y].join())}
 seen.add(id);queue.push(node)
 if(p.k==='wood'&&(hunt||!busy.has(id)&&!s.forest[id]))pool.push(node)
 }
 if(!pool.length)return null
 if(hunt&&pool.some(n=>n.prey!=null))pool=pool.filter(n=>n.prey!=null)
 let turn=(hunt?c.round:c.turn)||0,far=pool.at(-1).n
 let goal=hunt?[3,far*.48,far*.84,far*.64][turn%4]:pool[0].n
 let pick,best=Infinity
 for(let n of pool){
 if(!hunt&&b[6]?.join()===n.id){pick=n;break}
 let angle=Math.atan2(n.j-b[1],n.i-b[0])
 let score=Math.abs(n.n-goal)-(hunt?Math.min(6,far*.35):.48)*Math.cos(angle-turn*2.4-b[0])
 if(!hunt&&n.n>goal)continue
 if(score<best){best=score;pick=n}
 }
 let nodes=[],path=[offset93(b,0,hunt?16:12)]
 for(let n=pick;n.prev;n=n.prev)nodes.unshift(n)
 for(let n of nodes){
 let [x,y]=xy([n.i,n.j]),dir=x>=path.at(-1)[0]?1:-1
 path.push(n===pick?[x-dir*(hunt?39:25),y+(hunt?6:17)]:[x,y+5])
 }
 return {path,len:streetLength(path),target:[pick.i,pick.j],prey:pick.prey??null}
}
function assignTree(b){
 s.forest??={}
 let c=yard(b)
 if(b[6]&&c.wood95)return
 if(c.retry95>0){c.retry95--;return}
 let tour=expedition95(b,false)
 if(!tour){c.retry95=16;return}
 b[6]=tour.target;c.wood95=tour
 if(!(b[6].join() in s.forest)){s.forest[b[6].join()]=0;season=-1}
}

function woodSprite(){
 if(detail.naturalWidth)g.drawImage(detail,630,0,608,587,-36,-72,72,73)
 else {poly('#56361c',-5,0,-2,-5,0,-35,2,-5,5,0);oval('#447230',0,-43,23,31)}
}
function cutBase(){
 poly('#563721',-7,0,-4,-4,4,-4,7,0,2,-1,-1,1)
 oval('#dca65a',0,-4,4,1.5)
}
function youngTrees(list){
let occupied=new Set(s.build.filter(b=>b[6]).map(b=>b[6].join()))
for(let [key,left] of Object.entries(s.forest)){
if((left===0||left>renewal*.93)&&occupied.has(key)&&s.build.some(b=>b[6]?.join()===key&&!absent98(b)&&working(b)))continue
let [x,y]=point(key.split(',').map(Number),0,14)
list.push([y,()=>{
let f=Math.min(1,1-left/renewal),size=Math.max(0,(f-.07)/.93)
g.save();g.translate(x,y);oval('#201e1666',0,0,6+16*size,4)
if(size<.28){g.save();g.globalAlpha*=1-size/.28;cutBase();g.restore()}
if(size>0){g.scale(size,size);woodSprite()}
g.restore()
}])}}
function sheaf(x,y){
g.save();g.translate(x,y)
for(let n=-3;n<=3;n++){
poly(n%2?'#d99b32':'#ffdc74',n*1.6,0,n*.45,-7,n*1.8,-17,n*.45+1,-7,n*1.6+1,0)
oval(n%2?'#efb340':'#ffe181',n*1.8,-16+Math.abs(n),1.4,3)}
rect('#814421',-4,-9,8,3);rect('#d88432',-4,-9,8,1);g.restore()}
function cube(x,y){
poly('#756d61',x-8,y-12,x,y-8,x,y,x-8,y-4)
poly('#49494a',x+8,y-12,x,y-8,x,y,x+8,y-4)
diamond('#d9d5bc',x,y-12,8);rect('#b1ad99',x-6,y-9,3,1);rect('#a2a19a',x+2,y-6,1,2)}
function harvesting115(b){return b?.[2]===3&&b[5]?.p>=48&&b[5].p<72}
function fieldPaused115(b){return !harvesting115(b)&&(q()===3||s.storm||s.cool.drought>s.day&&!s.learn[0])}
function fieldArt(b){
let p=b?.[5]?.p||0,f=Math.min(1,p/48),cut=Math.max(0,Math.min(1,(p-48)/14))
diamond('#553923',0,0,56)
for(let i=-24;i<=24;i+=4){
poly('#906238',i-25,(i+25)/2,i+25,(i-25)/2,i+27,(i-23)/2,i-23,(i+27)/2)
for(let j=-24;j<=24;j+=3){
let x=i-j,y=(i+j)/2,h=(11+3*Math.sin(i*11+j))*f
if(cut>0&&(i+24)/49<cut){rect('#c99851',x,y-2,1,2);continue}
let col=b?.[5]?.crop===3?'#71a647':b?.[5]?.crop===4?'#9292bf':b?.[5]?.crop===5?'#76583a':f<.38?'#88b044':f<.72?'#b7c448':f<.93?'#d8b040':'#f3be43'
poly(col,x-1,y,x+Math.sin(t*3+i)*2,y-h,x+1,y)
if(f>.48)oval(j%2?'#ffdf72':col,x+Math.sin(t*3+i)*2,y-h,1.1,2.4)
}}
if(q()==3&&!harvesting115(b))diamond('#eaeff0ab',0,0,54)
}
function harvesters(b,list){
if(!harvesting115(b))return
let p=Math.min(72,yard(b).p+fraction())
let f=Math.min(1,(p-48)/14)
for(let m of [-1,1]){
let i=-24+f*48,j=m*12
let pos=point(b,i-j,(i+j)/2+4),cutEnd=pos
if(p>=62)pos=mix(pos,dock(b),Math.min(1,(p-62)/7))
let picking=p<62,goal=dock(b),angle=picking?Math.PI/4:Math.atan2(2*(goal[1]-cutEnd[1]),goal[0]-cutEnd[0])
actor(list,pos,3,p>=62&&p<69?25:0,Math.cos(angle)<0?-1:1,Math.min(1,(72-p)/3),picking?(p-48)*3+m:0,p<69?1:0,angle,picking?'sickle':'',picking?.26:0,picking?f*48*Math.SQRT2:streetLength([cutEnd,pos]))
if(p<62)for(let a=1;a<=3;a++)if(f>a*.25){let [x,y]=point(b,-30+a*12-j,(-30+a*12+j)/2);list.push([y+1,()=>sheaf(x,y)])}
}}
function stoneWorker(b,list){
let p=(b[5]?.p||0)+fraction()/(b[5]?.level||1),origin=offset93(b,-16,1),end=dock(b)
if(p<4)return
let pos=p<13?mix(origin,end,(p-4)/9):mix(end,origin,(p-13)/3)
let a=Math.atan2((end[1]-origin[1])*2,end[0]-origin[0])+(p<13?0:Math.PI)
actor(list,pos,2,p<13?21:0,Math.cos(a)<0?-1:1,Math.min(1,p-4,(16-p)/2),0,1,a,'',0,streetLength([p<13?origin:end,pos]))}
const people=new Image()
people.src='assets/graphics/graphics-04.webp'
function person(k){
if(!people.naturalWidth)return
let n=({3:0,11:0,4:1,5:2,9:3,17:4,22:4,2:5,12:6,13:6,14:6,18:7,15:5,16:5})[k]??1
g.drawImage(people,(n%4)*256+14,n<4?0:258,228,253,-11,-34,23,26)}
function chimney(b,p){
 const remastered=window.LivingRemastered?.hasBuilding(b),origin=window.LivingRemastered?.smokeAt(b);if(remastered&&!origin)return;
 const bakery=remastered&&b[2]===5;
 if(bakery&&p<=0)return;
 const [x,y]=origin||offset93(b,-19,-57),heat=p>0?.52+.48*Math.max(0,Math.min(1,p/7,(32-p)/6)):.22
 const time=t*1.25+b[0]*.71+b[1]*1.17,particles=bakery?15:25;
 g.save()
 for(let i=0;i<particles;i++){
  let f=((time*.55+i/particles)%1+1)%1,r=bakery?1.1+f*4.7:1.9+f*(8+heat*6)
  let drift=bakery?5+3*Math.sin(time*.7):18+9*Math.sin(time*.7)
  let u=x+f*f*drift*(s.storm?1.7:1)+Math.sin(time*3-f*10)*f*f*(bakery?2:5)
  let v=y-f*(bakery?26+heat*13:46+34*heat)+f*Math.cos(i*5)*(bakery?1:3)
  g.globalAlpha=heat*(bakery?.52:.38)*(1-f)**1.6
  const fog=g.createRadialGradient(u,v,0,u,v,r*1.45)
  fog.addColorStop(0,'#ede5d6');fog.addColorStop(.58,'#cdc7bdac');fog.addColorStop(1,'#857f7700')
  oval(fog,u,v,r*1.45,r*1.45)
 }
 g.restore()
}
function nearestMill(b){
let best,score=Infinity
for(let a of s.build)if(a[2]==4&&!a[3]&&active(a)){
let d=near(a,b)+(a[5]?.input||0)/3
if(d<score){best=a;score=d}}
return best}
function transport(route){
if(s.vehicle!==2)return s.vehicle;if(s.world.wear>=100)return 0
return route.length>=6?2:s.vehicles?.[1]?1:0
}
function shipment(n,kind,route,item,qty,to=-1){
let hub=kind=="ordinary"&&s.build[n][2]!=4&&warehouse(s.build[n]);if(hub)route=lane(hub,s.build[n])
if(route.length>5&&s.runs.length>=2&&['grain','ordinary'].includes(kind)){
 let load=new Map(),busy=new Set()
 for(let j of s.runs)for(let pt of j.route?.slice(2,-2)||[]){
 let key=pt.join();load.set(key,(load.get(key)||0)+1);if(load.get(key)>=2)busy.add(key)}
 let a=kind==='grain'?s.build[n]:hub||s.build[0],b=kind==='grain'?s.build[to]:s.build[n]
 if(b&&route===lane(a,b)&&route.slice(2,-2).some(p=>busy.has(p.join()))){
 busy.delete(point(b,0,30).join());let alt=findRoad(a,b,busy)
 alt.splice(1,0,...approach93(a).reverse());alt.splice(alt.length-1,0,...approach93(b))
 if(!alt.blocked&&alt.length<=route.length+2&&transport(alt)===transport(route))route=alt
 }}
let cart=transport(route)
if(cart===2)s.lastWagon=n
let paved=route.filter(([x,y])=>s.roads[Math.round(x/120+(y-30)/60)+','+Math.round((y-30)/60-x/120)]).length
s.runs.push({hub:hub?hub.slice(0,2):null,n,kind,route,item,qty,to,age:0,cart,len:Math.max(6,Math.ceil((route.length-1)*4*(1/(1+.5*paved/route.length))*(s.storm&&paved<route.length/2?1.5:1)/(1+cart*.22+(cart===2&&s.learn[12]?.35:0))))})
}
function loadLimit(k,cart){
 const base=[0,6,2,11,3,6][k]||6
 return base*maxLoad(cart)*(k==1||k==17||capacity[k]?rawBatchFactor:1)
}
function take(c,k,cart){let amount=Math.min(c.stock,loadLimit(k,cart));c.stock-=amount;return amount}
function dispatch(){if(blizzard())return;
let startAt=((s.lastWagon||0)+1)%s.build.length
let order=s.build.map((_,i)=>(i+startAt)%s.build.length).sort((i,j)=>2*(Number(!!s.build[j][5]?.rush)-Number(!!s.build[i][5]?.rush))+priority120(s.build[j])-priority120(s.build[i]))
order.forEach(n=>{
let b=s.build[n]
let k=b[2]
if(!active(b)||b[3]||!(k in output)||s.runs.some(j=>j.n==n))return
let c=yard(b);let room=space()-s.r.real[item120(b)]
let spare=[c.wax,c.wool,c.milk,c.cattle,c.hides,c.rock].some((x,i)=>x>0&&s.r.real[[28,25,21,23,10,1][i]]<space())
if(k!=3&&room<=0&&!spare)return
if(!c.stock&&!spare&&k!=5||k==5&&!c.stock&&!s.r[3])return;let road=lane(s.build[0],b)
if(k===3&&item120(b)!==2){
 if(room>0&&!road.blocked)shipment(n,'ordinary',road,item120(b),0)
 return}
let mill=k==3?nearestMill(b):null
if(k==3){if(!mill)return;road=lane(b,mill)}
if(k!=3&&k!=4&&k!=5){let a=warehouse(b);if(a)road=lane(a,b)}if(road.blocked){b[4]="Put zatvoren · izgradi kapiju ili most";return}let cart=transport(road)
if(cart===2&&s.runs.filter(j=>j.cart===2&&localRun(j)).length>=1+Math.min(s.world.fleet,count(54)*3))return
if(k==3){
shipment(n,'grain',road,2,cart==2?0:take(c,k,cart),s.build.indexOf(mill))
if(cart==2){
let j=s.runs.at(-1)
j.fieldRoute=j.route;j.fieldLen=j.len
wagonLeg(j,'field',lane(s.build[0],b))
}
}else if(k==4&&c.stock){
if(cart==2)shipment(n,'ordinary',road,3,0);else shipment(n,'flour',road.reverse(),3,take(c,k,cart))
}else if(k==5){
let amount=Math.min(2*maxLoad(cart),s.r[3]);if(!c.stock&&amount+(c.input||0)<2)return
if(!amount&&!c.stock)return
if(cart==2&&!c.stock&&(c.input>=2||c.p))return
s.r[3]-=amount
shipment(n,'bake',road,3,amount)
}else if(c.stock||spare)shipment(n,'ordinary',road,output[k],0)
})}
function wagonLeg(j,leg,path){
j.leg=leg;j.route=path;j.age=0;j.len=Math.max(6,Math.ceil((path.length-1)*3))
}
function advance(){if(blizzard())return;
let carts=s.runs.filter(r=>r.cart&&r.age<r.len).map(r=>walkingPoint(r.route,r.age/r.len).p)

for(let j of s.runs){
courierTime(j);j.gateWait=false;let source=s.build[j.n];if(j.route?.blocked){j.gateWait=true;continue}
if(source&&gatesShut()&&s.world.gates&&j.route.some(([x,y])=>s.world.gates[[x/120+y/60,y/60-x/120]])){j.gateWait=true;continue}
if(!source||source[3]){j.age=2*j.len+3;continue}
if(j.kind=='grain'&&j.qty&&(!s.build[j.to]||s.build[j.to][3]||!active(s.build[j.to]))){
yard(source).stock+=j.qty;j.qty=0;j.age=2*j.len+3;continue}
if(j.leg){
if(++j.age<j.len)continue
if(j.leg=='home'){j.age=2*j.len+3;continue}
if(j.leg=='field'&&active(source)&&working(s.build[j.to])){
wagonLeg(j,'mill',j.fieldRoute);j.len=j.fieldLen;j.qty=take(yard(source),3,2)
}else{
let dest=source
if(j.leg=='mill'){
dest=s.build[j.to];let target=yard(dest);target.input=(target.input||0)+j.qty;j.qty=0
}
wagonLeg(j,'home',lane(s.build[0],dest).reverse())
}
continue
}
if(!localRun(j))continue
if(j.age==2*j.len+2||j.kind=='flour'&&j.age==j.len-1){
let drop=(i,n)=>{let m=Math.min(n,Math.max(0,space()-s.r.real[i]));if(m){grant(i,m);if(i==13&&source[2]==19)s.world.fish=(s.world.fish||0)+m;let a=j.hub&&s.build.find(b=>b[2]==34&&b[0]==j.hub[0]&&b[1]==j.hub[1]);if(a){store120(a,i,m);yard(a).handled=(yard(a).handled||0)+m}}return n-m}
for(let e of j.extra120||[]){let rest=drop(e.i,e.qty);if(rest){let b=s.build.find(a=>cell98(a)===e.key);if(b)yard(b).stock+=rest;else grant(e.i,rest)}}delete j.extra120
j.qty=drop(j.item,j.qty);j.hides=drop(10,j.hides||0)
if(j.side)j.side=j.side.map((n,i)=>drop([28,25,21,23,1][i],n))
j.full=!!(j.qty||j.hides||j.side?.some(Boolean));if(j.full){
let back=yard(source)
back.stock+=j.qty;back.hides=(back.hides||0)+j.hides
if(j.side)j.side.forEach((n,i)=>{let key=['wax','wool','milk','cattle','rock'][i];back[key]=(back[key]||0)+n})
j.qty=j.hides=0;j.side=null;j.full=false
}}
let c=yard(s.build[j.n])
if(j.wait){
if(!c.stock){
if(c.input>=2||c.p>0)continue
j.wait=false;j.item=4;j.qty=0
}else{
j.wait=false;j.qty=take(c,5,j.cart);j.item=4}
}
j.yielding=false
if(!j.cart&&carts.length&&j.age<j.len&&!j.wait){
 let p=walkingPoint(j.route,j.age/j.len).p
 if(carts.some(a=>Math.hypot(a[0]-p[0],a[1]-p[1])<19)&&!j.yielded){j.yielding=true;j.yielded=true;continue}
 if(!carts.some(a=>Math.hypot(a[0]-p[0],a[1]-p[1])<30))j.yielded=false
}
j.age++
if(j.age==j.len){
if(j.cart==2&&!active(source)&&j.kind=='ordinary')continue
if(j.kind=='grain'){let target=yard(s.build[j.to]);target.input=(target.input||0)+j.qty;j.qty=0}
else if(j.kind=='flour'){s.r[3]+=j.qty;j.qty=0}
else if(j.kind=='bake'){
c.input=(c.input||0)+j.qty;j.qty=0
if(!c.stock)j.wait=j.cart!=2
else {j.item=4;j.qty=take(c,5,j.cart)}
}else{j.qty=take(c,s.build[j.n][2],j.cart);freight120(j);j.hides=c.hides||0;c.hides=0;j.side=[c.wax||0,c.wool||0,c.milk||0,c.cattle||0,c.rock||0];c.rock=c.wax=c.wool=c.milk=c.cattle=0}
}
if(j.age==2*j.len+3&&j.qty){grant(j.item,j.qty);s.r[10]+=j.hides||0;if(j.side)j.side.forEach((n,i)=>{if(n)grant([28,25,21,23,1][i],n)})}
}
s.runs=s.runs.filter(j=>j.age<2*j.len+3)
dispatch()
}
function summary(b){if(b[10])return "Proizvodnja je pauzirana";if(waiting.has(b))return "Čeka radnika";if(!active(b))return "Van granice · isporuke miruju";
let c=b[5]||{},k=b[2],j=s.runs.find(a=>s.build[a.n]==b)
let note=k==4?'Žito u mlinu · '+(c.input||0)+'<br>':k==5?'Brašno u pekari · '+(c.input||0)+'<br>':''
note+=R[item120(b)]+' · čeka '+(c.stock||0)
if(k==21)note+='<br>'+L('Odeća na zalihi','Clothes in stock')+' · '+resourceNumber(12)+'<br>'+L('Preostalo zima sa odećom','Winters covered')+' · '+Math.max(0,Math.ceil((s.cool.dress||0)/80)-year())
if(k==59)note+='<br>'+L('Sezonski prinos','Seasonal yield')+' · '+orchardQuarters[q()]*25+'%'
if(!j&&c.stock&&s.vehicle==2&&transport(lane(s.build[0],b))==2&&s.runs.some(a=>a.cart==2)&&s.r.real[output[k]]<space())note+='<br>Čeka zapregu';if(!j&&c.stock&&k!=3&&s.r.real[output[k]]>=space())note+='<br>Magacin pun · roba čeka kod objekta';if(j)note+='<br>'+(j.cart==2?'Zaprega · ':'')+(j.full?'Magacin pun · čeka istovar':j.wait?'Nosač čeka hleb':j.qty?R[j.item]+' × '+j.qty+((j.kind=='grain')?' → mlin':j.kind=='bake'&&j.item==3?' → pekara':' → zamak'):j.kind=='grain'||j.kind=='flour'?'Radnik se vraća':'Nosač dolazi')
else if(k==3&&item120(b)===2&&c.stock&&!nearestMill(b))note+='<br>Izgradi mlin za preuzimanje žita.'
if(lumber(b)||capacity[k])note+='<br>'+L('Po turi (nosač / kolica / zaprega)','Per trip (porter / cart / wagon)')+' · '+[0,1,2].map(t=>loadLimit(k,t)).join(' / ')
if(c.hides||j?.hides)note+='<br>Sirova koža · '+(c.hides||0)+' čeka, '+(j?.hides||0)+' na putu'
return note}
const capacity={2:150,12:240,13:100,14:200}
function isShaft(k){return k==2||k>=12&&k<=14}
function deepen(n){
let b=s.build[n]
if(!b||!isShaft(b[2])||!exhausted(b)||!inside(b)||!s.learn[6])return
let c=yard(b),id=b.slice(0,2).join(),level=(c.level||1)+1
if(!price(b[2]==2?{0:6*level}:{0:6*level,1:3*level}))return
c.level=level;c.p=c.elapsed=0;c.left=c.max;b[4]=''
s.mod[id]=c.left;(s.world.depth??={})[id]=level
workforce();eventLog(N[b[2]]+' · nivo '+level+' · obnovljeno '+c.max+' jedinica');ui()}
function mineUpgrade(b,n){
let c=yard(b),l=(c.level||1)+1
return '<hr><b>Dubinsko rudarstvo · nivo '+l+'</b><p>'+c.max+' jedinica · '+(l-1)+' hrane na '+(2*l+(b[2]==2?0:2))+' dana kopanja</p>'+
(!inside(b)?'Van granice':!s.learn[6]?B('Istraži dubinsko rudarstvo','openTab(6)'):B('Produbi · '+6*l+' drveta'+(b[2]==2?'':' i '+3*l+' kamena'),'deepen('+n+')',s.r[0]<6*l||b[2]!=2&&s.r[1]<3*l?'shortage':''))}
function deepCycle(b){
let c=yard(b),fee=c.level-1,duration=(b[2]==2?16:32)+16*fee
if(!c.elapsed){
if(food()<fee){b[4]='Čeka hranu · '+fee;return}
eat(fee);c.elapsed=0;b[4]=''}
let before=c.p
c.p=(b[2]==2?16:32)*++c.elapsed/duration
if(b[2]==2&&before<13&&c.p>=13)extract(b,1)
if(before<29&&c.p>=29)extract(b,b[2]==13?5:4)
if(!c.left||c.elapsed>=duration)c.p=c.elapsed=0}
function newSurvey(){
let w=s.surveyor;if(!w||w.route)return
let known=s.world.researchedSites??={}
for(let b of s.build)if(b[2]==2&&b[5]?.left===0&&!s.veins.some(a=>a[0]==b[0]&&a[1]==b[1]))s.veins.push([b[0],b[1],2,b[5].max])
for(let id in s.mod)if(s.mod[id]===0&&!s.veins.some(a=>a.slice(0,2).join()==id))s.veins.push([...id.split(',').map(Number),2,150])
for(let [i,j,k] of s.veins){
let key=[i,j]
if(known[key]||!(s.mod[key]===0||s.build.some(b=>b[0]==i&&b[1]==j&&isShaft(b[2])&&b[5]?.left===0)))continue
let p=tiles.filter(p=>owns(p.i,p.j)&&p.k=='grass'&&!p.peak&&!p.site&&!p.ore&&!p.vein&&!s.world.walls[[p.i,p.j]]&&!s.roads[[p.i,p.j]]&&s.mod[[p.i,p.j]]==null&&!s.build.some(b=>same(b,p))).sort((a,b)=>near([a.i,a.j],key)-near([b.i,b.j],key))[0]
if(!p)return
let id=[p.i,p.j]
known[key]=true;p.vein=k;p.limit=Math.ceil(capacity[k]*.6)
s.veins.push([...id,k,p.limit]);delete s.surveyed[id];delete w.done
eventLog('Prospektor ponovo ispituje teren · '+ore[k][0]);return}}
function reserve(b){
let c=yard(b)
if(isShaft(b[2]))c.level??=s.world.depth?.[b.slice(0,2).join()]||1;c.max??=tile(b[0],b[1])?.limit||capacity[b[2]];return c.left??=s.mod[b.slice(0,2).join()]??c.max
}
function extract(b,batch){
let c=yard(b),amount=Math.min(reserve(b),batch*rawBatchFactor)
if(!amount)return
put(b,amount);if(b[2]>=12)c.rock=(c.rock||0)+1
c.left-=amount
if(!c.left){
c.p=0;if(isShaft(b[2]))newSurvey();workforce()
say(N[b[2]]+' · Nalazište je iscrpljeno. Objekat je zatvoren.')
}else if(c.left<=c.max/10&&c.left+amount>c.max/10)say(N[b[2]]+' · Preostalo je 10% zaliha.')
}
function exhausted(b){return !!b&&!!capacity[b[2]]&&!(b[3]>0)&&reserve(b)===0}
function salvage(b){return cost[b[2]].map(x=>x/2)}
function salvageText(b){return salvage(b).map((x,i)=>x?String(x).replace('.',',')+' '+(i?'kamena':'drveta'):'').filter(Boolean).join(' + ')}
function mineInfo(b){
let left=reserve(b),max=yard(b).max||capacity[b[2]]
let l=yard(b).level||1;return (isShaft(b[2])?'Nivo '+l+' · '+(l-1)+' hrane / '+(2*l+(b[2]==2?0:2))+' dana<br>':'')+(left?'Preostalo '+left+' / '+max:'Zatvoreno · nalazište iscrpljeno')
}
function mineList(){
let a=s.build.filter(b=>capacity[b[2]])
return a.length?'<b>Nalazišta</b>'+a.map(b=>'<p>'+N[b[2]]+' ('+b[0]+', '+b[1]+')<br><small>'+(b[3]?'Gradnja · ':'')+mineInfo(b)+'</small>'+(exhausted(b)?B('Rušenje · povraćaj 50%','inspect('+s.build.indexOf(b)+')'):'')+'</p>').join('')+'<hr>':''
}
function mineMark(b,list){
let [x,y]=xy(b),left=reserve(b),f=left/yard(b).max
list.push([y+4,()=>{
g.save()
if(!left){
rect('#291c17eb',x-40,y-52,80,18)
g.textAlign='center';g.fillStyle='#ffb494';g.font='bold 11px Georgia';g.fillText(localText('ZATVORENO'),x,y-39)
g.translate(x-6,y-13)
for(let angle of [-.6,.6]){g.save();g.rotate(angle);rect('#432611',-17,-4,34,8);rect('#b7854c',-16,-3,32,5);rect('#382319',-14,-2,2,2);rect('#382319',12,-2,2,2);g.restore()}
}else{
rect('#231911e0',x-25,y-88,50,6);rect(f<=.1?'#e56642':'#e5bf63',x-24,y-87,48*f,4)
}
g.restore()
}])
}

function cycles(){
if(!v||s.battle||s.loss||!$('menu').hidden)return
for(let turn=0;turn<v;turn++){tick98();traffic113();seaStep();surveyStep()
for(let a of s.gameAnimals)if(a.rest>0)a.rest--;for(let key in s.forest)if(s.forest[key]>0)s.forest[key]--
for(let b of s.build){
let k=b[2];if(absent98(b)||b[3]||!active(b)||k==22)continue
if(s.cool.revolt>s.day&&k!=0)continue
if(year()-((staff98.get(b)?.born)??year())>=55&&s.world.tick98%10===0)continue
if(k===86){upkeep114(b);continue}
if(k>=23){extraWork(b);continue}
if(k==19&&q()==3&&shore({i:b[0],j:b[1]})?.lake){yard(b).p=0;continue}
if(k==18){hunting(b);continue}if(k==11||k>=18){ruralTick(b);continue}
if(capacity[k]&&!reserve(b))continue;if(isShaft(k)&&yard(b).level>1){deepCycle(b);continue}
if(k==2){let c=yard(b);if(++c.p==13)extract(b,1);if(c.p>=16)c.p=0;continue}
if(k==3){
if(yard(b).crop===5)continue;if(!fieldPaused115(b)){
let c=yard(b)
if(++c.p==69){
reap120(b,(s.learn[0]?14:11)+(s.learn[7]?3:0))
}
if(c.p>=72)c.p=0}
continue}
if(lumber(b)){
assignTree(b);if(!b[6])continue
let c=yard(b)
let limit=c.p<7?7:c.p<16?16:c.p<22?22:c.p<30?30:32
c.p=Math.min(limit,c.p+walkClock(b)+1e-10);if(c.p===16)s.forest[b[6].join()]=renewal
if(c.p==30){
let group=s.build.filter(a=>lumber(a)&&!a[3]&&active(a)),index=group.indexOf(b),total=timber()
let shift=c.turn||0;c.turn=shift+1
let amount=Math.floor(total/group.length)+((index+shift)%group.length<total%group.length?1:0)
put(b,timberYield111(c,amount))
}
if(c.p>=32){c.p=0;b[6]=null;delete c.wood95;assignTree(b)}
continue}
if(!tasks.includes(k))continue
let c=yard(b),r=s.r
if(!c.p){
if(k==4){
c.input??=0
if(c.input<3&&r[2]>0){let take=Math.min(3-c.input,r[2]);r[2]-=take;c.input+=take}
if(c.input<3)continue
c.input-=3}
if(k==5){if(!(c.input>=2))continue;c.input-=2}
}
c.p+=k==5?.5:1
if(c.p==29){if(capacity[k])extract(b,k==13?5:4);else put(b,k==4?3:6)}
if(c.p>=32)c.p=0
}
advance()
}}
function status(b){
let k=b[2],p=b[5]?.p||0,n=b[5]?.stock||0
if(k>=23)return desc[k];if(k==11||k>=18)return ruralState(b)+"<br>"+summary(b);if(!(k in output))return b[4]||desc[k]
let text=k==2?(p<4?'Vađenje kamena':p<13?'Iznošenje bloka':'Povratak'):k==3?(fieldPaused115(b)?'Mirovanje':p<48?'Sazrevanje '+Math.floor(p/48*100)+'%':p<62?'Žetva':'Vezivanje snopova'):lumber(b)?(p<7?'Odlazak u šumu':p<15?'Seča':p<22?'Donošenje stabla':p<26?'Obrada':'Istovar'):tasks.includes(k)?(p<1?(k==4?'Čeka žito':k==5?'Čeka brašno':'Smena'):p<10?'Ulazak':p<21?(k==4?'Mlevenje':k==5?'Pečenje':'Iskopavanje'):p<29?'Iznošenje':'Istovar'):b[4]||desc[k]
let j=s.runs.find(j=>s.build[j.n]==b)
return (capacity[k]?mineInfo(b)+'<br>':'')+(capacity[k]&&!reserve(b)?'':text+'<br>')+summary(b)
}
function fraction(){return v&&!s.battle&&$('menu').hidden?Math.min(v,Math.max(0,performance.now()-lastCycle)/150*v):0}
function cargo(code,x,y){
g.save();g.translate(x,y)
if(code==20||code==24){
for(let i=0;i<(code==24?1:3);i++){
let u=-14+i%2*3,w=-5-i*4
rect('#542b16',u,w,27,6);rect('#a5642e',u,w+1,27,2)
oval('#eab871',u+27,w+3,3,3);oval('#97592b',u+27,w+3,1.3,1.3)}
}else if(code==21){cube(0,0)}
else if(code==22){for(let i=0;i<3;i++){rect('#485766',-8,-4-i*4,16,4);rect('#bbc6cc',-7,-4-i*4,14,1)}}
else{oval('#7d2119',0,-8,7,8);rect('#fdd56d',-1,-15,2,13);rect('#fdd56d',-5,-10,10,2)}
g.restore()}
function stack(b,list){
let n=b[5]?.stock||0
if(!n||!(b[2] in output))return
let [x,y]=dock(b)
if(window.LivingGoods?.active()){let [u,w]=xy(b),sign=x>u?-1:1;x=u+sign*31;y=w+23;}
list.push([y+1,()=>{if(b[2]==2){for(let i=0;i<Math.min(n,window.LivingGoods?.active()?3:9);i++)cube(x+i%3*9,y+(i%3)*4-Math.floor(i/3)*9)}
else for(let i=0;i<Math.min(3,Math.ceil(n/4));i++)loadGoods(b[2]==3?25:freight[output[b[2]]]??40+output[b[2]],x+i*8,y-i*4)
g.fillStyle='#fff3c6';g.font='bold 10px Georgia';g.textAlign='center';rect('#221709dc',x-9,y+2,18,12);g.fillText(n,x,y+12)}])
}
function streetLength(path){
 let n=0
 for(let i=1;i<path.length;i++)n+=Math.hypot(path[i][0]-path[i-1][0],2*(path[i][1]-path[i-1][1]))
 return n
}
function strideAngle(distance,k,load){return distance*.57*Math.PI/(.75*(load?6.2:k===18?7.2:8))}
function walkingPoint(path,f,reverse=false){
 let length=streetLength(path),at=Math.max(0,Math.min(1,f))*length,left=at,sign=reverse?-1:1
 for(let i=1;i<path.length;i++){
 let a=path[i-1],b=path[i],dx=b[0]-a[0],dy=2*(b[1]-a[1]),n=Math.hypot(dx,dy)
 if(n<.00001)continue
 if(left<=n+.00001)return {p:mix(a,b,Math.min(1,left/n)),heading:Math.atan2(dy*sign,dx*sign),face:dx*sign<0?-1:1,d:reverse?length-at:at}
 left-=n
 }
 return {p:path.at(-1),heading:0,face:1,d:0}
}
function walkActor(list,path,f,k,load=0){
 if(!path||path.blocked||path.length<2)return
 let a=walkingPoint(path,f)
 actor(list,a.p,k,load,a.face,1,0,1,a.heading,'',0,a.d)
 return a.p
}
function footDuration(path,cart){
 let paved=path.filter(([x,y])=>s.roads[Math.round(x/120+(y-30)/60)+','+Math.round((y-30)/60-x/120)]).length/path.length
 let speed=(cart?3.45:4)*(q()===3?.82:commons().wet>s.day?.9:1)*(1+(.14+.075*roadEra())*paved)*(s.storm&&paved<.5?.8:1)
 return Math.max(6,Math.ceil(streetLength(path)/speed))
}
function walkClock(b){return woodPace110(b)*(s.storm?.9:1)}
function woodPace110(b){
 let p=b[5]?.p||0
 if(p>=7&&p<16||p>=22||!b[6])return .5
let length=b[5]?.wood95?.len||80
 return (p<7?7:6)/Math.max(14,Math.ceil(length/(p<7?4:3.3)))
}
function courierTime(j){
 if(j.cart===2||j.onFoot)return
 let old=j.len,n=footDuration(j.route,j.cart)
 j.age=j.age<old?Math.floor(j.age*n/old):j.age<=old+3?n+j.age-old:n+3+Math.floor((j.age-old-3)*n/old)
 j.len=n;j.onFoot=true
}
function messengers(list){
 for(let j of s.runs){
 if(!localRun(j)||j.route?.blocked)continue
 courierTime(j)
 let {route,age,len,item,qty,kind,wait}=j
 let still=j.yielding||blizzard()||wait||j.full||j.gateWait
 let time=age+(still?0:fraction()),returning=time>=len+3,unload=time>=len&&!returning
 let f=Math.min(1,Math.max(0,(returning?2*len+3-time:time)/len))
 let a=walkingPoint(route,f,returning)
 currentWorker=null
 routesNow.push({...a,cart:j.cart,hub:j.hub})
 if(j.cart&&time>2*len&&qty){let u=Math.min(1,(time-2*len)/3),store=j.hub?s.build.find(b=>b[0]===j.hub[0]&&b[1]===j.hub[1]):s.build[0];actor(list,mix(a.p,dock(store||s.build[0]),u),9,freight[item]||40,1,1,0,1,0,"",.4,14*u)}

 if(qty&&unload&&j.cart){let [u,w]=a.p;actor(list,[u+4*(len+3-time),w+5],9,freight[item]||40,-1,1,0,1,Math.PI,'',0,4*(time-len))}
 if(j.cart===1){
 let goods=qty?[item===0,item===1,item>1]:[]
 haulCart(list,route,f,goods,still||unload,returning,unload?(time-len)/3:0)
 continue}
 if(j.cart)cartArt(list,a.p,j.cart,a.face,qty,item,unload||still?0:wagonPace(a.d),a.heading)
 if(j.cart===2)continue
 let k=kind==='grain'?3:kind==='flour'?4:kind==='bake'?5:9,carry=qty&&!j.cart?(item==2?25:freight[item]):0
 forced98=peopleById.get(j.person98);actor(list,a.p,k,carry,a.face,1,0,still||unload?0:1,a.heading,j.cart?'cart':'',wait||j.cart?0:Math.max(0,1-Math.abs(time-len)/2,1-(2*len+3-time)/2),a.d)
 forced98=null
 }}
function logging(b,list){
if(!b[6]||!b[5]?.wood95?.path?.length)return
let p=Math.min(31.99,(b[5]?.p||0)+fraction()*walkClock(b)),base=window.LivingNavigation?dock(b):offset93(b,0,12),[x,y]=point(b[6],0,14),path=b[5].wood95.path,stand=path.at(-1),side=x>=stand[0]?1:-1,dest=dock(b)
let fall=Math.min(1,Math.max(0,(p-12)/3)),chop=p>=7&&p<12
list.push([y,()=>{
g.save();g.translate(x,y);oval('#28201675',0,0,12,4);if(p>=12)cutBase()
if(p<16){
 g.translate(0,-4);g.rotate(side*(fall*fall*1.55+(chop?.045*Math.sin(p*4):0)));g.translate(0,4)
 woodSprite()
}
g.restore()
if(chop)for(let m=0;m<7;m++){let u=(p*2+m*.13)%1;rect('#f2bc69',x+side*u*(m-3)*4,y-8-11*Math.sin(u*3.14),2,2)}
}])
let leg=p<7?walkingPoint(path,p/7):p>=16&&p<22?walkingPoint(path,1-(p-16)/6,true):null;let pos=leg?leg.p:p<16?stand:p<26?base:p<30?mix(base,dest,(p-26)/4):mix(dest,base,(p-30)/2)
if(p>=22&&p<26){
list.push([base[1]+1,()=>{for(let m=0;m<7;m++){let u=(p*.45+m/7)%1;oval('rgba(227,196,138,'+(.7-u*.7)+')',base[0]+u*19,base[1]-u*19,2+u*4,2+u*3)}}]);return}
// At the stump, face the trunk even if the trail doubled back.
let atTree=p>=7&&p<16
let heading=atTree?(side<0?Math.PI:0):leg?leg.heading:p<30?Math.atan2(2*(dest[1]-base[1]),dest[0]-base[0]):Math.atan2(2*(base[1]-dest[1]),base[0]-dest[0])
let face=atTree?side:leg?leg.face:Math.cos(heading)<0?-1:1
actor(list,pos,17,p>=16&&p<22?24:p>=26&&p<30?20:0,face,1,chop?(p-7)*Math.PI*.8:0,atTree?0:1,heading,chop?'axe':'',0,leg?leg.d:atTree?0:streetLength([p<30?base:dest,pos]))
}

function loadGoods(code,x,y){
if(code==99){poly('#673919',x-6,y-9,x+6,y-9,x+4,y+1,x-4,y+1);oval('#9cdde3',x,y-9,6,2);limb(x-5,y-9,x,y-15,1,'#392820');limb(x+5,y-9,x,y-15,1,'#392820');rect('#b4a380',x-5,y-4,10,1.5);return}
if(code>=72&&code<=84){rect('#704327',x-7,y-11,14,11);rect('#c3914d',x-6,y-10,12,8);g.save();g.font='10px Georgia';g.textAlign='center';g.fillStyle='#fff6b6';g.fillText(symbols[code-40],x,y-3);g.restore();return}if(code>=40){rect('#713f21',x-7,y-13,15,13);rect('#c48a47',x-7,y-12,15,2);rect('#c48a47',x-2,y-13,2,13);return}if(code>=26){
if(code==29){oval('#c28e43',x,y-6,9,6);rect('#754321',x-8,y-6,16,5);for(let m=-1;m<=1;m++)oval('#efbf6e',x+m*5,y-9,3,3)}
else if(code==28){poly('#922b25',x-10,y-11,x-6,y-17,x+6,y-17,x+10,y-11,x+5,y-10,x+5,y,x-5,y,x-5,y-10);rect('#efc467',x-5,y-5,10,2)}
else for(let m=0;m<3;m++){rect('#9c5229',x-8,y-m*4-4,16,4);oval('#ce8752',x+8,y-m*4-2,2,2)}
return}if(code==25)return sheaf(x,y);if(code>=20)return cargo(code,x,y);
g.save();g.translate(x,y)
if(code==4){
rect('#512e18',-10,-6,20,6);rect('#bc7940',-9,-5,18,4)
for(let j=-1;j<=1;j++){oval('#994616',j*6,-8,3.7,5);oval('#ffba4d',j*6,-9,3,4);rect('#fff1a3',j*6-2,-11,3,1);rect('#fff1a3',j*6,-9,2,1)}
}else if(code==2||code==3){
let col=code==2?'#d49a42':'#fff2cd'
oval('#80552c',0,-6,7,7);oval(col,-1,-7,6,6)
poly(col,-3,-11,-5,-17,5,-17,3,-11);rect('#684630',-4,-13,8,2)
rect(code==2?'#9a5723':'#638fa4',-5,-7,10,2)
}else{rect('#7d4825',-8,-6,16,6);for(let j=-1;j<=1;j++)diamond(ore[code][1],j*5,-7,5)}
g.restore()}
const livery={
2:['#724731','#d69758'],3:['#8d5a21','#ddae51'],4:['#655039','#dfc69a'],5:['#988778','#fff2d7'],9:['#254367','#559db0'],12:['#403b38','#928572'],13:['#423727','#b98b42'],14:['#444957','#9199a0'],15:['#43291b','#ac6340'],16:['#434558','#9fabb2'],17:['#344728','#779952'],18:['#712821','#c84029'],22:['#24473c','#668956'],42:['#7a3721','#dc8041'],43:['#513653','#9e6492'],44:['#54412a','#dfb554']}
function drawMan(x,y,k,dir,phase,load=0,action='',stroke=0,back=false,bend=0,heading=0,variant=0){
g.save();g.translate(x,y);g.scale(dir*.75,.75)
oval('#20130e43',0,0,13,3.2);oval('#1b110e52',0,0,8,1.9)
let work=['axe','hammer','pick','sickle'].includes(action)
paintVillager(k,phase===null||work&&action!=='sickle'?-1:((phase%(2*Math.PI)+2*Math.PI)%(2*Math.PI))*8/Math.PI,load,action,stroke*10/Math.PI,back,bend*5,(t*1.7+k*.31)%4.1<.115,Math.sin(t*3.1+k*.73+x*.05+y*.02),heading,variant)
g.restore()
}
const techLook=()=>s.learn
function roadEra(){return s.learn[4]?3:s.learn[1]?2:s.learn[0]||tier()>=2?1:0}
const garmentVariants=new Map();
function garment(k,variant){
 const base=livery[k]||livery[2];if(!variant||k===18)return base;
 const key=k+':'+variant;if(garmentVariants.has(key))return garmentVariants.get(key);
 const blend=(hex,tint,amount)=>'#'+[1,3,5].map((x,i)=>Math.round(parseInt(hex.slice(x,x+2),16)*(1-amount)+tint[i]*amount).toString(16).padStart(2,'0')).join('');
 const palette=base.map(color=>blend(color,variant===1?[105,110,69]:[141,91,76],.22));garmentVariants.set(key,palette);return palette;
}
function paintVillager(k,step,load,action,beat,back,bend,blink,breath,heading=0,variant=0){
const depth=Math.sin(heading),vertical=Math.abs(depth)>.92
const tech=techLook(),rank=action==='veteran'?2:tech[3]?2:tech[2]?1:0,tailor=tech[5]?2:tech[0]?1:0
const [d,l]=garment(k,variant),ink='#211c22',boot='#472c24',hide='#895034',edge='#ca8851',skin=['#de905c','#bd835d','#d2ad83'][variant]||'#de905c',sun=['#ffcc8a','#f0bc87','#ffe0aa'][variant]||'#ffcc8a',brown=['#90462f','#70452c','#996b4c'][variant]||'#90462f',iron=rank?'#46617c':'#766052',silver=rank?'#e2f6ff':'#b99e7c',gold='#efb855'
const apron=[2,5,15,16,42].includes(k),guard=k==18,miner=k>=12&&k<=14,hood=[17,22,9].includes(k),lady=[4,43].includes(k),log=load===24
const work=['axe','hammer','pick','sickle'].includes(action)
const clock94=(beat/20%1+1)%1
const ease94=x=>x*x*(3-2*x)
const hit=!work?0:clock94<.19?0:clock94<.49?ease94((clock94-.19)/.3):clock94<.58?1-.055*Math.sin((clock94-.49)*Math.PI/.09):1-ease94((clock94-.58)/.42)
const moving=step>=0,pulling=action==='pull',armed=guard&&!['archer','drill'].includes(action)
let a=moving?step*Math.PI/8:0,s=moving?Math.sin(a-.22):0,stride=pulling?7.5:load?6.2:guard?7.2:8
let shift=moving?Math.cos(a-.22):0
const weight=moving?Math.sin(a-.19):breath*.18
let h=-20.25+(moving?(load||pulling?.55:.78)*Math.cos(2*a-.37):.17*breath)+bend*.5+hit*(action==='sickle'?2.3:1.6)
let dx=(bend*.96+hit*4.4+(work?-.7:log?1.2:load?-.64:moving?.88:0))*Math.abs(Math.cos(heading))+.32*s-depth*weight*.74
function joint(x,y,u,v,l1,l2,side){
 let vx=u-x,vy=v-y,len=Math.max(.001,Math.hypot(vx,vy))
 let along=(len*len+l1*l1-l2*l2)/(2*len)
 let arc=Math.sqrt(Math.max(0,l1*l1-along*along))
 return [x+(along*vx-side*arc*vy)/len,y+(along*vy+side*arc*vx)/len]
}
const box=(c,x,y,w=1,h=1)=>rect(c,(x),(y),w,h)
function line(c,x,y,u,v,w=1){
 g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
}
// A planted boot moves exactly opposite the ground displacement. The free
// boot rolls off the toe and matches ground speed again at heel strike.
for(let m of (vertical&&depth*Math.cos(a)<0?[-1,1]:[1,-1])){
 let u=(a/(Math.PI*2)+(m<0?.5:0))%1
 let f=Math.max(0,(u-.57)/.43),rise=Math.sin(Math.PI*f)
 let travel=moving?stride*(u<.57?1-2*u/.57:2*ease94(f)-1-2*.43/.57*f*(1-f)*(1-2*f)):m*(work?4.6:1.55)
 let lift=(load||pulling?2.85:3.65)*rise*(1+.26*Math.cos(Math.PI*f))
 let projection=Math.abs(Math.cos(heading)),slope=depth*.5
 let stance=m*(1.48*Math.abs(depth)+(moving?.35:1.28)*projection)
 let hip=stance+.28*s,ground=-2.7
 let [kx,ky0]=joint(0,h,travel,ground-lift,9.55,9.55,-1)
 let foot=stance+travel*projection,fy=ground-lift+travel*slope-m*.48*projection
 let knee=hip+kx*projection+.42*m*Math.abs(depth),ky=ky0+kx*slope-m*.31*projection
 let toeAngle=moving?.42*rise*Math.cos(Math.PI*f)+.18*Math.max(0,1-Math.abs(u-.56)/.075)-.115*Math.max(0,1-u/.1):0
 oval('#25171155',foot+1,ground+2.5+travel*slope-m*.48,Math.max(1,4.6-lift*.65),.9)
muscle(hip,h,knee,ky,3.07,2.13,m>0?'#473833':'#685346','#251c19',m>0?'#665145':'#98795c')
 muscle(knee,ky,foot,fy,2.33,1.44,'#5b3824','#211916','#976543')
 let cuffX=knee*.86+foot*.14,cuffY=ky*.86+fy*.14
 muscle(knee,ky,cuffX,cuffY,2.38,2.44,'#603c26','#291b14','#936346')
 limb(knee-2,ky,knee+2,ky-.3,.88,'#402719')
 limb(knee-2,ky-.53,knee+2,ky-.84,.46,'#b08258')
 g.save();g.translate(foot,fy);g.rotate(toeAngle*projection);g.scale(.61+.39*projection,1)
 let sole=roundShade(.8,0,4,0,'#231613','#5c3922','#98643f')
 g.fillStyle=sole;g.beginPath();g.moveTo(-1.82,2);g.quadraticCurveTo(-2.1,.3,-1.55,-2.6);g.lineTo(1.18,-2.4);g.quadraticCurveTo(1.7,-.05,3.8,.33);g.quadraticCurveTo(5.12,.5,4.8,2.08);g.closePath();g.fill()
 limb(-1.7,2.18,4.68,2.18,1.06,'#201916');limb(1.3,-.4,4,.8,.54,'#bc8b63')
 g.restore()
}
let sx=dx,sy=h-14+.23*breath+(moving?.1*Math.sin(2*a-.9):0)
let handX,handY,angle=-.61+hit*2.29+.13*Math.sin(clock94*2*Math.PI),tilt=.22+shift*.07+.022*breath
if(pulling){handX=-5.3;handY=-16.65+beat*Math.PI/7.5}
else if(work){
 handX=sx+3.4+5.25*hit+2.1*Math.sin(hit*Math.PI)
 handY=sy-5.6+16.6*hit-1.4*Math.sin(hit*Math.PI)
}else if(armed){handX=sx+8.5+shift*1.15;handY=sy+8.4+.8*s+.3*breath}
else if(load){handX=sx+(log?5.6:7.8)-.42*shift;handY=sy+(log?-.8:11.3)+.14*shift-.22*Math.cos(2*a-.65)}
else if(action==='cart'){handX=sx+8;handY=sy+13}
else if(action==='archer'){handX=sx+10;handY=sy+4}
else if(action==='drill'){handX=sx+9+2*Math.sin(beat);handY=sy+6+5*Math.cos(beat)}
function arm(far){
 let side=far?1:-1,ax=sx+side*3.2-side*shift*.72,ay=sy+2.6+side*s*.38
 let hx=handX,hy=handY
 if(pulling&&towPose){[hx,hy]=towPose[far?0:1];ax=sx+side*depth*5;ay-=side*1.2*Math.abs(Math.cos(heading))}
 else if(pulling&&far){hx=-3.4;hy=-19+beat*Math.PI/7.5}
 else if(work&&far){hx+=3.3*Math.sin(angle);hy-=3.3*Math.cos(angle)}
 else if(armed&&far){hx=sx+2.8;hy=sy+12}
 else if(load&&far){hx+=log?-4:3.3;hy-=log?1:2}
 else if(action==='drill'){if(far){hx=sx+2;hy=sy+12}}
 else if(!pulling&&!work&&!load&&!armed&&action!=='cart'&&action!=='archer'){
 let forward=Math.abs(Math.cos(heading))
 ax=sx-side*(depth*4.9+forward*(1.05*shift-1.25))
 ay-=side*forward*1.25
 let swing=-side*(moving?.385*Math.cos(a-.27):0)-.17+.035*breath
 let elbow=swing+.43-.12*side*shift+.11*s
 let ex=ax+7.9*Math.sin(swing),ey=ay+7.9*Math.cos(swing)
 hx=ex+7.1*Math.sin(elbow);hy=ey+7.1*Math.cos(elbow)
 ey+=(ex-ax)*depth*.5;hy+=(hx-ax)*depth*.5
 ex=ax+(ex-ax)*forward-side*depth*.85;hx=ax+(hx-ax)*forward-side*depth*1.15
 if(!far&&action==='torch'){
  hx=sx+7.6+.34*shift;hy=sy+10+.28*s
  ;[ex,ey]=joint(ax,ay,hx,hy,7.75,7.3,1)
  limb(hx,hy+2,hx+2,hy-15,1.35,'#624026')
  oval('#ffb13b28',hx+2,hy-16,7,8);oval('#db7523',hx+2,hy-16,1.9,3.2);oval('#ffdd77',hx+2,hy-17,1,2+.58*Math.sin(t*17))
 }
 realArm(ax,ay,ex,ey,hx,hy,k,far);return
 }
 let [ex,ey]=joint(ax,ay,hx,hy,7.96,7.66,pulling?-1:1)
 realArm(ax,ay,ex,ey,hx,hy,k,far)
}
arm(true)
if(pulling){
 let loose=Math.sin(a+.7)*1.28
 poly('#522b1a',-5,h-4,-8+loose,h+6,-2,h+4,3,h-4)
 limb(-5,h-3,-7+loose,h+4,1,'#d69950')
}

function shape(c,pts){
 g.fillStyle=c;g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)pts[i].length==4?g.quadraticCurveTo(...pts[i]):g.lineTo(...pts[i]);g.closePath();g.fill()
}
if(peopleSheets[+back].naturalWidth){craftBody(k,s,dx,sy,back,hit,log,rank,tailor,shift)}else{
g.save();g.translate(dx,sy);g.rotate(Math.atan2(dx,15))
shape(ink,[[-7,20],[-6,13],[-8,3,-5,1],[-1,-2,5,0],[8,2,6,9],[5,14,7,20],[1,22,-7,20]])
shape(d,[[-6,19],[-5,12],[-9,0,-1,0],[7,-1,5,8],[4,12,6,19],[0,21,-6,19]])
shape(l,[[-2,1],[7,-1,5,8],[4,14,6,18],[2,20,-1,19],[1,15,-2,1]])
shape('#fff3c337',[[-2,2],[2,0,5,2],[3,3,4,8],[1,6,-2,2]])
for(let i=0;i<3;i++)oval(gold,2,4+i*3,.65,.7)
if(lady){
 let wind=2*s
 shape(ink,[[-5,12],[6,12],[7,21,10+wind,29],[2,32,-11+wind,29],[-7,23,-5,12]])
 shape(d,[[-4,13],[5,13],[6,19,9+wind,28],[1,31,-10+wind,28],[-6,22,-4,13]])
 line(l,3,16,5+wind,28,2)
}
if(apron||lady){
 let cloth=k==5||lady,end=lady?27:22
 shape(cloth?'#bda483':boot,[[-3,4],[4,4],[4,13,6,end],[2,end+1,-4,end],[-2,13,-3,4]])
 shape(cloth?'#f9eace':hide,[[-1,5],[3,5],[3,15,5,end-1],[0,end-1]])
 line(cloth?'#fff8de':edge,3,6,4,end-2,.8)
}
if(guard){
if(rank){
shape(iron,[[-6,1],[6,1],[5,12],[0,14],[-5,12]])
for(let j=3;j<=11;j+=2)line(silver,-4,j,4,j+1,.7)
if(rank==2){shape('#7797af',[[-5,2],[5,2],[4,10],[0,12],[-4,10]]);line(silver,0,2,0,11,1.2);line(gold,-4,3,4,3,1.4)}
for(let side of [-1,1]){oval(iron,side*6,2,4,3);line(silver,side*4,1,side*8,2,1.3)}
}else{line(hide,-5,2,5,11,3);line(edge,-5,1,5,10,.8)}
}else{
if(tailor){let trim=tailor==2?'#ffcf69':'#efe0bb'
shape(d,[[-8,1],[0,-2],[8,1],[6,6],[0,4],[-6,6]])
line(trim,-7,4,0,6,1.2);line(trim,0,6,7,4,1.2)
oval(trim,2,4,1.6,1.6)
if(tailor==2){line(trim,-5,19,5,20,1.8);for(let j=-4;j<=4;j+=3)oval(d,j,19.5,1,.8)}}
if(tech[3]&&!lady&&k!=5){line(boot,-5,2,4,13,3);line(edge,-5,1,4,12,.8);box(silver,-2,6,3,3);box(boot,4,13,4,6);line(silver,6,14,7,9,1.5);line(iron,5,9,9,9,2)}
if(miner&&tech[6]){line(gold,5,2,-4,12,2);box('#f5c85a',2,14,4,5);box('#fff4b5',3,15,2,3)}
}
line(ink,-5,13,5,13,3.6);line(boot,-5,12.7,5,12.7,2)
box(gold,1,11.7,3.5,2.7);box(boot,1.7,12.3,2,1.4)
oval(boot,-4,16,2.6,3.1);line(edge,-6,15,-2,15,1);oval(gold,-4,16,.7,.7)
g.restore()
g.save();g.translate(sx,sy+hit*1.3);g.rotate(hit*.22+s*.034+breath*.016)
let hair=variant===1?'#55453a':variant===2?'#8b6540':k==12?'#776864':k==3||k==17?'#7f3821':'#492926'
oval(brown,0,-1,3.2,4)
oval(ink,0,-6,5.8,7.1);oval(hair,-.1,-6.3,5.25,6.4)
if(vertical&&!back){
 oval(skin,0,-5.4,4.6,5.2);oval(hair,0,-10,4.5,1.8)
 for(let side of [-2,2]){oval(ink,side,-6,.65,blink?.12:.87);line(hair,side-1,-7.5,side+1,-7.5,.7)}
 oval(brown,0,-2.6,1.45,.4);oval(sun,0,-4.3,.9,1)
}else if(!back){
 oval(brown,1,-5.4,4.6,5.8)
 oval(skin,2,-5.9,3.8,5.1)
 shape(sun,[[1,-10],[6,-10,5,-6],[6.8,-4],[4,-4],[3,-7,1,-10]])
 oval('#b85c3977',2.5,-4.3,1.9,1)
 line(hair,1.8,-7.6,4.6,-7.5,.95)
 oval(ink,3.8,-6.5,.72,blink?.12:.89)
 if(!blink)oval('#fff6df',4,-6.9,.23,.23)
 oval('#dc9156',-.8,-5,1.5,1.9);oval(brown,-1,-5,.64,.98)
 if(!lady&&![3,5].includes(k)){
 shape(hair,[[0,-5],[2,-2,3,-3.5],[5,-3.8,5.6,-3],[5,1,2.5,1.7],[-.5,.6,0,-5]])
 line('#f5bd844d',1,-2.3,2.3,.25,.8)
 }
 line(brown,3,-2,4.7,-2.3,.67)
}
for(let i=0;i<(back?5:2);i++)line('#e0a76655',-4+i*1.7,-8,-4.4+i*1.7,-4.4,.8)
if(k==3){
 oval('#82501c',0,-10,10,2.3);oval('#eac164',0,-10.7,10,2)
 oval('#c68d37',0,-12.5,5.9,3.7);oval('#f1c873',1,-13.6,4.7,2.4)
 line(boot,-5,-11.8,5,-11.8,1.6)
}else if(k==5||lady){
 if(lady)oval(hair,-5,-3,2.2,4)
 for(let i=-1;i<=1;i++)oval('#fff3d5',i*3,-11.6+(1-Math.abs(i))*-1,3.6,lady?2.7:4.4)
 line('#d1c1a5',-5,-10,5,-10,2)
}else{
 oval(ink,0,-11.5,6.35,3.8);oval(miner||guard?iron:d,-.2,-11.4,5.9,3.35)
 oval(miner||guard?silver:l,1,-12,4.3,2.1)
 line(miner||guard?'#394350':d,-6,-10,6,-10,2.1)
 line(miner||guard?silver:l,-5,-9.6,6,-9.6,.72)
 if(miner||k==44){oval(boot,4,-11.5,2.7,2.7);oval(gold,4,-11.5,2,2);oval('#fffad6',4.4,-12,1,1)}
 if(guard)line(silver,5.5,-10,5.5,-5,1.2)
 if(hood)shape(d,[[-6,-10],[-2,-9],[-3,-2,0,1],[-7,1,-6,-10]])
}
if(guard&&rank){
line(silver,-6,-10,6,-10,1.7);line(iron,-4,-10,-4,-3,3)
if(rank==2){line(gold,0,-15,0,-10,1.5);line('#8c161b',0,-15,-4,-19,3);line('#d73a27',-4,-19,-10,-17+s,3);line('#ff9656',-4,-20,-10,-18+s,1);line(silver,5,-9,5,-5,2)}
}
if(miner&&tech[6]){line(gold,-6,-10,6,-10,2);oval('#ffd55155',4,-12,7,6);oval('#fff9bf',4,-12,2,2)}
if(lady&&tech[5])line('#ad4441',-5,-10,5,-10,2)
line(d,-4,0,4,1,2.7);line(l,-3,0,3,1,1)
g.restore()
}
if(load){g.save();g.translate(log?sx:handX+1,log?sy-1:handY+1);g.scale(1.12,1.12);showHandLoad(load);g.restore()}
if(work)forgedTool(action,handX,handY,angle)
if(action==='drill'){
 g.save();g.translate(handX,handY);g.rotate(.76+.93*Math.cos(beat))
 poly('#b6ccd2',-1.6,-4,0,-25,1.6,-4);limb(-4,-3,4,-3,1.4,'#dfb369');limb(0,-2,0,3,1.8,'#583822');g.restore()
}
if(armed){
 g.save();g.translate(handX,handY);g.rotate(tilt);g.scale(.82,.69)
 line('#271c15',0,19,0,-33,2.9)
 line('#996138',0,18.6,0,-33,1.95);line('#edc382',-.55,18,-.55,-32,.46)
 for(let i=-3;i<=3;i++)line('#45271a',-1.1,i,1.1,i+.48,.8)
 line('#9dabb1',0,17.4,0,19,2.6)
 shape('#252831',[[-2.8,-31],[0,-44],[2.8,-31],[0,-27]])
 shape('#e4edf0',[[-2.1,-31],[0,-42],[0,-28]])
 shape('#818b90',[[0,-42],[2.2,-31],[0,-28]])
 line('#d8d5bc',-1.4,-28,1.4,-28,1.4)
 if(rank)line(gold,-1.4,-26,1.4,-26,1.3)
 if(rank===2)poly('#a6221a',-1,-27,-12,-25+s,-9,-23,-13,-20+s,-1,-21)
 g.restore()
}
arm(false)
if(armed){
 g.save();g.translate(handX,handY);g.rotate(tilt)
 for(let i=-1;i<=1;i++)line('#c88d62',-.8,i*.83,1.33,i*.83+.15,.78)
 line('#efbf8d',-1.5,-1.2,.25,-.36,1)
 g.restore()
 g.save();g.translate(1.8+.5*shift,.5*s);g.scale(.88,1)
if(!rank){oval(ink,-4,sy+11,8,8);oval(roundShade(-4,sy+11,7,1,'#351f12','#794727','#c18d57'),-4,sy+11,7,7);for(let i of [-3,0,3])line(boot,i-4,sy+6,i-4,sy+16,.9);oval(roundShade(-4,sy+11,2.6,0,'#302518','#969077','#fff0c3'),-4,sy+11,2.6,2.6);g.restore();return}
 for(let [c,q] of [[ink,1],[gold,.91],['#93291f',.8]]){
g.save();g.translate(-4,sy+12);g.scale(q,q);shape(c,[[-7,-7],[0,-9,7,-7],[8,4,0,9],[-8,4,-7,-7]]);g.restore()}
line(gold,-4,sy+6,-4,sy+18,1.8);line(gold,-9,sy+11,1,sy+11,1.6);oval(silver,-4,sy+11,2,2);g.restore()}
}
function actor(list,pos,k,carry,face,alpha=1,swing=0,pace=t,heading=0,job='',bend=0,meters=null){
let [x,y]=pos
 if(wagons113.length){
  for(const [u,w] of yield113){
   if(near113([u,w],x,y))y=w+(y<w?-17:17)
  }
  for(const [u,w] of wagons113){
   let clearance=16*Math.min(1,Math.max(0,(54-Math.abs(x-u))/12))
   if(Math.abs(y-w)<clearance)y=w+(y<w?-clearance:clearance)
  }
  walkers113.push([x,y]);pos=[x,y]
 }
 if(window.LivingNavigation){pos=LivingNavigation.safeFoot([x,y],currentWorker,k);[x,y]=pos;}
 let p97=actorID(pos,k,pace);if(offMap(x,y))return
list.push([y+3,()=>{g.save();g.globalAlpha=Math.max(0,Math.min(1,alpha))
if(!carry&&!job&&pace&&[4,18,43,9].includes(k)&&darkness()>.28)job='torch';townsman(x,y,k,face,pace?(meters==null?pace*(carry?9.8:k==18?9.6:12.5)+k*1.43:strideAngle(meters,k,carry)):null,carry,job||(swing?(k==17?'axe':'sickle'):''),swing,Math.sin(heading)<-.35,bend,heading,(p97?.id??0)%3);personDetail(x,y,k,face,carry,pace,job)
if(p97?.xp>=50&&!carry&&!bend&&!s.world.low){
 let rank=grade120(p97.xp),trim=['','#99734a','#d9d4bf','#ffcc61'][rank]
 limb(x-3,y-15,x+3,y-15,1.6,trim)
 if(rank>=2)limb(x-3*face,y-22,x+2*face,y-16,1.4,trim)
 if(rank===3)limb(x-3,y-28,x+3,y-28,1.4,trim)}
if(alpha>.55)heads97.push({x:x*z+innerWidth*.43+X,y:(y-35)*z+innerHeight*.53+Y,p:p97})
g.restore()}])}
let lastCycle=0
function animateJob(b,list){
let k=b[2],c=b[5]||{p:0,stock:0},p=Math.min(31.99,c.p+(c.p&&v&&!s.battle&&$('menu').hidden?Math.min(v,Math.max(0,performance.now()-lastCycle)/150*v)*(k==5?.5:2/((c.level||1)+1)):0))
let entrance=door(b),end=dock(b),start=window.LivingNavigation?point(b,0,30):offset93(b,-36,20),mine=k>=12
if(!mine&&!p)return;if(!mine&&p<4&&(p||c.input>0))loadGoods(k==4?25:3,...start)

if(p>=10&&p<21){
if(k==5)return
if(window.LivingRemastered?.hasBuilding(b)&&!mine)return;
let [x,y]=window.LivingRemastered?.hasBuilding(b)?door(b):offset93(b,k==5?-19:k==4?9:12,k==5?-61:k==4?-73:-66)
for(let m=0;m<15;m++){
let f=((p-10)*.19+m/15)%1
oval('rgba('+(mine?'69,62,55':'236,230,207')+','+(.52*(1-f)*Math.min(1,p-10,21-p))+')',x+f*21+Math.sin(f*9)*4,y-55*f,3+f*11,4+f*9)}
return}
for(let m=0;m<(mine?2:1);m++){
let q=p<10?walkingPoint([start,end,entrance],(p-4)/6).p:p<29?mix(entrance,end,(p-21)/8):mix(end,start,(p-29)/6)
if(p<4)q=mix(end,start,.5+p/8);if(!p&&!mine)q=point(b,-4,22)
q[0]-=m*7;q[1]+=m*3
let src=p<4?end:p<10?start:p<29?entrance:end,dst=p<4?start:p<10?entrance:p<29?end:start
let dir=Math.atan2(2*(dst[1]-src[1]),dst[0]-src[0])
const render=()=>actor(list,q,k,p>=4&&p<10&&!mine?(k==4?25:3):p>=21&&p<29?(mine?k:k-1):0,Math.cos(dir)<0?-1:1,p<10?(10-p)/2:(p-21)/2,0,p?1:0,dir,'',0,streetLength([src,q]));
if(window.LivingNavigation)LivingNavigation.withEntry(b,render);else render()
}}
function screenDensity(){return s.world?.low?Math.min(window.devicePixelRatio,.68):Math.min(window.devicePixelRatio,2)}
function frame(now){
let dt=Number.isFinite(now)?Math.min(.08,Math.max(0,(now-(frame.last??now-16))/1000)):1/60
frame.last=now;if(!$('menu').hidden){requestAnimationFrame(frame);return}
sceneStart();window.LivingNavigation?.beginFrame();framePop=0;framePop=population();populationExpansion();t+=v*dt*.54
if(c.width!=Math.round(innerWidth*screenDensity())||c.height!=Math.round(innerHeight*screenDensity())){c.width=Math.round(innerWidth*screenDensity());c.height=Math.round(innerHeight*screenDensity())}
g.setTransform(screenDensity(),0,0,screenDensity(),0,0);rect('#233733',0,0,innerWidth,innerHeight)
g.translate(innerWidth*($('menu').hidden?.43:.65)+X,innerHeight*.53+Y);let scale=$('menu').hidden?z:1.52;g.scale(scale,scale)
if(season!=q())land()
window.ICRenderer?.begin()||drawRegion(terrain);bankImages()
for(let p of tiles)if(p.k=='river'&&!offMap(p.x,p.y))for(let a=0;a<5;a++){
let f=(t*.32+a*.2)%1
oval('#d7fff880',p.x+Math.sin(a*23+p.y)*23+f*14,p.y+a*6-12,Math.sin(f*Math.PI)*7,.7)}

if(hover&&tool>=3)diamond('#f3ce747a',hover.x,hover.y,58);if(hover&&sel>=0)diamond(valid(hover)?'#d6ff8388':'#ef343488',hover.x,hover.y,59)
g.save();g.font="italic 15px Georgia";g.fillStyle="#edf9ee";g.textAlign="center";g.fillText(english?"Lake":"Jezero", -120,-300);g.restore()
let night=darkness(),list=[];roads(list);scenery(list);deposits();border();if(s.wall){list.push([-1,()=>wall(false)],[1,()=>wall(true)]);if(s.wall<129)list.push([35,()=>{for(let m of [-1,1])builder(43*m,25,-m,(s.wall+fraction())*.86+m,m>0?1:0)}])}
s.build.forEach((b,n)=>{currentWorker=b;let [i,j,k]=b
if(!b[3]&&!offMap(...xy(b),200)&&(k===5&&working(b)||window.LivingRemastered?.smokeAt(b)&&(k===0||working(b)&&([15,16,24].includes(k)||b[5]?.p>0))))list.push([xy(b)[1]+20,()=>chimney(b,b[5]?.p||0)])
if(k===86)repairView114(b,list);if(offMap((i-j)*60,(i+j)*30,165)){
 if((k===18||lumber(b))&&working(b)&&!absent98(b)&&!(s.cool.revolt>s.day)){
 if(k===18)huntingView(b,list);else logging(b,list)
 }
 return
}if(b[3]==-1){list.push([(i+j)*30,()=>ruins(b)]);return}list.push([(i+j)*30+(window.LivingRemastered?.hasBuilding(b)&&!b[3]?12:0),()=>b[3]?site(b):poseArt93(b,()=>facade(b,night))]);if(!active(b)){stopped(b,list);return}if(b[3])return;if(!k)return;if(shiftAt(b)){stack(b,list);return}if(n&&posts[k]){banner(b,list);return}
stack(b,list);if(s.cool.revolt>s.day||k==3&&fieldPaused115(b)||k==19&&q()==3&&shore({i,j})?.lake||[20,21].includes(k)&&b[4])return;if(k>=23){artisan(b,list);return}if(k==11||k>=18){outside(b,list);return}if(capacity[k]){mineMark(b,list);if(!reserve(b))return}if(k==2)stoneWorker(b,list);else if(k==3)harvesters(b,list);else if(lumber(b))logging(b,list);else if(tasks.includes(k))animateJob(b,list);else worker(b,n,list)})
currentWorker=null;surveyArt(list);wildlife(list);youngTrees(list);messengers(list);currentWorker=null;walk98(list);worldLife(list,night);birds(list);
if(s.encounter&&!s.encounter.dragon)raid(list)
visibleForest(list);
list.sort((a,b)=>a[0]-b[0]);const gpu=window.ICRenderer?.capture(list);if(!gpu){list.forEach(a=>a[1]());lights(night)}if(tab===7&&s.build[selected]&&sel<0)heading93(s.build[selected]);if(s.encounter?.dragon)raid();drawMini();if(hover&&sel>=0&&valid(hover)){g.save();g.globalAlpha=.64;let lot=[hover.i,hover.j,sel];lot[20]=pose93;poseArt93(lot,()=>building(lot));g.restore();heading93(lot)}
if(s.storm){g.setTransform(screenDensity(),0,0,screenDensity(),0,0);rect('#12274055',0,0,innerWidth,innerHeight);for(let i=0;i<(s.world.low?85:350);i++)rect('#ffffff77',(i*293+t*70)%innerWidth,(i*43+t*420)%innerHeight,2,q()==3?3:10)}
showNeeds97();window.ICRenderer?.end();framePop=0;window.LivingNavigation?.finishFrame();requestAnimationFrame(frame)}
function mountainStone(p){return p.peak&&!p.ore&&!p.vein&&s.mod[[p.i,p.j]]!==0}
function valid(p){return p&&!wagons113.some(pos=>cell113(pos).join()===p.i+','+p.j)&&(sel!==81||shore(p))&&!s.world.walls[[p.i,p.j]]&&(sel!=48||shore(p))&&(sel<56||sel>=58||tier()==5)&&(sel!=58||!p.vein&&riverAt(p))&&(![65,67].includes(sel)||shore(p))&&(!p.peak||sel==2&&mountainStone(p))&&!p.site&&p.k!='wood'&&p.k!='river'&&owns(p.i,p.j)&&(ore[sel]?p.ore==sel||sel==2&&mountainStone(p):!p.ore)&&(![17,18].includes(sel)||woods(p))&&(sel!=19||shore(p))&&!s.build.some(b=>b[0]==p.i&&b[1]==p.j)}
function locate(e){let x=(e.clientX-innerWidth*.43-X)/z/120,y=(e.clientY-innerHeight*.53-Y)/z/60;return tiles.find(p=>p.i==Math.round(x+y)&&p.j==Math.round(y-x))}
c.onpointerdown=e=>{drag=[e.clientX-X,e.clientY-Y,e.clientX,e.clientY];c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(drag){if(Math.abs(X-e.clientX+drag[0])>4||Math.abs(Y-e.clientY+drag[1])>4)followID=null;X=e.clientX-drag[0];Y=e.clientY-drag[1]}hover=locate(e)}
c.onpointerup=e=>{let d=drag;drag=null;if(!d||Math.hypot(e.clientX-d[2],e.clientY-d[3])>5||!$('menu').hidden)return
if(sel<0&&!tool){
 let bubble=bubbles97.find(b=>Math.hypot(e.clientX-b.x,e.clientY-b.y)<b.r)
 if(bubble){if(bubble.p?.id!=null)followCitizen90(bubble.p.id);say(bubble.label);return}
 let hit=subjects.find(a=>Math.abs((a.x*z+innerWidth*.43+X)-e.clientX)<10*z&&Math.abs(((a.y-16)*z+innerHeight*.53+Y)-e.clientY)<18*z)
 if(hit){followCitizen90(hit.id);return}
}
let p=locate(e);if(!p)return
if(!tool&&sel<0){let u=(e.clientX-innerWidth*.43-X)/z,w=(e.clientY-innerHeight*.53-Y)/z
let hit=s.build.find(b=>b[5]?.village&&b[7]&&Math.abs(xy(b)[0]-u)<58&&Math.abs(xy(b)[1]+29-w)<8)
if(hit)return showProvince(province(hit).uid)}
if(tool>=3)return buildWall(p);if(tool)return pave(p)
if(sel<0){let n=s.build.findIndex(b=>same(b,p));if(n>=0){aim={b:s.build[n],X,Y};villageFX(s.build[n],"focus");let h=province(s.build[n]);return h?showProvince(h.uid):inspect(n)}
if(p.site)return isolate(p)
if(p.ore)say(ore[p.ore][0]+' · '+(s.mod[p.i+','+p.j]??p.limit))
return}
if(!owns(p.i,p.j))return say('Van kraljevstva. Naseli utvrđenje uz granicu.')
if(sel>=12&&sel<=14&&!p.ore)return say('Potrebno je otkriveno nalazište. Klikni na zamak za prospektora.')
if(sel==58&&p.vein)return say('Nalazište je rezervisano za rudnik.');if(sel==58&&!riverAt(p))return say("Izaberi obalu reke. I kopno i voda moraju biti unutar granice.");if(sel>=56&&sel<=57&&tier()<5)return say("Potrebna prestonica · 201 stanovnik");if(sel==48&&!shore(p))return say("Izaberi obalu.");if(!valid(p))return say(ore[sel]?'Potrebno nalazište · '+ore[sel][0]:sel==19?'I obala i voda moraju biti u kraljevstvu.':[17,18].includes(sel)?'Izaberi označenu čistinu uz šumu.':p.ore?'Polje je rezervisano za rudarenje.':'Izaberi slobodno polje unutar granice.')
if(![1,17].includes(sel)&&!s.build.some(a=>[1,17].includes(a[2]))&&s.r[0]>=cost[sel][0]&&s.r[0]-cost[sel][0]<10)return say('Sačuvaj 10 drveta za kolibu drvoseče uz šumu.')
if(sel==41&&!s.learn[3])return say('Prvo istraži bolje alate.');if(pay(...cost[sel])){villageFX([p.i,p.j,sel],"site");lastHammer=audioCtx?.currentTime??-10;s.build.push([p.i,p.j,sel,duration[sel]*8]);s.build.at(-1)[20]=pose93;if(sel==2&&p.peak){p.ore=2;p.limit=300;(s.world.mountains??={})[[p.i,p.j]]=true}
let lot=s.build.at(-1),path=lane(s.build[0],lot);lot[12]={path,age:0,len:Math.ceil(routeSize(path)/3.35),bill:cost[sel]};if(sel==11)yard(s.build.at(-1)).mode=choice;say('Početak gradnje · '+N[sel]+' · '+duration[sel]+' dana'+(!v?' · Pauza':''));sel=-1;ui()}}
c.onwheel=zoomAudio
onkeydown=e=>{if(provDlg.open)return;if(!$('menu').hidden)return;if(!$('codeBox').hidden){if(e.key==='Escape'){e.preventDefault();closeCode()}return}
if(e.target?.matches?.('input,select,textarea,[contenteditable=true]'))return
if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&['KeyR','KeyF'].includes(e.code)&&(sel>=0||tool>=3||tab===7)){
 e.preventDefault();if(!e.repeat)spin93(e.code==='KeyF'?0:e.shiftKey?-1:1);return
}
if(e.key==='Escape')pose93=0;
if((e.code==='F2'||e.key==='F2')&&!e.repeat){e.preventDefault();enterCode();return}if((e.shiftKey||e.ctrlKey)&&!e.altKey&&!e.metaKey&&(e.code==='KeyC'||e.key?.toLowerCase()==='c')&&!(e.ctrlKey&&window.getSelection()?.toString())){e.preventDefault();if(!e.repeat)enterCode();return}if(e.code=='Space'){e.preventDefault();v=v?0:1}if(e.key=='Escape'){sel=-1;tool='';if(tab==7)openTab(0)};ui()}
let clock=0;setInterval(()=>{lastCycle=performance.now();if(s.encounter){if(v&&$("menu").hidden&&++s.encounter.age>=60)endEvent()}let stock=tab===0?[s.r[0],s.r[1],s.r[14]].join():null
cycles();work();let before=clock;clock+=v;if(before<4&&clock>=4&&count(36)){let b=s.build.find(a=>a[2]==36&&working(a));localSound(b,523,"sine",3,.11);localSound(b,785,"sine",2,.05)}if(stock!==null&&clock<8&&stock!==[s.r[0],s.r[1],s.r[14]].join())ui();if(clock>=8){clock-=8;if(!s.battle){tick();ui()}}},150)
const crafts=new Image()
crafts.src='assets/graphics/graphics-05.webp'
N.push('Farma','Rudnik uglja','Rudnik zlata','Rudnik gvožđa','Kovačnica','Oružar','Koliba drvoseče')
cost.push(null,[16,4],[18,5],[25,10],[20,6],[20,12],[24,14],[10,0])
duration.push(0,7,9,13,10,10,12,5)
desc.push('+9 žita po žetvi po njivi do 2 polja (najviše 3 njive)','+4 uglja','+5 zlata','+4 rude','2 rude + 1 ugalj → 2 gvožđa','2 gvožđa + 1 ugalj → 1 komplet opreme','+6 drveta za 8 dana uz šumu')
R.push('Ugalj','Ruda','Gvožđe','Oprema')
const jobs=['Domaćin','Drvar','Kamenorezac','Ratar','Mlinar','Pekar','Trgovac','Regrut','Stražar','Gardista','Stražar','Farmer','Rudar','Rudar','Rudar','Kovač','Oružar','Drvoseča']
const ore={2:['Kamen','#dad6c5'],12:['Ugalj','#34333a'],13:['Zlato','#ffce38'],14:['Gvožđe','#cb7148']}
function near(a,b){return Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))}
function woods(p){return tiles.find(a=>a.k=='wood'&&near([a.i,a.j],[p.i,p.j])==1)}
function fields(b){return s.build.filter(a=>a[2]==3&&!a[3]&&near(a,b)<=2).slice(0,3)}
function pioneers(){
let n=k=>s.build.filter(b=>b[2]==k).length
let first=[[0,2],[17,1],[2,1]]
if(n(0)>=2&&(n(17)||n(1))&&n(2))return ''
return '<b>Prvo naselje</b><br><small>Zlatna granica · 25 početnih polja</small><br><small>Kuće '+Math.min(n(0),2)+'/2 · Drvoseča '+Math.min(n(17)+n(1),1)+'/1 · Kamenolom '+Math.min(n(2),1)+'/1</small>'+first.map(([k,m])=>n(k)<m&&!(k==17&&n(1))?B(N[k]+' · '+cost[k].join(' / '),'pick('+k+')',sel==k?'on':''):'').join('')+'<hr>'
}

function setup(){staff98.clear();roads98.clear();pose93=0;wallDir=0;if(provDlg.open)provDlg.close();cachedRoads.clear();initWorld();farmIndex=-1;choice=0;while(s.r.length<14)s.r.push(0);s.forest??={};lakeSetup();migrate();streetKey="";reform();wildSetup()
while(s.r.length<10)s.r.push(0)
for(let p of tiles)delete p.ore
for(let [i,j,k] of [[2,1,2],[-3,2,2],[3,-3,12],[-3,-2,14],[3,3,13],[-6,1,12],[4,-5,14],[4,0,2],[-5,4,13],[-7,-4,14],[1,6,12]]){
let p=tiles.filter(a=>a.i<6&&!a.ore&&a.k!='wood'&&a.k!='river'&&(s.mod[a.i+','+a.j]===0||!s.build.some(b=>b[0]==a.i&&b[1]==a.j&&b[2]!=k))).sort((a,b)=>near([a.i,a.j],[i,j])-near([b.i,b.j],[i,j]))[0]
if(p)p.ore=k
}
for(let [i,j,k] of [[10,2,13],[11,-5,2],[10,6,14],[12,0,12]]){
let p=tiles.find(a=>a.i==i&&a.j==j)
if(s.mod[i+','+j]===0||!s.build.some(b=>b[0]==i&&b[1]==j&&b[2]!=k)){p.k='grass';p.ore=k}}
if(!s.build.some(b=>b[0]==-3&&b[1]==-1))tiles.find(a=>a.i==-3&&a.j==-1).k='wood'
finishWorld()
}
function industry(r){


for(let k of [15,16])for(let b of s.build)if(!b[3]&&b[2]==k&&active(b)){
let i=k-8;b[4]=r[i]<2||!r[6]?'Čeka sirovine':''
if(!b[4]){r[i]-=2;r[6]--;put(b,k==15?(s.learn[2]?4:2):1)}
}}
function deposits(){
const occupied=new Set(s.build.map(b=>b[0]+','+b[1]))
if(sel==2)for(let p of tiles)if(!offMap(p.x,p.y,100)&&p.peak&&valid(p)){diamond('#ffd96388',p.x,p.y,55);g.save();g.fillStyle='#fff';g.font='bold 14px Georgia';g.fillText('◆ '+(s.mod[[p.i,p.j]]??300),p.x-18,p.y+19);g.restore()}
for(let p of tiles){
if(offMap(p.x,p.y,100))continue
if([17,18,19,58,65,67].includes(sel)&&valid(p))diamond('#d2f67770',p.x,p.y,54)
if(!p.ore||occupied.has(p.i+','+p.j))continue
let {x,y}=p,[name,col]=ore[p.ore]
diamond(sel==p.ore?'#fce777':'#584330aa',x,y,40)
for(let a=0;a<7;a++){
let u=x+Math.cos(a*4)*18,w=y+Math.sin(a*4)*8
poly('#494039',u-11,w,u-6,w-12,u+5,w-17,u+12,w,u,w+5)
poly(col,u-10,w,u-6,w-12,u+5,w-17,u,w-3)
poly('#fffc',u-6,w-12,u+5,w-17,u,w-12)}
if(sel==p.ore||hover==p||sel<0){rect('#1b1714da',x-39,y+11,78,14);g.fillStyle='#ffdf9e';g.font='11px Georgia';g.textAlign='center';g.fillText(localText(name+' · '+(p.limit||capacity[p.ore])),x,y+22)}
}}
function craft(k){if(k>=23)return extraBuilding(k);if(k==22)return postArt();
if(k>=18){let n=k-18;if(rural.naturalWidth)g.drawImage(rural,n%2*628,n<2?0:629,625,623,-49,-79,98,98);dustRoof(k);if(darkness()>.03){let [x,y]=[[50,101],[49,100],[69,50],[57,60]][n];glowPane(x*.545-49,y*.548-79,5,6,darkness())}return true}
if(k==17)return sprite(1,17)
if(k<11)return false
let n=k==11?1:k<15?0:k-13
if(crafts.naturalWidth)g.drawImage(crafts,n%2*625,n<2?0:596,625,n<2?590:650,-51,-80,102,100)
dustRoof(k===13||k===14?12:k);if(ore[k]){diamond(ore[k][1],29,2,12);diamond(ore[k][1],17,7,8)}
if(darkness()>.03&&[11,15,16].includes(k)){let [x,y]=({11:[-37,-21],15:[-33,-21],16:[33,-14]})[k];glowPane(x,y,4,8,darkness())}
if(k==15)oval('rgba(255,154,24,'+(.3+.22*Math.sin(t*10))+')',-6,-15,10,7)
return true}
function worker(b,n,list){
let k=b[2],[x,y]=xy(b),smith=k==15||k==16,guard=k==7||k==9
let a=t*1.6+n,f=Math.sin(a),working=smith&&!b[4]
let stop=Math.max(0,Math.min(1,(Math.abs(f)-.91)/.09))
let dist=19*(1+(Math.cos(a)>0?f:-f)),strike=t*9.4+n*1.37
actor(list,offset93(b,working?7:f*19,19),guard?18:smith?k:k==6?43:4,0,side93(b)*(working||Math.cos(a)>0?1:-1),1,working?strike:0,working||stop>.96?0:1,0,working?'hammer':'',0,dist)
if(working&&Math.cos(strike)<-.84)list.push([y+24,()=>{for(let i=0;i<5;i++)rect('#ffcd53',...offset93(b,23+i*2,12-8*Math.sin(strike+i)),1.4,1.5)}])
}
const rural=new Image()
rural.src='assets/graphics/graphics-06.webp'
N.push('Koliba lovca','Koliba ribara','Kožarska radionica','Krojačka radionica')
jobs.push('Lovac','Ribar','Kožar','Krojač')
cost.push([14,3],[14,4],[20,8],[16,6])
duration.push(6,6,9,8)
R.push('Sirova koža','Štavljena koža','Odeća','Hrana')
Object.assign(output,{11:13,18:13,19:13,20:11,21:12})
freight.push(26,27,28,29)
desc[11]='Izaberi krompir, ovce ili goveda'
desc.push('Lov · jelen 5, vepar 7 hrane i 1 koža','Uz jezero ili reku · 3 hrane za 4 dana','2 sirove kože → 2 štavljene kože za 4 dana','2 štavljene kože ili 2 tkanine → 1 odeća za 4 dana')
const optionsFarm=[['Krompir',5,4,0],['Ovce',10,10,2],['Goveda',16,18,4]]
let farmIndex=-1,choice=0
function farmMenu(){
let b=s.build[farmIndex],c=b&&yard(b),mode=c?.mode??choice
return '<h2>Farma</h2><small>'+(b?'Promena proizvodnje počinje novi ciklus. Gotova roba ostaje.':'Odaberi proizvod, pa klikni na čistinu.')+'</small>'+optionsFarm.map(([name,d,f,h],i)=>B(localText(name)+' · '+d+L(' dana',' days')+'<br><small>'+f+' '+L('hrane','food')+(h?' + '+h+' '+L('kože','hides'):'')+(i===1?' + 3 '+L('vune','wool'):i===2?' + 4 '+L('mleka','milk')+' + 1 '+L('stoke','cattle'):'')+'</small>','chooseFarm('+i+')',mode==i?'on':'')).join('')+(b?'<p>'+ruralState(b)+'</p>'+summary(b)+B('Zatvori','openTab(0)'):'')+'<hr>'
}
function chooseFarm(i){
let b=s.build[farmIndex]
if(b){let c=yard(b);if(c.mode!=i){c.mode=i;c.p=0}}
else choice=i
ui()
}
function shore(p){return tiles.find(a=>a.k=='river'&&owns(a.i,a.j)&&Math.abs(a.i-p.i)+Math.abs(a.j-p.j)==1)}
function lakeSetup(){
for(let a of tiles){a.original??=a.k;a.k=a.original;a.lake=false}
s.lagoon??=tiles.filter(a=>((a.i+6+(s.mapSeed||0)%3)/2.45)**2+((a.j+4)/1.95)**2<=1&&!s.build.some(b=>b[0]==a.i&&b[1]==a.j||b[6]?.[0]==a.i&&b[6][1]==a.j)).map(a=>[a.i,a.j])
for(let [i,j] of s.lagoon){let a=tiles.find(t=>t.i==i&&t.j==j);if(a){a.k='river';a.lake=true;delete s.forest[i+','+j]}}
for(let b of s.build)if(b[2]==11){let c=yard(b);if(c.mode==null){s.r[2]+=c.stock;c.stock=0;c.mode=0;c.p=0}}
}
function lakeView(){z=1.15;X=120*z;Y=300*z;ui()}
function ruralState(b){
let c=yard(b),k=b[2],d=k==11?optionsFarm[c.mode??0][1]:k==18?6:4
return (k===21&&c.p&&c.material113?localText(R[c.material113])+' → ':'')+(k==11?optionsFarm[c.mode??0][0]:N[k])+' · '+Math.floor(c.p*100/(8*d))+'%'+(b[4]?' · '+b[4]:'')
}
function ruralTick(b){
let c=yard(b),k=b[2],a=optionsFarm[c.mode??0],d=k==11?a[1]:k==18?6:4
b[4]=''
if(k>=20&&!c.p){
let idx=k===21&&s.r[11]<2?26:k-10
if(k===21&&s.r[idx]<2){b[4]=L('Čeka 2 štavljene kože ili 2 tkanine','Needs 2 leather or 2 cloth');return}
if(k===21)c.material113=idx
if(s.r[idx]<2){b[4]='Čeka · '+R[idx];return}
source120=b;s.r[idx]-=2;source120=null}
if(++c.p<8*d)return
c.p=0
if(k==11){put(b,a[2]);c.hides=(c.hides||0)+a[3];if(c.mode==1)c.wool=(c.wool||0)+3;if(c.mode==2){c.milk=(c.milk||0)+4;c.cattle=(c.cattle||0)+1}}
else put(b,({18:5,19:3,20:2,21:1})[k])
}
function animal(x,y,type,dir){
g.save();g.translate(x,y);g.scale(dir*(type==2?1.25:1),type==2?1.25:1)
let wool=type==1,clr=wool?'#f3e8cb':type==2?'#883d1c':'#ad6636'
oval('#29201555',1,0,11,3)
for(let a of [-6,-3,4,7])rect('#473121',a,-8,1.8,8+Math.sin(t*5+a))
oval(clr,0,-9,10,5)
if(wool)for(let m=0;m<6;m++)oval('#fff4dc',m*2.8-7,-11,3,3)
if(type==2)oval('#ffe8c5',-3,-9,4,5)
poly(clr,4,-10,10,-18,12,-14,9,-6)
oval(wool?'#513f2d':clr,11,-14,4,3);rect('#211f14',12,-15,1,1)
if(type!=1)for(let m of [-1,1])poly('#e8d4a4',10,-16,10+m*5,-20,11,-15)
g.restore()}
function ripple(x,y,r,alpha){
 g.save();g.strokeStyle='rgba(224,251,255,'+alpha+')';g.lineWidth=.9
 g.beginPath();g.ellipse(x,y,r,r*.39,0,0,Math.PI*2);g.stroke();g.restore()
}
function trout(x,y,dir,angle,size,phase){
 g.save();g.translate(x,y);g.scale(size*dir,size);g.rotate(angle)
 const beat=Math.sin(phase*17),bend=1.05*beat,glint=Math.max(0,Math.cos(phase*6.28-3))
 const edge='#18373c'
 g.save();g.translate(-7.4,bend);g.rotate(-.41*Math.sin(phase*17-.65))
 carving('M1 -1 Q-1 -1 -6 -4.5 Q-6 -2 -4.6 0 Q-5.6 2 -6 4.3 Q-2 1.2 1 1Z',glaze(-6,0,0,0,'#b76032','#dda25c','#44645a'),edge,.42)
 for(let j=-3;j<=3;j++)limb(-.7,.23*j,-4.4-Math.abs(j)*.34,j*1.1,.23,'#5e3619ac')
 g.restore()
 carving('M-4 -2L-4.8 -5.4Q-1 -5.8 .8 -3Z',glaze(-3,-6,-3,-2,'#e3b270','#3a5e51'),edge,.33)
 for(let i=0;i<4;i++)limb(-4.4+i*.63,-5.1+i*.22,-3.5+i*.84,-2.6,.21,edge)
 carving('M-5.6 1L-6 3.6L-2.8 2.3M-1 2L-2 4.3L1 2.4','#d78140','#663d2d',.26)
 g.beginPath();g.moveTo(-8,bend-1)
 g.bezierCurveTo(-4,bend-.9,-3,-4,2,-3.7)
 g.quadraticCurveTo(7,-3.55,9.3,-.45)
 g.quadraticCurveTo(9.9,1.2,6.2,2.45)
 g.bezierCurveTo(0,5.15,-4,1.2+bend,-8,1+bend)
 g.closePath();g.fillStyle=glaze(0,-3.7,0,3.55,'#102e39','#2e6861','#94aa79','#edaf80','#e8e7b9','#fffce3','#a7cad0');g.fill()
 g.strokeStyle=edge;g.lineWidth=.49;g.stroke()
 g.save();g.clip()
 carving('M-8 0Q-2 -1 5 -.7L5 .5Q0 -.3 -8 1Z','#cd544d94')
 for(let row=-3;row<=3;row++)for(let i=0;i<12;i++){
 let u=i*.91-6.9+(row&1)*.46,w=row*.77+.04*u*u
 g.beginPath();g.arc(u,w,.47,2.14,4.05);g.strokeStyle=row<0?'#eaf9c472':'#677e735e';g.lineWidth=.16;g.stroke()
 }
 for(let i=0;i<16;i++){
 let u=-5.8+i*.63,w=-2.68+(i*11%7)*.33+Math.max(0,-u-3)*.55
 if(i%3===0)oval('#ffe2ae',u,w,.5,.49)
 oval(i%3?'#102d32':'#ac3523',u,w,.31,.29)
 }
 let shine=g.createRadialGradient(phase*15-8,.85,0,phase*15-8,.85,3)
 shine.addColorStop(0,'rgba(255,255,244,'+(.38+.6*glint)+')');shine.addColorStop(1,'#e2ffff00')
 oval(shine,phase*15-8,.85,3,.95)
 g.restore()
 carving('M4 -3Q6 -1 4 2.6Q2 .7 4 -3',glaze(3,-3,4,2,'#537161','#d4b780','#eae2c6'),edge,.28)
 carving('M3.6 -2Q2.3 .2 3.9 2',null,'#a44131',.43)
 g.save();g.translate(2.8,.65);g.rotate(.17*beat)
 carving('M0 0Q-2 .1 -3.3 3.3Q-.4 3 .2 .5Z','#d77333','#69432b',.25)
 limb(-.45,.6,-2.48,2.83,.28,'#ffda81');g.restore()
 oval(edge,6.4,-1.1,1.19,1.16);oval('#fbd37c',6.4,-1.1,.96,.9);oval('#101d24',6.58,-1.1,.65,.7);oval('#fff',6.8,-1.42,.26,.26)
 carving('M7 .38Q8 1 9.36 .03',null,'#492e24',.35)
 g.restore()
}
function splash(x,y,p){
 if(p<0||p>1)return
 ripple(x,y,2+16*p,.9*(1-p));ripple(x,y,1+9*p,.6*(1-p))
 for(let i=0;i<7;i++){
 let f=Math.min(1,p*(1+i%3*.2))
 if(f<1){
 let dx=x+(i-3)*f*5,dy=y-4*f*(1-f)*(5+(i*7)%11)
 oval('#a7e1f2bc',dx,dy,.87,1.4-f);oval('#ffffffde',dx-.19,dy-.28,.37,.48)
 oval('#ebffffad',dx+1.25,dy+2.2,.34,.4)
 }
 }
}
function jumpingFish(p){
 let id=Math.abs(p.i*31+p.j*17),f=(t*.95+id*.37)%6.4
 if(f>1.35||s.roads[p.i+','+p.j]||p.lake&&q()==3)return
 let dir=id%2?1:-1,x=p.x,y=p.y+3
 splash(x-20*dir,y,(f-.04)*2.4)
 if(f<.98){
 let u=(f-.1)/.75,h=14+id%9,v=x+dir*40*(u-.5)
 g.save();g.globalAlpha*=Math.min(1,f*10,(.98-f)*10);oval('#0e354854',v,y,8,1.7);g.restore()
 g.save();g.beginPath();g.rect(x-50,y-60,100,61);g.clip()
 trout(v,y-4*h*u*(1-u),dir,Math.atan2(4*h*(2*u-1),40),1.09+(id%4)*.035,u)
 g.restore()
 }
 splash(x+20*dir,y,(f-.78)*1.85)
}
function fishingTrip(b,list,f){
 let p=shore({i:b[0],j:b[1]});if(!p)return
 let [x,y]=xy(b),pier=mix([x,y],[p.x,p.y],.55),dir=p.x>x?1:-1
 let next=tiles.find(a=>a.k=='river'&&a.lake===p.lake&&owns(a.i,a.j)&&!s.roads[a.i+','+a.j]&&Math.abs(a.i-p.i)+Math.abs(a.j-p.j)==1&&a.y>p.y)
 let end=next?mix([p.x,p.y],[next.x,next.y],.68):mix([x,y],[p.x,p.y],1.18)
 let clamp=u=>Math.min(1,Math.max(0,u)),ease=u=>clamp(u)**2*(3-2*clamp(u))
 let progress=ease(Math.min((f-.07)/.23,(.93-f)/.23)),mid=[p.x,p.y]
 let [u,w]=next?(progress<.45?mix(pier,mid,ease(progress/.45)):mix(mid,end,ease((progress-.45)/.55))):mix(pier,end,progress)
 let cast=f>=.30&&f<.70,returning=f>=.70,angle=f*32*Math.PI,bob=Math.sin(t*6+b[0])*.75
 let facing=next&&progress>.45?Math.sign(end[0]-p.x):dir
 if(returning)facing=-facing
 list.push([Math.max(y+3,pier[1]),()=>{
 for(let i=0;i<5;i++){
 let [a,d]=mix([x+dir*12,y+5],pier,i/5)
 limb(a-5,d+2,a+5,d-2,4,'#684022');limb(a-5,d+1,a+5,d-3,2,'#bf9056')
 }}])
 list.push([Math.max(y+5,w+6),()=>{
 oval('#11384478',u,w+2,21,5)
 if(!cast&&progress>0)for(let i=0;i<3;i++){let r=(t*2+i/3)%1;ripple(u-facing*(8+12*r),w+1,6+8*r,.58*(1-r))}
 g.save();g.translate(u,w+bob);g.scale(facing,1)
 oval('#3b2117',0,-4,21,5);oval('#ad7945',0,-4,19,3.6)
 for(let i=-12;i<=12;i+=6)limb(i,-7,i+1,-2,1.5,'#694028')
 let haul=ease((f-.59)/.10),throwing=ease((f-.3)/.08)
 let hand=cast?2:Math.cos(angle)*3
 g.save();g.beginPath();g.rect(-18,-46,36,42);g.clip();g.translate(-3,-4);g.rotate(cast?-.1*haul:.095*Math.sin(angle));g.scale(.86,.86)
 townsman(0,5,3,1,null,0,'cart');g.restore()
 if(cast){
 let tip=8+14*throwing-15*haul,ty=-37+14*throwing-16*haul
 let fx=tip+4*throwing-8*haul,fy=ty+(1-haul)*(1-ty)*throwing+haul*16
 limb(2,-15,tip,ty,1.5,'#53341c');limb(tip,ty,fx,fy,.68,'#fff5d2')
 if(f<.60){oval('#e24722',fx,fy+Math.sin(t*14),1.8,2.3);ripple(fx,fy,4+Math.sin(t*10)*2,.7)}
 else{trout(fx,fy+3,1,-1.25,.68,angle);splash(fx,0,(f-.6)*10)}
 }else{
 let dx=10*Math.sin(angle),dy=5+3*Math.cos(angle)
 limb(-4,-15,dx,dy,1.9,'#6a3c20');limb(dx,dy,dx+2,dy+4,3.5,'#c49456')
 if(Math.cos(angle)>.4)ripple(dx,dy,5,.52)
 }
 limb(-5,-22,hand,-15,3.3,'#c89454');limb(hand,-15,3,-15,2.6,'#f1bc86')
 poly('#48271c',-22,-7,-14,2,13,2,23,-9,12,-5,-11,-5)
 poly('#97552c',-19,-6,-13,0,13,0,19,-6,9,-4,-11,-4)
 limb(-20,-7,0,-4,1.6,'#ebbc72');limb(0,-4,22,-9,1.6,'#ebbc72')
 if(returning)trout(-12,-8,1,.15,.66,0)
 g.restore()
 }])
}

function outside(b,list){
if(b[2]==19)return fishingTrip(b,list,Math.min(1,(yard(b).p+fraction())/32))
let k=b[2],c=yard(b),[x,y]=xy(b),f=(c.p+fraction())/(8*(k==18?6:k==11?optionsFarm[c.mode??0][1]:4))
if(k==11){
list.push([y+18,()=>{
if(!c.mode){for(let a=0;a<3;a++)for(let m=0;m<5;m++){
let u=x-41+m*7+a*4,w=y+6+a*5
oval('#79512c',u,w,6,3);oval('#537433',u-2,w-2,2+f*3,2+f*3);oval('#91ae41',u+1,w-2,2+f*2,1+f*2);if(f>.72)oval('#f0b753',u,w,2,1.5)}}
else for(let m=0;m<(c.mode==1?3:2);m++)animal(x-34+m*21+Math.sin(t+m)*4,y+13+m*4,c.mode,m%2?-1:1)
}]);actor(list,[x-32+Math.min(f,1-f)*96,y+26],3,0,f<.5?1:-1,1,0,1,0,'',0,f*96);return}
if(k>=20){actor(list,[x-20+Math.min(f,1-f)*70,y+19],k==20?2:4,c.p>24?k==20?27:28:0,f<.5?1:-1,1,0,1,0,'',0,f<.5?f*70:(f-.5)*70);return}
if(k===18)huntingView(b,list)
}
function sellClothes(){if(s.r[12]){s.r[12]--;s.r[5]+=12;ui()}else say('Nema odeće u zamku.')}

const posts={22:[1,2],8:[2,3],9:[4,5]}
N.push('Stražarnica');jobs.push('Stražar');cost.push([10,5]);duration.push(6)
desc.push('1 četa · domet 2 polja');desc[8]='2 čete · domet 3 polja';desc[9]='4 čete · domet 5 polja'
let realm=new Set(),edges=[],focused=0
const owns=(i,j)=>realm.has(i+','+j)
const inside=b=>!!b&&owns(b[0],b[1])
const active=b=>!(b[5]?.wear>=100)&&!(b[14]>s.day)&&inside(b)&&!b[10]&&!(s.cool.flood>s.day&&shore({i:b[0],j:b[1]})&&b[2]!=9)&&!waiting.has(b)&&(b[2]!=19||!!shore({i:b[0],j:b[1]}))
const troops=()=>s.army+s.build.reduce((n,b)=>n+(b[7]||0),0)
function cover(set,b,r){
for(let i=Math.max(-radius,b[0]-r);i<=Math.min(radius,b[0]+r);i++)
for(let j=Math.max(-radius,b[1]-r);j<=Math.min(radius,b[1]+r);j++)set.add(i+','+j)
}
function territory(){
if(s.surveyor)delete s.surveyor.done
realm=new Set();cover(realm,s.build[0],2)
for(const key of s.populationClaims??[])realm.add(key);
let added=true
while(added){
let size=realm.size
for(let b of s.build.slice(1))if(inside(b)&&!b[3]&&posts[b[2]]&&b[7]===posts[b[2]][0])cover(realm,b,posts[b[2]][1])
added=size!=realm.size}
for(let b of s.build)if(b[7]&&!inside(b)){s.army+=b[7];b[7]=0}
edges=[]
for(let {i,j,x,y} of tiles)if(owns(i,j)){
for(let [di,dj,a,b,c,d] of [[-1,0,-60,0,0,-30],[0,-1,0,-30,60,0],[1,0,60,0,0,30],[0,1,0,30,-60,0]])
if(!owns(i+di,j+dj))edges.push([x+a,y+b,x+c,y+d])}
let follow=new Map(edges.map(e=>[e[0]+','+e[1],e])),loop=[],edge=edges[0]
while(edge&&loop.length<edges.length){loop.push(edge);edge=follow.get(edge[2]+','+edge[3]);if(edge===edges[0])break}
if(loop.length===edges.length)edges=loop
streetKey='';workforce()
}
// Population milestones grant permanent, contiguous land independently of garrisons.
function populationExpansion(){
 const milestone=Math.floor(population()/30);
 if(milestone<=(s.populationMilestone??0)||!realm.size||!tiles.length)return;
 const claims=s.populationClaims??=[];
 const before=realm.size;
 const root=s.build[0];
 while((s.populationMilestone??0)<milestone){
  const target=Math.ceil(realm.size*.10);
  for(let n=0;n<target;n++){
   const candidates=tiles.filter(p=>!owns(p.i,p.j)&&[[1,0],[-1,0],[0,1],[0,-1]].some(([di,dj])=>owns(p.i+di,p.j+dj)));
   if(!candidates.length)break;
   candidates.sort((a,b)=>(Number(a.k==='river')-Number(b.k==='river'))||(Number(!!a.peak)-Number(!!b.peak))||((a.i-root[0])**2+(a.j-root[1])**2-(b.i-root[0])**2-(b.j-root[1])**2)||a.i-b.i||a.j-b.j);
   const p=candidates[0],key=p.i+','+p.j;claims.push(key);realm.add(key);
  }
  s.populationMilestone=(s.populationMilestone??0)+1;
 }
 if(realm.size>before){territory();ui();say(L('Rast stanovništva: teritorija proširena · ','Population growth: territory expanded · ')+before+' → '+realm.size);}
}
function border(){
for(let p of tiles)if(!offMap(p.x,p.y)&&!owns(p.i,p.j))diamond('#0b162a70',p.x,p.y,60)
if(posts[sel]&&hover&&valid(hover)){
for(let p of tiles)if(!owns(p.i,p.j)&&near([p.i,p.j],[hover.i,hover.j])<=posts[sel][1])diamond('#78debb73',p.x,p.y,59)}
for(let e of edges){limb(...e,5,'#44281d');limb(...e,2.4,'#ffdc78')}
}
function staff(n){if(s.encounter)return say('Posade su na terenu.')
let b=s.build[n],rule=b&&posts[b[2]]
if(!n||!rule||b[3]||!active(b))return
let before=realm.size
if(b[7]){s.world.reserveXP??=[];s.world.reserveXP.push(...(b[13]||Array(b[7]).fill(0)));b[13]=null;s.army+=b[7];b[7]=0}
else{if(s.army<rule[0])return say('Potrebno četa · '+rule[0]+'. Obuči ih u kasarni.')
s.army-=rule[0];b[7]=rule[0];b[13]=Array.from({length:b[7]},()=>s.world.reserveXP?.shift()||0)}
territory();ui();say('Teritorija · '+before+' → '+realm.size+' polja. Slobodne čete · '+s.army)
}
function military(){
let h='<b>'+realm.size+' polja · '+s.army+' slobodnih četa</b><p>U posadama '+(troops()-s.army)+' · Odbrana '+def()+'</p>'
h+=count(7)?B('3 čete · 5 hrane, 10 zlata','act(0)')+B('4 čete · 5 hrane, 1 oprema','act(3)'):'<small>Izgradi kasarnu za obuku četa.</small>'
h+='<hr><small>Posada širi granicu. Povlačenjem se gubi nepovezana teritorija i vraćaju se njene posade.</small>'
let ns=s.build.map((b,n)=>n).filter(n=>n&&posts[s.build[n][2]]).sort((a,b)=>(a==focused?-1:b==focused?1:0))
h+='<br><small>Prestonica ima stalnu stražu. Domet novih posada je 2 polja za stražarnicu, 3 za kulu i 5 za zamak.</small>';if(!ns.length)h+='<p>Izgradi stražarnicu, kulu ili zamak uz zlatnu granicu.</p>'
for(let n of ns){
let b=s.build[n],[need,r]=posts[b[2]],area=new Set(realm);cover(area,b,r)
h+='<hr><b>'+N[b[2]]+' ('+b[0]+', '+b[1]+')</b><br><small>Domet '+r+' · posada '+(b[7]||0)+'/'+need+'</small>'
h+=!inside(b)?'<br>Van granice':waiting.has(b)?'<br>Čeka radnika':b[3]?'<br>U izgradnji':B(b[7]?'Povuci posadu':'Naseli · +'+(area.size-realm.size)+' polja','staff('+n+')')
}
return h+'<hr>'+wallMenu()}
const crownPaths=new Map()
function carving(shape,color,line,width=.65){
 let p=crownPaths.get(shape)
 if(!p){p=new Path2D(shape);crownPaths.set(shape,p)}
 if(color){g.fillStyle=color;g.fill(p)}
 if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke(p)}
}
function glaze(x,y,u,v,...colors){
 let grad=g.createLinearGradient(x,y,u,v)
 colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));return grad
}
function postArt(){
 if(paintedLandmark132(22))return true;
 const ink='#321f19',wood='#754424',gold='#efb758'
 function masonry(x,y,w,h,slope,light){
 g.save();g.translate(x,y);g.transform(1,slope,0,1,0,0)
 rect('#524638',0,-h,w,h)
 for(let i=0;i<h;i+=3.6)for(let j=i%7<3.5?0:-4;j<w;j+=8){
 let u=Math.max(0,j),l=Math.min(w,j+8)-u
 rect((light?['#b7a284','#b7a081','#998064','#c4aa88']:['#736351','#605448','#826c52','#685748'])[Math.floor(i*7+u*.7)%4],u,-h+i,l-.35,3.2)
 rect('#ffe9bc55',u,-h+i,l-.6,.55)
 for(let m=0;m<4;m++)rect(m%2?'#452a1a28':'#f6d7a32e',u+(m*.24)*l,-h+i+1+Math.sin(m+i+u)*.77,Math.min(1.1,l*.2),.55)
 }
 rect('#34271e88',0,-h,w,4);rect('#33251e55',0,-2,w,2)
 g.restore()
 }
 function cap(x,y,w,h,slate){
 g.save();g.translate(x,y)
 for(let side of [-1,1]){
 g.save();g.scale(side,1)
 poly(ink,0,-h,w,-w*.35,0,3)
 poly(side<0?slate?'#536680':'#b85530':slate?'#283448':'#79301d',0,-h,w,-w*.35,0,0)
 for(let i=1;i<=8;i++){
 let r=i/8,u=r*w,v=-h+h*r
 limb(0,v,u,v-u*.35,1.25,'#231d23aa');limb(0,v-.8,u,v-u*.35-.8,.55,'#ffdfa57d')
 for(let j=i%2*2+1;j<u-2;j+=4)limb(j,v-j*.35,j*.84,v-j*.35-h/8,.53,'#180f1566')
 }
 g.restore()}
 limb(0,0,0,-h,1.1,'#edb876')
 dustRoof('fort'+w,[[0,-h,-w,-w*.35,0,0,w,-w*.35]])
 g.restore()
 }
 oval('#32251e77',1,5,45,10)
 masonry(-37,-6,19,48,.39,true);masonry(-18,1,19,48,-.39,false)
 for(let i of [-31,-23,-11]){rect('#332619',i,-34,2.7,10);rect('#ffd194',i+2.6,-33,.7,9)}
 for(let d of [-1,1]){
 g.save();g.translate(-18,-43);g.scale(d,1);g.transform(1,-.35,0,1,0,0)
 rect(ink,0,-18,22,18);rect('#231913',1,-16,20,10)
 for(let i of [0,7,14,21]){rect(wood,i,-17,2,18);rect('#d79e60',i,-17,.6,18);limb(i,-9,i+4,-15,1.5,wood)}
 for(let i=0;i<3;i++){rect('#986039',0,-7+i*2.5,23,2);rect('#dfab67',0,-7+i*2.5,23,.45)}
 for(let i of [3,16])limb(i,0,i,5,2.7,ink)
 g.restore()}
 cap(-18,-60,26,23,true);flag(-18,-82,'#ad2522')
 masonry(-14,9,28,34,0,true);masonry(14,9,26,34,-.42,false)
 for(let x of [19,31]){rect(ink,x,-21,5,10);rect('#e5ab5f',x+1,-20,2.6,7);rect(ink,x,-17,5,1)}
 carving('M-17 -23L0 -46 17 -23Z','#c59e69',ink,2)
 for(let i of [-1,1])limb(0,-27,10*i,-32,1.9,wood)
 limb(0,-43,0,-24,2.4,ink)
 poly('#83331a',0,-46,26,-57,45,-34,17,-22)
 for(let i=0;i<=8;i++){
 let x=i*2.15,y=-46+i*2.88
 limb(x,y,x+27,y-11,1.1,ink);limb(x,y+.7,x+27,y-10.3,.7,'#e78647')
 for(let j=2+i%2*2;j<26;j+=5)limb(x+j,y-j*.41,x+j+2,y-j*.41+2.8,.6,'#4b2719')
 }
 dustRoof('guardWing',[[0,-46,26,-57,45,-34,17,-22]])
 for(let i of [-1,1]){limb(0,-46,17*i,-23,3,ink);limb(0,-47,17*i,-24,1,'#e2af72')}
 carving('M-8 9V-9A8 8 0 0 1 8 -9V9Z','#201919','#e2c69e',3)
 for(let i=-6;i<=6;i+=3){let h=16+Math.sqrt(40-i*i);rect(wood,i-1,8-h,2.6,h)}
 for(let i of [-7,3]){rect(ink,-7,i,14,1.6);for(let x of [-5,5])oval(gold,x,i+.6,.57,.57)}
 rect('#928272',-10,8,20,2);rect('#c9b599',-12,10,24,2)
 carving('M-5 -28H5V-23Q5 -19 0 -17Q-5 -19 -5 -23Z','#982524',gold,1)
 limb(0,-27,0,-20,1.4,gold);limb(-3,-24,3,-24,1.4,gold)
 return true}
function banner(b,list){
let [x,y]=xy(b)
if(b[7]&&!s.encounter&&!s.world.raid&&staff98.get(b)?.mind98?.state!=='patrol'){
 let cycle=(s.day+(clock+fraction())/8)%8,change=Math.min(1,cycle/1.6),march=10*Math.sin(t)
 actor(list,offset93(b,-14+march,11+9*change),18,0,side93(b)*(Math.cos(t)>0?1:-1),1,0,1,0,b[13]?.some(v=>v>=4)?'veteran':'',0,10+(Math.cos(t)>0?march:-march))
 if(change<1)actor(list,offset93(b,10-9*change,21-12*change),18,0,-1,1-change*.68,0,1,-2.3,'',0,24*change)
}
list.push([y+22,()=>{rect('#191b1ee6',x-34,y+18,68,14);g.font='11px Georgia';g.textAlign='center';g.fillStyle=b[7]?'#aee7bc':'#ffe3a0';g.fillText(localText(b[7]?'Posada '+b[7]:'Bez posade'),x,y+29)}])}
function stopped(b,list){
let [x,y]=xy(b)
list.push([y+23,()=>{rect('#2a1919ed',x-40,y+12,80,15);g.fillStyle='#ffcea2';g.textAlign='center';g.font='11px Georgia';g.fillText(localText(b[5]?.wear>=100?L('Popravka','Repairs'):b[10]?'Pauza':waiting.has(b)?'Bez radnika':inside(b)?'Poplava':'Van granice'),x,y+23)}])}
function localRun(j){return !!s.build[j.n]&&!s.build[j.n][3]&&(j.cart===2||active(s.build[j.n]))}
function reform(){
s.battle=null;s.loss=false;focused=0
delete s.fort;delete s.scouting;delete s.discovered;delete s.nextRaid
let order=new Map(),old=s.build
s.build=old.filter((b,n)=>b[2]>=0&&b[2]!=10)
s.build.forEach((b,i)=>order.set(b,i))
s.runs=(s.runs||[]).filter(j=>order.has(old[j.n])&&(j.kind!='grain'||order.has(old[j.to])))
for(let j of s.runs){j.n=order.get(old[j.n]);if(j.kind=='grain')j.to=order.get(old[j.to])}
territory()
}

const beasts=new Image()
beasts.src='assets/graphics/graphics-07.webp'
function wildSetup(){
if(s.world.bear||(s.encounter&&!s.encounter.dragon))s.world.bearYear110=year()+1
s.nextWild??=s.day+Math.floor(125*[1.6,1,.7][s.difficulty])+Math.floor(Math.random()*45)
s.history??=[]
s.gameAnimals??=tiles.filter(p=>p.k=='wood').map((p,i)=>({x:p.x,y:p.y+19,kind:1+i%2,rest:i%4?80+i%140:0}))
if(s.encounter)lookAt(s.encounter)
}
const anatomy=[
[10,152,630,425,[[0,0],[630,0],[630,243],[475,242],[452,277],[370,273],[262,280],[193,274],[105,288],[60,283],[0,302]],120,381,222,114,86,'#654126','#3b281c'],
[680,35,550,560,[[0,0],[550,0],[550,360],[369,365],[307,365],[247,356],[151,376],[107,383],[0,366]],161,330,320,128,37,'#aa663d','#593927'],
[0,765,527,344,[[0,0],[405,0],[490,130],[527,180],[527,265],[376,251],[341,240],[274,247],[142,252],[22,228],[0,246]],126,325,209,76,50,'#644937','#34271f'],
[495,709,759,349,[[221,0],[759,0],[759,190],[596,153],[548,144],[456,179],[406,195],[340,196],[271,213],[221,225]],340,499,152,117,63,'#923323','#471725']]
function strideLeg(k,front,far,phase,power,air,bob){
let [,,,H,,back,chest,y,reach,thick,light,shade]=anatomy[k]
let a=(front?chest:back)+(far?-1:1)*thick*.23
let u=((phase+(front?.24:0)+(far?.5:0))%1+1)%1,plant=.6
let s=u<plant?.5-u/plant:-.5+(1-Math.cos(Math.PI*(u-plant)/(1-plant)))/2
let lift=u<plant?0:Math.sin(Math.PI*(u-plant)/(1-plant))
let foot=a+reach*2*s*power-(front?0:thick*.38)-air*95
let floor=H-6-(far?9:0)-bob-lift*power*(H-y)*.29-air*(front?92:58)
let midX=a+(foot-a)*.52+(front?1:-1)*(H-y)*(.12+.17*lift*power)
let midY=y+(floor-y)*.55
let knee=a+(midX-a)*.46+(front?-1:1)*(H-y)*.105
let ankle=foot-thick*.15
let points=[[a,y],[knee,y+(floor-y)*.28],[midX,midY],[ankle,floor-thick*.22],[foot,floor]]
for(let i=0;i<4;i++){
let A=points[i],B=points[i+1],d=thick*[1,.74,.42,.33][i]
limb(...A,...B,d+3,shade)
limb(...A,...B,d,far?shade:light)
if(!far)limb(A[0]+d*.16,A[1],B[0]+d*.12,B[1],d*.17,'#f0bc714d')
}
oval(k==3?'#541410':'#291d16',foot+thick*.12,floor,thick*(k==0?.39:.31),thick*.14)
if(k==3||k==0)for(let i=0;i<3;i++)poly('#dfba88',foot+thick*.25,floor-5+i*3,foot+thick*.57,floor+4+i*2,foot+thick*.32,floor+i*3)
}
function dragonTail(beat){
let x=286,y=183
for(let m=0;m<14;m++){
let r=32-2.1*m,nx=x-22,ny=y+Math.sin(beat*.6-m*.4)*6+Math.cos(m*.51)*7
limb(x,y,nx,ny,r*1.7,'#441316');limb(x,y-2,nx,ny-2,r*1.35,'#932d1e')
limb(x,y+r*.51,nx,ny+r*.5,r*.33,'#c58245')
if(m%2==0)poly('#d3a865',x,y-r*.64,x-21,y-r*1.25,x-10,y-r*.61)
x=nx;y=ny}}
function beast(k,x,y,w,dir=1,phase=0,power=1,air=0,beat=0){
if(!beasts.naturalWidth)return
let [u,v,W,H,outline]=anatomy[k],bob=-Math.cos(phase*4*Math.PI)*H*.018*power
g.save();g.translate(x,y);g.scale(dir*w/W,w/W);g.translate(-W/2,-H+bob)
if(k==3)dragonTail(beat)
for(let front of [false,true])strideLeg(k,front,true,phase,power,air,bob)
g.save();g.beginPath();for(let p of outline)g.lineTo(...p);g.closePath();g.clip()
g.drawImage(beasts,u,v,W,H,0,0,W,H);g.restore()
for(let front of [false,true])strideLeg(k,front,false,phase,power,air,bob)
g.restore()}
function wildPos(a,n){
let clock=(s.footsteps||0)+fraction(),q=a.wild98?a.wild98.phase+fraction()*a.wild98.rate*(a.kind===1?.047:.064):clock*(a.kind==1?.047:.064)+n*3.2
let f=Math.sin(q),r=a.kind==1?31:24,dir=Math.cos(q)*((a.wild98?.rate??1)<0?-1:1)>0?1:-1
let depth=-22-12*Math.sin(q*.5+n*1.73)
return [a.x+r*f,a.y+depth+f*3,dir,(r+r*f*dir)/(a.kind==1?27:16),Math.min(1,Math.abs(Math.cos(q)*(a.wild98?.rate??1))*4)]
}
function pawCycle(phase,support,span){
 let u=(phase/(2*Math.PI)%1+1)%1,f=Math.max(0,(u-support)/(1-support))
 return [u<support?span*(.5-u/support):-span*.5*Math.cos(f*Math.PI)-.65*Math.sin(2*Math.PI*f),Math.sin(f*Math.PI),f]
}
function hound(x,y,dir,step,catching=false,run=false){
 const still=step===null,p=still?t*2:step,air=still?0:Math.cos(p*(run?1:2)),bob=still?.16*Math.sin(p):air*(run?1.15:.44)
 g.save();g.translate(x,y);g.scale(dir,1)
 oval('#27180844',0,0,10-air,1.8)
 function legs(far){
 for(let front of [false,true]){
 let phase=p+(run?(front?2.8:0)+(far?.89:0):(front?2.78:0)+(far?Math.PI:0))
 let [swing,lift,f]=still?[far?-1.3:1,0,0]:pawCycle(phase,run?.33:.55,run?9.24:8.8)
 let u=front?5:-5.7,v=-8.6+bob,fx=u+swing,fy=-.65-lift*(run?3.9:2.65)
 let a=u+(front?-1.2:1.95)+swing*.48,b=v+3.4-lift
 let h=fx-(front?.7:1.75)-lift*(front?2:0),k=fy-2.3-lift*.6
 let color=far?'#61391f':'#b56a32'
 muscle(u,v,a,b,front?1.8:2.34,1.13,color,'#42251d',far?color:'#dc9752')
 limb(a,b,h,k,1.62,color);limb(h,k,fx,fy,1.26,far?'#987453':'#e4c08c')
 oval(far?'#956d4f':'#f3dfbb',fx+.55,fy,1.29,.72)
 }}
 legs(true)
 g.save();g.translate(0,bob)
 let wag=Math.sin(p+.4)*(run?1.2:2.3)
 g.beginPath();g.moveTo(-6,-10);g.bezierCurveTo(-11,-11,-12,-7+wag,-16,-10+wag)
 g.strokeStyle='#533425';g.lineWidth=2;g.lineCap='round';g.stroke()
 limb(-15,-9.5+wag,-17,-11+wag,1.5,'#f4e6c9')
 carving('M-8 -8Q-8 -12 -4 -12L4 -12Q8 -17 10 -13L8 -7Q6 -4 2 -6Q-3 -9 -6 -6Z',glaze(0,-12,0,-5,'#df9755','#ad5523','#703016'),'#42251b',.42)
 carving('M-7 -11Q-3 -13 5 -12L3 -8Q0 -7 -2 -9Z',glaze(0,-12,0,-8,'#4a3932','#221b1a'))
 carving('M6 -12L9 -11Q8 -6 5 -6Z','#f7e1ba')
 g.translate(8,-13);g.rotate(catching?.28:still?.15*Math.sin(p):.08*air)
 limb(-2,-1,1,3,1.4,'#7c221e');oval('#ffcc66',1,3,.72,.72)
 carving('M-2 0Q-2 -5 2 -4Q4 -4 5 -2L8 -1L7 1Q2 3 -1 1Z',glaze(0,-4,0,2,'#edb16a','#ae5523','#74331f'))
 carving('M3 -1L8 -1L7 1L3 2Z','#f8e1bc')
 oval('#211817',7.7,-.8,.9,.8);oval('#241611',3.1,-2,.72,.69);oval('#fff',3.36,-2.2,.24,.24)
 g.save();g.rotate(still?0:.26*Math.sin(p)+(run?.64:0))
 carving('M1 -3Q-3 -4 -3 2Q-1 6 1 2Z',glaze(-3,0,1,0,'#341c16','#71381e','#48221a'))
 g.restore()
 if(catching){limb(6,1,6,4,1.5,'#62412b');oval('#705039',6,5,3.3,2.1);oval('#ddc4a1',5,6,2,.85);limb(7,5,10,7,1,'#774537');oval('#fff0dc',3,5,1,1)}
 g.restore();legs(false);g.restore()
}
function huntingView(b,list){
 const c=yard(b),a=s.gameAnimals[c.prey]
 if(!c.tour95)return
 let {path,out,home,target:tile95}=c.tour95,u=c.p+fraction()-out
 let center=xy(tile95),stand=path.at(-1),target=c.track||center,hit=mix(stand,target,.46)
 let dir=target[0]>=stand[0]?1:-1,flank=[center[0],center[1]+22],behind=[target[0]+dir*12,target[1]+5]
 let returning=u>=16,walking=u<0||returning,f=returning?1-(u-16)/home:1+u/out
 let hunter=walkingPoint(path,f,returning)
 actor(list,hunter.p,22,returning&&a?29:0,walking?hunter.face:dir,1,0,walking?1:0,walking?hunter.heading:0,!walking&&a?'archer':'',0,hunter.d)
 let p=20+u,prey=mix(target,hit,(u-7)/9)
 if(a&&c.track&&!walking){
 let dist=streetLength([target,prey])
 list.push([prey[1],()=>{oval('#24170655',...prey,14,3);beast(a.kind,...prey,a.kind===1?43:37,-dir,dist/19,u>=7?1:0)}])
 }
 if(!walking&&a)list.push([stand[1]+2,()=>{
 let [u,w]=stand,u1=u+9*dir
 limb(u1,w-6,u1+5*dir,w-16,1.7,'#b68b4d');limb(u1+5*dir,w-16,u1,w-26,1.7,'#b68b4d');limb(u1,w-26,u1,w-6,.7,'#e4d2a4')
 if(p>=33){let tail=mix([u1,w-16],[hit[0],hit[1]-10],(p-33)/3);limb(...tail,tail[0]+dir*8,tail[1],1,'#ffebbc')}
 }])
 // Follow the same safe route with a short distance lag; lateral offsets
 // could otherwise place the dog inside a neighbouring building.
 let lag=8/Math.max(8,streetLength(path)),sniff=c.dog98?.state==='sniff'&&u<0
 let dog=walking?walkingPoint(path,Math.max(0,Math.min(1,f+(returning?lag:-lag))),returning):walkingPoint(a?[stand,flank,behind,hit]:[stand,flank,center,stand],u/16)

 if(sniff){let v=Math.max(0,1+u/6);dog.p[0]+=3*Math.sin(v*Math.PI*2);dog.p[1]+=3*Math.sin(v*Math.PI)}

 if(window.LivingNavigation)dog.p=LivingNavigation.safeFoot(dog.p);
 list.push([dog.p[1]+1,()=>hound(...dog.p,dog.face,2*Math.PI*dog.d/(walking?16:28),!!a&&returning,!walking)])
}

function wildlife(list){
const chased=new Set(s.build.filter(b=>b[2]===18&&b[5]?.track&&!absent98(b)&&working(b)&&!(s.cool.revolt>s.day)).map(b=>b[5].prey))
s.gameAnimals.forEach((a,n)=>{
if(a.rest||chased.has(n))return
let scale=$('menu').hidden?z:1.52,sx=innerWidth*($('menu').hidden?.43:.65)+X+a.x*scale,sy=innerHeight*.53+Y+a.y*scale,pad=scale*65;if(sx< -pad||sy< -pad||sx>innerWidth+pad||sy>innerHeight+pad)return
let [x,y,dir,phase,power]=wildPos(a,n),w=a.kind==1?43:37
list.push([y,()=>{oval('#20190e6a',x,y,15,4);beast(a.kind,x,y,w,dir,phase,power)}])
})}
function hunting(b){
 let c=yard(b)
 if(!c.tour95){
 if(c.retry95>0){c.retry95--;return}
 if(c.prey!=null&&c.p>=32&&s.gameAnimals[c.prey]){
 put(b,s.gameAnimals[c.prey].kind===1?6:8);c.hides=(c.hides||0)+1
 }
 c.p=0;c.prey=null;delete c.track
 let tour=expedition95(b,true)
 if(!tour){b[4]='Čeka divljač u šumi';c.retry95=16;return}
 c.tour95=tour;c.round=(c.round||0)+1;c.prey=tour.prey
 tour.out=Math.max(12,Math.ceil(tour.len/4));tour.home=Math.max(12,Math.ceil(tour.len/3.5))
 }
 let {out,home}=c.tour95,a=s.gameAnimals[c.prey]
 b[4]=a?(a.kind===1?'Jelen':'Divlja svinja'):L('Potraga za divljači','Tracking game')
 c.p++
 if(a&&c.p===out)c.track=wildPos(a,c.prey).slice(0,2)
 if(a&&c.p===out+16){
 if(!c.tour95.retried&&(c.round+b[0]+b[1])%7===0){c.tour95.retried=true;c.p=out;c.track=wildPos(a,c.prey).slice(0,2);return}
 a.rest=home+400
 }
 if(c.p>=out+16+home){
 if(a){put(b,a.kind===1?5:7);c.stock++;govt().output=(govt().output||0)+1;c.hides=(c.hides||0)+1}
 delete c.track;delete c.tour95;c.prey=null;c.p=0;b[4]=''
 }
}

function garrisons(){return s.build.filter((b,n)=>n&&posts[b[2]]&&inside(b)&&!b[3]&&b[7]===posts[b[2]][0])}
function lookAt(e){z=Math.min(1.45,innerWidth/850,innerHeight/490);X=-e.x*z;Y=(65-e.y)*z;sel=-1}
function banditsAllowed109(){return pop()>=20}
function updateThreats109(){
 const w=s.world
 if(!w.campsReady109&&banditsAllowed109()){
  for(const [i,j,k] of s.sites||[]){
   if(k!=='camp'||s.seen[i+','+j])continue
   const a=tile(i,j)
   if(a&&!s.build.some(b=>b[0]===i&&b[1]===j)&&!a.ore)a.site=k
  }
  w.campsReady109=true
 }
 if(s.encounter||w.bear)return
 if(bearDue110())beginEvent(false)
 else if(s.day>=s.nextWild&&pop()>=50)beginEvent(true)
}
function bearDue110(){return q()===3&&(year()+1)%4===0&&s.world.bearYear110!==year()+1}
function beginEvent(dragon,breach=false){
 if(s.encounter||s.world.bear||(dragon?pop()<50:!breach&&!bearDue110()))return
 if(!dragon&&!breach)s.world.bearYear110=year()+1
 if(provDlg.open)provDlg.close();
if(!dragon&&!breach&&!soldiers()&&gateSites().length){
let [x,y]=gateSites()[0];s.world.bear={x,y,until:s.day+3};lookAt({x,y});eventLog('Medved pred kapijom · imaš tri dana da dovedeš vojsku.');return}
let targets=s.build.map((b,n)=>n).filter(n=>{let b=s.build[n];return n&&inside(b)&&!b[3]&&!posts[b[2]]&&(dragon?b[2]!=7:b[2]==0)})
for(let i=targets.length-1;i>0;i--){let n=Math.floor(Math.random()*(i+1));[targets[i],targets[n]]=[targets[n],targets[i]]}
let troops=garrisons(),power=troops.length
if(!dragon&&soldiers()){
power=Math.max(power,fortStrength()>=4?2:1)
if(!troops.length)troops=[s.build[0]]}
let [x,y]=xy(s.build[targets[0]||0])
let e=s.encounter={dragon,power,x,y,age:0,from:troops.slice(0,3).map(b=>point(b,0,20)),victims:targets.slice(0,dragon?(power<3?Math.ceil(targets.length/2):0):power?0:1)}
lookAt(e);say((dragon?'Zmaj nad selom!':'Medved je ušao u selo!')+' Posade · '+power);ui()
}
function endEvent(){for(let b of garrisons()){b[13]??=Array(b[7]).fill(0);b[13]=b[13].map(x=>x+(s.encounter.dragon?3:1))}
let e=s.encounter;if(e.dragon&&e.power>=3)realm120().dragon=true
for(let n of e.victims){
let b=s.build[n];b[3]=-1;b[12]=null;b[4]='';b[6]=null
let left=b[5]?.left;b[5]={p:0,stock:0};if(left!=null)b[5].left=left
}
s.runs=s.runs.filter(j=>{
if(!e.victims.includes(j.n)&&!(j.kind=='grain'&&e.victims.includes(j.to)))return true;if(j.kind=='grain'&&j.qty&&!e.victims.includes(j.n))yard(s.build[j.n]).stock+=j.qty
if(j.qty&&j.age>j.len&&j.kind!='grain'){grant(j.item,j.qty);s.r[10]+=j.hides||0;if(j.side)j.side.forEach((n,i)=>{if(n)grant([28,25,21,23,1][i],n)})}
return false})
let msg=e.dragon?(e.power>=3?'Strelci su oterali zmaja.':'Zmaj je uništio objekata · '+e.victims.length):e.power>=2?'Medved je ubijen. Dobijeno je 15 hrane i 3 sirove kože.':e.power?'Posada je oterala medveda.':e.victims.length?'Medved je uništio kuću.':'Medved je otišao bez štete.'
if(!e.dragon&&e.power>=2){s.r[13]+=15;s.r[10]+=3}
s.history.unshift('Dan '+s.day+' · '+msg);s.history.length=Math.min(s.history.length,12)
workforce();s.encounter=null;s.nextWild=s.day+Math.floor((100+Math.random()*101)*[1.6,1,.7][s.difficulty]);streetKey='';say(msg);ui()
}
function ruins(b){
let [x,y]=xy(b);diamond('#523d34',x,y,47)
for(let m=0;m<11;m++)cube(x+Math.sin(m*4)*23,y+Math.cos(m*7)*10)
for(let m of [-1,1])limb(x+m*20,y-22,x-m*12,y+6,5,'#33201b')
rect('#311e15dd',x-33,y+12,66,15);g.textAlign='center';g.fillStyle='#ffd8aa';g.font='12px Georgia';g.fillText(localText('Ruševine'),x,y+24)}
function repair(n){
let b=s.build[n];if(b[3]!=-1||!inside(b))return
let bill=cost[b[2]].map(x=>Math.floor(x/2))
if([1,17,2].includes(b[2]))bill=[0,0]
if(pay(...bill)){b[3]=duration[b[2]]*4;say('Obnova · '+N[b[2]]);ui()}}
function report(){
return '<b>Popunjene posade · '+garrisons().length+'</b><p><small>Jedna posada tera medveda, dve ga love. Tri posade odbijaju zmaja. Stalna straža prestonice se ne računa.</small></p>'+s.build.map((b,n)=>b[3]==-1&&inside(b)?B('Obnovi · '+N[b[2]]+' · '+([1,17,2].includes(b[2])?'besplatno':cost[b[2]].map(x=>Math.floor(x/2)).join(' / ')),'repair('+n+')'):'').join('')+s.history.slice(0,5).map(x=>'<p><small>'+x+'</small></p>').join('')+'<hr>'}
function wing(x,y,beat,far,air){
g.save();g.translate(x,y);g.scale((far?.78:1)*(.46+.54*air),.38+.62*air)
let h=-35+beat*(6+57*air),w=-47+beat*10
let pts=[[w-61,h+20],[w-44,h+42],[w-24,h+55],[-34,h*.42+24],[0,4]]
for(let i=1;i<pts.length;i++){let a=pts[i-1],b=pts[i]
poly(far?'#672326':i%2?'#ae3924':'#86221f',w,h,...a,(a[0]+b[0])/2,(a[1]+b[1])/2-7,...b)
limb(w,h,...a,2,'#54201d')}
limb(0,2,w,h,6,'#47181a');limb(0,0,w,h-2,3,'#db7440');poly('#f9d894',w-4,h,w+2,h-13,w+3,h);g.restore()}
function flames(x,y,u,w,f){
for(let i=0;i<70;i++){
let k=(i/70+f*3)%1,r=2+13*k
let a=x+(u-x)*k+Math.sin(i*72+f*3)*r,b=y+(w-y)*k+Math.cos(i*14)*r
oval('rgba(248,64,8,.35)',a,b,r,r*.85);oval(i%2?'#ffbe32cc':'#ffef94bb',a,b,r*.56,r*.39)
}}
function raid(layer){
let e=s.encounter;if(!e)return
let p=Math.min(1,(e.age+(v&&$('menu').hidden?Math.min(1,(performance.now()-lastCycle)/150):0))/60)
let {dragon,power,x,y}=e,fly=Math.max(0,(p-.74)/.26),arrive=Math.max(0,1-p/.29)
let routed=dragon?power>=3:power==1
let smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
let take=smooth((p-.16)/.17),beat=p*48,air=dragon?take:0
let bx=x-(dragon?105:25)-arrive*255,by=y+18-air*(127-9*Math.sin(beat-.9))
let retreat=!dragon&&power>=2?0:fly
bx+=retreat*(routed?-360:310);if(dragon)by-=fly*150
let distance=(1-arrive)*255+retreat*(routed?360:310)
let walking=arrive>0||retreat>0?1:0
let army=[]
e.from.forEach((a,i)=>{
for(let j=0;j<2;j++){
let pos=mix(a,[x+45+i*31+j*13-(e.order==3&&i==e.from.length-1?175:0),y+25+i*10-j*19],Math.min(1,p*3.5))
actor(army,pos,18,0,-1,1,0,p*9,0,'archer')
let [u,w]=pos;w-=15
army.push([pos[1]+4,()=>{
if(s.learn[3]){limb(u+4,w+1,u-18,w,3,'#66391c');limb(u-18,w-9,u-14,w,2,'#ccd9e2');limb(u-14,w,u-18,w+9,2,'#ccd9e2');for(let j of [-9,9])limb(u-18,w+j,u-5,w,1,'#f8dbac')}
else {limb(u-8,w-12,u-15,w,2,'#a77544');limb(u-15,w,u-8,w+12,2,'#a77544');limb(u-8,w-12,u-8,w+12,1,'#ffedc6')}
if(p>.28&&p<.76&&(dragon||power>1)){
let f=(p*8+i*.3+j*.6)%1,A=mix([u-12,w],[bx,by-22],f),B=mix([u-12,w],[bx,by-22],f+.085)
limb(...A,...B,2,'#eed6a2');oval('#dce2ed',...B,2,1.5)}
}])}})
if(layer)layer.push(...army);else army.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]())
if(dragon){
oval('#21152250',bx,y+14,62-air*14,14-air*6)
g.save();g.translate(bx,by);g.scale(routed&&fly>0?-1:1,1)
wing(0,-39,Math.sin(beat+.5),true,air);beast(3,0,0,162,1,distance/84,walking*(1-air),air,beat);wing(-8,-41,Math.sin(beat),false,air);g.restore()
if(power<3&&p>.27&&p<.74){
flames(bx+72,by-43,x,y-15,p*8)
for(let n of e.victims){let [u,w]=xy(s.build[n]);flames(u,w,u+Math.sin(p*48)*7,w-60,p*4)}
}
}else{
layer.push([by,()=>{g.save();g.translate(bx,by)
if(power>=2&&p>.67){g.rotate(-Math.min(1,(p-.67)*14)*1.48);g.globalAlpha=1-fly}
beast(0,0,0,54,routed&&fly>0?-1:1,distance/33,walking);g.restore()}])
}
}

const extraArt=new Image()
extraArt.src='assets/graphics/graphics-08.webp'
const resources=['Daske','Glina','Cigle','Ječam','Pivo','Grožđe','Vino','Mleko','Sir','Stoka','Meso','Vuna','Tkanina','Med','Vosak','Nameštaj','Konji','Alati']
R.push(...resources)
const bonusCodes={KRUNA:R.map((_,i)=>i),GRADNJA:[0,1,14,15,16],GOZBA:[4,13],ZLATO:[5],RUDE:[6,7,8]}
function freeItem(i){return s.codes?.some(code=>bonusCodes[code]?.includes(+i))||false}
function stockControl(){
 s.codes??=[]
 const real=s.r
 s.r=new Proxy(real,{
 get(a,i){if(i==='toJSON')return ()=>a
 if(i==='real')return a
 if(typeof i==='string'&&/^\d+$/.test(i)&&freeItem(i))return 999999
 return a[i]},
 set(a,i,v){
 if(typeof i==='string'&&/^\d+$/.test(i)&&freeItem(i)){
 if(v>999999)a[i]+=v-999999
 }else {if(s.world&&Number.isFinite(a[i])&&Number.isFinite(v)){if(v<a[i]&&s.world.bins120)spend120(i,a[i]-v,a[i]);let flux=s.world[v>a[i]?"income":"used"]??={};flux[i]=(flux[i]||0)+Math.abs(v-a[i]);s.world[v>a[i]?"plus":"minus"]+=Math.abs(v-a[i])};a[i]=v}
 return true}
 })
}
function cheatCode(input){
 if(input==null)return
 let key=input.trim().toUpperCase()
 if(key==='NORMALNO')s.codes=[]
 else if(Object.prototype.hasOwnProperty.call(bonusCodes,key)){
 if(s.codes.includes(key))s.codes=s.codes.filter(c=>c!==key)
 else s.codes.push(key)
 }else return say('Nepoznat kod.')
 ui();say(s.codes.length?'Aktivni kodovi · '+s.codes.join(', '):'Kodovi su isključeni.')
}
let codeSpeed=0
const codeLabels={KRUNA:'Svi resursi',GRADNJA:'Građevinski materijal',GOZBA:'Hrana i hleb',ZLATO:'Zlato',RUDE:'Rude i gvožđe',NORMALNO:'Isključi sve kodove'}
function enterCode(){
 if(!$('menu').hidden||!$('codeBox').hidden)return
 codeSpeed=v;v=0
 $('codeInput').value=''
 $('codeOptions').innerHTML=Object.entries(codeLabels).map(([key,label])=>'<button type="button" data-code="'+key+'" class="'+(s.codes.includes(key)?'on':'')+'"><b>'+key+'</b><small>'+label+(s.codes.includes(key)?' ✓':'')+'</small></button>').join('')
 $('codeMsg').textContent='Upiši kod ili klikni na naziv. Ponovni unos ga isključuje.'
 $('codeBox').hidden=false;if(english)translateUI();$('codeInput').focus()
}
function closeCode(){
 if($('codeBox').hidden)return
 $('codeBox').hidden=true;v=codeSpeed;ui()
}
function submitCode(value){
 let code=value.trim().toUpperCase()
 if(!Object.prototype.hasOwnProperty.call(codeLabels,code)){
 $('codeMsg').textContent=localText('Nepoznat kod. Izaberi jedan sa liste.');$('codeInput').select();return
 }
 closeCode();cheatCode(code)
}
$('codeForm').onsubmit=e=>{e.preventDefault();submitCode($('codeInput').value)}
$('codeOptions').onclick=e=>{let b=e.target.closest('[data-code]');if(b)submitCode(b.dataset.code)}
$('codeBox').onclick=e=>{if(e.target===$('codeBox'))closeCode()}
function resourceNumber(i){return freeItem(i)?'∞':s.r[i]}

const labels=['Pilana','Ciglana','Pivara','Vinograd','Vinarija','Mlekara','Mesara','Tkačnica','Pčelinjak','Stolarija','Konjušnica','Magacin','Biblioteka','Crkva','Gostionica','Bunar','Glinokop','Polje ječma','Alatnica']
const recipes=[
[14,4,4,{0:2}],[16,4,5,{15:3}],[18,3,6,{17:2}],[19,5,7,{}],[20,3,6,{19:3}],[22,4,4,{21:2}],[24,7,5,{23:1}],[26,3,5,{25:2}],[27,3,6,{}],[29,2,6,{14:3}],[30,1,12,{2:4}],null,null,null,null,null,[15,4,4,{}],[17,5,7,{}],[31,2,5,{8:1,14:1}]]
const symbols='🪵 🪨 🌾 🥣 🍞 🪙 ⚫ ⛏ ⚙ ⚔ 🐂 🟫 👕 🍲 🪚 🏺 🧱 🌱 🍺 🍇 🍷 🥛 🧀 🐄 🥩 🐑 🧵 🍯 🕯 🪑 🐎 🔨'.split(' ')
const bills=[[18,5],[16,8],[19,6],[11,3],[20,6],[15,5],[12,6],[20,4],[8,1],[16,6],[21,8],[20,9],[22,15],[30,20],[21,10],[6,4],[9,2],[10,0],[19,10]]
const fmt=recipe=>Object.entries(recipe).map(([i,n])=>n+' '+R[i]).join(' + ')
labels.forEach((name,a)=>{
let k=23+a,r=recipes[a]
N.push(name);cost.push(bills[a]);duration.push(5+Math.floor(bills[a][0]/5));jobs.push(['Testeraš','Ciglar','Pivar','Vinogradar','Vinar','Mlekar','Mesar','Tkač','Pčelar','Stolar','Konjušar','Magacioner','Pisar','Sveštenik','Krčmar','Vodonoša','Kopač','Ratar','Alatničar'][a])
desc.push(r?((fmt(r[3])||'Rad')+' → '+r[1]+' '+R[r[0]]+(k==31?' + 2 voska':'')+' · '+r[2]+' dana'):['+80 mesta po proizvodu','Otvara istraživanja','Podstiče zadovoljstvo','Troši pivo ili vino za zadovoljstvo','Smanjuje požare i bolesti'][a-11])
if(r)output[k]=r[0]
})
for(let i=14;i<R.length;i++)freight[i]=40+i
const groups=[['Selo',0,34,35,36,37,38,6],['Hrana',3,4,5,11,18,19,26,28,29,31,40],['Sirovine',17,1,2,12,13,14,39],['Zanati',23,24,25,27,30,32,15,16,20,21,41],['Odbrana',7,8,9,22,33]]
const research=[['Navodnjavanje',14,8,'+3 žita po žetvi, zaštita od suše'],['Zidarstvo',20,10,'Kamene kuće i mostovi'],['Metalurgija',22,12,'Dvostruko više gvožđa'],['Bolji alati',28,14,'Alatnica i brža gradnja',2],['Graditeljstvo',32,16,'Gradske kuće i utvrđivanje',1],['Plodored',24,12,'Dodatni prinosi ječma i grožđa',0],['Dubinsko rudarstvo',30,14,'Produbljivanje kamenoloma i rudnika zlata, uglja i gvožđa',2]]
let radius=13,group=0,selected=-1,tool='',confirmDelete=false,extraMap,formation=0
const cfg={size:13,diff:1}
const levels=['Koliba','Drvena kuća','Kamena kuća','Gradska kuća']
const homes=()=>s.build.filter(b=>!b[3]&&b[2]==0&&inside(b))
const housing=()=>8+homes().reduce((n,b)=>n+[5,8,12,18][b[9]||0]+(b[18]||0),0)
const rankName=()=>tiers[tier()]
const space=()=>120+80*count(34)+60*s.build.filter(b=>b[2]==58&&working(b)&&b[5]?.port?.store).length
const working=b=>!!b&&!b[3]&&active(b)
const maxLoad=(cart=s.vehicle)=>cart==2?10:cart?3:1
function initWorld(){realmData();overlay=0;
radius=s.size||13;group=0;selected=-1;tool='';confirmDelete=false
s.difficulty??=1;s.tax??=1;s.vacant??=0;s.mood??=61;s.learn??=[];s.vehicle??=0;s.roads??={};s.cool??={};s.fire??={};s.stockLog??={};s.seen??={};s.loss=false
s.history??=[];s.mod??={};s.feed??=0;s.routeSpeed??=0
while(s.r.length<R.length)s.r.push(0)
stockControl()
tiles=[];seed=s.mapSeed||8
for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
let d=Math.max(Math.abs(i),Math.abs(j)),bend=s.mapSeed?Math.round(Math.sin(j*.3+s.mapSeed)*1.4):0,water=i==7+bend||i==8+bend||i==6+bend&&j>4
let k=water&&j!=0?'river':!i||!j?'road':d>3&&rand()<(d>9?.66:.26)?'wood':'grass'
tiles.push({i,j,x:60*(i-j),y:30*(i+j),k})}
tiles.sort((a,b)=>a.y-b.y);season=-1
}
function geology(){
s.surveyed??={}
s.foundOre??={}
if(!s.veins){
 s.veins=tiles.filter(p=>p.ore>=12).map(p=>[p.i,p.j,p.ore,p.limit])
 for(let b of s.build)if(b[2]>=12&&b[2]<=14){
 let id=b.slice(0,2).join()
 s.foundOre[id]=true
 if(!s.veins.some(a=>a[0]==b[0]&&a[1]==b[1]))s.veins.push([b[0],b[1],b[2],b[5]?.max||capacity[b[2]]])
 }
}
for(let p of tiles)if(p.ore>=12)delete p.ore
for(let [i,j,k,max] of s.veins){
 let id=i+','+j,p=tile(i,j)
 if(!p||s.mod[id]===0||k==2&&s.build.some(b=>same(b,p)&&b[5]?.left===0))continue
 p.limit=max;p.vein=k
 if(s.foundOre[id]||s.mod[id]>0){s.foundOre[id]=true;p.ore=k}
}
}
function hireSurveyor(n){
 let b=s.build[n]
 if(!b||b[2]!=9||b[3]||!inside(b)||s.surveyor)return
 if(food()<3)return say('Za prospektora su potrebne 3 jedinice hrane.')
 eat(3)
 s.surveyor={at:b.slice(0,2),home:b.slice(0,2),age:0}
 eventLog('Prospektor kreće u potragu za rudom.');ui()
}
function surveyStep(){
 let w=s.surveyor;if(!w)return
 if(!w.route){
 if(w.done===realm.size&&w.scanDay!==s.day){w.scanDay=s.day;newSurvey()}if(w.done===realm.size&&w.border===edges.length)return
 let best=null,score=Infinity
 for(let key of realm){
 let [i,j]=key.split(',').map(Number),p=tile(i,j)
 if(!p||p.peak||p.k=='river'||s.surveyed[key])continue
 let d=Math.abs(w.at[0]-i)+Math.abs(w.at[1]-j)
 if(d<score){best=[i,j];score=d}
 }
 w.returning=!best
 if(!best&&w.at.join()==w.home.join()){w.done=realm.size;w.border=edges.length;return}
 w.target=best||w.home;w.age=0
 w.route=lane(w.at,w.target);w.len=footDuration(w.route,0)
 }
 if(++w.age<w.len+(w.returning?0:12))return
 w.at=w.target;w.route=null
 if(w.returning||!inside(w.at))return
 s.surveyed[w.at.join()]=true
 for(let p of tiles)if(p.vein&&!p.ore&&Math.max(Math.abs(w.at[0]-p.i),Math.abs(w.at[1]-p.j))<=1&&s.mod[p.i+','+p.j]!==0){
 let id=p.i+','+p.j
 s.foundOre[id]=true;p.ore=p.vein
 eventLog('Prospektor · '+ore[p.ore][0]+' ('+id+') · '+p.limit+' jedinica'+(owns(p.i,p.j)?'':' · proširi granicu za gradnju'))
 }
}
function surveyArt(list){
 let w=s.surveyor;if(!w?.route)return
 let dig=w.age>=w.len,a=walkingPoint(w.route,(w.age+fraction())/w.len),[x,y]=a.p,pos=a.p,dir=a.face
 actor(list,pos,44,0,dir,1,(w.age+fraction())*Math.PI/3,dig?0:1,a.heading,dig?'pick':'',0,a.d)
 list.push([y+4,()=>{
 if(dig){rect('#241e14',x-15,y-44,30,4);rect('#ffda77',x-14,y-43,28*(w.age-w.len)/12,2)}
 }])
}
function surveyPanel(n){
 let w=s.surveyor
 if(!w)return '<hr>'+B('⛏ Unajmi prospektora · 3 hrane','hireSurveyor('+n+')',food()<3?'shortage':'')+'<small>Automatski traži kamen, zlato, ugalj i gvožđe do jednog polja preko granice.</small><hr>'
 let h='<hr><b>⛏ Prospektor</b><p>'+(w.route?(w.returning?'Povratak u zamak':w.age>=w.len?'Ispituje tlo':'Ide na polje')+' · '+w.target.join(', '):'Čeka proširenje granice')+'</p>'
 for(let [i,j,k] of s.veins)if(!s.build.some(b=>b[0]==i&&b[1]==j&&exhausted(b))&&s.foundOre[i+','+j]&&s.mod[i+','+j]!==0)h+=B(ore[k][0]+' · '+i+', '+j+(owns(i,j)?'':' · van granice'),'X='+(-60*(i-j))+'*z;Y='+(-30*(i+j))+'*z')
 return h+'<hr>'
}

function finishWorld(){
for(let a of tiles){
let d=Math.max(Math.abs(a.i),Math.abs(a.j))
if(a.k=='grass'&&!a.ore&&d>8&&rand()<.18&&!s.build.some(b=>same(b,a)))a.peak=true
}
if(s.mapSeed){
let pool=tiles.filter(p=>p.k=='grass'&&!p.ore&&!p.peak&&Math.max(Math.abs(p.i),Math.abs(p.j))>4)
if(!s.sites){s.sites=[]
for(let n=0;n<radius;n++){let p=pool.splice(Math.floor(rand()*pool.length),1)[0];if(!p)break
s.sites.push([p.i,p.j,n<5?'treasure':n<9?'camp':[2,12,13,14][n%4]])}}
for(let [i,j,k] of s.sites){let a=tile(i,j);if(!a)continue
if(typeof k=='number')a.ore=k;else if((k!=='camp'||s.world.campsReady109)&&!s.seen[i+','+j])a.site=k}
}
for(let p of tiles)if(s.mod[p.i+','+p.j]===0)delete p.ore
for(let p of tiles)if(p.ore)p.limit=s.mapSeed?Math.round((p.limit||capacity[p.ore])*(.72+((p.i*47+p.j*89+s.mapSeed)>>>0)%60/100)):(p.limit||capacity[p.ore])
geology()
for(let p of tiles)if(s.world.mountains?.[[p.i,p.j]]){p.peak=true;p.limit=300;if(s.mod[[p.i,p.j]]!==0)p.ore=2}
for(let b of s.build)if(capacity[b[2]])reserve(b)
s.caravan??=0;s.nextHazard??=s.day+40;s.nextRaidDay??=s.day+140
for(let a of s.world.trees)if(s.day-a[2]>=30)growWood(a);s.camp??=false;s.gifts??=0
workforce()
}
function same(b,p){return b[0]==p.i&&b[1]==p.j}
function tile(i,j){return tiles.find(a=>a.i==i&&a.j==j)}
function eventLog(m){s.history.unshift('Dan '+s.day+' · '+m);s.history.length=Math.min(s.history.length,15);say(m);sound(260,0.15)}
function grant(i,n){s.r[i]+=n;s.stockLog[i]=s.day}
function price(req){if(Object.entries(req).some(([i,n])=>s.r[i]<n)){say('Potrebno · '+fmt(req));return false}
for(let [i,n] of Object.entries(req))s.r[i]-=n
return true}
const orchardQuarters=[3,4,1,0]
function extraWork(b){
let k=b[2],r=recipes[k-23];if(!r)return
let c=yard(b);b[4]=''
if(k==59&&!orchardQuarters[q()]){b[4]=L('Zimsko mirovanje','Winter dormancy');return}
if((k==26||k==40||k==31)&&(q()==3||s.storm||s.cool.drought>s.day&&!s.learn[0])){b[4]='Čeka povoljno vreme';return}
if(!c.p){
if(k==43&&!s.r[6])r=[33,3,5,{7:3,32:1}];if(k==49&&s.r[24]<2&&(freeItem(13)||s.world.fish>=2))r=[39,6,4,{13:2,0:1,38:1}];if(k==41&&!s.learn[3]){b[4]='Istraži bolje alate';return}
if(Object.entries(r[3]).some(([i,n])=>s.r[i]<n)){b[4]='Potrebno · '+fmt(r[3]);return}
source120=b;price(r[3]);source120=null;if(k==49&&r[3][13])s.world.fish=Math.max(0,(s.world.fish||0)-2)}
if(++c.p>=8*r[2]){c.p=0
if(k==59){
 const quarters=r[1]*orchardQuarters[q()]+(c.fruitCarry||0)
 c.fruitCarry=quarters%4
 put(b,Math.floor(quarters/4))
 return
}
put(b,r[1]+(k==68&&s.learn[15]?2:0)+(s.learn[5]&&(k==26||k==40)?2:0));if(k==31)c.wax=(c.wax||0)+2}
}
function winterClothing113(){
 if(q()!==3||s.cool.dress>s.day||!s.r[12])return
 s.r[12]--
 s.cool.dress=(year()+2)*80
}
function daily(){
 winterClothing113()
brushDay()
let r=s.r,d=s.day
if(s.study&&count(35)&&(s.study.days-=1+(count(71)&&d%4==0?1:0)+(count(72)&&d%3==0?1:0))<=0){s.learn[s.study.id]=true;eventLog('Završeno istraživanje · '+research[s.study.id][0]);s.study=null}
if(d%8==0){
if(count(37)&&(r[18]||r[20])){r[r[18]?18:20]--;s.cool.inn=d+10}
for(let i of [22,24,27])if(r[i]&&!(i==24&&count(49)&&r[i]<=2)){let a=Math.min(r[i],3);r[i]-=a;grant(13,a)}

let diversity=[4,13,22,24,27].filter(i=>r[i]>0||s.stockLog[i]>d-20).length
let happiness=57+(count(78)?7:0)+(count(77)&&(!food()||s.cool.ill>d)?5:0)+(commons().wage-1)*4-(s.day>80&&!s.r[12]&&!(s.cool.dress>d)?3:0)+(food()?8:s.hungryDays<9?-6:-36)+diversity*4+(s.cool.dress>d?8:0)+(garrisons().length?6:0)+Math.min(9,homes().reduce((a,b)=>a+(b[9]||0)*2,0))+(count(36)?6:0)+(count(38)?6:0)+(s.cool.inn>d?8:0)-s.tax*8-(s.cool.ill>d?10:0)-(s.cool.wolves>d?6:0)
s.mood=Math.max(0,Math.min(100,Math.round(.45*s.mood+.55*happiness)))
if(food()&&s.mood>=55&&s.vacant){s.vacant--;eventLog('Doselila se porodica. Broj stanovnika raste.')}
if(s.mood<30&&population()>5&&d%16===0&&(food()||s.hungryDays>=12)){s.vacant++;eventLog('Nezadovoljan stanovnik napušta naselje.')}
if(s.mood<18){s.cool.revolt=d+5;r[5]=Math.max(0,r[5]-6);eventLog('Pobuna · radionice miruju pet dana.')}
workforce()
}
if(d%60==0){s.caravan=d+14;eventLog('Karavan je stigao. Otvori Trgovinu.')}
if(d>=s.nextHazard){
s.nextHazard=d+Math.floor((55+Math.random()*55)*[1.5,1,.72][s.difficulty])
let e=Math.floor(Math.random()*5),a=s.build.map((b,n)=>n).filter(n=>n&&!s.build[n][3]&&inside(s.build[n])&&!posts[s.build[n][2]])
if(e==0){s.cool.drought=d+12;eventLog(s.learn[0]?'Navodnjavanje štiti useve od suše.':'Suša · polja miruju 12 dana.')}
if(e==1){for(let b of s.build)if([3,26,40].includes(b[2])&&shore({i:b[0],j:b[1]})){yard(b).p=yard(b).stock=0} s.cool.flood=d+10;eventLog('Poplava · obalski objekti miruju 10 dana.')}
if(e==2&&a.length){s.world.bolt=d;s.fire[a[Math.floor(Math.random()*a.length)]]=d+9;eventLog('Požar! Klikni na objekat ili otvori Letopis.')}
if(e==3&&(!count(38)||Math.random()<.25)){s.cool.ill=d+14;eventLog('Bolest · dva radnika odsutna 14 dana.');workforce()}
if(e==4&&!garrisons().length){let h=s.build.find(b=>b[2]==11&&yard(b).mode);if(h){yard(h).p=0;r[23]=Math.max(0,r[23]-1);s.cool.wolves=d+8;eventLog('Vukovi su napali stado.')}}}
for(let key of Object.keys(s.fire)){
let b=s.build[key];if(!b||b[3]||count(38)&&s.fire[key]-d<=5||s.storm&&q()!==3&&s.fire[key]-d<7){delete s.fire[key];continue}
if(s.fire[key]-d==4){let i=s.build.findIndex((a,n)=>n&&a!=b&&!a[3]&&!posts[a[2]]&&!s.fire[n]&&near(a,b)==1)
if(i>0)s.fire[i]=d+10}
if(s.fire[key]<=d){delete s.fire[key];removeLot(+key,true);eventLog('Izgoreo objekat · '+N[b[2]])}}
if(banditsAllowed109()&&d>=s.nextRaidDay&&d>=(s.banditRest||0)){s.nextRaidDay=d+180+Math.floor(Math.random()*61)
let camps=tiles.filter(p=>p.site=='camp')
if(camps.length&&s.runs.length){
let cargo=s.runs.find(j=>j.qty>0)
if(cargo){s.banditRest=d+60;if(garrisons().length+(r[9]>0?1:0)+(s.patrol?1:0)>=2)eventLog('Patrola je sačuvala pošiljku.')
else{cargo.qty--;eventLog('Razbojnici su presreli nosača i uzeli teret.')}}}}
if(s.cool.ill==d)workforce()
}
function removeLot(n,fire=false){
let b=s.build[n];if(!n||!b)return;if(!fire&&b[5]?.village){let id=province(b).uid;if(govt().trips?.some(t=>t.src===id||t.dst===id))return say(L('Sačekaj povratak zaprege.','Wait for the wagon to return.'))}if(!fire&&b[2]==58&&b[3]!=-1&&(portOf(b).job||portOf(b).ships.some(o=>o.route)))return say('Sačekaj povratak brodova i završetak gradnje.');if(s.encounter&&!fire)return say("Sačekaj kraj napada.")
if(!fire){
if(tab!=7||selected!==n)return
if(confirmDelete!==b){confirmDelete=b;ui();return}
let path=lane(b,s.build[0]);s.world.effects.push({b:b.slice(0,3),path,age:0,len:18+Math.max(6,Math.ceil(routeSize(path)/3.35)),refund:exhausted(b)?salvage(b):null});if(exhausted(b)){
let p=tile(b[0],b[1]);if(p){delete p.ore;delete p.vein}
eventLog(N[b[2]]+' · povrat u toku '+salvageText(b))
}
}
if(b[7]){s.world.reserveXP??=[];s.world.reserveXP.push(...(b[13]||Array(b[7]).fill(0)));b[13]=null;s.army+=b[7];b[7]=0}
delete s.fire[n]
for(let j of s.runs)if(j.kind=='grain'&&j.to==n&&j.qty)yard(s.build[j.n]).stock+=j.qty;s.runs=s.runs.filter(j=>j.n!=n&&j.to!=n)
if(fire){b[3]=-1;b[12]=null;b[4]='';b[6]=null;b[5]={stock:0,p:0,left:b[5]?.left}}
else{
if(capacity[b[2]])s.mod[b.slice(0,2).join()]=reserve(b)
s.build.splice(n,1);for(let j of s.runs)if(j.hub&&same(b,{i:j.hub[0],j:j.hub[1]})){j.hub=null;j.route=lane(s.build[0],s.build[j.n>n?j.n-1:j.n])}
for(let j of s.runs){if(j.n>n)j.n--;if(j.to>n)j.to--}
s.fire=Object.fromEntries(Object.entries(s.fire).map(([i,d])=>[+i>n?i-1:i,d]))
selected=-1;farmIndex=-1;tab=0}
confirmDelete=false;territory();ui()
}
function upgrade(n){
let b=s.build[n],l=b[9]||0
if(l>=3)return
if(l>0&&!s.learn[l==1?1:4])return say('Potrebno istraživanje · '+research[l==1?1:4][0])
if(price(houseCost[l])){b[16]=s.day+4;b[9]=l+1;s.vacant+=[3,4,6][l];workforce();ui()}}
const houseCost=[{0:8,14:3},{1:10,16:6},{14:12,16:15,29:2}]
function researchBlock(i){
let [,gold,,,prerequisite]=research[i]
if(s.learn[i])return 'Završeno'
if(!count(35))return 'Potrebna je aktivna biblioteka.'
if(s.study)return s.study.id===i?'U toku':'Sačekaj da se završi '+research[s.study.id][0]+'.'
if(prerequisite!=null&&!s.learn[prerequisite])return 'Prvo istraži · '+research[prerequisite][0]
if(i>=7&&(!count(71)||s.r[53]<2))return 'Potrebna škola i 2 knjige';if(s.r[5]<gold)return 'Nedostaje zlata · '+(gold-s.r[5])
return ''}
function study(i){
let reason=researchBlock(i)
if(reason)return say(reason)
let [name,gold,days]=research[i]
if(price(i>=7?{5:gold,53:2}:{5:gold})){s.study={id:i,days};eventLog('Počelo istraživanje · '+name);ui()}}

function change(n,kind){
let b=s.build[n];b[kind]=!b[kind];workforce();ui()}
function buyVehicle(i){
if(i==0||s.vehicles?.[i]||price(i==1?{14:6,5:6}:{14:10,30:1,5:12})){s.vehicles??={};s.vehicles[i]=true;s.vehicle=i;dispatch();ui()}}
function pave(p){
let bridge=tool=='bridge',id=p.i+','+p.j
if(!owns(p.i,p.j)||p.peak||p.k=='wood'||(p.k=='river')!=bridge)return say('Izaberi '+(bridge?'vodu':'kopno')+' unutar granice.')
if(bridge&&!s.learn[1])return say('Istraži zidarstvo u biblioteci.')
if(!s.roads[id]&&price(bridge?{14:3,1:2}:{1:1})){cachedRoads.clear();s.roads[id]=bridge?2:1;streetKey='';ui()}}
function isolate(p){
if(!owns(p.i,p.j))return say('Prvo proširi granicu do ove lokacije.')
if(p.site=='camp'&&garrisons().length<2&&!s.patrol)return say('Potrebne su dve posade ili konjica.')
if(p.site==='camp')realm120().camp=true;grant(5,p.site=='camp'?18:30);eventLog(p.site=='camp'?'Logor je uklonjen.':'Otkriveno je blago u ruševinama.')
s.seen[p.i+','+p.j]=1;p.site=null}

const mini=$('mini')
let audioCtx,muted=localStorage.getItem('ironSound')==='off',hiss,zoomTimer,lastZoom=-1000
let musicOff=localStorage.ironMenuMusic==='off',bank,loadingFX
const effectTimes={"hammer": [0.0, 1.21571875], "frame": [1.29571875, 1.2845625], "stone": [2.66028125, 1.77009375], "anvil": [4.510375, 2.226125], "axe": [6.8165, 1.205375], "saw": [8.101875, 1.35609375], "water": [9.53796875, 2.28278125], "fire": [11.90075, 2.76290625], "mill": [14.74365625, 1.98421875], "castle": [16.807875, 3.06028125], "finish": [19.94815625, 2.82621875], "yard": [22.854375, 1.82825], "click": [24.762625, 0.47371875], "page": [25.31634375, 0.523625], "farm": [25.91996875, 1.02765625], "hunt": [27.027625, 0.60659375]}
const anthem=new Audio()
anthem.preload='auto';anthem.loop=true;anthem.volume=.58
anthem.src='assets/audio/audio-01.mp3'
anthem.load()
function loadBank(){
 prepareAtmosphere()
 if(!loadingFX&&audioCtx){
 let bytes=Uint8Array.from(atob(soundBankBase64),c=>c.charCodeAt(0))
 loadingFX=audioCtx.decodeAudioData(bytes.buffer).then(buf=>bank=buf).catch(()=>{loadingFX=null})
 }}
let recentFX=new Map(),playingFX=new Set()
function emitFX(name,volume,pan=0){
 if(muted||!audioCtx||document.hidden||!$('menu').hidden||!bank||playingFX.size>=7)return
 let now=audioCtx.currentTime
 if(now-(recentFX.get(name)??-5)<.18)return
 recentFX.set(name,now)
 let src=audioCtx.createBufferSource(),gain=audioCtx.createGain(),st=audioCtx.createStereoPanner()
 let extra=layers[name]
 if(extra&&!atmosphereBank)return
 src.buffer=extra?atmosphereBank:bank;src.playbackRate.value=['finish','castle'].includes(name)?1:.945+Math.random()*.11
 st.pan.value=Math.min(1,Math.max(-1,pan))
 gain.gain.value=volume*(.91+.09*Math.random())
 src.connect(gain);gain.connect(st);st.connect(audioCtx.destination)
 playingFX.add(src);src.onended=()=>playingFX.delete(src)
 if(name==='voices')src.start(now,extra[0]+Math.random()*13,3.8)
 else src.start(now,...(extra||effectTimes[name]))
}
function stopFX(){quietScene();for(let src of playingFX)src.stop();playingFX.clear()}
function audioLabel(){
 let el=$('ironMusic')
 if(el)el.textContent=musicOff||anthem.paused?(english?'♫ Play music':'♫ Pusti muziku'):(english?'♫ Mute music':'♫ Ugasi muziku')
}
function syncScore(){
 if($('menu').hidden){anthem.pause();if(anthem.readyState)anthem.currentTime=0}
 else if(musicOff||document.hidden)anthem.pause()
 else if(anthem.paused)anthem.play().catch(audioLabel)
 audioLabel()
}
anthem.onplaying=anthem.onpause=audioLabel
function unlockAudio(){
 if(!musicOff&&!document.hidden&&!$('menu').hidden&&anthem.paused)syncScore()
 if(muted||document.hidden)return
 if(!audioCtx&&window.AudioContext){
 audioCtx=new AudioContext()
 }
 loadBank()
 if(audioCtx?.state==='suspended')audioCtx.resume().catch(()=>{})
}
for(let ev of ['pointerdown','keydown','touchend'])document.addEventListener(ev,e=>{
 if(e.target.closest?.('#ironMusic')||e.repeat)return
 unlockAudio()
},true)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopFX();audioCtx?.suspend().catch(()=>{})}
 else if(audioCtx)unlockAudio()
 syncScore()
})
function music(){
 if(!$('menu').hidden){
 musicOff=!anthem.paused
 localStorage.ironMenuMusic=musicOff?'off':'on'
 syncScore();return
 }
 muted=!muted;localStorage.ironSound=muted?'off':'on'
 if(muted)stopFX();else unlockAudio()
 ui()
}
function villageFX(b,action){
 let ac=audioCtx
 if(!ac||muted||document.hidden||!$('menu').hidden||ac.state!=='running')return
 let [x,y]=xy(b),pan=(x*z+X)/innerWidth,dy=(y*z+Y)/innerHeight
 let gain=action==='near'?Math.min(1,.33+(z-1.48)*.64):Math.max(0,1-1.55*Math.hypot(pan,dy))*Math.min(1,.22+z*.3)
 if(gain<.025)return
 const k=b[2]
 let name=action==='finish'?'finish':action==='site'?'frame':action==='work'||b[3]>0?(Math.random()<.24?'saw':'hammer'):
 buildingVoice(k)
 if(action==='focus')focusDue=ac.currentTime+3
 emitFX(name,gain*(action==='work'?.31:name==='voices'?.35:name.startsWith('bird')?.18:.48),pan*1.8)
}
const layers={"wind": [0, 16], "voices": [16.1, 19], "bird1": [35.2, 3], "bird2": [38.300000000000004, 4], "bark": [42.400000000000006, 2], "bark2": [44.50000000000001, 3], "hoof": [47.60000000000001, 2], "bees": [49.70000000000001, 3], "night": [52.80000000000001, 13], "owl": [65.9, 3], "wolf": [69.0, 5], "water": [74.1, 3], "fire": [77.19999999999999, 3], "farm": [80.29999999999998, 3], "sheep": [83.39999999999998, 3], "cows": [86.49999999999997, 3], "rain": [89.59999999999997, 10], "thunder": [99.69999999999996, 5], "snow": [104.79999999999995, 1], "gravel": [105.89999999999995, 1], "leaves": [106.99999999999994, 1]}
let atmosphereBank,ambLoading,bed=[],focusBuilding=null,focusDue=0,dayCall=0,dogCall=0,nightMode=null,aim=null
function prepareAtmosphere(){
 if(ambLoading||!audioCtx)return
 ambLoading=audioCtx.decodeAudioData(Uint8Array.from(atob(atmosphereBase64),c=>c.charCodeAt(0)).buffer).then(x=>atmosphereBank=x).catch(()=>ambLoading=null)
}
function quietScene(){
 for(let l of bed)l.src.stop()
 bed=[];focusBuilding=null;nightMode=null;aim=null;focusDue=0
}
function ambienceLoop(name,pan){
 const src=audioCtx.createBufferSource(),level=audioCtx.createGain(),pos=audioCtx.createStereoPanner()
 src.buffer=atmosphereBank;src.loop=true
 let [start,length]=layers[name]
 src.loopStart=start;src.loopEnd=start+length
 level.gain.value=0;pos.pan.value=pan
 src.connect(level);level.connect(pos);pos.connect(audioCtx.destination)
 src.start(0,start+Math.random()*length)
 return {src,level}
}
function buildingVoice(k){
 if(k===81)return 'water';if(k===61)return 'sheep';if(k===80)return 'cows';if(k===76)return 'hoof';if([6,37,70,71,73,78].includes(k))return 'voices'
 if([33,54,7,22].includes(k))return 'hoof'
 if([15,16,41,43,44,52,69].includes(k))return 'anvil'
 if([2,12,13,14,39,53,65].includes(k))return 'stone'
 if([5,24,42,46,49,50,66].includes(k))return 'fire'
 if([1,23,32,45].includes(k))return 'saw'
 if([19,25,38,48,58,63].includes(k))return 'water'
 if([8,9,36,56,57].includes(k))return 'castle'
 if([4,27,30,60,62].includes(k))return 'mill'
 if([11,28,29,61].includes(k))return 'farm'
 if([21,35,51,67,68,72].includes(k))return 'page'
 if([20,34,47,64].includes(k))return 'hammer'
 if(k===31)return 'bees';if(k===11){let m=focusBuilding?.[5]?.mode;return m===1?'sheep':m===2?'cows':'farm'}
 if(k===17)return 'axe'
 if(k===18)return 'bark2'
 if(k===0)return darkness()>.38?'bark':'farm'
 return 'bird2'
}
function closestSound(x,y){
 let target=null,dist=56
 for(let b of s.build){
 if(b[3]===-1)continue
 let [u,w]=xy(b),d=Math.hypot(x-u,(y-w+22)*.85)
 if(d<dist){dist=d;target=b}
 }
 return target
}
function zoomAudio(e){
 const x=e.clientX-innerWidth*.43,y=e.clientY-innerHeight*.53
 const u=(x-X)/z,w=(y-Y)/z
 const next=Math.min(3.5,Math.max(.48,z*Math.exp(-e.deltaY*.001)))
 X=x-u*next;Y=y-w*next;z=next
 aim=z>1.48?{b:closestSound(u,w),X,Y}:null
}
function villageMix(){
 if(!audioCtx||!atmosphereBank||!bank||muted||document.hidden||!$('menu').hidden||!v||s.loss||audioCtx.state!=='running'){
 if(bed.length)quietScene()
 return
 }
 if(!bed.length)bed=[ambienceLoop('wind',-.13),ambienceLoop('voices',.12),ambienceLoop('night',.08),ambienceLoop('rain',-.12)]
 let now=audioCtx.currentTime,dark=darkness(),night=dark>.38
 if(aim&&(Math.hypot(X-aim.X,Y-aim.Y)>24||!s.build.includes(aim.b)))aim=null
 let target=z>1.48?(aim?.b||closestSound(-X/z,-Y/z)):null
 let close=target?Math.min(1,(z-1.48)/.93):0
 let wide=1-.89*close
 const levels=[(.21+(s.storm?.14:0))*(1-.65*close),Math.max(0,1-dark*2.65)*wide*.18,dark*.12*wide,s.storm&&q()!=3?.26:0];otherSounds(now,night,wide)
 bed.forEach(({level},i)=>level.gain.setTargetAtTime(levels[i],now,.42))
 if(nightMode!==night){nextWildSound=now+3;nightMode=night;dayCall=now+.28;dogCall=now+.65}
 if(night&&now>=dogCall){emitFX(Math.random()<.5?'bark':'bark2',.19*wide,Math.random()*1.6-.8);dogCall=now+7+Math.random()*10}
 if(!night&&now>=dayCall){emitFX(Math.random()<.5?'bird1':'bird2',.105*wide,Math.random()*1.6-.8);dayCall=now+3.4+Math.random()*5.2}
 if(target!==focusBuilding){focusBuilding=target;focusDue=now+.12}
 if(target&&now>=focusDue){
 let kind=buildingVoice(target[2])
 if(!(target[3]>0))villageFX(target,'near')
 focusDue=now+(kind==='castle'?8:kind==='voices'?4:2.7)+Math.random()*2.8
 }
}
setInterval(villageMix,160)
let lastHammer=-10
function buildAudio(b){
 if(!audioCtx||muted||audioCtx.currentTime-lastHammer<2.3)return
 let [x,y]=xy(b)
 if(Math.hypot((x*z+X)/innerWidth,(y*z+Y)/innerHeight)>.57)return
 lastHammer=audioCtx.currentTime;villageFX(b,'work')
}

function sound(freq){emitFX(freq===390?'click':'page',.14)}
function drawMini(){if(!govt().routes)domain();let now=performance.now();if(now-drawMini.prev<180)return;drawMini.prev=now;
let a=mini.getContext('2d'),m=mini.width/(2*radius+1)
a.fillStyle='#27352c';a.fillRect(0,0,200,200)
for(let p of tiles){
a.fillStyle=s.brush?.some(b=>same([b.i,b.j],p))?'#ff4826':p.site?'#f4b744':p.k=='river'?'#4e99aa':p.peak?'#998d7d':p.ore?'#cca372':p.k=='wood'?'#294728':owns(p.i,p.j)?'#b3ad65':'#596842'
a.fillRect((p.i+radius)*m,(p.j+radius)*m,m+.5,m+.5)}
for(let b of s.build){a.fillStyle=b[3]==-1?'#191818':posts[b[2]]?'#f8d576':waiting.has(b)?'#ff4a25':'#fff5db';a.fillRect((b[0]+radius)*m,(b[1]+radius)*m,m,m)}
miniRoutes(a,m);a.strokeStyle='#fff';a.lineWidth=1.6;a.beginPath()
for(let [x,y] of [[0,80],[innerWidth-260,80],[innerWidth-260,innerHeight-65],[0,innerHeight-65]]){
x=(x-innerWidth*.43-X)/z/120;y=(y-innerHeight*.53-Y)/z/60;a.lineTo((radius+.5+x+y)*m,(radius+.5+y-x)*m)}
a.closePath();a.stroke()}
mini.onclick=e=>{let a=mini.getBoundingClientRect(),i=(e.clientX-a.left)/a.width*(2*radius+1)-radius-.5,j=(e.clientY-a.top)/a.height*(2*radius+1)-radius-.5;X=-(i-j)*60*z;Y=-(i+j)*30*z}
function choicePanel(){
 return '<div class="settings">'+['size','diff'].map(key=>'<div role="spinbutton" tabindex="0" class="roller" data-choice="'+key+'"><div aria-hidden="true" class="rotor"></div><div class="band" aria-hidden="true">▸<span>◂</span></div><div class="step"></div><div class="step forward"></div></div>').join('')+'</div>'
}
function mountRollers(){
 for(const el of $('menu').querySelectorAll('.roller')){
 const key=el.dataset.choice,size=key==='size',values=size?[13,17,21]:[0,1,2]
 const names=size?values.map(n=>(2*n+1)+' × '+(2*n+1)):english?['Peaceful','Normal','Harsh']:['Mirno','Uobičajeno','Surovo']
 const rotor=el.firstElementChild
 let index=values.indexOf(cfg[key]),last=-Infinity,y=null,dragged=false
 el.setAttribute('aria-label',size?(english?'Map size':'Veličina mape'):(english?'Difficulty':'Težina'))
 el.setAttribute('aria-valuemin',1);el.setAttribute('aria-valuemax',3)
 for(let i=0;i<9;i++){
 let face=document.createElement('span')
 face.style.transform='rotateX('+(-40*i)+'deg) translateZ(44px)'
 face.textContent=names[i%3];rotor.append(face)
 }
 function turn(n){
 index+=n
 const pos=(index%3+3)%3
 cfg[key]=values[pos]
 rotor.style.transform='translateZ(-44px) rotateX('+index*40+'deg)'
 for(let i=0;i<9;i++)rotor.children[i].classList.toggle('current',i===(index%9+9)%9)
 el.setAttribute('aria-valuenow',pos+1);el.setAttribute('aria-valuetext',names[pos])
 }
 turn(0)
 el.onwheel=e=>{e.preventDefault();if(e.deltaY&&performance.now()-last>155){last=performance.now();turn(Math.sign(e.deltaY))}}
 el.onkeydown=e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1,Enter:1,' ':1}[e.key];if(d){e.preventDefault();turn(d)}}
 el.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;el.setPointerCapture(e.pointerId);y=e.clientY;dragged=false}
 el.onpointermove=e=>{if(y===null||!e.isPrimary)return;let n=Math.trunc((y-e.clientY)/27);if(n){dragged=true;turn(n);y-=27*n}}
 el.onpointerup=e=>{if(y!==null&&!dragged)turn(e.clientY<el.getBoundingClientRect().top+el.clientHeight/2?-1:1);y=null}
 el.onpointercancel=()=>y=null
 }
}

function buildAttrs(action,cls){
let pickId=action.match(/^pick\((\d+)\)$/)
let bill=pickId?cost[+pickId[1]]:action==='wallStart()'?[24,36]:action==='setTool(1)'?{1:1}:action==='setTool(2)'?{14:3,1:2}:null
let missing=bill?Object.entries(bill).filter(([i,n])=>s.r[i]<n).map(([i,n])=>R[i]+' − '+String(n-s.r[i]).replace('.',',')):[]
return missing.length?'class="'+(cls+' shortage').trim()+'" title="Nedostaje · '+missing.join(', ')+'"':'class="'+cls+'"'
}
function buildMenu(){desc[2]='Kamenolom · 15 drveta. Izaberi kamen ili planinu u kraljevstvu (300 kamena). Dubinsko rudarstvo obnavlja zalihe.';
return laborInfo()+'<div class="cats">'+groups.map(([name],i)=>B(name==="Opština"?L(name,"Town"):name,'group='+i+';sel=-1;tool=String();ui()',group==i?'on':'')).join('')+'</div><small>Gradnja · drvo / kamen</small>'+groups[group].slice(1).map(k=>B('<span style="float:right">'+cost[k].join(' / ')+'</span>'+civicTitle(k),'pick('+k+')',sel==k?'on':'')).join('')+(sel==11?farmMenu():sel>=0?'<p>'+civicDesc(sel)+' · '+duration[sel]+' dana</p>':'')+'<hr>'+B('Put · 1 kamen','setTool(1)',tool==1?'on':'')+B('Most · 3 daske, 2 kamena','setTool(2)',tool=='bridge'?'on':'')+B('Prikaži jezero','lakeView()')+wallMenu()+pioneers()}
function setTool(i){sel=-1;tool=i==2?'bridge':1;say('Klik na polje · Esc za kraj');ui()}
function inspect(n){
selected=n;confirmDelete=false;openTab(7);selected=n;farmIndex=s.build[n][2]==11?n:-1;ui();$('panel').scrollTop=0}
function info(){
let b=s.build[selected];if(!b)return ''
let n=selected,k=b[2],l=b[9]||0
let h='<canvas id="portrait" width="250" height="145"></canvas><h2>'+(k==0?levels[l]:civicTitle(k))+'</h2><small>Polje '+b[0]+' / '+b[1]+'</small><p>'+civicDesc(k)+'</p>'
if(b[5]?.village)h+=B('♜ '+safeLabel(province(b).name),'showProvince('+b[5].village.uid+')')
h+=civicTools(b,n);if(k==58&&!b[3])h+=portPanel(n);if(k==9&&!b[3])h+=surveyPanel(n)
if(k==19&&!b[3]){let f=yard(b).p/32;h+='<p>'+(q()==3&&shore({i:b[0],j:b[1]})?.lake?'Zaleđeno jezero':!active(b)?'Čamac miruje':f<.3?'Veslanje do mesta za pecanje':f<.7?'Pecanje':'Povratak sa ulovom')+'</p>'}
if(exhausted(b)){
let j=s.runs.find(r=>r.n===n),pending=(yard(b).stock||0)+(j?.qty||0)
h+='<hr><b>Zatvoreno · nalazište iscrpljeno</b><p>Rušenjem se vraća 50% materijala za gradnju.</p><b>'+salvageText(b)+'</b><p>Polje ostaje slobodno za druge građevine.</p>'
if(isShaft(k))h+=mineUpgrade(b,n);if(pending)h+='<p style="color:#ffbd87">Rušenjem gubiš neisporučenu robu · '+pending+' '+R[output[k]]+'</p>'
return h+B(confirmDelete===b?'Potvrdi rušenje':'Sruši objekat','removeLot('+n+')')+B(confirmDelete===b?'Odustani':'Nazad',confirmDelete===b?'inspect('+n+')':'openTab(4)')
}
if(b[3]==-1)return h+B('Obnovi','repair('+n+')')+report()
if(b[12])h+='<p>'+fmt(b[12].bill)+' · '+Math.floor(100*b[12].age/b[12].len)+'%</p>'
if(b[3])h+='Radovi · '+Math.ceil(b[3]/8)+' dana'
else{
h+='<b>'+jobs[k]+'</b> · '+(!inside(b)?'Van granice':b[10]?'Pauza':waiting.has(b)?'Bez radnika':b[4]||'Aktivno')+'<p>'+(k in output?summary(b):'')+'</p>'
if(capacity[k])h+=mineInfo(b)+(k==2?'':'<p>+1 kamen po ciklusu · čeka prevoz '+(yard(b).rock||0)+'</p>')
if(k==11)h+=farmMenu()
if(k==0&&l<3)h+=B('Nadogradi · '+levels[l+1]+'<br><small>'+fmt(houseCost[l])+'</small>','upgrade('+n+')')
if(posts[k])h+=B('Upravljaj posadom','focused='+n+';openTab(3)')
if(k==35)h+=B('Istraživanja','openTab(6)')
if(k==34)h+=B('Stanje magacina','openTab(5)')
if(k==6)h+=B('Tržište','openTab(1)')
if(n&&k!=0&&!posts[k])h+=B(b[10]?'Nastavi rad':'Pauziraj rad','change('+n+',10)')
if(n)h+=B(b[11]?'Ukloni prioritet':'Daj prednost radniku','change('+n+',11)',b[11]?'on':'')
}
if(s.fire[n])h+=B('Ugasi požar','extinguish('+n+')')
if(n)h+=B(confirmDelete===b?'Potvrdi rušenje i gubitak robe':'Sruši objekat','removeLot('+n+')')
return h+B('Nazad','openTab(0)')}
function portrait(){
let p=$('portrait');if(!p||!s.build[selected])return
let a=p.getContext('2d'),b=s.build[selected],src=b[2]>=23?extraArt:b[2]>=11&&b[2]<=16?crafts:art
let n=b[2]
if(n>=23&&n<=38&&extraArt.naturalWidth)a.drawImage(extraArt,(n-23)%4*313,Math.floor((n-23)/4)*313,313,313,55,0,145,145)
else{let [x,y]=xy(b),d=screenDensity();a.drawImage(c,(innerWidth*.43+X+(x-78)*z)*d,(innerHeight*.53+Y+(y-122)*z)*d,156*z*d,153*z*d,44,0,162,145)}}
function extinguish(n){delete s.fire[n];ui()}
function citizens(){
return '<h2>'+rankName()+'</h2>Stanovništvo '+pop()+' / '+housing()+'<p>Zadovoljstvo '+s.mood+'% <progress max="100" value="'+s.mood+'"></progress></p>Porez '+['nizak','srednji','visok'].map((l,i)=>B(l,'s.tax='+i+';ui()',s.tax==i?'on':'')).join('')+'<p><small>Doseljavanje od 66%. Ispod 30% stanovnici odlaze. Ispod 18% preti pobuna. Obezbedi raznovrsnu hranu, bunar, odeću, posade, crkvu i piće u gostionici.</small></p><hr>'}
function wagonStatus(){
let j=s.runs.find(r=>r.cart===2&&localRun(r))
if(!j&&s.vehicle!=2)return ''
if(!j)return '<p>Zaprega čeka robu za put od najmanje 3 polja.</p>'
let b=s.build[j.n],name=N[b[2]]+' ('+b.slice(0,2).join(', ')+')'
let dest=j.leg?(j.leg=='field'?name:j.leg=='mill'?'Mlin':'Zamak'):j.kind=='grain'?(j.age<j.len?'Mlin':name):j.age<j.len?name:'Zamak'
return '<p><b>Zaprega → '+dest+'</b><br>'+(j.qty?R[j.item]+' × '+j.qty:'Prazna kola')+'</p>'+B('Pronađi zapregu','locateWagon()')
}
function locateWagon(){
let j=s.runs.find(r=>r.cart==2&&localRun(r));if(!j)return
let p=j.route[Math.round(Math.max(0,Math.min(1,j.age/j.len,(2*j.len+3-j.age)/j.len))*(j.route.length-1))]
X=-p[0]*z;Y=-p[1]*z
}
function stores(){
return B('Uprava · zaprege i mape','openTab(8)')+B('Unesi kod · F2','enterCode()')+(s.codes.length?'<p>∞ '+s.codes.join(' · ')+'</p>':'')+wagonStatus()+'Kapacitet po robi · '+space()+'<p>Prevoz · '+maxLoad()+' tereta</p><small>Zaprega služi za puteve od 3 polja i duže. Bliže objekte opslužuju nosači ili kolica.</small>'+['Nosač','Kolica · 6 dasaka, 6 zlata','Zaprega · 10 dasaka, konj, 12 zlata'].map((n,i)=>B(n,'buyVehicle('+i+')',s.vehicle==i?'on':'')).join('')+'<hr>'+R.map((a,i)=>'<div class="row">'+symbols[i]+' '+a+'<b>'+resourceNumber(i)+'</b></div>').join('')+'<p>Magacin proširuje skladište za 80 po robi. Višak ostaje kod proizvođača.</p>'}
function science(){
let lab=count(35),a=s.study,h='<b>Zlato · '+resourceNumber(5)+'</b>'
if(!lab){let n=s.build.findIndex(b=>b[2]===35)
h+='<p>'+(n<0?'Izgradi biblioteku.':'Biblioteka ne radi. Proveri gradnju, radnike i pauzu.')+'</p>'+ (n<0?B('Izgradi biblioteku','openTab(0);group=0;pick(35)'):B('Proveri biblioteku','inspect('+n+')'))}
if(a){let [name,,days]=research[a.id];h+='<p><b>'+name+'</b><br>'+(lab&&v?'U toku':'Pauzirano')+' · još '+a.days+' dana</p><progress style="width:100%" max="'+days+'" value="'+(days-a.days)+'"></progress>'
if(!v)h+=B('Nastavi igru','v=1;ui()')}
let changes=['Utabani putevi i platneni ogrtači','Kamena kaldrma','Metalni oklopi, sekire i štitovi','Samostreli, helebarde, alat za pojasom','Popločani drumovi sa svetlim ivicama','Vezene tunike i trake','Rudarske lampe i ojačani šlemovi']
return h+'<p>Putevi · '+['zemljani','utabani','kaldrma','kraljevski drum'][roadEra()]+'</p><hr>'+research.map(([n,g,d,note],i)=>B((s.learn[i]?'✓ ':'')+n+'<br><small>'+g+' zlata · '+d+' dana<br>'+note+'<br>◈ '+(changes[i]||'Škola · 2 knjige')+'<br><b>'+(researchBlock(i)||'Pokreni istraživanje')+'</b></small>','study('+i+')',s.learn[i]||a?.id===i?'on':researchBlock(i)?'shortage':'')).join('')}

function caravan(){
return (s.caravan>s.day?'<b>Karavan · '+(s.caravan-s.day)+' dana</b>':'')+(s.caravan>s.day||count(6)?R.slice(14).map((n,a)=>'<div class="row">'+symbols[a+14]+' '+n+' × '+resourceNumber(a+14)+'</div><div class="cats">'+B('Kupi 1 · '+(exchangeRate(a+14)+2),'swap('+ (a+14)+',1)')+B('Prodaj 1 · '+exchangeRate(a+14),'swap('+(a+14)+',0)')+'</div>').join(''):'')}
function swap(i,b){let p=exchangeRate(i)
if(b&&s.r[5]>=p+2&&s.r[i]<space()){s.r[5]-=p+2;s.r[i]++;marketMove(i,1)}else if(!b&&s.r[i]){s.r[i]--;s.r[5]+=p;realm120().sales=(realm120().sales||0)+p;marketMove(i,-1)}else say('Nedovoljne zalihe.');ui()}
function patrolBuy(){if(!s.patrol&&price({30:1,9:1})){s.patrol=true;ui()}}

function extraBuilding(k){if(k>=73)return civicArt(k);if(k>=58)return dockHouse(k);if(k>=42)return atelierArt(k);
let n=k-23
if(k==39){diamond('#844c31',0,0,51);block(-14,5,22,23,false,'#a94e2a');for(let j=0;j<14;j++)diamond('#c5784a',11+j%4*7,12-Math.floor(j/4)*5,7);return true}
if(k==40){diamond('#664325',0,0,54);for(let a=-23;a<24;a+=5)for(let b=-22;b<24;b+=4){let x=a-b,y=(a+b)/2;rect('#d5a952',x,y-13,1.5,13);oval('#ffe096',x,y-12,1.3,4)}return true}
if(k==41){sprite(7);rect('#623626',-16,-13,34,14);limb(-8,-11,9,-1,2,'#e8c494');limb(5,-1,10,-8,5,'#9faab3');return true}
if(extraArt.naturalWidth)g.drawImage(extraArt,n%4*313+3,Math.floor(n/4)*313+3,307,307,-52,-83,104,104);dustRoof(k);shopPanes(n)
return true}
const roofTiles92=new Map()
function residence92(i,j,b){
 const level=Math.min(3,Math.max(b?.[9]||0,tier()))
 const seed=Math.abs(i*17+j*29+i*j*7)
 const straw=!level&&seed%4===0&&extraArt.naturalWidth
 const scale=straw?.91:[.94,1,1.095,1.17][level]
 const color=level===3?2:level===2?1+seed%2:seed%3===1?1:0
 return {level,straw,scale,color,side:seed%5<2?-1:1}
}
function tiles92(color){
 if(roofTiles92.has(color))return roofTiles92.get(color)
 const pad=document.createElement('canvas');pad.width=408;pad.height=376
 const p=pad.getContext('2d')
 p.drawImage(art,5,0,408,376,0,0,408,376)
 if(color){
 const img=p.getImageData(0,0,408,376),d=img.data
 for(let y=0;y<212;y++)for(let x=0;x<408;x++){
 let u=408-x
 if(y>202+.39*(u-260)||u>260&&y>202-1.74*(u-260)||u>300&&y>82+.96*(u-300)&&y<172-.75*(u-300))continue
 let n=(408*y+x)*4,r=d[n],a=d[n+1],b=d[n+2],v=.38*r+.48*a+.14*b
 let f=Math.max(0,Math.min(1,(r-a-17)/35))
 if(!f)continue
 let c=color===2?[.63*v,.78*v,.87*v]:[v*1.24,v*.84,v*.52]
 for(let j=0;j<3;j++)d[n+j]+=(c[j]-d[n+j])*f
 }
 p.putImageData(img,0,0)
 }
 roofTiles92.set(color,pad);return pad
}
function houseArt(i,j){
 const b=s.build.find(a=>a[0]===i&&a[1]===j&&a[2]===0)
 const {straw,scale,side,color,level}=residence92(i,j,b)
 if(!art.naturalWidth&&!straw)return false
 g.save();g.scale(scale*side,scale)
 if(straw)extraBuilding(28)
 else{
 const H=89*376/408
 g.drawImage(tiles92(color),-44.5,19-H,89,H)
 dustRoof(0);spritePanes(0,5,0,89,H)
 if(g.canvas===c||s.build.length<=45){
 for(let a=0;a<9;a++){let f=(t*11+a*4)%36;oval('rgba(235,231,218,'+(.2-f*.0055)+')',-17+f*.34*side+Math.sin(f*.26),-57-f,1.6+f*.14,2+f*.15)}
 if(level===3)flag(1,-55,'#902937')
 }
 }
 g.restore();return true
}
function artisan(b,list){if(b[2]>=73||b[2]==58)return;
let [x,y]=xy(b),k=b[2],recipe=recipes[k-23]
if(recipe&&(!b[5]?.p||b[4]))return
let phase=recipe?Math.PI*2*(b[5].p+fraction())/(8*recipe[2]):t*2+b[1],f=Math.sin(phase)
let making=recipe&&phase>1.6&&phase<4.2,tool=making&&[23,24,32,41].includes(k)
let outfit=workDress(k)
let pack=recipe&&phase>4.2&&phase<5.95?40+output[k]:0
let px=recipe?phase<1.6?18-33*Math.sin(phase*.982):phase<4.2?-15:-15+33*Math.sin((phase-4.2)*.754):22*f
actor(list,offset93(b,px,17),outfit,pack,side93(b)*(recipe?(phase<1.6?-1:1):Math.cos(phase)>0?1:-1),1,tool?t*10:0,making||recipe&&phase>6.28?0:1,0,tool?'hammer':'',recipe&&phase>5.95?Math.sin((phase-5.95)*9.43)*.72:0,recipe?phase<1.6?18-px:px+15:22+(Math.cos(phase)>0?px:-px))
if((k==23||k==32)&&!window.LivingRemastered?.hasBuilding(b)){list.push([y+19,()=>{g.save();g.translate(...offset93(b,-26,-13));g.rotate(t*3);for(let i=0;i<7;i++){g.rotate(.897);rect('#77451f',0,-1,13,2);rect('#c2894a',10,-6,2,12)}g.restore() }])}
if((k==24||k==41)&&!window.LivingRemastered?.hasBuilding(b))list.push([y+1,()=>{for(let i=0;i<9;i++){let a=(i/9+t*.45)%1;oval('rgba(220,207,185,'+(.4-a*.4)+')',x-12*side93(b)+a*10,y+lift93(b)-67-a*48,3+a*6,4+a*5)}}])
if(k==31)list.push([y,()=>{for(let i=0;i<10;i++)oval('#ffcb3e',x+Math.cos(t*4+i*2)*32,y-26+Math.sin(5*t+i*4)*13,1.8,1)}])
}
const coachSheet=new Image(),coachParts=[]
coachSheet.onload=()=>{
 for(let offset of [0,628]){
 let parts={}
 function piece(name,x,y,w,h,path){
 let p=document.createElement('canvas');p.width=w;p.height=h
 let c=p.getContext('2d');c.translate(-x,-y)
 if(path)c.clip(new Path2D(path))
 c.drawImage(coachSheet,x+offset,y,w,h,x,y,w,h)
 parts[name]=p
 }
 piece('torso',62,5,563,361,'M72 192L158 39L621 6L625 280L445 346L346 362L199 333L107 314Z')
 piece('tail',8,159,137,350,'M136 166L77 236L95 335L65 489L9 506L6 200Z')
 piece('thigh',78,227,143,202,'M83 244Q148 209 217 304L125 426L73 411L95 339Z')
 piece('arm',357,245,118,185,'M363 268L474 249L428 415L390 425L394 383L387 371L389 349L378 337Z')
 piece('shin',373,389,94,173,'M393 389L430 389L427 478L467 554L400 561L381 491Z')
 coachParts.push(parts)
 }
}
coachSheet.src='assets/graphics/graphics-09.png'
// One stride covers 24 ground units. During stance the hoof cancels body travel.
// Undo the sprite's foreshortening and shear before applying the map projection.
function hoofStep(phase,slope=0){
 const support=.60
 const [travel,lift,f]=pawCycle(phase,support,24*support)
 const dx=slope?Math.SQRT1_2/.86:1
 return [travel*dx,travel*slope*(.5-.19*dx)-lift*5.6,lift,f]
}
function paintedHorse(x,y,dir,pace,coat,slope=0){
 let parts=coachParts[coat===1?1:0],P=pace*9,bob=pace?.55*Math.cos(P*2):.19*Math.sin(t*2)
 g.save();g.translate(x,y);g.scale(dir,1)
 oval('#29190954',0,0,21,3.5)
 g.translate(-20,-44);g.scale(.079,.079)
 function bone(img,x,y,dy,u,v,len,anchor,offset){
 let l=Math.hypot(u-x,v-y)
 g.save();g.translate(x,y);g.rotate(Math.atan2(v-y,u-x)-Math.PI/2-offset)
 g.scale(1,l/len);g.drawImage(img,-anchor,-dy)
 
 g.restore()
 }
 function pair(far){
 for(let fore of [false,true]){
 let [shift,dy,lift,f]=pace?hoofStep(P+(far?Math.PI:0)+(fore?Math.PI/2:0),slope):[far?-2:2,0,0,0]
 let hip=(fore?421:148)+(far?-20:0),top=294+bob/.079
 let foot=hip+shift/.079,ground=552+dy/.079
 // Fold the knee on lift-off, then reach forward before touchdown.
 let fold=lift*(1.3-.6*f)
 let knee=hip+(fore?-10:-48)+shift*5+(fore?65:-25)*fold
 let mid=412+bob*6+dy*5-18*lift
 bone(parts.shin,knee,mid,21,foot,ground,141,35,-.12)
 bone(fore?parts.arm:parts.thigh,hip,top,fore?49:67,knee,mid,fore?115:128,fore?64:70,fore?.09:.36)
 }}
 pair(true)
 g.save();g.translate(0,bob/.079)
 g.save();g.translate(110,190);g.rotate(.08*Math.sin(t*3)+.04*Math.sin(P));g.drawImage(parts.tail,-102,-31);g.restore()
 g.drawImage(parts.torso,62,5);g.restore()
 pair(false)
 g.restore()
}
function horse(x,y,dir,pace=t,coat=0,harness=false,slope=0){
g.save();g.translate(x,y);g.scale(dir,1)
if(coachParts.length){g.restore();return paintedHorse(x,y,dir,pace,coat,slope)}
let moving=pace!==0,P=pace*9,beat=moving?Math.cos(P*2)*.65:Math.sin(t*2)*.24
let [base,light,shade,hair]=[['#934828','#c77a43','#5d2c20','#29191a'],['#b7afa1','#f2e5ca','#796f67','#514542'],['#493536','#79504a','#322327','#1a1418']][coat]
let leather='#39201a',brass='#efbc61'
oval('#25180f50',1,0,21,4)
function leg(front,far){
 let phase=P+(far?Math.PI:0)+(front?1.55:0)
 let [travel,dy,rise,f]=moving?hoofStep(phase,slope):[far?-2:2,0,0,0]
 let hip=front?10:-11,foot=hip+travel,h=-1.35+dy
 let elbow=hip+(front?-1.7:3.2)+travel*.29,ey=-12+beat-rise*1.1
 let knee=hip+(front?1:-2.8)+travel*.62+rise*(front?3:1),ky=-7.7-rise*2.6
 let pastern=foot-1.15-rise*(front?3:1.5),py=h-2.4
 let c=far?shade:base,lit=far?base:light
 muscle(hip,-18+beat,elbow,ey,front?3.8:4.9,2.48,c,shade,lit)
 muscle(elbow,ey,knee,ky,2.18,1.37,c,hair,lit)
 muscle(knee,ky,pastern,py,1.28,.92,far?hair:shade,hair,c)
 oval(c,pastern,py,1.19,1.24)
 limb(pastern,py,foot,h,1.85,far?shade:'#e4cead')
 g.save();g.translate(foot,h);g.rotate(rise*.6*Math.cos(f*Math.PI))
 carving('M-1 -1L1 -.8L2.4 1.2L-1.5 1.2Z','#261e1b','#130f0f',.34)
 limb(-1,.9,2,.9,.4,'#b09d85');g.restore()
}
leg(false,true);leg(true,true)
g.save();g.translate(0,beat)
let sw=2*Math.sin(t*3)+Math.sin(P)*1.5
for(let i=-3;i<=3;i++){
 g.beginPath();g.moveTo(-13,-23);g.bezierCurveTo(-23+i,-24,-16+sw+i,-10,-24+i+sw,-6+Math.abs(i))
 g.strokeStyle=i===-2?shade:hair;g.lineWidth=1.36;g.stroke()
}
let hide=glaze(0,-27,2,-10,shade,light,base,base,shade)
carving('M-17 -17Q-18 -28 -9 -26Q0 -23 6 -25C10 -29 12 -36 18 -35L21 -30Q17 -26 17 -18Q16 -11 10 -11Q4 -8 -4 -12Q-14 -8 -17 -17Z',hide,hair)
carving('M-16 -17Q-14 -27 -6 -24Q-11 -23 -12 -17Z',light)
carving('M6 -22Q15 -35 17 -33Q13 -29 13 -21L9 -14Z',glaze(6,-24,16,-20,shade,base,light,base))
carving('M-10 -16Q-4 -9 8 -13Q-1 -6 -10 -16Z',shade)
for(let i=0;i<16;i++){
 let x=17-i*.67,y=-35+i*.68
 g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-3,y-.5,x-4,y+3+Math.sin(P+i)*.52)
 g.strokeStyle=i%4?hair:shade;g.lineWidth=1.2;g.stroke()
}
carving('M11 -25Q18 -29 16 -31Q15 -27 11 -25M10 -18Q13 -20 14 -23Q14 -18 10 -18','#fff4cd55')
g.save();g.translate(17,-31);g.rotate(.24+(moving?.115*Math.sin(P):.12*Math.sin(t*2)+.27))
carving('M-2 -2L-4 -9Q-1 -8 0 -5L3 -10L3 -4Q6 -4 7 -1L13 1Q16 6 11 7L5 5Q-3 7 -2 -2Z',glaze(3,-4,0,6,light,base,shade),hair)
carving('M4 -3Q7 0 12 2L11 4Q6 0 4 -3Z','#f9e3bd')
oval(shade,12,4,3.3,2.6);oval('#170f10',13,3,1,.64)
oval(hair,3,-1,1.3,1);oval('#fff4be',3.3,-1.3,.47,.4)
limb(10,1,8,6,1.3,leather);limb(-1,-4,8,5,1.4,leather);oval(brass,8,5,1.2,1.2)
g.restore()
carving('M-10 -25L6 -25L5 -15Q-4 -11 -10 -15Z',glaze(-8,-24,0,-15,'#643925','#321f1d','#744025'),brass,.6)
poly('#49241f',-8,-25,5,-25,5,-15,-8,-16);rect(coat===1?'#315069':'#912e24',-7,-24,11,7);rect(brass,-7,-18,11,1)
limb(-3,-24,-3,-11,2.2,leather);oval(brass,-3,-16,1.6,1.6)
for(let i of [-6,1]){limb(i,-23,i,-16,1,leather);oval(brass,i,-19,.69,.69)}
g.restore();leg(false,false);leg(true,false)
if(harness){
 carving('M7 -26Q8 -15 14 -13Q19 -14 17 -19',null,leather,3)
 carving('M7 -26Q8 -15 14 -13Q19 -14 17 -19',null,'#c08b50',.68)
 for(let i=0;i<4;i++)oval(brass,8+i,-21+1.85*i,.68,.68)
 limb(10,-26,16,-16,4,leather);limb(11,-25,16,-17,1.3,brass);limb(-19,-13,11,-16,1.6,leather);oval(brass,11,-16,2,2)}
g.restore()}
function tradeWheel(x,y,r,angle){
g.save();g.translate(x,y);g.scale(.86,1);g.rotate(angle);if(coachParts.length){g.drawImage(coachSheet,751,654,491,494,-r,-r,2*r,2*r);g.restore();return}
for(let i=0;i<5;i++){g.rotate(Math.PI/5);limb(-r,0,r,0,1.4,'#9b5b2a')}
for(let [c,w] of [['#291d19',3.6],['#c38443',1.8]]){
g.beginPath();g.arc(0,0,r-1,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
for(let i=0;i<10;i++){g.rotate(Math.PI/5);oval('#f6cd80',r-1,0,.58,.58);limb(2,.5,r-2,.5,.43,'#e8b064')}
oval('#412414',0,0,3,3);oval('#e2af62',0,0,1.65,1.65);g.restore()}
function wagonPace(d){return d*Math.PI/108}
function linePace(path,f){
 let u=Math.max(0,Math.min(1,f))*(path.length-1),d=0
 for(let i=1;i<=Math.ceil(u);i++)d+=Math.hypot(path[i][0]-path[i-1][0],2*(path[i][1]-path[i-1][1]))*Math.min(1,u-i+1)
 return wagonPace(d)
}
// Headings are measured on the ground plane, before the map halves vertical distances.
function wagonHeading(a,b){return Math.atan2(2*(b[1]-a[1]),b[0]-a[0])}
function wagonSector(angle){return (Math.round(angle*4/Math.PI)+8)%8}
// End views keep the legs independent so the hooves follow the same gait as the side art.
function endHorse(x,y,pace,grey,front){
 const P=pace*9,bob=pace?.55*Math.cos(2*P):.19*Math.sin(t*2)
 const ink='#251612',light=grey?'#e3d7c3':'#d9874c',mid=grey?'#847466':'#8b4322'
 const coat=glaze(-9,0,9,0,ink,mid,light,mid,'#48291e',ink)
 g.save();g.translate(x,y)
 oval('#24140955',0,0,10,3)
 for(const far of [true,false])for(const side of [-1,1]){
  const fore=front!==far
  const [stride,lift]=pace?pawCycle(P+(side<0?Math.PI:0)+(fore?1.55:0),.61,14.64):[0,0]
  const u=side*(far?3:5.5),v=(far?-5:4)+(front?1:-1)*stride*.5-lift*5.6
  const knee=u+side*(.65+lift*1.3)
  limb(u,-20,knee,v-8,4,ink);limb(knee,v-8,u,v,2.7,ink)
  limb(u-.45,-19,knee-.4,v-8,2.6,far?'#543521':mid)
  limb(knee-.6,v-8,u-.6,v-1,.9,far?mid:light)
  oval('#1e1614',u,v,1.9,1.25);oval('#96765c',u-.3,v-.6,1.25,.4)
 }
 g.translate(0,bob)
 carving('M-7 -17Q-13 -35 0 -34Q13 -35 7 -17Q4 -12 0 -16Q-4 -12 -7 -17Z',coat,ink)
 for(const side of [-1,1]){
  g.save();g.scale(side,1)
  carving('M1 -18Q5 -17 7 -24Q5 -16 1 -18Z','#361d17')
  carving('M8 -27Q5 -22 0 -22',null,ink,2.4)
  carving('M8 -27Q5 -22 0 -22',null,'#ad7440',.65)
  oval('#edbf6e',6,-25,1,1);oval('#70401b',6,-25,.55,.55)
  carving('M3 -39L5 -45Q7 -40 4 -37Z',mid,ink)
  g.restore()
 }
 if(front){
  carving('M-5 -37Q0 -42 5 -37L3 -27Q0 -23 -3 -27Z',coat,ink)
  carving('M-1 -38L1 -37L0 -29Z','#fbe2b2')
  carving('M-5 -36Q0 -34 5 -36M-3 -30L3 -30',null,'#372119',1.35)
  carving('M-5 -36Q0 -34 5 -36M-3 -30L3 -30',null,'#d2a35b',.45)
  for(const side of [-1,1]){
   oval(ink,side*3.6,-34,1,.95);oval('#fff4ce',side*3.6,-34.3,.35,.35)
  }
  oval('#392622',0,-27,3.25,2.2)
  for(const side of [-1,1])oval('#160f0e',side*1.7,-27,.75,.6)
  carving('M-5 -38Q-1 -42 4 -39L-2 -36L0 -39Z',ink)
 }else{
  carving('M-4 -39Q2 -42 4 -38L6 -32L-5 -32Z','#32231f',ink)
  carving('M-7 -30Q0 -34 7 -30L8 -27Q0 -30 -8 -27Z',grey?'#243149':'#79181b','#d49c51')
  g.save();g.translate(0,-26);g.rotate(.12*Math.sin(P)+.06*Math.sin(3*t))
  carving('M-3 1Q1 -4 3 1Q5 7 1 21L0 17L-2 22Q-5 8 -3 1Z',glaze(-4,0,4,0,ink,'#604639','#211a17',ink),ink)
  carving('M-2 1Q-3 10 -2 16',null,'#99745b',.5);g.restore()
 }
 g.restore()
}
function angledWagon(x,y,sector,pace,item,cargo,merchant){
 const theta=sector*Math.PI/4,C=Math.cos(theta),S=Math.sin(theta),front=S>0
 const endOn=sector===2||sector===6,near=C<0?-1:1
 const point=(u,v,h=0)=>[x+C*u-S*v,y+(S*u+C*v)/2-h]
 const stroke=(a,b,w,color)=>limb(...point(...a),...point(...b),w,color)
 const bob=.55*Math.cos(18*pace),end=front?2:-40
 g.save();g.translate(x,y);g.rotate(Math.atan2(S/2,C));oval('#25140842',0,0,endOn?22:39,9);g.restore()
 function wheels(side){
  for(const u of [-32,-5]){
   g.save();g.translate(...point(u,side*13,8));g.scale(near*Math.max(.36,Math.abs(C)),1)
   tradeWheel(0,0,8,pace*108/Math.PI/8);g.restore()
  }
 }
 // Map the original timber and canvas panels onto the visible walls.
 function panel(u,v,du,dv,cap){
  const [a,b]=point(u,v,9),[r,s]=point(u+du,v+dv,9)
  g.save();g.transform(r-a,s-b,0,1,a,b+bob)
  g.fillStyle='#482b1a';g.fillRect(0,-12,1,12)
  if(coachParts.length){
   if(merchant)g.drawImage(coachSheet,cap?165:43,670,cap?350:578,455,0,-43,1,43)
   else g.drawImage(coachSheet,76,963,525,163,0,-14,1,14)
  }
  if(cap) {g.fillStyle='#23130538';g.fillRect(0,merchant?-41:-13,1,merchant?41:13)}
  g.restore()
 }
 function driver(){
  g.save();g.translate(...point(2,0,10-bob));g.scale(near*.82,.82)
  g.beginPath();g.rect(-18,-53,37,38);g.clip()
  townsman(0,0,merchant?43:9,1,null,0,'cart',0,!front)
  g.restore()
 }
 function bed(){
  wheels(-near)
  if(!front)driver()
  const h=21-bob
  const top=merchant?51-bob:h
  poly(merchant?'#c5a174':'#472713',...point(-40,-11,top),...point(2,-11,top),...point(2,11,top),...point(-40,11,top))
  if(coachParts.length){
   g.save();g.translate(...point(-40,-11,top));g.transform(C,S/2,-S,C/2,0,0)
   if(merchant){
    for(let i=0;i<6;i++)g.drawImage(coachSheet,113,713,88,208,i*7,0,7.1,22)
    g.fillStyle=glaze(0,0,0,22,'#54321988','#ffeab644','#ffdfa022','#61391999')
    g.fillRect(0,0,42,22)
   }else{
    for(let i=0;i<5;i++)g.drawImage(coachSheet,337,969,162,33,0,i*4.4,42,4.5)
    g.fillStyle='#30180660';g.fillRect(0,0,42,22)
   }
   g.restore()
  }
  if(merchant){
   for(let u=-40;u<=2;u+=7){
    stroke([u,-11,top],[u,11,top],1.3,'#82512f88')
    stroke([u,-11,top+.4],[u,11,top+.4],.6,'#f6ddb1')
   }
  }else{
   for(let v of [-11,11])stroke([-40,v,h],[2,v,h],1.1,'#b07a43')
   if(cargo)loadGoods(item==2?25:freight[item]||40,...point(-19,0,h+2))
  }
  if(!endOn)panel(-40,near*11,42,0,false)
  panel(end,-11,0,22,true)
  for(const v of [-11,11]){
   stroke([end,v,9],[end,v,h],1.6,'#412417')
   oval('#eab963',...point(end,v,h-2),.8,.8)
  }
  if(front)driver()
  wheels(near)
 }
 function team(){
  for(const j of [-1,1])stroke([-3,j*7,12],[33,j*7,14],2,'#694127')
  for(const v of merchant?[-near*10,near*10]:[0]){
   const far=v*near<0,p=far&&pace?pace+.19:pace
   const [a,b]=point(28,v)
   if(endOn)endHorse(a,b,p,merchant&&!far,front)
   else{
    g.save();g.translate(a,b);g.transform(near*.86,S*.19,0,1,0,0)
    horse(0,0,1,p,far?0:merchant?1:2,true,S);g.restore()
   }
   const [ax,ay]=point(3,0,26),[bx,by]=endOn?point(28,v+5,28):[a+near*20,b+S*4-29]
   g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo((ax+bx)/2,(ay+by)/2+7,bx,by)
   g.lineWidth=.8;g.strokeStyle='#352117';g.stroke()
  }
 }
 if(front){bed();team()}else{team();bed()}
}
function wagon(x,y,face,pace,item,cargo,merchant=false,heading=face<0?Math.PI:0){
const sector=wagonSector(heading)
if(sector%4)return angledWagon(x,y,sector,pace,item,cargo,merchant)
face=sector===4?-1:1
let a=pace*9,bob=pace?Math.sin(a*2)*.5:0
g.save();g.translate(x,y);g.scale(face,1)
oval('#26140650',-14,0,33,5)
let roll=pace*108/Math.PI
tradeWheel(-26,-14,9,roll/9);tradeWheel(0,-12,7,roll/7)
limb(-35,-10,0,-11,4,'#381f14')
limb(-38,-11,-6,-12,1,'#d59855')
if(merchant)horse(43,-7,1,pace?pace+.19:0,0,true)
horse(26,1,1,pace,merchant?1:2,true)
g.save();g.translate(-16,-9);g.rotate(-.094)
rect(glaze(0,-1.3,0,1.3,'#a67d53','#674023','#2a1c18'),0,-1.25,54,2.5)
for(let k of [12,25,46,53]){
 rect(glaze(0,-1.6,0,1.6,'#bca481','#644736','#241a16'),k,-1.6,1.9,3.2)
 oval('#d1a771',k+.88,-.25,.45,.45)}
g.restore()
g.save();g.translate(0,bob)
if(coachParts.length){
 if(merchant)g.drawImage(coachSheet,6,667,725,461,-53,-52,59,44)
 else{
 g.drawImage(coachSheet,53,955,670,173,-42,-23,48,15)
 if(cargo)loadGoods(item==2?25:freight[item]||40,-23,-21)
 }
}else{
poly('#51361f',-40,-21,-32,-26,6,-26,-1,-21)
poly('#75442a',-1,-21,6,-26,6,-13,-1,-8)
rect('#412519',-40,-21,39,13)
for(let i=0;i<4;i++){rect(i%2?'#aa6637':'#95532a',-39,-20+i*3,37,2.5);rect('#d69556',-39,-20+i*3,37,.65)}
if(merchant){
carving('M-42 -20L-41 -36Q-40 -46 -30 -47L-7 -47Q1 -45 1 -35L1 -24L-9 -19Z',glaze(0,-47,0,-20,'#fff2c5','#e2be81','#a97342','#67341e'), '#51301d',1.3)
carving('M-11 -22L-10 -36Q-9 -48 -2 -43Q4 -39 2 -24Z','#4d3021','#ffe1a0',1.5)
for(let j=0;j<4;j++){
 let u=-41+j*8
 g.save();g.translate(u,0)
 carving('M0 -24Q-2 -43 8 -46L11 -46Q1 -42 2 -24Z','#55311e66')
 carving('M0 -24Q-2 -43 8 -46',null,'#ffedbf',1.1)
 carving('M1 -23Q-1 -43 9 -46',null,'#775333',.84)
 g.restore()
}
for(let j=0;j<4;j++){
 let u=-40+j*8
 g.save();g.translate(u,0)
 carving('M0 -28Q2 -37 6 -41Q3 -35 3 -28Z','#542c171e')
 carving('M3 -28L6 -37L5 -28Z','#fff6d233')
 g.restore()
}
rect('#8a2022',-42,-28,32,6);rect('#ffca75',-42,-28,32,.8)
for(let i=0;i<5;i++){let x=-39+i*6.4;diamond('#f7d695',x,-25,2);limb(x,-23,x,-20,1,'#bf8d41')}
carving('M-30 -41L-19 -41L-20 -34Q-21 -31 -25 -30Q-30 -32 -30 -35Z','#25435a','#ebbd66',1)
carving('M-29 -38L-27 -36L-25 -39L-23 -36L-21 -38L-22 -34H-28Z','#ffd580')
rect('#56351c',-44,-24,8,12);for(let i of [-22,-16])rect('#b9aa89',-44,i,8,1.5)
limb(-39,-38,-46,-36,1.5,'#57331a');limb(-46,-36,-46,-31,1,'#382118')
oval('#ffbf4655',-46,-29,7+Math.sin(t*9),7+Math.sin(t*9));rect('#57311d',-49,-33,6,8);rect('#ffdc80',-48,-32,4,5)
}else if(cargo)loadGoods(item==2?25:freight[item]||40,-23,-20)
for(let i of [-37,-23,-7]){rect('#4a372a',i,-21,2,13);oval('#dda857',i+1,-18,1,1)}
for(let i=0;i<3;i++){limb(-35,-20+i*3,-10,-19.5+i*3,.36,'#f5c27a');oval('#633417',-21+i*4,-18+i*3,1.6,.52)}
limb(-35,-20,-25,-10,2,'#673818');limb(-35,-21,-25,-11,.58,'#f4be73')
rect('#4f2715',-10,-19,15,4)
rect('#37231b',-9,-23,12,4);rect('#b78549',-9,-23,12,1)
}
limb(2,-19,7,-11,1.7,'#362421');limb(5,-11,11,-11,2,'#835131')
for(let i of [2,0]){
 muscle(-4,-24,4+i,-23,3.2,2.4,'#634137','#301f1e','#986858')
 muscle(4+i,-23,6+i,-13,2.4,1.55,'#4b3024','#241c19','#a07143')
 limb(5+i,-13,9+i,-12,2.5,'#342018')
}
g.save();g.translate(-3,-10);g.rotate(.035*Math.sin(a));g.scale(.82,.82)
g.beginPath();g.rect(-18,-53,37,38);g.clip()
townsman(0,0,merchant?43:9,1,null,0,'cart');g.restore()
for(let i of [0,2]){
let far=merchant&&i,phase=a+(far?1.71:0)
let tilt=.24+(pace?.115*Math.sin(phase):.12*Math.sin(t*2)+.27)
let u=(far?53:43)+8*Math.cos(tilt)-5*Math.sin(tilt)
let v=(far?-38:-30)+8*Math.sin(tilt)+5*Math.cos(tilt)+(pace?Math.cos(phase*2)*.65:Math.sin(t*2)*.24)-bob
if(coachParts.length){u=far?68:51;v=(far?-37.4:-29.4)+(pace?.55*Math.cos(phase*2):.19*Math.sin(t*2))-bob}
g.beginPath();g.moveTo(2,-24+i*.5);g.quadraticCurveTo(22,(v-24)*.5+(pace?4:8)+i+.55*Math.sin(phase),u,v);g.strokeStyle='#382319';g.lineWidth=.54;g.stroke()}
g.restore()
tradeWheel(merchant?-37:-32,-9,10,roll/10);tradeWheel(-6,-7,8,roll/8)
g.restore()}
let walkers113=[],wagons113=[],yield113=[]
function near113(p,x,y){return Math.abs(p[0]-x)<44&&Math.abs(p[1]-y)<14}
function crowded113(p){return walkers113.some(([x,y])=>near113(p,x,y))}
function route113(src,dst,start=null,avoid=false){
 const w=s.world,occupied=new Set(s.build.map(b=>b.slice(0,2).join())),land=new Map()
 for(const p of tiles){
  const id=p.i+','+p.j
  if(occupied.has(id)||p.site||p.peak||p.ore||p.k==='wood'||p.k==='river'&&!s.roads[id]||w.walls[id]&&!w.gates?.[id])continue
  const pos=xy([p.i,p.j])
  if(avoid&&crowded113(pos))continue
  land.set(id,{i:p.i,j:p.j,pos,id})
 }
 function stops(b){
  const main=b===s.build[0],centers=main?[...s.build.filter(a=>a[2]===54&&working(a)),...s.build.filter(a=>a[2]===73&&working(a)),b]:[b]
  let choices=[]
  for(let p of land.values()){
   if(w.walls[p.id]||main&&!owns(p.i,p.j))continue
   let score=Infinity
   for(let a of centers){
    let d=Math.abs(a[0]-p.i)+Math.abs(a[1]-p.j)
    if(a!==b&&d!==1)continue
    score=Math.min(score,(a===b?100:a[2]===54?0:50)+d+(crowded113(p.pos)?1000:0)+(s.roads[p.id]?0:.1))
   }
   choices.push([score,p])
  }
  return choices.sort((a,b)=>a[0]-b[0]).map(a=>a[1])
 }
 const starts=start?[{i:start[0],j:start[1],pos:xy(start),id:start.join()}]:stops(src).slice(0,1)
 if(!starts.length)return null
 const queue=starts.slice(),seen=new Map([[queue[0].id,queue[0]]])
 for(const p of queue){
  if(!dst&&!owns(p.i,p.j)&&p.prev)break
  for(let id of [(p.i-1)+','+p.j,p.i+','+(p.j+1),(p.i+1)+','+p.j,p.i+','+(p.j-1)]){
   const a=land.get(id)
   if(!a||seen.has(id))continue
   a.prev=p;seen.set(id,a);queue.push(a)
  }
 }
 let end=dst?stops(dst).find(a=>seen.has(a.id)&&(!src||a.id!==starts[0].id||start)):queue.find(a=>!owns(a.i,a.j)&&a.prev)
 if(!end)return null
 let path=[]
 for(let p=seen.get(end.id);p;p=p.prev)path.push(p.pos)
 return path.reverse()
}
function cell113([x,y]){return [Math.round(x/120+y/60),Math.round(y/60-x/120)]}
function drive113(o,path,speed,dst){
 const car=o.car113??={n:0,d:0}
 car.last=car.pos=walkLine(path,car.n/(path.length-1))
 car.moving=false
 if(car.n>=path.length-1)return true
 let next=Math.floor(car.n)+1,id=cell113(path[next]).join(),w=s.world
 const blocked=s.build.some(b=>b[0]+','+b[1]===id)||w.walls[id]&&!w.gates?.[id]
 let n=Math.min(next,car.n+speed),p=walkLine(path,n/(path.length-1))
 if(blocked||crowded113(p)||w.gates?.[id]&&gatesShut()){
  car.wait=(car.wait||0)+1;car.ahead=p
  if((blocked||car.wait%12===0)&&Number.isInteger(car.n)){
   let alt=route113(null,dst,cell113(car.pos),true)
   if(alt&&alt.length>1){path.splice(0,path.length,...alt);car.n=0}
  }
  return false
 }
 car.wait=0;car.ahead=null;car.moving=true;car.face=p[0]<car.pos[0]?-1:1
 car.heading=wagonHeading(car.pos,p)
 car.d+=Math.hypot(p[0]-car.pos[0],2*(p[1]-car.pos[1]));car.pos=p;car.n=n
 return n>=path.length-1
}
function traffic113(){
 const w=s.world
 if(s.caravan>s.day){
  let visit=w.visit113
  if(visit?.end!==s.caravan){
   let path=route113(s.build[0],null)
   if(path)visit=w.visit113={end:s.caravan,path:path.reverse()}
   else visit=w.visit113=null
  }
  if(visit&&!visit.gone){
   if(visit.parked&&s.caravan-s.day<=4){
    visit.parked=false;visit.leaving=true;visit.path.reverse();delete visit.car113
   }
   if(drive113(visit,visit.path,Math.max(.16,(visit.path.length-1)/27),visit.leaving?null:s.build[0])){
    if(visit.leaving)visit.gone=true
    else visit.parked=true
   }
  }
 }
 const trips=govt().trips||[]
 if(trips.length){
  const towns=domain()
  for(const trip of trips){
   const dest=towns.get(trip.returning?trip.src:trip.dst)?.b
   if(!dest)continue
   if(!trip.safe113){
    const source=towns.get(trip.returning?trip.dst:trip.src)?.b
    if(!source)continue
    const route=route113(source,dest)
    if(!route)continue
    trip.path=route;trip.safe113=true
   }
   drive113(trip,trip.path,(trip.path.length-1)/(8*trip.days),dest)
  }
 }
}
// Match the interpolated position used for rendering, in local wagon units.
function teamPace(car,pos,scale){
 if(!car?.moving)return 0
 const remaining=Math.hypot(car.pos[0]-pos[0],2*(car.pos[1]-pos[1]))
 return wagonPace(Math.max(0,car.d-remaining)/scale)
}
function location113(o){
 let a=o.car113
 if(!a)return o.path[0]
 return mix(a.last,a.pos,Math.min(1,fraction()))
}
function caravanArt(list){
 const o=s.world.visit113
 if(!o||o.gone||o.end!==s.caravan)return
 let [x,y]=location113(o),a=o.car113,face=a?.face||1
 list.push([y+4,()=>{
 g.save();g.translate(x,y);g.scale(.76,.76)
 const heading=a?.heading??wagonHeading(o.path[0],o.path[1]||o.path[0])
 wagon(-10*Math.cos(heading),-5*Math.sin(heading),face,teamPace(a,[x,y],.76),-1,true,true,heading)
 if(o.parked){
 rect('#302115e6',-44,-66,88,15);g.fillStyle='#ffdf9a';g.textAlign='center';g.font='11px Georgia';g.fillText(L('Karavan','Caravan')+' · '+(s.caravan-s.day),0,-55)
 for(let i=0;i<3;i++)loadGoods(40,-24+i*9,10-i*3)
 }
 g.restore()
 }])
}
function cartArt(list,pos,type,face,cargo,item=-1,pace=t,heading=face<0?Math.PI:0){
let [x,y]=pos
if(type==2&&s.storm&&q()!=3)for(let i of [-5,5])limb(x-24*Math.cos(heading),y+i-12*Math.sin(heading),x-45*Math.cos(heading),y+i+6-22*Math.sin(heading),2,"#51371faf");if(type==2){list.push([y+2,()=>wagon(x,y,face,pace,item,cargo,false,heading)]);return}
list.push([y+2,()=>{g.save();g.translate(x,y);g.scale(face,1)
limb(-18,-6,18,-5,2,'#594024')
rect('#52331c',-33,-18,24,12);for(let i=0;i<3;i++)rect('#af723d',-32,-17+i*4,22,3)
if(cargo&&item>=0){g.save();g.translate(-21,-16);g.scale(.83,.83);loadGoods(item==2?25:freight[item]||40,0,0);g.restore()}
else if(cargo)for(let i=0;i<3;i++)oval('#d7b17a',-29+7*i,-18,5,4)
g.translate(-21,-6);g.rotate(pace*12);oval('#32201a',0,0,8,8);oval('#a67640',0,0,6,6);for(let i=0;i<4;i++){g.rotate(.785);rect('#472d1c',-7,-.8,14,1.6)}g.restore()}])}
function yardHen(x,y,id,color){if(s.world.low&&id%3)return;
let a=t*(1.35+color*.09)+id*3.17+color*2.1,u=a%8,travel=u<2||u>=4&&u<6
let p=Math.min(1,(u%4)/2),f=(1-Math.cos(p*Math.PI))/2
let step=travel?Math.sin(a*Math.PI*4):0,peck=travel?0:Math.sin((u%4-2)*Math.PI*2)**4
let [base,wing,tip]=[['#c6ad88','#fff6d9','#fffef4'],['#753823','#b9612c','#f5ad50'],['#292733','#52606a','#919e9e']][color]
g.save();g.translate(x+(u<4?1:-1)*(f-.5)*11,y+Math.sin(a*.79)*2.4);g.scale(u<4?1:-1,1)
oval('#2516084d',0,0,7,1.9)
for(let i of [-1,1]){
 let foot=i*(1.35+step*1.65),h=-.6-(travel?Math.max(0,i*Math.cos(a*Math.PI*4))*1.35:0)
 limb(i,-4,foot,h,1,'#aa5a22');limb(foot,h,foot+1.7,h+.1,.7,'#ffc05c')
}
g.translate(0,-5.3-Math.abs(step)*.54)
g.rotate(peck*.19)
for(let i=0;i<3;i++)limb(-3,0,-8+i*.85,-2-i*1.74+Math.sin(a*5)*.42,2.1,i==1?tip:base)
oval('#3a211c',0,0,5.8,4.15);oval(base,0,-.35,5.6,3.95);oval(wing,.2,-1,5.2,3.1)
oval(base,-1,.2,3.9,2.6);oval(wing,-1,-.39,3.8,2.35)
for(let i=0;i<3;i++)limb(-3+i*1.4,.85,-2.4+i*1.4,-.13,.55,tip)
let hx=4.3+peck*2.9,hy=-5+peck*7.5+step*.43
limb(2,-1,hx,hy,4.15,wing);oval('#a82916',hx+.85,hy+2,1,1.6)
oval(wing,hx,hy,2.55,2.6)
poly('#f3a12c',hx+2,hy-1,hx+4.5,hy+peck*1.7,hx+2,hy+1)
for(let i=-1;i<=1;i++)oval('#d82e1b',hx+i*1.12,hy-2.6,1,1.6-Math.abs(i)*.5)
oval('#261510',hx+1,hy-.45,.75,.84);oval('#fff',hx+1.2,hy-.7,.25,.25)
g.restore()
}
function glow(x,y,r,strength){
let light=g.createRadialGradient(x,y,0,x,y,r)
light.addColorStop(0,'rgba(255,196,80,'+strength+')')
light.addColorStop(.38,'rgba(255,112,13,'+strength*.5+')')
light.addColorStop(1,'rgba(255,77,3,0)')
g.fillStyle=light;g.fillRect(x-r,y-r,2*r,2*r)
}
function liveFire(x,y,size,id,smoke=true){
if(size<.03)return
g.save();g.translate(x,y);g.scale(size,size)
let a=t*11+id,breeze=2+Math.sin(t*1.7)*2
if(smoke)for(let j=0;j<15;j++){
let p=(t*.48+j/15+id*.13)%1,r=2+p*10
oval('rgba(54,48,46,'+(.35*Math.sin(p*Math.PI))+')',p*(breeze*6+7)+Math.sin(p*8+t*2+id)*p*7,-10-p*59,r,r*.85)
}
glow(0,-7,32+Math.sin(a)*3,.62)
for(let j=-2;j<=2;j++){
let z=a*1.5+j*2.4,w=3.5+.54*Math.cos(z),h=18-Math.abs(j)*4+Math.sin(z)*3+2*Math.sin(z*.51)
let u=j*2.4,tail=breeze+3*Math.sin(z*.65)
for(let [col,m] of [['#e2440ce0',1],['#ff9920',.76],['#ffe664',.52],['#fffbd3',.27]]){
g.beginPath();g.moveTo(u-w*m,0)
g.bezierCurveTo(u-w*m*1.7,-h*m*.45,u+tail*m,-h*m*.58,u+tail*m,-h*m)
g.bezierCurveTo(u+tail*m+w*m*.4,-h*m*.52,u+w*m*2,-h*m*.52,u+w*m,0)
g.quadraticCurveTo(u,3*m,u-w*m,0);g.fillStyle=col;g.fill()
}}
for(let j=0;j<8;j++){
let p=(j*.37+t*(.64+j*.04)+id*.1)%1
let u=5*Math.sin(j*51+p*4)+p*breeze*2,w=-p*(21+j*3)
limb(u,w,u+.5,w-1.5,1.2*(1-p)+.15,j%2?'#ffdf6d':'#ff803c')
}
g.restore()
}
function sconce(x,y,id,a,side,size){
g.save();g.translate(x,y);g.scale(side*size,size)
let v=.85+.09*Math.sin(t*19+id)+.04*Math.sin(t*31-id)
oval('#110d0c99',.6,1,3.4,5.5)
rect('#211e20',-2,-4,4,9);rect('#67564a',-1.5,-3.5,1,8)
for(let h of [-2.7,3.6])oval('#c49452',0,h,.65,.65)
limb(0,3,5,-1,1.8,'#201b19');limb(0,-1,5,-1,2,'#3e322c')
limb(3.5,2,6,-9,3.1,'#261614');limb(3.2,1,5.5,-9,1,'#c48141')
poly('#211c1b',2,-11,10,-11,8,-5,4,-5)
rect('#c19155',2,-11,8,1.1);rect('#805b3a',3.5,-7,5,1)
if(a>0){
glow(5,-11,30,v*a*.82)
g.globalAlpha=Math.min(1,a*5)
for(let i=-1;i<=1;i++)limb(6+i,-7,6+i*2,-10,.8,'#ff962b')
liveFire(6,-11,.59*v,id,false)
}
g.restore()
}
function ridge(x,y,seed){
g.save();g.translate(x,y)
oval('#1f271f55',2,6,46,13)
poly('#444b50',-55,0,-24,-34,-9,-66,8,-49,19,-32,33,-24,49,0,15,13,-17,11)
poly('#a09982',-55,0,-24,-34,-9,-66,-17,-24,-11,4)
poly('#746f61',-41,-5,-26,-30,-22,-18,-14,-28,-11,4)
poly('#777a70',-9,-66,5,-28,17,7,-4,-9,-15,1,-6,-35)
poly('#333b43',7,-36,30,-13,43,1,22,-2)
poly('#c5d3d4',-28,-30,-9,-66,8,-49,16,-31,2,-43,4,-34,-7,-45,-16,-31,-18,-39)
poly('#f3f3e6',-28,-30,-9,-66,-14,-43,-18,-39,-17,-46)
for(let i=0;i<18;i++){
let u=Math.sin(i*21+seed)*38,w=6+Math.cos(i*14+seed)*5-Math.abs(u)*.14,h=3+i%5
poly('#484841',u-h,w,u-2,w-h,u+h,w-1,u+1,w+3)
poly('#999078',u-h,w,u-2,w-h,u,w)
}
for(let i=0;i<5;i++){
let u=-32+i*15,w=9-Math.abs(u)*.19,h=10+5*Math.sin(i+seed)
rect('#482f21',u,w-6,1.5,7)
for(let j=0;j<3;j++){let r=h*(.42-j*.08),v=w-j*h*.22;poly('#1f3932',u-r,v,u,v-h*.75,u+r,v,u,v+2);poly(q()==3?'#e1ece6':'#667443',u-r,v,u,v-h*.75,u,v-1)}
}
g.restore()
}
function brushDay(){
s.brush??=[]
s.brush=s.brush.filter(b=>b.end>s.day)
if(q()==3||s.storm){for(let b of s.brush)b.end=Math.min(b.end,s.day+1);return}
if(s.brush.length||s.day<(s.nextBrush??=s.day+11))return
let mountain=!!s.nextMountain,eligible=tiles.filter(p=>(mountain?p.peak:p.k=='wood'&&!s.forest[p.i+','+p.j])&&!p.site)
if(!eligible.length){s.nextMountain=!mountain;return}
eligible.sort((a,b)=>Math.hypot(a.i,a.j)-Math.hypot(b.i,b.j))
let p=eligible[Math.floor(Math.random()*Math.min(5,eligible.length))]
s.brush=[{i:p.i,j:p.j,begin:s.day,end:s.day+10,mountain}]
s.nextMountain=!mountain;s.nextBrush=s.day+31+Math.floor(Math.random()*11)
eventLog((mountain?'Gori rastinje na planini':'Šumski požar')+' · '+p.i+', '+p.j+' · Pogledaj Letopis')
}
function fireView(){
for(let b of s.brush||[]){
let p=tile(b.i,b.j);if(!p)continue
let day=s.day+(clock+fraction())/8,age=day-b.begin
let scale=Math.min(1,Math.max(0,(b.end-day)/1.6))
for(let i=0;i<6;i++){
let x=p.x+[0,-12,10,-24,24,3][i],y=p.y+(b.mountain?-5-i%3*3:-6-i%3*14)
liveFire(x,y,scale*Math.min(1,Math.max(0,age-i*.46))*(b.mountain?.82:1.42),i+4,i%2==0)
}
}}
function centerBrush(){
let b=s.brush?.[0];if(!b)return
let p=tile(b.i,b.j);X=-p.x*z;Y=(38-p.y)*z
}

function scenery(list){provincialArt(list);villageDetails(list);living(list);streetLife(list);for(let b of s.build)if(b[2]==58&&!b[3])portArt(b,list);
let clock=t
for(let p of tiles){
let {x,y}=p
if(offMap(x,y,160))continue;landLife(p);if(p.peak&&Math.abs(x*z+X)<innerWidth+160*z&&Math.abs(y*z+Y)<innerHeight+160*z)ridge(x,y,p.i*7+p.j)
if(p.site){if(p.site=='camp'){poly('#6a2c19',x-26,y,x,y-32,x+24,y);liveFire(x+12,y+10,.62,Math.abs(p.i+p.j))}else{for(let n=-1;n<=1;n++)rect('#b4a27e',x+n*12,y-20,7,24);rect('#b97828',x-7,y-3,14,9)}}
if(p.k=='river'&&((p.lake&&q()==3)||s.cool.flood>s.day))diamond(q()==3?'#d7f0f2ad':'#578ca679',x,y,q()==3?60:79)
if(p.k=='river'&&((p.i*7+p.j)%7==0||p.lake&&(p.i+p.j)%3==0))jumpingFish(p)
if(!s.world.low&&p.k=='wood'&&(p.i+p.j)%3==0){let dx=Math.sin(t*2+p.j)*2;for(let u=0;u<6;u++)oval(q()==3?'#e5ebe3aa':'#c6c86b88',x+dx+Math.sin(u)*18,y-42+Math.cos(u*2)*8,3,1.5)}
if(s.roads[p.i+','+p.j]){let w=p.k=='river';for(let n=-26;n<29;n+=5){poly(w?'#73462c':roadEra()==3?'#b9bfc4':roadEra()==2?'#9f988b':'#988565',x+n-13,y+n/2+7,x+n+13,y+n/2-7,x+n+18,y+n/2-5,x+n-8,y+n/2+9);limb(x+n-13,y+n/2+7,x+n+13,y+n/2-7,1.2,'#c6b990')}}
}
s.build.forEach((b,n)=>{
if(b[3])return
let [x,y]=xy(b);if(offMap(x,y,130))return
oval('#251a102d',x+24*Math.sin(t*.13),y+5,48,15)
if(b[2]==0){
for(let m=0;m<(s.build.length>45?1:3);m++){
let u=x-23+m*21,w=y+19+3*Math.sin(n+m*3.8)
list.push([w,()=>yardHen(u,w,n,m)])
}}
if(b[2]==9&&!window.LivingRemastered?.hasBuilding(b))list.push([y+16,()=>{let h=3+11*bridgeLift;for(let i=-6;i<7;i+=3)rect('#342318',x+i+18,y-7,1.6,h)}])
if(b[2]==8&&b[7])actor(list,[x,y-46],18,0,1,1,0,0)
if(b[2]==34)for(let m=0;m<3;m++)cube(x+16+m*8,y+19)
})
watchBorder(list)
if(s.caravan>s.day)caravanArt(list)
}
const gateLights={7:[[2,4],[25,1],.73],8:[[0,-2],[14,-5],.68],9:[[4,-7],[32,-9],.94],22:[[-11,-4],[11,-4],.72]}
function facade(b,a){
if(!b[2]&&s.build.length>45)cachedHouse(b);else building(b);doorstep(b)
let doorway=gateLights[b[2]],frame=window.LivingRemastered?.features(b)?.door;
if(doorway&&frame)doorway=[[frame[0]-4,frame[2]-4],[frame[1]+4,frame[3]-4],doorway[2]];
if(b[3]||!doorway)return
let [x,y]=xy(b)
for(let i=0;i<2;i++){
let [u,w]=doorway[i]
sconce(x+u,y+w,Math.abs(x+y)+2*i+2,a,i?1:-1,doorway[2])
}
}
function darkness(){if(s.world?.eclipse>s.day)return .95;
let f=(s.day+((clock+fraction())/8))%32/32;return Math.max(0,Math.sin((f-.43)*Math.PI*2))}
function lights(a=darkness()){atmosphere();
if(a>0){
g.save();g.setTransform(screenDensity(),0,0,screenDensity(),0,0);rect('rgba(8,16,56,'+a*.58+')',0,0,innerWidth,innerHeight);g.restore()
}
fireView()
for(let n of Object.keys(s.fire)){let [x,y]=xy(s.build[n]);for(let i=-1;i<=1;i++)liveFire(x+i*14,y-21+Math.abs(i)*9,2.3-Math.abs(i)*.7,i+6)}
for(let m=0;m<7;m++){let x=(t*43+150*m)%1100-550,y=-140-32*Math.sin(m+t*.6),w=5*Math.sin(t*8+m);limb(x-7,y+w,x,y,1.5,'#291e18');limb(x,y,x+7,y+w,1.5,'#291e18')}
}

const miniatures=new Map()
function buildingIcon(k){
if(!miniatures.has(k)){
let pad=document.createElement('canvas');pad.width=pad.height=96
if(!pad.toDataURL)return '<i>⌂</i>'
let prev=g,oldCtx=ctx
try{
g=ctx=pad.getContext('2d')
g.translate(48,k==3||k==40?54:k==9?79:72)
let scale=k==9?.53:k==4||k==8||k==22?.71:.81
g.scale(scale,scale)
if(k==56||k==57)g.scale(.65,.65);if(k==3)fieldArt([0,0,3,0,'',{p:46}])
else if(k==0)sprite(0)
else building([0,0,k])
miniatures.set(k,pad.toDataURL())
}finally{g=prev;ctx=oldCtx}
}
return '<img class="crest" alt="" src="'+miniatures.get(k)+'">'
}
function glyph(label,f){
let id=f.match(/^pick\((\d+)/)
if(id)return buildingIcon(+id[1])
if(/^v=|^music|^X=/.test(f))return ''
let icon=({'Gradnja':'⚒','Trgovina':'⚖','Dvor':'♛','Vojska':'⚔','Letopis':'📜','Zalihe':'📦','Nauka':'📚','Sačuvaj':'💾','Meni':'☰','Selo':'🏘','Hrana':'🌾','Sirovine':'⛏','Zanati':'⚙','Odbrana':'🛡','Kampanja':'⚑','Slobodna igra':'🗺','Učitaj igru':'📂','Nastavi':'▶','Nazad':'↩','Zatvori':'×'})[label]
if(!icon)icon=[[/Kupi/,'＋'],[/Prodaj/,'🪙'],[/Konj|Zaprega/,'🐎'],[/Ugasi/,'💧'],[/Daruj/,'🎁'],[/hleb/,'🍞'],[/zid/,'🧱'],[/Krompir/,'🥔'],[/Ovce/,'🐑'],[/Stoka/,'🐄'],[/posad|čete|Naseli/,'🛡'],[/Obnovi/,'⚒'],[/^Put/,'🛤'],[/Most/,'🌉'],[/jezero/,'🌊'],[/Nadogradi/,'⬆'],[/Pauz/,'Ⅱ'],[/Nastavi/,'▶'],[/prioritet|prednost/,'★'],[/Sruši|rušenje/,'✖'],[/Tržište/,'⚖'],[/magacina/,'📦'],[/Nosač/,'🎒'],[/Kolica/,'🛒'],[/study|Istraživanja/,'📖'],[/tax/,'🪙']].find(([re])=>re.test(label+' '+f))?.[1]||'◆'
return '<i aria-hidden="true" class="seal">'+icon+'</i>'
}
for(let img of [art,detail,rural,crafts,extraArt])img.addEventListener?.('load',()=>{miniatures.clear();if($('menu').hidden&&tab==0)ui()})

const wares='Ćumur|Ingot|Oklop|Luk i strele|Grnčarija|Burad|So|Dimljena hrana|Sveće|Lekovi|Nakit|Klesani kamen|Bilje'.split('|')
R.push(...wares);symbols.push(...'⚫ ⚒ 🛡 🏹 🏺 🛢 🧂 🍖 🕯 ⚕ 💍 ◈ 🌿'.split(' '))
const ateliers=[
['Ćumurana','Ćumurdžija',32,4,4,{0:3}],['Topionica','Topioničar',33,3,5,{7:3,6:1}],['Oklopnica','Oklopar',34,2,6,{33:2,11:1}],['Radionica lukova','Strelar',35,3,5,{0:2,33:1}],['Grnčarija','Grnčar',36,4,4,{15:3}],['Bačvarija','Bačvar',37,3,5,{14:3}],['Solana','Solar',38,4,6,{},'Slana voda · uz obalu'],['Pušnica','Dimničar',39,6,4,{24:2,0:1,38:1}],['Svećara','Svećar',40,4,4,{28:2}],['Apoteka','Travar',41,3,6,{44:3}],['Zlatara','Zlatar',42,1,7,{5:4}],['Klesarnica','Klesar',43,3,5,{1:4}],['Stanica zaprega','Kočijaš',null,0,0,{},'Omogućava tri dodatne zaprege'],['Biljna bašta','Berač',44,5,5,{}],['Katedrala','Episkop',null,0,0,{},'Prestonica · zadovoljstvo'],['Palata','Komornik',null,0,0,{},'Prestonica · veći prihod']]
for(let [a,[label,job,id,n,d,req,info]] of ateliers.entries()){
let k=42+a;N.push(label);jobs.push(job);cost.push(k>=56?[45,60]:[10+a%4*3,4+a%5*2]);duration.push(k>=56?24:7+a%5)
recipes.push(id==null?null:[id,n,d,req]);if(id!=null){output[k]=id;freight[id]=40+id}
desc.push(id==null?info:(info||fmt(req)||'Rad')+' → '+n+' '+R[id]+' · '+d+' dana'+(k==43?' · može i ćumur':k==49?' · može i riba':''))
}
bonusCodes.KRUNA=R.map((_,i)=>i)
groups.push(['Radionice',42,43,44,45,46,47,48,49],['Grad',50,51,52,53,54,55,56,57])
const tiers=['Zaseok','Selo','Varoš','Grad','Utvrđeni grad','Prestonica'],tier=()=>[19,49,99,199,399].filter(n=>pop()>n).length
let overlay=0,english=true;try{english=localStorage.ironLanguage!=='sr'}catch{};document.documentElement.lang=english?'en':'sr'
const realmData=()=>s.world??={fleet:0,walls:{},history:[],effects:[],trees:[],plus:0,minus:0}
function fleetBuy(){
let w=realmData()
if(s.vehicle!=2||w.fleet>=3*count(54)||pop()<=required)return say('Potrebna stanica, prva zaprega i slobodan stanovnik.')
if(price({30:1,14:10,5:12})){w.fleet++;workforce();ui()}}
const blizzard=()=>q()==3&&s.storm>0
let pose93=0
function face93(b){return b?.[20]||0}
function side93(b){
 let n=face93(b)
 return ((n&3)===1||(n&3)===2?-1:1)*(n&4?-1:1)
}
function lift93(b){return face93(b)&2?6:0}
function offset93(b,x,y){return point(b,side93(b)*x,y+lift93(b))}
function pad93(b){
 const q=face93(b)&3
 return [[28,21],[-28,21],[-32,-14],[32,-14]][q]
}
function approach93(b){
 if(!(face93(b)&2))return []
 let [x,y]=xy(b),d=pad93(b)[0]<0?-1:1
 return [[x+d*43,y+11],[x+d*56,y]]
}
function poseArt93(b,draw){
 if(!face93(b))return draw()
 let [x,y]=xy(b)
 g.save()
 try{g.translate(x,y+lift93(b));g.scale(side93(b),1);g.translate(-x,-y);draw()}
 finally{g.restore()}
}
function heading93(b){
 let [x,y]=xy(b),[u,w]=pad93(b),d=Math.sign(u),a=Math.sign(w)
 g.save();g.translate(x+d*41,y+a*21);g.scale(d,a)
 g.beginPath();g.moveTo(-10,-3);g.lineTo(-3,-5);g.lineTo(9,4.5);g.lineTo(-10,1);g.lineTo(-6,0);g.closePath()
 g.strokeStyle='#302013';g.lineWidth=1.6;g.stroke();g.fillStyle='#ffe294';g.fill();g.restore()
}
function spinPanel93(b){
 let n=b?face93(b):pose93
 return '<div><b>'+L('Prilaz','Approach')+' '+['↘','↙','↖','↗'][n&3]+'</b> '+(n&4?L('Ogledalo','Mirrored'):'')+
 B('↶ Shift + R','spin93(-1)')+B('↷ R','spin93(1)')+B('↔ F','spin93(0)')+'<small>Esc · '+L('Odustani','Cancel')+'</small></div>'
}
function spin93(step){
 if(tool>=3){
 if(tool===8&&hover&&s.world.walls[[hover.i,hover.j]])return buildWall(hover)
 if([3,4,5,9,10].includes(tool))return turnWall()
 return
 }
 let b=sel<0&&tab===7?s.build[selected]:null
 if(!b&&sel<0)return
 let n=b?face93(b):pose93
 n=step?((n&4)|((n+step+4)&3)):n^4
 if(b){
 b[20]=n;cachedRoads.clear();streetKey=''
 for(let lot of s.build)if(lot[12]?.path&&(lot===b||b===s.build[0])){
 let trip=lot[12],ratio=trip.age/Math.max(1,trip.len)
 trip.path=lane(s.build[0],lot);trip.len=Math.max(1,Math.ceil(routeSize(trip.path)/3.35));trip.age=Math.round(ratio*trip.len)
 }
 }else pose93=n
 ui()
}

let wallDir=0
function turnWall(){
wallDir^=1
ui();say('Pravac zida · '+(wallDir?'↗':'↘'))}
function buildWall(p){
let id=[p.i,p.j],w=realmData(),k=w.walls[id]
w.orientation??={};w.gates??={}
if(tool==6){delete w.walls[id];if(w.damage)delete w.damage[id];delete w.orientation[id];delete w.gates[id]}
else if(tool==8){
if(!k)return say('Klikni na postojeći segment.')
w.orientation[id]=w.orientation[id]?0:1
}else if(tool==7){
if(![3,4,9].includes(k))return say('Izaberi palisadu, drveni ili kameni zid.')
if(w.gates[id])return say('Ovde već postoji kapija.')
if(!owns(...id)||!price({0:4,1:2}))return
w.gates[id]=true
}else{
if(!owns(...id)||p.k=='river'||p.k=='wood'||p.peak||p.site||p.ore||s.build.some(b=>same(b,p))||k)return say('Izaberi slobodno polje.')
if(!price(({3:{0:4},4:{1:6},5:{0:1,1:2},9:{0:7},10:{0:2}})[tool]))return
w.walls[id]=tool;w.orientation[id]=wallDir}
cachedRoads.clear();streetKey='';ui()}
function gateSites(){
let w=s.world
let sites=Object.keys(w.gates||{}).filter(id=>w.gates[id]&&w.walls[id]).map(id=>xy(id.split(',').map(Number)))
if(s.wall>=129)sites.push([0,35])
return sites}
function gatesShut(){return !!(s.encounter||s.world.raid||s.world.bear||darkness()>.15)}
function soldiers(){return troops()+(s.patrol?1:0)}
function fortStrength(){return soldiers()+(count(76)&&garrisons().length?2:0)+wallPower()+gateSites().length*2}
function defensePanel(){
let w=s.world,n=gateSites().length
let h='<p>Kapije · '+n+' · '+(gatesShut()?'zatvorene':'otvorene')+'</p>Vojska '+soldiers()+' + zidovi '+wallPower()+' + kapije '+2*n+' = '+fortStrength()
for(let [a,name] of [[w.raid,'Razbojnici'],[w.bear,'Medved']])if(a?.until>s.day)h+='<p>'+name+' · kapija drži još '+(a.until-s.day)+' d.</p>'
return h}
function wallPower(){return (s.world.units||[]).reduce((a,n,i)=>a+n*(i+1),0)+ (s.wall>=129?3:0)+Object.values(s.world?.walls||{}).reduce((n,k)=>n+({3:1,4:3,5:2,9:2}[k]||0),0)}
function drawFort(x,y,k,dir,gate,preview=false){
g.save();g.translate(x,y);g.scale(dir?-1:1,1)
if(preview)g.globalAlpha=.64
if(k===10){
 for(let h of [4,10]){limb(-30,-15-h,30,15-h,3,'#553621');limb(-30,-16-h,30,14-h,1,'#d6a66b')}
 for(let u=-30;u<=30;u+=15){rect('#55341f',u-2,u*.5-14,4,15);rect('#a67342',u-2,u*.5-14,2,14);diamond('#e8c084',u,u*.5-14,2.5)}
 g.restore();return
}
for(let i=-30;i<30;i+=6){
if(gate&&i>=-12&&i<12)continue
let b=i*.5
if(k==5){oval('#253b38',i,b,10,6);oval('#437f85',i,b,8,4)}
else if(k==4){for(let j=0;j<5+(i%12==0);j++){rect('#433f3c',i,b-6*j-6,7,7);rect(j%2?'#948670':'#b3a890',i,b-6*j-6,6,5)}}
else{rect('#55331d',i,b-24,7,26);rect('#a16b3f',i+1,b-24,4,25)
if(k==3)poly('#cba06b',i,b-24,i+3,b-30,i+6,b-24)
else for(let h of [3,18,25])limb(i,b-h,i+6,b+3-h,3,'#6d4324')}
}
if(gate){
let h=gatesShut()?25:4
if(s.world.book120?.gate){for(let n=-9;n<10;n+=3)limb(n,n*.5,n+(h===4?19:0),n*.5+(h===4?10:-22),3,'#b57d44')}
for(let a=-10;a<=10;a+=4){let b=a*.5-26;rect('#39291f',a,b,2,h);poly('#292421',a,b+h,a+1,b+h+3,a+2,b+h)}
limb(-10,h-29,12,h-18,2,'#42362d')
for(let a of [-15,15]){let b=a*.5
rect('#37281d',a-5,b-40,11,42)
for(let j=0;j<7;j++)rect(k==4?'#b8a886':'#9e6034',a-4,b-39+j*6,9,k==4?5:6)
diamond('#dbbc89',a,b-40,7)}
limb(-17,-39,17,-22,8,'#432d1c');limb(-17,-41,17,-24,3,'#c49259')
oval('#e6b552',0,-31,3,3)}
g.restore()}
function newDay(){
if(s.day%80===60)s.snowStorms=0;if(q()===3&&s.storm)s.snowStorms=(s.snowStorms||0)+1
let w=realmData(),d=s.day,r=s.r,h=homes(),guards=garrisons()
if(d%5==0){w.history.push([pop(),w.plus,w.minus]);w.history=w.history.slice(-48);w.plus=w.minus=0}
if(d%10==0){
for(let [i,n] of [[36,2],[37,3],[42,8]])if(count(6)&&r[i]>0){r[i]--;grant(5,n)}
if(count(57))grant(5,6)
if(r[40]){r[40]--;s.mood=Math.min(100,s.mood+3)}
if(count(56))s.mood=Math.min(100,s.mood+5)
if(r[43]>=2&&r[1]<10){r[43]-=2;grant(1,3)}
if(r[39]&&food()<pop()){let a=Math.min(6,r[39]);r[39]-=a;grant(13,a)}

}
if(s.cool.ill>d&&r[41]){r[41]--;s.cool.ill=d;eventLog('Lekovi su zaustavili epidemiju.');workforce()}






w.nextSiege??=d+90+Math.floor(Math.random()*31)
if(banditsAllowed109()&&!w.raid&&d>=w.nextSiege&&d>=(s.banditRest||0)){
w.nextSiege=d+180+Math.floor(Math.random()*61)
let camp=tiles.find(p=>p.site=='camp')
if(camp){s.banditRest=d+60;w.raid={from:[camp.i,camp.j],end:d+7};eventLog('Razbojnici se približavaju zamku!')}}
if(w.bear&&(soldiers()||d>=w.bear.until||!gateSites().length)){delete w.bear;beginEvent(false,true)}
if(w.raid&&d>=w.raid.end){
let gate=Object.keys(w.gates||{}).find(id=>w.gates[id])
if(gate){w.damage??={};w.damage[gate]=(w.damage[gate]||0)+(w.raid.order==2?0:soldiers()?10:25)
if(w.damage[gate]>=100){delete w.gates[gate];delete w.walls[gate];delete w.damage[gate];cachedRoads.clear();streetKey='';eventLog('Razbojnici su probili kapiju.')}}
if(!soldiers()&&gateSites().length&&!w.raid.until){w.raid.until=d+3;eventLog('Kapija zadržava razbojnike tri dana.')}
if(soldiers()||!gateSites().length||d>=w.raid.until){
let supplies=realm120()
let protectedTown=soldiers()>0&&fortStrength()+(supplies.arrows>=5?2:0)+(supplies.gate?3:0)-(supplies.attack?2:0)+([0,2,0,3][w.raid.order||0])+2*(r[34]>0)+2*(r[35]>0)>=3
if(soldiers()&&supplies.arrows>=5)supplies.arrows-=5
if(protectedTown){if(guards.length>=3&&supplies.gate)supplies.repulsed=true;if(r[9]>0){r[9]--;supplies.broken=(supplies.broken||0)+1}if(count(84)){commons().prison++;w.nextSiege=Math.max(w.nextSiege||0,d+200)+30}for(let b of guards){b[13]??=Array(b[7]||1).fill(0);b[13]=b[13].map((n,i)=>n+2+i%2)}
for(let i of [34,35])if(r[i])r[i]--
eventLog('Straža je odbila razbojnike.')}
else{r[5]=Math.max(0,r[5]-(w.raid.order==2?5:10));r[13]=Math.max(0,r[13]-(w.raid.order==2?2:5));eventLog('Razbojnici su opljačkali zalihe.')}
delete w.raid}}
if(!s.learn[8]&&d%180==127){let b=s.build.find(b=>[12,13,14].includes(b[2])&&working(b)&&!exhausted(b))
if(b){b[14]=d+16;yard(b).left=Math.max(0,reserve(b)-8);eventLog('Zemljotres · zatrpan rudnik, popravka traje 16 dana.');workforce()}}
if(d%16==0&&q()!=3){
let p=tiles.find(p=>p.k=='grass'&&!p.site&&!p.peak&&!p.ore&&!p.vein&&!owns(p.i,p.j)&&!s.build.some(b=>same(b,p))&&!w.trees.some(a=>same(a,p))&&[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>tile(p.i+i,p.j+j)?.k=='wood'))
if(p)w.trees.push([p.i,p.j,d])}
for(let a of w.trees)if(d-a[2]==30)growWood(a)

}
function growWood(a){let p=tile(...a);if(p&&!s.build.some(b=>same(b,p))&&!s.world.walls[a.slice(0,2)]){p.k='wood';season=-1}}
function deliveryStep(){
let w=realmData()
for(let e of w.effects){e.age+=v;if(e.age>=e.len&&e.refund)e.refund.forEach((a,i)=>grant(i,a))}
w.effects=w.effects.filter(e=>e.age<e.len)
}
function deliver(b){
let e=b[12];if(!e)return false
if(!blizzard())e.age+=v
if(e.age<e.len)return true
b[12]=null;return false}
function warehouse(b){
return s.build.filter(a=>a[2]==34&&working(a)&&near(a,b)<near(s.build[0],b)&&near(a,b)<=4).sort((a,c)=>near(a,b)-near(c,b))[0]}
// 1.32: compose the original painted atlas sprites, not vector buildings.
function paintedLandmark132(k){
 if(!art.naturalWidth||!extraArt.naturalWidth||!town103.naturalWidth)return false;
 function tile(img,n,w,x,y){let u=n%4*img.width/4,v=Math.floor(n/4)*img.height/4,cell=img.width/4;g.drawImage(img,u+3,v+3,cell-6,cell-6,x-w/2,y-w,w,w)}
 function base(id,scale,x,y){g.save();g.translate(x,y);g.scale(scale,scale);sprite(id,'landmark132_'+k+'_'+id);g.restore()}
 if(k===22){base(8,.79,-19,-5);base(7,.69,12,0);}
 else if(k===55){tile(extraArt,3,79,-17,3);tile(town103,9,78,14,20);}
 else if(k===56){tile(extraArt,13,116,-17,8);tile(extraArt,12,91,18,21);}
 else if(k===57){base(9,.91,-10,-5);tile(town103,3,69,25,20);}
 else return false;
 return true;
}
function atelierArt(k){
if(k>=55&&k<=57&&paintedLandmark132(k))return true;
let n=k-42,color=['#853822','#275469','#7e2827','#476347','#a05624'][n%5]
if(k>=56){
for(let i of [-1,1]){block(31*i,0,17,70,true,color);flag(i*31,-77,color)}
block(0,12,35,86,true,'#414e60')
if(k==56){limb(0,-92,0,-125,4,'#e7c474');limb(-9,-115,9,-115,4,'#e7c474')}
}else if(k==55){
diamond('#604028',0,2,54)
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){let x=7*(i-j),y=3.5*(i+j);oval('#475a23',x,y,5,3);oval('#90ab49',x,y-3,3,4);oval(i%2?'#dbc2ee':'#ffdd80',x,y-7,2,2)}
}else{
extraBuilding([24,23,32,30,24,32,28,29,37,28,35,23,33][n])
if([42,43,49].includes(k)){rect('#543e30',-24,-70,10,42);rect('#b59773',-26,-71,14,4)}
}
rect('#462812',11,-30,3,40);rect('#392714',9,-29,28,3);rect('#d7b567',15,-25,21,20);rect(color,16,-24,19,18)
g.save();g.font='14px Georgia';g.fillStyle='#ffe4a4';g.textAlign='center';g.fillText(['♨','⚒','⛨','➶','⚱','◍','✧','♨','♙','✚','♦','◆','♞','☘','✝','♛'][n],25,-10);g.restore();return true}
function walkLine(path,f){
let n=Math.max(0,Math.min(path.length-1.001,f*(path.length-1))),i=Math.floor(n)
return mix(path[i],path[i+1],n-i)}
function pet(x,y,cat){
g.save();g.translate(x,y);let c=cat?'#48372d':'#ab6737'
if(cat)g.scale(.68,.68)
oval('#24140e50',0,1,9,2)
for(let i of [-5,-3,4,6])limb(i,-6,i+Math.sin(t*13+i)*2,0,1.6,c)
oval(c,0,-7,8,4);oval(c,6,-11,4,4);poly(c,4,-12,5,-17,8,-12);oval('#f8df96',8,-11,1,1);limb(-6,-7,-11,-13+Math.sin(t*10)*2,2,c);g.restore()}
function workDress(k){
return ({0:4,1:17,2:2,3:3,4:4,5:5,6:43,7:18,8:18,9:18,11:3,12:12,13:13,14:14,15:15,16:16,17:17,18:22,19:3,20:2,21:4,22:18,23:17,24:42,25:4,26:3,27:43,28:5,29:15,30:43,31:4,32:42,33:22,34:9,35:43,36:43,37:5,38:9,39:12,40:3,41:16,42:17,43:15,44:16,45:22,46:42,47:2,48:4,49:15,50:5,51:43,52:16,53:2,54:9,55:3,56:43,57:16})[k]??4}
function freeWalkers(){
let busy=s.runs.filter(j=>localRun(j)&&j.cart!==2).length+s.build.filter(b=>b[3]>0).length
return Math.max(0,pop()-required-reliefCount99()-busy-(s.cool.ill>s.day?2:0)-(s.surveyor?1:0)-(s.vehicle===2?1:0))}
function routeSize(path){
let total=0
for(let i=1;i<path.length;i++)total+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
return total}
function alongRoad(path,d){
for(let i=1;i<path.length;i++){
let a=path[i-1],b=path[i],l=Math.hypot(a[0]-b[0],a[1]-b[1])
if(l&&d<=l)return mix(a,b,d/l)
d-=l}
return path.at(-1)}
function catStep(){
let stops=s.build.filter(b=>!b[3]&&inside(b))
for(let b of stops)if(b[2]===0){
let key=Math.abs(b[0]*31+b[1]*17)
let a=b[15]??={from:b.slice(0,3),wait:key%9,dist:0,dir:1,visits:0}
if(a.wait>0){a.wait=Math.max(0,a.wait-v);continue}
if(!a.path){
let choices=stops.filter(p=>p[0]!=a.from[0]||p[1]!=a.from[1])
if(!choices.length)continue
let next=choices[(key+Math.floor(Math.random()*choices.length))%choices.length]
a.path=lane(a.from,next);if(a.path.blocked){a.path=null;a.wait=10;continue}
a.to=next.slice(0,3);a.len=routeSize(a.path);a.dist=0}
let before=alongRoad(a.path,a.dist)
a.dist=Math.min(a.len,a.dist+v*2.45)
let after=alongRoad(a.path,a.dist)
a.dir=Math.sign(after[0]-before[0])||a.dir
if(a.dist>=a.len){a.wait=7+Math.floor(Math.random()*15);a.from=a.to;a.path=null;a.visits++}
}}
function villageCat(list,b){
let a=b[15],seed=Math.abs(31*b[0]+17*b[1]),walking=!!a?.path
let d=walking?Math.min(a.len,a.dist+fraction()*2.45):0
let pos=walking?alongRoad(a.path,d):a?.from?.[2]==9&&!a.from[0]&&!a.from[1]?point(a.from,0,17):dock(a?.from||b)
let dir=walking?Math.sign(alongRoad(a.path,d+1)[0]-pos[0])||a.dir:a?.dir||1
yardCat(list,pos[0],pos[1]+3,seed,dir,d,walking)}
let towPose=null
function haulCart(list,path,f,bill,stopped=false,reverse=false,turn=0){
 if(!path?.length||path.blocked)return
 const len=streetLength(path),a=walkingPoint(path,f,reverse),r=10/Math.max(1,len)
 let l=walkingPoint(path,f-r).p,b=walkingPoint(path,f+r).p
 let H=Math.atan2(2*(b[1]-l[1]),b[0]-l[0])+Math.PI*(reverse?1:turn*turn*(3-2*turn))
 let d=reverse?len+a.d:a.d
 const phase=stopped?null:(d% (15*.75/.57))*Math.PI*.57/(7.5*.75)
 let [x,y]=a.p
 list.push([Math.max(y,y-12*Math.sin(H))+3,()=>drawTrolley(x,y,H,d,phase,bill)])
}
function drawTrolley(x,y,H,d,phase,bill){noteCrew97(x,y)
 const C=Math.cos(H),S=Math.sin(H),dir=C< -1e-6?-1:1
 const P=(u,v,h)=>[x+C*u-S*v,y+.5*(S*u+C*v)-h]
 const stroke=(p,q,w,c)=>limb(...p,...q,w,c)
 const face=(color,...pts)=>poly(color,...pts.flat())
 const bob=phase===null?0:.34*Math.cos(phase*2)+.15*Math.sin(phase)
 const grip=v=>P(-3.4,v,12.7-bob)
 const loaded=bill?.some(Boolean)
 function man(){
 towPose=[-dir*5,dir*5].map(v=>{let [u,w]=grip(v);return [(u-x)*dir/.75,(w-y)/.75]})
 try{townsman(x,y,42,dir,phase,0,'pull',0,S<-.35,phase===null?.14:loaded?.49:.31,H)}
 finally{towPose=null}
 }
 function wheel(side){
 let v=side*9,pt=(a,r)=>P(-25+r*Math.cos(a),v,7+r*Math.sin(a))
 let hub=P(-25,v,7)
 for(let i=0;i<8;i++)stroke(hub,pt(i*Math.PI/4-d/7,6),1.1,'#71401e')
 for(let [r,w,col] of [[6.2,2.7,'#30251e'],[6,1.45,'#ac703a'],[5.4,.45,'#e7bb77']]){
 g.beginPath()
 for(let i=0;i<=28;i++)g.lineTo(...pt(i*Math.PI/14,r))
 g.strokeStyle=col;g.lineWidth=w;g.stroke()
 }
 oval('#382419',...hub,1.9,1.9);oval('#ddb277',...hub,1,1)
 }
 function block(u,v,w,z,h,t,top,side,end){
 let A=u+Math.sign(S||1)*w,B=v+dir*z
 let p=(a,b,c)=>P(a,b,c-bob*.34)
 face(side,p(u-w,B,h),p(u+w,B,h),p(u+w,B,t),p(u-w,B,t))
 face(end,p(A,v-z,h),p(A,v+z,h),p(A,v+z,t),p(A,v-z,t))
 face(top,p(u-w,v-z,t),p(u+w,v-z,t),p(u+w,v+z,t),p(u-w,v+z,t))
 }
 oval('#21180652',...P(-25,0,0),14,6)
 if(S<0)man()
 wheel(-dir)
 for(let v of [-5,5]){
 let p=P(-23,v,8),q=grip(v)
 stroke(p,q,2.5,'#442717');stroke(p,[q[0],q[1]-.55],1,'#d19553')
 }
 block(-25,0,11,8,7,10,'#c78b4b','#66371e','#814723')
 for(let j=0;j<2;j++)block(-25,0,10.7,7.7,10+j*3,12.8+j*3,'#efc182','#9d582b','#753c1c')
 for(let i of [-34,-16])for(let v of [-7.9,7.9])stroke(P(i,v,9),P(i,v,16),1.55,'#493022')
 if(bill?.[0]){if(!window.LivingGoods?.drawIndex(3,...P(-25,0,17),25))for(let i=-1;i<=1;i++)block(-25,i*4,12,1.85,16,19,'#d79d52','#79421e','#eac389')}
 if(bill?.[1])for(let i of [-1,1]){let h=bill[0]?19:16;if(!window.LivingGoods?.drawIndex(1,...P(-25+i*4.6,0,h),13))block(-25+i*4.6,0,4.3,5,h,h+4,'#ccc5b5','#827f79','#595957')}
 if(bill?.[2])for(let i of [-1,1]){if(!window.LivingGoods?.drawIndex(0,...P(-25+i*4.6,0,16),11)){block(-25+i*4.6,0,4.4,5,16,22,'#e4b066','#ac733e','#92562b');stroke(P(-25+i*4.6,-5,22),P(-25+i*4.6,5,22),1.4,'#524137')}}
 wheel(dir)
 if(S>=0)man()
}
function yardCat(list,px,py,seed,dir,dist,walking){
let step=dist*Math.PI/5,bob=walking?Math.sin(step*2)*.42:0
list.push([py,()=>{
g.save();g.translate(px,py);g.scale(dir,1)
let fur=['#7a4930','#4b4546','#b56c35'][seed%3],dark='#362827',cream='#f1dbb0'
oval('#241b1644',0,0,8,1.6)
let tx=-5,ty=-5+bob
for(let i=1;i<=7;i++){let a=i/7,u=-5-4*Math.sin(a*2.15)+a*Math.sin(t*3+seed),v=-5+bob-7*a
limb(tx,ty,u,v,1.45,i>5?dark:fur);tx=u;ty=v}
for(let side of [-1,1]){
for(let front of [-1,1]){
let angle=step+(side<0?Math.PI:0)+(front>0?Math.PI*.77:0)
let cycle=(angle/(2*Math.PI))%1,dx=walking?(cycle<.5?2.5-10*cycle:-2.5+10*(cycle-.5)):side*.55
let lift=walking&&cycle>.5?1.55*Math.sin((cycle-.5)*Math.PI*2):0
let hip=front*3.5+side*.38,knee=hip+dx*.46-front*.85,foot=hip+dx,c=side<0?dark:fur
limb(hip,-5+bob,knee,-2.6-lift*.45,1.55,c);limb(knee,-2.6-lift*.45,foot,-.55-lift,1.15,c);oval(cream,foot+.3,-.45-lift,.88,.45)}
if(side<0){oval(fur,0,-5+bob,5.9,2.5);oval(cream,3.7,-4.65+bob,1.4,1.95)
for(let i=-3;i<=1;i+=2)limb(i,-7+bob,i+.5,-5.6+bob,.65,dark)}}
let h=-7+bob*.45+(walking?0:Math.sin(t*3)*.4)
for(let u of [3.4,6])poly(fur,u,h,u-.3,h-3.9,u+2,h-1.1)
oval(fur,5.4,h,2.75,2.25);oval(cream,7,h+.86,1.4,.86);oval(dark,8.3,h+.52,.42,.35)
oval('#e6db80',6.7,h-.52,.55,.62);oval('#191914',6.8,h-.52,.2,.53)
g.restore() }])}
function living(list){
let w=realmData(),level=tier(),age=(s.footsteps||0)+fraction(),guards=garrisons(),night=darkness(),houses=homes(),well=s.build.find(b=>b[2]==38&&working(b))||s.build.find(b=>b[2]==74&&working(b)),dest=s.build.filter(b=>[6,37].includes(b[2])&&working(b))
borough(list,level,houses);let travel=(a,b,f,k,load=0)=>walkActor(list,lane(a,b),f,k,load)
for(let e of w.effects){
let [x,y]=xy(e.b)
if(e.age<18)list.push([y,()=>{g.save();g.translate(x,y);g.scale(1,1-e.age/19);building([0,0,e.b[2]]);g.restore();for(let i=0;i<8;i++)oval('#e4ceaa77',x+Math.sin(i*8)*30,y-i-3,5+e.age*.3,6)}])
else haulCart(list,e.path,(e.age-18+fraction())/(e.len-18),e.refund||[0,1])}
for(let a of w.trees)if(s.day>=a[2]&&s.day-a[2]<30){let [x,y]=xy(a),f=(s.day-a[2]+1)/30;list.push([y,()=>{rect('#53321d',x,y-30*f,2,30*f);oval('#486735',x,y-29*f,13*f,23*f) }])}
for(let [id,k] of Object.entries(w.walls)){
let [x,y]=xy(id.split(',').map(Number))
let focus=hover&&id==[hover.i,hover.j].join()
list.push([y,()=>drawFort(x,y,k,!!w.orientation?.[id],w.gates?.[id]||focus&&tool==7&&[3,4,9].includes(k),focus&&tool==7)])
if(guards.length&&k==4)actor(list,[x,y-30],18,0,1,1,0,0)}
if(hover&&[3,4,5,9,10].includes(tool)&&!w.walls[[hover.i,hover.j]])list.push([hover.y,()=>drawFort(hover.x,hover.y,tool,wallDir,false,true)])
if(w.bear){let {x,y}=w.bear;list.push([y+22,()=>beast(0,x+Math.sin(t*2)*10,y+22,54,Math.cos(t*2)>0?1:-1,t*3,1)])}
if(w.raid){
let f=Math.min(1,1-(w.raid.end-s.day-(clock+fraction())/8)/7),p=mix(xy(w.raid.from),gateSites()[0]||[0,10],f)
for(let i=-1;i<2;i++)actor(list,[p[0]+i*12,p[1]+i*6],12,0,p[0]>0?-1:1)
for(let a of guards){let start=point(a,0,-52),j=t*3%1;limb(...mix(start,p,j),...mix(start,p,j+.035),1.6,'#f8d087')}}
if(guards.length>1)guards.forEach((b,i)=>{let to=guards[(i+1)%guards.length],path=lane(b,to),f=(age/(2*Math.max(100,streetLength(path)/3.6))+i*.38)%1;travel(f<.5?b:to,f<.5?to:b,f*2%1,18)})
let idle=freeWalkers();if(w.feast?.end>s.day&&houses.length){let a=houses[0]||s.build[0],b=s.build.find(b=>b[2]==(w.feast.kind===2?77:36))||s.build[0]
for(let i=0;i<5&&idle>0;i++,idle--){let f=((age+6*i)/Math.max(144,streetLength(lane(a,b))*.6))%1;travel(f<.5?a:b,f<.5?b:a,f*2%1,i%2?43:4)}}
if(level>=3){diamond('#ad9e86',0,34,40);oval('#695d4d',0,34,17,9);oval('#78bac5',0,33,15,7);for(let i=0;i<9;i++)oval('#cffaff',Math.sin(i)*i,32-18*Math.sin((t*3+i)%3.14),1,2)}
s.build.forEach((b,n)=>{
let [x,y]=xy(b),k=b[2];if(k==0&&!b[3]&&offMap(x,y,150))return;
if(b[12]){let e=b[12];haulCart(list,e.path,(e.age+(blizzard()?0:fraction()))/e.len,e.bill||cost[k],blizzard());return}
if(b[3]>0){list.push([y+22,()=>{let h=y-38+Math.sin(t*3)*26;limb(x+28,y+12,x+28,y-73,4,'#563214');limb(x+25,y-72,x+47,y-72,4,'#946039');oval('#55321b',x+44,y-71,5,5);limb(x+44,y-71,x+44,h,1,'#432918');loadGoods(40,x+44,h+10)}]);return}
if(b[3])return
if([42,43,49].includes(k)&&b[5]?.p&&active(b))list.push([y+5,()=>{for(let i=0;i<9;i++){let f=(t*.7+i/9)%1;oval('rgba(220,214,193,'+(.5-f*.5)+')',x-19+f*14,y-71-f*40,3+f*9,4+f*7)}}])
if(s.fire[n]&&well)for(let m=0;m<3;m++){let f=(age/32+m/3)%1;travel(f<.5?well:b,f<.5?b:well,f*2%1,9,f<.5?99:0)}
if(k==0||k==18){
let goal=(n%2||!dest.length)&&well?well:dest[n%dest.length]||well||s.build[0]
let f=(age/(2*Math.max(50,streetLength(lane(b,goal))/3.45))+n*.14)%1
if(!w.tick98&&k==0&&(!w.low||n%3==0)&&idle>0&&night<.3&&!s.storm&&!w.raid&&!s.encounter){idle--;goal=goal||s.build[0];travel(f<.5?b:goal,f<.5?goal:b,f*2%1,43,f>=.5&&goal==well?99:0)}
let playChild=k==0&&night<.38&&idle>0&&!s.storm&&!w.raid&&!s.encounter;if(playChild)idle--;if(offMap(x,y,160))return;if(k==0&&(!w.low||n%4==0))villageCat(list,b);list.push([y+24,()=>{if(k==18&&((!b[5]?.tour95||absent98(b)&&!staff98.get(b)?.mind98?.trip?.dog)||!working(b)||s.cool.revolt>s.day))hound(x+24,y+19,1,null)
if(playChild&&!w.low){
 let chase=t*2.6+n,side=Math.cos(chase)>0?1:-1
 yardHen(x+Math.sin(chase+.38)*23,y+22,n,2)
 g.save();g.translate(x+Math.sin(t*2.6+n)*19,y+24-Math.abs(Math.abs(Math.cos(t*2.6+n)))*1.2);g.scale(.63,.63);townsman(0,0,4,Math.cos(t*2.6+n)<0?-1:1,strideAngle((19+19*Math.sin(t*2.6+n))/.63,4,0));g.restore()}
if(level>=1&&k==0&&!w.low)for(let i=0;i<8;i++){rect('#c99e67',x-42+i*4,y+7+i*1.8,2,9);oval(i%2?'#e8ac43':'#84963b',x-39+i*4,y+6+i*1.8,2,2)}
if(k==0&&!w.low){let f=(t*.13+n*.34)%1,u=x+Math.max(0,.6-f)*110,v=y-58-Math.max(0,.6-f)*90;for(let i of [-1,1])limb(u,v,u+i*5,v-(f<.6?Math.sin(t*18)*4:2),1.6,'#343133')}}])}

})
for(let p of tiles){
let {x,y}=p
if(overlay==1&&p.ore){diamond('#fac850aa',x,y,42);g.save();g.font='bold 15px Georgia';g.fillStyle='#311e10';g.fillText(localText(N[p.ore]),x-33,y);g.restore()}
if(p.k=='wood'&&q()==2){let f=(t*.43+p.i+50)%1;oval('#e49d39',x+20*Math.sin(t*3+y),y-53+53*f,3,1)}
if(!w.low&&p.k=='river'&&q()!=3&&!offMap(x,y)){
for(let i=0;i<6;i++)oval('#b8f4ff44',x+Math.sin(i*3+t)*9,y+3*i-9,14-i,1)
if(!p.lake&&p.j%6==0)for(let i=0;i<16;i++){let a=(t*2+i*.23)%1;limb(x-19+i*2,y-15+a*12,x-16+i*2,y-8+a*12,2,'#e0fcff9a');oval('#dbfafa88',x-15+i*2,y+5,a*4,2)}
}}
for(let j of s.runs){
let path=j.route
if(overlay==2)for(let i=1;i<path.length;i++)limb(...path[i-1],...path[i],3,j.cart==2?'#f7b347':'#95edcf')
if(q()==3)for(let i=0;i<14;i++){let p=walkLine(path,Math.min(1,j.age/j.len)*i/14);oval('#68595055',p[0]+i%2*4,p[1],j.cart?5:2,1.4)}
}
}
function atmosphere(){if(s.world.low)return;
g.save();g.setTransform(screenDensity(),0,0,screenDensity(),0,0)
if((s.day+2)%32<4)for(let i=0;i<12;i++)oval('#eef8ff13',(t*25+i*171)%(innerWidth+500)-250,i*93%innerHeight,310,55)
if((s.storm&&q()!=3&&t%7<.16)||(s.world.bolt==s.day&&clock<2)){rect('#ffffff65',0,0,innerWidth,innerHeight);poly('#fff',420,0,375,88,400,85,369,161,413,75,388,78,426,0)}
g.restore()}
function borough(list,level,houses){
if(level>=4){
for(let m of [-1,1])list.push([10,()=>{block(61*m,8,10,40,true,'#554038');flag(61*m,-47,'#99372c')}])
if(!s.wall)for(let m of [-1,1])list.push([24,()=>{for(let i=1;i<9;i++){let x=m*(10+i*6),y=38-i*3;rect('#635a50',x,y-16,7,17);for(let u=0;u<4;u++)rect(i%2?'#a29880':'#c5bda7',x,y-4-u*4,6,3)}}])
}
if(level>=5){
list.push([-30,()=>{for(let i of [-1,1]){block(i*26,-29,15,84,true,'#424769');flag(26*i,-122,'#ba7924')}}])}
if(level>=3&&!s.world.low)for(let b of houses){if(offMap(...xy(b)))continue;
let [x,y]=xy(b)
list.push([y+24,()=>{for(let i=0;i<7;i++){rect('#67331a',x+7,y+2,2,18);rect('#67331a',x+34,y+2,2,18);let u=x+6+4*i;poly(i%2?'#bb4530':'#ffe4a1',u,y-5,u+4,y-5,u+5,y+3,u+1,y+3)}
rect('#74411e',x+7,y+12,29,8);for(let j=0;j<10;j++)oval(j%2?'#bc622f':'#b6a331',x+10+j*2.5,y+10+Math.sin(j)*2,2,2) }])}
if(s.cool.wolves>s.day){
let b=s.build.find(a=>a[2]==11&&a[5]?.mode)
if(b){let [x,y]=xy(b);for(let i of [0,1])list.push([y+27,()=>{g.save();g.translate(x-40+Math.sin(t+i)*20,y+17+9*i);g.scale(1.25,1.25);pet(0,0,false);oval('#6f7068',-2,-8,8,4);poly('#585754',4,-13,6,-18,8,-14,13,-11,6,-10);g.restore() }])}}
}
function person(b,i=0){let n=Math.abs(37*b[0]+13*b[1]+b[2]+7*i)
return ['Vid','Jovan','Mira','Vuk','Zora','Petar','Danica','Ognjen','Vera','Toma','Sava','Jana'][n%12]+' · '+(18+(n*7%32)+year())}
function identity(b){let citizen=peopleRoll().find(p=>p.id==b[5]?.resident&&p.job);
let k=b[2],max=b[3]>0?duration[k]*8:(recipes[k-23]?.[2]||4)*8,a=b[3]>0?max-b[3]:b[5]?.p||0
return '<canvas id="face" width="60" height="60" style="width:60px;height:60px;float:left;margin-right:9px;background:#332b24;border:1px solid #b48d4c"></canvas><b>'+(citizen?citizen.name+' · '+(year()-citizen.born)+' · XP '+(citizen.xp||0):person(b))+'</b><br>'+(waiting.has(b)?'Čeka radnika':b[3]>0?'Graditelj':jobs[k])+'<br><small>'+(b[12]?'Dostava materijala':b[14]>s.day?'Popravka · '+(b[14]-s.day):b[4]||'')+'</small><div style="clear:both"></div>'+(b[3]>0||k in output?'<progress style="width:100%" max="'+max+'" value="'+Math.min(a,max)+'"></progress>':'')+(k==34?'Lokalne isporuke · '+(b[5]?.handled||0):'')+(k==54?B('Dodaj zapregu','fleetBuy()'):'')}
function portraitPlus(){let p=$('face'),b=s.build[selected];if(!p||!b)return
if(peopleSheets[0].naturalWidth){
 p.width=p.height=180
 let a=p.getContext('2d'),f=a.createRadialGradient(70,62,5,92,105,142)
 f.addColorStop(0,'#b2905b');f.addColorStop(1,'#191a14');a.fillStyle=f;a.fillRect(0,0,180,180)
 bust(a,suit(b[3]>0?42:workDress(b[2])),false,-21,4,215,215)
 a.strokeStyle='#c69853';a.lineWidth=3;a.strokeRect(2,2,176,176);return}
let x=g,y=ctx;try{g=ctx=p.getContext('2d');g.scale(2.3,2.3);townsman(13,33,b[3]>0?42:workDress(b[2]),1,null)}finally{g=x;ctx=y}}
function fortMenu(){
return '<hr id="forts"><b>Utvrđenja</b>'+defensePanel()+['Palisada · 4 drveta','Kameni zid · 6 kamena','Šanac · 1 drvo, 2 kamena','Ukloni segment','Kapija · 4 drveta, 2 kamena',L('Rotiraj postojeći segment','Rotate existing segment'),'Drveni zid · 7 drveta',L('Ograda · 2 drveta','Fence · 2 wood')].map((a,i)=>B(a,'sel=-1;tool='+(i+3)+';ui()',tool==i+3?'on':'')).join('')+B('Pravac '+(wallDir?'↗':'↘')+' · R / F','turnWall()')+'<small>Kapija se ugrađuje klikom na zid. Esc za kraj.</small>'+garrisons().map(b=>Array.from({length:b[7]},(_,i)=>{let n=b[13]?.[i]||0;return '<p>'+person(b,i)+' · '+(n>=10?'Vitez':n>=4?'Veteran':'Regrut')+' · '+n+' XP</p>'}).join('')).join('')}
function chart(i,color){
let d=s.world.history.map(a=>a[i]),max=Math.max(...d,1)
return '<div style="display:flex;justify-content:space-between"><small>'+['Stanovnici','Priliv robe','Utrošak'][i]+'</small><b>'+ (d.at(-1)??'–')+'</b></div><svg viewBox="0 0 200 37" style="width:100%;background:#101b20"><polyline fill="none" stroke="'+color+'" stroke-width="2" points="'+d.map((a,i)=>[1+198*i/Math.max(d.length-1,1),35-32*a/max]).join(' ')+'"/>'+d.map((a,i)=>'<circle fill="'+color+'" r="1.7" cx="'+(1+198*i/Math.max(d.length-1,1))+'" cy="'+(35-32*a/max)+'"><title>'+a+'</title></circle>').join('')+'</svg>'}
function admin(){
let w=s.world
return '<h2>⚜ '+rankName()+'</h2>'+B('SR / EN','toggleLanguage();ui()')+B('Unesi kod','enterCode()')+'<hr><b>Mapa</b>'+['Pejzaž','Otkrivene rude','Aktivne rute'].map((a,i)=>B(a,'overlay='+i+';ui()',overlay==i?'on':'')).join('')+'<hr><b>Zaprege · '+(s.vehicle==2?1+Math.min(w.fleet,count(54)*3):0)+'</b><p>'+(blizzard()?'Mećava · prevoz stoji':'Stanice · '+count(54))+'</p>'+B('Konj + 10 dasaka + 12 zlata','fleetBuy()')+'<small>Prvu zapregu kupi u Zalihama. Svaka stanica podržava još tri.</small><hr><b>Pregled · svakih 5 dana</b>'+['#ffd583','#88ceb3','#e38e71'].map((a,i)=>chart(i,a)).join('')+'<hr>'+B('Auto · '+(w.auto===false?'OFF':'ON'),'s.world.auto=s.world.auto===false;ui()')+B('Učitaj auto','restoreAuto()')+B('Izvezi partiju','exportGame()')+B('Uvezi partiju','fileGame()')+'<hr><small>Tržnica prodaje grnčariju, burad i nakit svakih 10 dana. Lekovi zaustavljaju epidemiju. Dimljena hrana služi kao rezerva.</small>'}
function exportGame(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));a.download='Iron_Crown_'+s.day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
function restoreAuto(){try{restoreState(localStorage.crownAuto)}catch{say('Nema automatske partije.')}}
function fileGame(){let a=document.createElement('input');a.type='file';a.accept='.json';a.onchange=async()=>{if(a.files[0])restoreState(await a.files[0].text())};a.click()}
function restoreState(raw){
let old=s
try{if(!raw||raw.length>8000000)throw Error();let a=JSON.parse(raw,(k,v)=>{if(['__proto__','constructor','prototype'].includes(k)||/[<>]/.test(k)||typeof v=='string'&&/<(?!br\s*\/?>)/i.test(v))throw Error();return v})
if(!Array.isArray(a?.build)||a.build[0]?.[2]!=9||!Array.isArray(a.r)||!a.r.every(Number.isFinite)||!Number.isInteger(a.day)||![13,17,21].includes(a.size)||!a.build.every(b=>Array.isArray(b)&&b.slice(0,3).every(Number.isInteger)&&N[b[2]]&&Math.max(Math.abs(b[0]),Math.abs(b[1]))<=a.size))throw Error()
if(a.build.length>(2*a.size+1)**2||a.r.length>R.length||a.r.length<14||!Array.isArray(a.runs)||a.runs.some(j=>!a.build[j.n]||!Array.isArray(j.route)||j.route.length<2)||Object.keys(a.fire||{}).some(i=>!a.build[i])||a.world&&(!Array.isArray(a.world.history)||!Array.isArray(a.world.effects)||!Array.isArray(a.world.trees)||!a.world.walls))throw Error()
s=a;clock=0;setup();$('menu').hidden=true;syncScore();v=1;openTab(0);say('Partija učitana.')}
catch{if(s!==old){s=old;s.r=s.r.real||s.r;setup()}say('Partija nije učitana. Proveri datoteku.')}}
const dict={'Gradnja':'Build','Trgovina':'Trade','Dvor':'Court','Vojska':'Army','Letopis':'Chronicle','Zalihe':'Stock','Nauka':'Science','Sačuvaj':'Save','Meni':'Menu','Kampanja':'Campaign','Slobodna igra':'Free play','Nastavi':'Continue','Učitaj igru':'Load game','Težina':'Difficulty','Veličina mape':'Map size','ŽELEZNA DOLINA':'IRON VALLEY','Radionice':'Workshops','Sirovine':'Materials','Zanati':'Crafts','Odbrana':'Defense','Mapa':'Map','Aktivne rute':'Active routes','Otkrivene rude':'Known deposits','Pejzaž':'Landscape','Izvezi partiju':'Export save','Uvezi partiju':'Import save','Učitaj auto':'Load autosave','Unesi kod':'Enter code','Stanovnici':'Population','Priliv robe':'Goods received','Utrošak':'Consumption','Zaprege':'Wagons','Stanice':'Stations','Hrana':'Food','dana':'days','Nosači':'Porters','Sa teretom':'Loaded','Dan':'Day','Stanovništvo':'Population','Zadovoljstvo':'Happiness','Porez':'Tax','Klikni na polje':'Select a tile','Pregled · svakih 5 dana':'Overview · 5 day intervals'}
function words(keys,values){values.split('|').forEach((x,i)=>{if(keys[i])dict[keys[i]]=x})}
words(tiers,'Hamlet|Village|Town|City|Fortified city|Capital')
words(N,'House|Wood yard|Quarry|Field|Mill|Bakery|Market|Barracks|Tower|Castle||Farm|Coal mine|Gold mine|Iron mine|Smithy|Weaponsmith|Woodcutter|Hunter|Fisher|Tannery|Tailor|Guardhouse|Sawmill|Brickworks|Brewery|Vineyard|Winery|Dairy|Butcher|Weaver|Apiary|Carpenter|Stable|Warehouse|Library|Church|Inn|Well|Clay pit|Barley field|Toolmaker|Charcoal kiln|Smelter|Armourer|Bowyer|Pottery|Cooper|Saltworks|Smokehouse|Chandler|Apothecary|Jeweller|Stonemason|Wagon station|Herb garden|Cathedral|Palace')
words(R,'Wood|Stone|Grain|Flour|Bread|Gold|Coal|Ore|Iron|Equipment|Hides|Leather|Clothes|Food|Boards|Clay|Bricks|Barley|Beer|Grapes|Wine|Milk|Cheese|Cattle|Meat|Wool|Cloth|Honey|Wax|Furniture|Horses|Tools|Charcoal|Ingot|Armour|Bow and arrows|Pottery|Barrels|Salt|Smoked food|Candles|Medicine|Jewellery|Cut stone|Herbs')
words(jobs,'Householder|Woodworker|Stonecutter|Farmer|Miller|Baker|Merchant|Recruit|Guard|Guardsman|Guard|Farmer|Miner|Miner|Miner|Smith|Weaponsmith|Lumberjack|Hunter|Fisher|Tanner|Tailor|Guard|Sawyer|Brickmaker|Brewer|Vintner|Winemaker|Dairyman|Butcher|Weaver|Beekeeper|Carpenter|Groom|Storekeeper|Scribe|Priest|Innkeeper|Water carrier|Digger|Farmer|Toolsmith|Charcoal burner|Smelter|Armourer|Fletcher|Potter|Cooper|Salt worker|Smoker|Chandler|Herbalist|Jeweller|Mason|Driver|Gatherer|Bishop|Chamberlain')
Object.assign(dict,{'Nazad':'Back','Sruši objekat':'Demolish building','Pauziraj rad':'Pause work','Nastavi rad':'Resume work','Daj prednost radniku':'Prioritize worker','Povuci posadu':'Withdraw garrison','Upravljaj posadom':'Manage garrison','Potvrdi rušenje':'Confirm demolition','Odustani':'Cancel','Obnovi':'Rebuild','Radovi':'Construction','Potrebno':'Required','Slobodno':'Free','Kupi':'Buy','Prodaj':'Sell','Kameni zid':'Stone wall','Palisada':'Palisade','Šanac':'Moat','Put':'Road','Most':'Bridge','Ukloni segment':'Remove segment','Nadogradi':'Upgrade','Naseli':'Garrison','Koliba':'Hut','Zatvoreno':'Closed','Rude':'Ores','Zima':'Winter','Proleće':'Spring','Leto':'Summer','Jesen':'Autumn','Krompir':'Potatoes','Ovce':'Sheep','Goveda':'Cattle','Polje':'Tile','Dostava materijala':'Materials on the way','Istraživanja':'Research','Utvrđenja':'Fortifications','Gradnja utvrđenja':'Build fortifications','Uprava':'Administration','Izgradi':'Build','stražarnicu':'guardhouse','Obuči':'Train','Domet':'Range','Tržište':'Market','Zadovoljstvo':'Happiness','Objekat':'Building','Primeni':'Apply','Stanje magacina':'Storage','Tržnica prodaje grnčariju, burad i nakit svakih 10 dana':'Markets sell pottery, barrels and jewellery every 10 days','Lekovi zaustavljaju epidemiju':'Medicine stops epidemics','Dimljena hrana služi kao rezerva':'Smoked food is held in reserve','Slana voda':'Salt water','Prvu zapregu kupi u Zalihama':'Buy your first wagon in Stock','Svaka stanica podržava još tri':'Each station supports three more'})
Object.assign(dict,{'Luka':'Harbour','Reka':'River','Cehovi':'Guilds','Pristanište':'Docks','Teret':'Cargo','Uzvodno':'Upstream','Nizvodno':'Downstream','Ulov':'Catch','Prihod':'Revenue','Trgovački':'Merchant','Ribarski':'Fishing','Strani trgovac':'Foreign merchant','Na vezu':'Moored','Na reci':'Fishing','Povratak':'Returning','Pronađi obalu':'Find riverbank','Izgradi luku':'Build harbour','Knjige':'Books','Staklo':'Glass','Škola':'School','Bolnica':'Hospital','Univerzitet':'University','Kovnica':'Mint','Voćnjak':'Orchard','Papirnica':'Paper mill','Peščara':'Sand pit','Skriptorijum':'Scriptorium','Staklara':'Glassworks'})
Object.assign(dict,{"Izgradi vetrenja\u010du i pekaru. Sakupi 30 jedinica hrane.": "Build a windmill and bakery. Gather 30 food.", "vetrenja\u010du": "windmill", "pekaru": "bakery", "tr\u017enicu": "market", "Prika\u017ei jezero": "Show lake", "Za\u0161titni zid": "Curtain wall", "Oko zamka": "Around the castle", "odbrane": "defence", "Prvo naselje": "First settlement", "Zlatna granica": "Golden border", "po\u010detnih polja": "starting tiles", "Ku\u0107e": "Houses", "kamena": "stone", "drveta": "wood", "zlata": "gold", "dasaka": "boards", "nizak": "low", "srednji": "medium", "visok": "high", "Doseljavanje od": "Immigration from", "Ispod": "Below", "stanovnici odlaze": "residents leave", "preti pobuna": "risk of rebellion", "Obezbedi raznovrsnu hranu, bunar, ode\u0107u, posade, crkvu i pi\u0107e u gostionici.": "Provide varied food, water, clothing, guards, a church and drinks at the inn.", "Sever": "North", "Od 60 poena dobija\u0161 saveznika.": "An alliance requires 60 points.", "Daruj": "Gift", "Tra\u017ei": "Request", "hlebova": "loaves", "Savez": "Alliance", "na \u010detiri dana": "every four days", "Posade": "Garrisons", "Konjica": "Cavalry", "konj": "horse", "polja": "tiles", "slobodnih \u010deta": "reserve companies", "U posadama": "Stationed", "kasarnu za obuku \u010deta": "barracks to train troops", "Posada \u0161iri granicu.": "Garrisons expand the realm.", "Povla\u010denjem se gubi nepovezana teritorija i vra\u0107aju se njene posade.": "Withdrawal releases disconnected land and recalls its troops.", "ima stalnu stra\u017eu": "has a permanent guard", "novih posada je": "of new garrisons is", "za": "for", "kulu": "tower", "ili": "or", "uz zlatnu granicu": "along the golden border", "Popunjene posade": "Full garrisons", "Jedna posada tera medveda, dve ga love. Tri posade odbijaju zmaja. Stalna stra\u017ea prestonice se ne ra\u010duna.": "One garrison repels a bear, two hunt it. Three repel a dragon. The capital guard is excluded.", "Kapije": "Gates", "otvorene": "open", "zatvorene": "closed", "zidovi": "walls", "Kapija": "Gate", "Rotiraj postoje\u0107i segment": "Rotate existing segment", "Drveni zid": "Wooden wall", "Pravac": "Direction", "Kapija se ugra\u0111uje klikom na zid. Esc za kraj.": "Click a wall to install a gate. Esc to finish.", "Obuka specijalista": "Specialist training", "Kopljanik": "Spearman", "Strelac": "Archer", "Ma\u010devalac": "Swordsman", "Samostrelac": "Crossbowman", "Vitez": "Knight", "Izvi\u0111a\u010d": "Scout", "luk": "bow", "Svaki zavr\u0161en objekat koristi jednog stanovnika.": "Each completed building employs one resident.", "prima pet stanovnika, pa ostaju \u010detiri za druge poslove.": "houses five residents, leaving four for other work.", "u zamku": "in castle", "Ostala": "Other", "Isporuke": "Deliveries", "Se\u010da": "Logging", "Zlatna linija ozna\u010dava granicu. Samo se\u010da i lov mogu pre\u0107i granicu.": "The gold line marks your border. Only hunters and woodcutters may cross.", "tra\u017ei \u010distinu uz \u0161umu, a": "needs a forest clearing and", "nalazi\u0161te kamena": "a stone deposit", "stanovnika": "residents", "sazreva": "matures in", "\u017eetva traje": "harvest takes", "Zimi i tokom nevremena rad miruje.": "Winter and storms halt work.", "Potro\u0161nja se ra\u010duna na": "Consumption is calculated every", "Potro\u0161nja je": "Consumption is", "jedinica hrane": "food units", "Udvostru\u010duje proizvodnju drveta": "doubles wood production", "bonus se ne sabira": "bonus does not stack", "Knjiga robe": "Goods ledger", "Riba u zalihama hrane": "Fish in food stores", "i mape": "and maps", "Kapacitet po robi": "Capacity per item", "Prevoz": "Transport", "tereta": "loads", "Zaprega slu\u017ei za puteve od 3 polja i du\u017ee. Bli\u017ee objekte opslu\u017euju nosa\u010di ili kolica.": "Wagons travel at least three tiles. Porters and carts handle shorter routes.", "Nosa\u010d": "Porter", "Kolica": "Handcart", "Zaprega": "Wagon", "biblioteku": "library", "Putevi": "Roads", "zemljani": "dirt", "Navodnjavanje": "Irrigation", "\u017eita po \u017eetvi, za\u0161tita od su\u0161e": "grain per harvest, drought protection", "Utabani putevi i platneni ogrta\u010di": "Packed roads and linen cloaks", "Potrebna je aktivna biblioteka.": "An active library is required.", "Zidarstvo": "Masonry", "Kamene ku\u0107e i mostovi": "Stone houses and bridges", "Kamena kaldrma": "Cobblestones", "Metalurgija": "Metallurgy", "Dvostruko vi\u0161e gvo\u017e\u0111a": "Double iron", "Metalni oklopi, sekire i \u0161titovi": "Metal armour, axes and shields", "Bolji alati": "Better tools", "i br\u017ea gradnja": "and faster construction", "Samostreli, helebarde, alat za pojasom": "Crossbows, halberds and tool belts", "Graditeljstvo": "Architecture", "Gradske ku\u0107e i utvr\u0111ivanje": "Townhouses and fortifications", "Poplo\u010dani drumovi sa svetlim ivicama": "Paved roads with pale borders", "Plodored": "Crop rotation", "Dodatni prinosi je\u010dma i gro\u017e\u0111a": "More barley and grapes", "Vezene tunike i trake": "Embroidered tunics and ribbons", "Dubinsko rudarstvo": "Deep mining", "Produbljivanje kamenoloma i rudnika zlata, uglja i gvo\u017e\u0111a": "Deepen quarries and gold, coal and iron mines", "Rudarske lampe i oja\u010dani \u0161lemovi": "Mining lamps and reinforced helmets", "Gvozdeni plug": "Iron plough", "\u017eita": "grain", "Potporne grede": "Support beams", "Za\u0161tita rudnika od potresa": "Earthquake protection for mines", "Dizalice": "Cranes", "Br\u017ea gradnja": "Faster construction", "Higijena": "Hygiene", "Kra\u0107e epidemije": "Shorter epidemics", "\u010celi\u010dni oklopi": "Steel armour", "Ja\u010de jedinice": "Stronger units", "Potkovice": "Horseshoes", "Br\u017ee zaprege": "Faster wagons", "Jedrenjaci": "Sailing ships", "Br\u017ea plovidba i ve\u0107i ulov": "Faster sailing and larger catches", "Navigacija": "Navigation", "zlata po jedinici izvoza": "gold per export unit", "Pismenost": "Literacy", "Vi\u0161e knjiga": "More books", "Arhiva": "Archive", "U\u010ditaj": "Load", "Prethodna automatska kopija": "Previous autosave", "Smanji detalje": "Reduce detail", "Pove\u0107aj detalje": "Increase detail", "Isklj": "Off", "Uklj": "On", "god": "years", "Dom": "Home", "Penzija": "Retired", "Slobodan": "Available", "na": "per", "i": "and", "u": "in", "Medved je oti\u0161ao bez \u0161tete.": "The bear left without causing damage.", "Medved je uni\u0161tio ku\u0107u.": "The bear destroyed a house.", "Zmaj je uni\u0161tio objekata": "Buildings destroyed by dragon", "Strelci su oterali zmaja.": "Archers drove off the dragon.", "Medved je ubijen. Dobijeno je 15 hrane i 3 sirove ko\u017ee.": "Bear slain. Gained 15 food and 3 hides.", "Posada je oterala medveda.": "The garrison drove off the bear.", "Zmaj nad selom": "Dragon over the village", "Medved je u\u0161ao u selo": "Bear in the village", "Uklju\u010di detalje": "Enable detail", "Izaberi": "Choose", "planinu u kraljevstvu": "mountain within the realm", "obnavlja": "replenishes", "po \u017eetvi": "per harvest", "radnih": "working", "bra\u0161na": "flour", "Otvara trgovinu": "Enables trade", "Obuka \u010deta": "Company training", "\u010dete": "companies", "\u010deta": "company", "uglja": "coal", "gvo\u017e\u0111a": "iron", "komplet opreme": "equipment kit", "uz \u0161umu": "near forest", "Lov": "Hunt", "jelen": "deer", "vepar": "boar", "hrane": "food", "Uz jezero": "Near a lake", "reku": "river", "sirove ko\u017ee": "hides", "\u0161tavljene ko\u017ee": "leather", "Rad": "Work", "voska": "wax", "Jabuke": "Apples", "Jabukova\u010da": "Cider", "Presa": "Press", "Ov\u010darnik": "Sheepfold", "Predionica": "Spinnery", "Predivo": "Yarn", "Bojad\u017einica": "Dyehouse", "Bojena tkanina": "Dyed cloth", "Kroja\u010dki ceh": "Tailors' guild", "Sve\u010dana ode\u0107a": "Formal attire", "Pesak": "Sand", "Papir": "Paper", "Novac": "Coins", "uz vodu": "by water", "Ubla\u017eava epidemije": "Reduces epidemics", "Ubrzava u\u010denje": "Speeds learning", "Ubrzava": "Accelerates", "uz \u0161kolu": "with a school", "Prevuci mapu \u00b7 zumiraj to\u010dki\u0107em \u00b7 Esc otkazuje gradnju \u00b7 razmak pauzira.": "Drag to pan \u00b7 scroll to zoom \u00b7 Esc cancels construction \u00b7 Space pauses.", "Re\u010dna obala": "Riverbank", "brodogradili\u0161te": "shipyard", "ve\u0107i prihod": "higher income", "Omogu\u0107ava tri dodatne zaprege": "Supports three extra wagons", "mo\u017ee i": "also accepts", "riba": "fish", "uz obalu": "on shore", "Podsti\u010de": "Boosts", "Tro\u0161i": "Consumes", "Smanjuje po\u017eare i bolesti": "Reduces fires and disease", "ko\u017ea": "hide", "Luka ne radi": "Harbour inactive", "Me\u0107ava \u00b7 plovidba miruje": "Blizzard \u00b7 sailing suspended", "Svi vezovi su zauzeti": "All berths occupied", "Trgovac sti\u017ee za": "Merchant due in", "Magacin pun": "Warehouse full", "Prodaja": "Selling", "Nastavi ribolov": "Resume fishing", "Odmor posle ulova": "Rest after catch", "Nema slobodne obale": "No available riverbank", "Gradnja luke \u00b7 klikni na zeleno polje": "Harbour \u00b7 click a green tile", "Pro\u0161iri granicu do reke pomo\u0107u naseljene kule": "Extend your border to the river with a manned tower", "Konj": "Horse", "I": "I", "Mirno": "Peaceful", "Uobi\u010dajeno": "Normal", "Surovo": "Harsh", "4 ku\u0107e, kasarna i savez sa severom": "4 houses, barracks and an alliance with the North", "Pro\u0161iri kraljevstvo na 100 polja i naseli novi zamak": "Expand to 100 tiles and garrison a new castle", "Stanica zaprega i 3 razli\u010dite radionice": "Wagon station and 3 different workshops", "71 stanovnik, 3 posade i 12 odbrane": "71 residents, 3 garrisons and 12 defence", "Podigni luku i donesi 24 ribe": "Build a harbour and land 24 fish", "Zaradi 100 zlata re\u010dnim izvozom": "Earn 100 gold from river exports", "\u0160kola, skriptorijum i 6 knjiga": "School, scriptorium and 6 books", "Bolnica i 10 lekova": "Hospital and 10 medicine", "Istra\u017ei navigaciju i izgradi tri broda": "Research navigation and build three ships", "Organizuj kraljevsko ven\u010danje i izgradi palatu": "Hold a royal wedding and build a palace", "Katedrala, 250 stanovnika i 500 zlata izvoza": "Cathedral, 250 residents and 500 gold from exports", "Kampanja zavr\u0161ena": "Campaign complete", "Sa teretom": "Loaded", "Igra sa\u010duvana u pregleda\u010du": "Game saved in browser", "Partija u\u010ditana": "Game loaded", "Razbojnici su probili kapiju": "Raiders broke through the gate", "Kapija zadr\u017eava razbojnike tri dana": "Gate holds raiders for three days", "Stra\u017ea je odbila razbojnike": "Guards repelled raiders", "Razbojnici su oplja\u010dkali zalihe": "Raiders stole supplies", "Putuju\u0107i trgovac je stigao": "A travelling merchant arrived", "Izbeglice su na\u0161le dom": "Refugees found a home"});Object.assign(dict,{"Nema sa\u010duvane igre.": "No saved game found.", "Igra sa\u010duvana u pregleda\u010du.": "Game saved in your browser.", "Pregleda\u010d blokira \u010duvanje.": "Browser storage blocked.", "Nedovoljno resursa.": "Insufficient resources.", "Bedem zavr\u0161en \u00b7 Odbrana": "Rampart complete \u00b7 Defence", "Nevreme usporava rad i zaustavlja \u017eetvu.": "Storms slow work and halt the harvest.", "IV \u00b7 Cehovi doline \u00b7 +50 zlata": "IV \u00b7 Valley guilds \u00b7 +50 gold", "V \u00b7 Za\u0161ti\u0107eni grad. Otvori re\u010dnu luku.": "V \u00b7 Fortified town. Open a river harbour.", "Glad! Vojska dezertira ili riznica pla\u0107a pomo\u0107.": "Famine! Troops desert or the treasury pays for relief.", "I \u2022 Hleb za dolinu \u2014 zavr\u0161eno! +30 zlata": "I \u2022 Bread for the valley complete! +30 gold", "II \u2022 Savez sklopljen. Stiglo je pet \u010deta.": "II \u2022 Alliance secured. Five companies arrived.", "Granice pro\u0161irene. Izgradi stanicu zaprega i tri razli\u010dite radionice.": "Borders expanded. Build a wagon station and three different workshops.", "Automatsko \u010duvanje nije dostupno. Koristi izvoz partije.": "Autosave unavailable. Export your game.", "Potrebno je 5 jedinica.": "5 units required.", "Gradnja zida \u00b7 16 dana": "Wall construction \u00b7 16 days", "Prospektor ponovo ispituje teren \u00b7": "Prospector surveying again \u00b7", "Van kraljevstva. Naseli utvr\u0111enje uz granicu.": "Outside the realm. Garrison a border fort.", "Potrebno je otkriveno nalazi\u0161te. Klikni na zamak za prospektora.": "Discover a deposit first. Click the castle to recruit a prospector.", "Nalazi\u0161te je rezervisano za rudnik.": "This deposit is reserved for a mine.", "Izaberi obalu reke. I kopno i voda moraju biti unutar granice.": "Choose a riverbank. Both land and water must be inside your borders.", "Potrebna prestonica \u00b7 201 stanovnik": "Capital required \u00b7 201 residents", "Izaberi obalu.": "Choose a shore.", "Sa\u010duvaj 10 drveta za kolibu drvose\u010de uz \u0161umu.": "Keep 10 wood for a woodcutter near the forest.", "Prvo istra\u017ei bolje alate.": "Research better tools first.", "Po\u010detak gradnje \u00b7": "Construction started \u00b7", "Nema ode\u0107e u zamku.": "No clothing in the castle.", "Posade su na terenu.": "Garrisons are deployed.", "Potrebno \u010deta \u00b7": "Companies required \u00b7", "Teritorija \u00b7": "Territory \u00b7", "Medved pred kapijom \u00b7 ima\u0161 tri dana da dovede\u0161 vojsku.": "Bear at the gate! You have three days to send troops.", "Obnova \u00b7": "Rebuilding \u00b7", "Nepoznat kod.": "Unknown code.", "Za prospektora su potrebne 3 jedinice hrane.": "A prospector requires 3 food.", "Prospektor kre\u0107e u potragu za rudom.": "The prospector is searching for ore.", "Prospektor \u00b7": "Prospector \u00b7", "Potrebno \u00b7": "Required \u00b7", "Zavr\u0161eno istra\u017eivanje \u00b7": "Research completed \u00b7", "Doselila se porodica. Broj stanovnika raste.": "A family moved in. Population increased.", "Nezadovoljan stanovnik napu\u0161ta naselje.": "An unhappy resident left.", "Pobuna \u00b7 radionice miruju pet dana.": "Revolt \u00b7 workshops closed for five days.", "Karavan je stigao. Otvori Trgovinu.": "Caravan arrived. Open Trade.", "Poplava \u00b7 obalski objekti miruju 10 dana.": "Flood \u00b7 waterfront buildings closed for 10 days.", "Po\u017ear! Klikni na objekat ili otvori Letopis.": "Fire! Click the building or open the Chronicle.", "Bolest \u00b7 dva radnika odsutna 14 dana.": "Illness \u00b7 two workers absent for 14 days.", "Vukovi su napali stado.": "Wolves attacked the herd.", "Izgoreo objekat \u00b7": "Building destroyed by fire \u00b7", "Patrola je sa\u010duvala po\u0161iljku.": "Patrol secured the shipment.", "Razbojnici su presreli nosa\u010da i uzeli teret.": "Bandits intercepted a porter and stole the cargo.", "Sa\u010dekaj povratak brodova i zavr\u0161etak gradnje.": "Wait for the ships to return and construction to finish.", "Sa\u010dekaj kraj napada.": "Wait until the attack ends.", "Potrebno istra\u017eivanje \u00b7": "Research required \u00b7", "Po\u010delo istra\u017eivanje \u00b7": "Research started \u00b7", "Izaberi": "Select", "Istra\u017ei zidarstvo u biblioteci.": "Research masonry in the library.", "Prvo pro\u0161iri granicu do ove lokacije.": "Expand your borders to this location first.", "Potrebne su dve posade ili konjica.": "Two garrisons or cavalry required.", "Klik na polje \u00b7 Esc za kraj": "Click a tile \u00b7 Esc to finish", "Nedovoljne zalihe.": "Insufficient stock.", "Potrebna stanica, prva zaprega i slobodan stanovnik.": "A station, a wagon and one available resident are required.", "Pravac zida \u00b7": "Wall direction \u00b7", "Klikni na postoje\u0107i segment.": "Click an existing segment.", "Izaberi palisadu, drveni ili kameni zid.": "Choose a palisade, timber wall or stone wall.", "Ovde ve\u0107 postoji kapija.": "A gate already exists here.", "Izaberi slobodno polje.": "Choose an empty tile.", "Glad \u00b7 stanovnik odlazi": "Famine \u00b7 a resident leaves", "Lekovi su zaustavili epidemiju.": "Medicine stopped the epidemic.", "Razbojnici se pribli\u017eavaju zamku!": "Bandits approaching the castle!", "Razbojnici su probili kapiju.": "Bandits breached the gate.", "Kapija zadr\u017eava razbojnike tri dana.": "The gate holds bandits back for three days.", "Stra\u017ea je odbila razbojnike.": "Guards repelled the bandits.", "Razbojnici su oplja\u010dkali zalihe.": "Bandits looted the stores.", "Zemljotres \u00b7 zatrpan rudnik, popravka traje 16 dana.": "Earthquake \u00b7 mine collapsed. Repairs take 16 days.", "Nema automatske partije.": "No autosave found.", "Partija u\u010ditana.": "Game loaded.", "Partija nije u\u010ditana. Proveri datoteku.": "Load failed. Check the file.", "Potrebna je aktivna luka.": "An active harbour is required.", "Brodogradili\u0161te je zauzeto ili nema mesta.": "Shipyard busy or no free berth.", "Plovidba je obustavljena.": "Sailing suspended.", "Sa\u010dekaj trgova\u010dki brod.": "Wait for a merchant ship.", "Nema mesta u magacinu.": "Warehouse full.", "Sa\u010dekaj kraj me\u0107ave.": "Wait for the blizzard to end.", "Plovni put je zatvoren. Poku\u0161aj drugi smer.": "Waterway blocked. Try the other direction.", "Luka \u00b7 brod je porinut.": "Harbour \u00b7 ship launched.", "Prodato \u00b7": "Sold \u00b7", "Brod se vratio \u00b7 prihod od prodaje u riznici.": "Ship returned \u00b7 proceeds deposited in the treasury.", "Potrebna je kasarna.": "Barracks required.", "Potrebni su \u010deli\u010dni oklopi.": "Steel armour required.", "Sa\u010duvano \u00b7": "Saved \u00b7", "\u010cuvanje nije dostupno.": "Saving unavailable.", "Zaprega \u010deka popravku \u00b7 Uprava.": "Wagon awaiting repair \u00b7 Administration.", "Skakavci su uni\u0161tili useve.": "Locusts destroyed crops.", "Pomra\u010denje \u00b7 strah me\u0111u stanovnicima.": "Eclipse \u00b7 villagers are frightened.", "Izbeglice su na\u0161le dom.": "Refugees found a home.", "Kraljevski turnir \u00b7 +2 iskustva.": "Royal tournament \u00b7 +2 experience.", "Putuju\u0107i trgovac je stigao.": "A travelling merchant arrived.", "Nema slobodne obale.": "No free riverbank.", "Izgradi stolariju.": "Build a carpenter's workshop.", "Dan": "Day", "Nema radnika. Izgradi ku\u0107u.": "No workers. Build a house.", "Gradnja zavr\u0161ena.": "Construction complete.", "Izaberi ozna\u010deno nalazi\u0161te.": "Select a highlighted deposit.", "nivo": "level", "obnovljeno": "restored", "jedinica": "units", "Nalazi\u0161te je iscrpljeno. Objekat je zatvoren.": "Deposit exhausted. Building closed.", "Preostalo je 10% zaliha.": "10% of reserves remaining.", "Potrebno nalazi\u0161te": "Deposit required", "I obala i voda moraju biti u kraljevstvu.": "Both shore and water must be inside your realm.", "Izaberi ozna\u010denu \u010distinu uz \u0161umu.": "Select a highlighted clearing near the forest.", "Polje je rezervisano za rudarenje.": "Tile reserved for mining.", "Izaberi slobodno polje unutar granice.": "Choose an empty tile inside your borders.", "Aktivni kodovi": "Active codes", "Kodovi su isklju\u010deni.": "Codes disabled.", "Navodnjavanje \u0161titi useve od su\u0161e.": "Irrigation protects crops from drought.", "Su\u0161a \u00b7 polja miruju 12 dana.": "Drought \u00b7 fields idle for 12 days.", "povrat u toku": "refund in transit", "Logor je uklonjen.": "Camp cleared.", "Otkriveno je blago u ru\u0161evinama.": "Treasure discovered in the ruins.", "Gori rastinje na planini": "Mountain brush fire", "\u0160umski po\u017ear": "Forest fire", "Pogledaj Letopis": "See Chronicle", "Svadba na trgu": "Wedding in the square", "Ro\u0111enje deteta": "Child born", "Pogrebna povorka": "Funeral procession", "Ro\u0111enje na dvoru": "Royal birth", "Presto preuzima": "Crowned", "Zavr\u0161eno": "Complete", "U toku": "In progress", "Sa\u010dekaj da se zavr\u0161i": "Wait for completion of", "Prvo istra\u017ei": "Research first", "Potrebna \u0161kola i 2 knjige": "School and 2 books required", "Nedostaje zlata": "Gold shortfall", "Obu\u010di ih u kasarni.": "Train them in the barracks.", "Slobodne \u010dete": "Reserve companies", "pro\u0161iri granicu za gradnju": "expand your borders to build", "vodu": "water", "kopno": "land", "unutar granice": "inside your borders", "Brod se vra\u0107a.": "Ship returning.", "Pauza": "Paused", "ZATVORENO": "CLOSED", "Ru\u0161evine": "Ruins", "Poplava": "Flood", "Van granice": "Outside borders", "Bez radnika": "No workers", "Bez posade": "Unmanned", "Posada": "Garrison", "Karavan": "Caravan", "Upi\u0161i kod ili klikni na naziv. Ponovni unos ga isklju\u010duje.": "Enter a code or click its name. Repeat to disable it.", "Nepoznat kod. Izaberi jedan sa liste.": "Unknown code. Choose one from the list.", "tkanine": "cloth", "Lu\u010dki kapetan": "Harbour captain", "Vo\u0107ar": "Orchard keeper", "Podrumar": "Cellar keeper", "Pastir": "Shepherd", "Prelac": "Spinner", "Bojad\u017eija": "Dyer", "Kopa\u010d": "Digger", "Staklar": "Glassblower", "Papird\u017eija": "Papermaker", "Prepisiva\u010d": "Scribe", "Kovni\u010dar": "Minter", "Vidar": "Healer", "U\u010ditelj": "Teacher", "Profesor": "Professor", "Nedostaje": "Missing", "Aktivno": "Active", "Proizvodnja je pauzirana": "Production paused", "\u010ceka radnika": "Waiting for a worker", "isporuke miruju": "deliveries suspended", "\u017dito u mlinu": "Grain at mill", "Bra\u0161no u pekari": "Flour at bakery", "\u010ceka zapregu": "Waiting for wagon", "roba \u010deka kod objekta": "goods awaiting pickup", "\u010deka istovar": "awaiting unloading", "Nosa\u010d \u010deka hleb": "Porter waiting for bread", "Radnik se vra\u0107a": "Worker returning", "Nosa\u010d dolazi": "Porter approaching", "Izgradi mlin za preuzimanje \u017eita.": "Build a mill to collect grain.", "Sirova ko\u017ea": "Raw hide", "na putu": "in transit", "\u010ceka sirovine": "Waiting for materials", "\u010ceka divlja\u010d u \u0161umi": "Waiting for game in the forest", "\u010ceka povoljno vreme": "Waiting for fair weather", "\u010ceka pro\u0161irenje granice": "Waiting for border expansion", "\u010ceka hranu": "Waiting for food", "\u010ceka": "Waiting", "Zimsko mirovanje": "Winter break", "Povratak u zamak": "Returning to castle", "Ispituje tlo": "Surveying", "Ide na polje": "Walking to tile", "U izgradnji": "Under construction", "Naseli": "Garrison", "po ciklusu": "per cycle", "\u010deka prevoz": "awaiting transport", "Stanje magacina": "Warehouse status", "Nadogradi": "Upgrade", "Zale\u0111eno jezero": "Frozen lake", "\u010camac miruje": "Boat idle", "Veslanje do mesta za pecanje": "Rowing to fishing grounds", "Pecanje": "Fishing", "Povratak sa ulovom": "Returning with catch", "nalazi\u0161te iscrpljeno": "deposit exhausted", "Ru\u0161enjem se vra\u0107a 50% materijala za gradnju.": "Demolition refunds 50% of building materials.", "Polje ostaje slobodno za druge gra\u0111evine.": "The plot can be reused.", "Ru\u0161enjem gubi\u0161 neisporu\u010denu robu": "Demolition forfeits undelivered goods", "Istra\u017ei": "Research", "Produbi": "Deepen", "dana kopanja": "days of mining", "mesta po proizvodu": "capacity per product", "Otvara istra\u017eivanja": "Unlocks research", "Izgradi ku\u0107u": "Build a house"});Object.assign(dict,{"Udvostručuje proizvodnju drveta · bonus se ne sabira":"Doubles wood production; bonuses do not stack","11 žita po žetvi · 9 radnih dana":"11 grain per harvest · 9 working days","3 žita → 3 brašna":"3 grain → 3 flour","2 brašna → 6 hlebova za 8 dana":"2 flour → 6 bread in 8 days","Igra sačuvana na računaru.":"Game saved locally.","Čuvanje nije uspelo.":"Saving failed.","Montaža":"Assembly","Završni radovi":"Finishing work","Bedem završen":"Rampart completed","Kuća Vranović":"House of Vranović","Nosači":"Porters","Sa teretom":"Carrying cargo","Konjička patrola je aktivna":"Mounted patrol active","Prikaži požar na planini":"Show mountain fire","Prikaži šumski požar":"Show forest fire","Ugasi požar":"Extinguish fire","Savez · +3 zlata na četiri dana":"Alliance · +3 gold every four days","Traži 15 hlebova":"Request 15 bread","Prodaj odeću":"Sell clothing","Trgovačke rute":"Trade routes","Zaštitni zid":"Defensive wall","Odeća na zalihi":"Clothing in stock","Preostalo zima sa odećom":"Winters of clothing remaining","Po turi (nosač / kolica / zaprega)":"Per trip (porter / handcart / wagon)","Istraži dubinsko rudarstvo":"Research deep mining","Vađenje kamena":"Quarrying stone","Iznošenje bloka":"Carrying stone block","Odlazak u šumu":"Walking to forest","Donošenje stabla":"Carrying timber","Čeka žito":"Waiting for grain","Čeka brašno":"Waiting for flour","Pečenje":"Baking","Iznošenje":"Carrying out","Rudnik gvožđa":"Iron mine","Kovačnica":"Smithy","Oružar":"Armourer","Koliba drvoseče":"Woodcutter's hut","Domaćin":"Householder","Stražar":"Guard","Kovač":"Blacksmith","Drvoseča":"Woodcutter","Kožarska radionica":"Tannery","Krojačka radionica":"Tailor's workshop","Kožar":"Tanner","Štavljena koža":"Tanned leather","Odeća":"Clothing","Promena proizvodnje počinje novi ciklus. Gotova roba ostaje.":"Changing production starts a new cycle. Finished goods remain.","Odaberi proizvod, pa klikni na čistinu.":"Select a product, then click a clearing.","Čeka 2 štavljene kože ili 2 tkanine":"Waiting for 2 leather or 2 cloth","Stražarnica":"Guardhouse","Potraga za divljači":"Searching for game","Medved je ušao u selo!":"A bear entered the village!","Zmaj je uništio objekata":"Buildings destroyed by dragon","Ječam":"Barley","Grožđe":"Grapes","Nameštaj":"Furniture","Građevinski mater":"Construction materials","Građevinski materijal":"Construction materials","Rude i gvožđe":"Ores and iron","Isključi sve kodove":"Disable all codes","Tkačnica":"Weaving workshop","Pčelinjak":"Apiary","Konjušnica":"Stable","Polje ječma":"Barley field","Testeraš":"Sawyer","Tkač":"Weaver","Pčelar":"Beekeeper","Konjušar":"Stablehand","Sveštenik":"Priest","Krčmar":"Innkeeper","Vodonoša":"Water carrier","Alatničar":"Toolmaker","Podstiče zadovoljstvo":"Improves happiness","Troši pivo ili vino za zadovoljstvo":"Consumes beer or wine to improve happiness","Alatnica i brža gradnja":"Tool workshop and faster construction","Drvena kuća":"Timber house","Kamena kuća":"Stone house","Gradska kuća":"Town house","Sačekaj povratak zaprege.":"Wait for the wagon to return.","Potvrdi rušenje i gubitak robe":"Confirm demolition and loss of goods","Pronađi zapregu":"Locate wagon","Ćumur":"Charcoal","Ćumurana":"Charcoal kiln","Ćumurdžija":"Charcoal burner","Topioničar":"Smelter","Grnčarija":"Pottery","Grnčar":"Potter","Bačvarija":"Cooperage","Bačvar":"Cooper","Pušnica":"Smokehouse","Dimničar":"Smokehouse worker","Svećara":"Candle workshop","Svećar":"Chandler","Kočijaš":"Coachman","Biljna bašta":"Herb garden","Berač":"Gatherer","Prestonica · veći prihod":"Capital · higher revenue","Varoš":"Town","Utvrđeni grad":"Fortified town","Rečna obala • pristanište, brodogradilište i trgovina":"Riverbank • dock, shipyard and trade","Ubrzava istraživanja uz školu":"Accelerates research with a school","Kod kuće":"At home","Druženje":"Socialising","Lečenje":"Healing","Traži zaklon":"Seeking shelter","Čeka prolaz":"Waiting for passage","Gašenje požara":"Firefighting","Seča stabla":"Felling tree","Čeka pad stabla":"Waiting for tree to fall","Nišani":"Aiming","Njuši trag":"Tracking scent","Tera divljač":"Chasing game","Peče hleb":"Baking bread","Žetva":"Harvesting","Beži":"Fleeing","Žeđ":"Thirst","Hladnoća":"Cold","Potreba za društvom":"Social need","Proširi granicu do reke pomoću naseljene kule.":"Expand to the river using a garrisoned tower.","Bočni napad":"Flanking attack","Pojačanje":"Reinforcement","Nema odgovarajuće jedinice":"No suitable unit","Čeka višak robe":"Waiting for surplus goods","Preuzmi izbor tereta i količine":"Apply cargo selection and quantity","Izaberi pogranično utvrđenje.":"Choose a border fort.","Prvi izveštaj 4. dana":"First report on day 4","Kupovina nestašica":"Purchase scarce goods","Rečni prihod":"River trade revenue","Južna luka":"Southern harbour","Izaberi dva različita povezana mesta.":"Choose two distinct connected settlements.","Odredište":"Destination","Količina":"Quantity","Pratnja · jedna slobodna četa":"Escort · one reserve company","Nema slobodne čete":"No reserve company","Osnuj selo u pograničnom utvrđenju.":"Found a village at a border fort.","Pošalji sada":"Send now","Prikaži na mapi":"Show on map","Utvrđenje":"Fort","Šerif":"Sheriff","Postavi šerifa":"Appoint sheriff","Zadrži po robi":"Reserve per product","Konjička straža":"Mounted guard","Pozorište":"Theatre","Strelište":"Archery range","Građevinci":"Builders","Šumar":"Forester","Opština":"Town hall","Građevinar":"Builder","Grom je izazvao požar":"Lightning started a fire","Čeka posao":"Waiting for work","Završene popravke":"Completed repairs","Nema zimske odeće":"No winter clothing","Neisplaćena plata":"Unpaid wages","Meštanin":"Resident","Domaćinstvo":"Household","Prestiž":"Prestige","Soljenje u pušnici":"Curing in smokehouse","Posađeno":"Planted","Pokvareno od početka igre":"Spoiled since game start","Vukovi među nama":"Wolves among us","Zlatne žile":"Golden veins","Trgovački put":"Trade route","Veliki požar":"Great fire","Misija završena":"Mission completed","Vreme iskušenja":"Time of trials","Hrana za približno":"Food for approximately","Šegrt":"Apprentice","stanovnika":"residents","stanovnik":"resident","stanovnici":"residents","polja":"tiles","dana":"days","zlata":"gold","drveta":"wood","kamena":"stone","hrane":"food","žita":"grain","brašna":"flour","hlebova":"bread","gvožđa":"iron","rude":"ore","dasaka":"planks","čete":"companies","četa":"company","opreme":"equipment","knjiga":"books","istraživanja":"research projects","zadovoljstva":"happiness","radnika":"workers","objekata":"buildings","još":"remaining","domet":"range","godine":"years","zima":"winter","Sačekaj":"Wait","Izgradi":"Build","Potrebna":"Required","Potrebne":"Required","Potrebni":"Required","Slobodno":"Available","Zauzeto":"Occupied","Rad":"Work","Pronađi obalu":"Find shore","Zlatna granica":"Golden border","Početna polja":"Starting tiles","Prvo naselje":"First settlement","Kuće":"Houses","Mleko":"Milk","Vuna":"Wool","Stoka":"Livestock","Pašnjak":"Pasture","Odmor":"Rest","Održavanje":"Maintenance","Popravka":"Repair","Povratak":"Returning","Isporuka":"Delivery","Utovar":"Loading","Istovar":"Unloading","Zaliha":"Stock","Proizvodnja":"Production","Skladište":"Warehouse","Zanat":"Occupation","Iskustvo":"Experience","Zdravlje":"Health","Glad":"Hunger","Umor":"Fatigue","Raspoloženje":"Mood","Porez":"Tax","Prihod":"Revenue","Trošak":"Cost","Cena":"Price","Prodaja":"Sales","Kupovina":"Purchases","Zatvori":"Close","Otkaži":"Cancel","Potvrdi":"Confirm","Nazad":"Back","Dalje":"Next","Upozorenje":"Warning","Nedovoljno":"Insufficient","Nema":"No","Slobodan":"Available","Slobodna":"Available","Godina":"Year","Mesec":"Month","Sedmica":"Week","Selo":"Village","Naselje":"Settlement","Grad":"Town","Zamak":"Castle","Kapija":"Gate","Kula":"Tower","Zid":"Wall","Put":"Road","Staza":"Path","Šuma":"Forest","Reka":"River","Jezero":"Lake","Planina":"Mountain","Kamenolom":"Quarry","Rudnik":"Mine","Ugalj":"Coal","Zlato":"Gold","Gvožđe":"Iron","Kamen":"Stone","Drvo":"Wood","Voda":"Water","Hrana":"Food","Pšenica":"Wheat","Hleb":"Bread","Brašno":"Flour","Koža":"Leather","Konj":"Horse","Ovca":"Sheep","Krava":"Cow","Riba":"Fish","Meso":"Meat","Jabuke":"Apples","Pivo":"Beer","Vino":"Wine","Med":"Honey","So":"Salt","Lekovi":"Medicine","Alat":"Tools","Oružje":"Weapons","Oklop":"Armour","Zaprega":"Wagon","Kolica":"Handcart","Brod":"Ship","Luka":"Harbour","Lovac":"Hunter","Ribar":"Fisher","Rudar":"Miner","Pekar":"Baker","Mlinar":"Miller","Seljak":"Villager","Trgovac":"Merchant","Radnik":"Worker","Vojska":"Army","Odbrana":"Defence","Napad":"Attack","Pobeda":"Victory","Poraz":"Defeat","Požar":"Fire","Bolest":"Illness","Suša":"Drought","Mećava":"Blizzard","Razbojnici":"Bandits","Medved":"Bear","Zmaj":"Dragon"});
const englishLookup=new Map(Object.entries(dict).map(([k,v])=>[k.toLocaleLowerCase("sr"),v]));
const englishPattern=new RegExp('(?<![\\p{L}])('+Object.keys(dict).filter(Boolean).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\p{L}])','giu')
function translateUI(){for(let id of ['panel','nav','bar','menu','codeBox','provDlg']){let el=$(id);if(el.hidden)continue;for(let sub of el.querySelectorAll('[title]'))sub.title=localText(sub.title);let it=document.createTreeWalker(el,4),node;while(node=it.nextNode())node.nodeValue=node.nodeValue.replace(englishPattern,k=>dict[k]||englishLookup.get(k.toLocaleLowerCase("sr"))||k)}}
function localSound(b,freq,type,duration,vol,slide=1){
if(!audioCtx||muted||!b)return
let [x,y]=xy(b),u=(x*z+X)/innerWidth,v=(y*z+Y)/innerHeight,amp=vol*Math.max(0,1-1.5*Math.hypot(u,v))
if(amp<.0005)return
let a=audioCtx,o=a.createOscillator(),m=a.createGain(),p=a.createStereoPanner(),h=a.currentTime
o.type=type;p.pan.value=Math.max(-1,Math.min(1,2*u));o.frequency.setValueAtTime(freq,h);o.frequency.exponentialRampToValueAtTime(freq*slide,h+duration);m.gain.setValueAtTime(amp,h);m.gain.exponentialRampToValueAtTime(.0001,h+duration);o.connect(m);m.connect(p);p.connect(a.destination);o.start();o.stop(h+duration)}


const newGoods=['Jabuke','Jabukovača','Predivo','Bojena tkanina','Svečana odeća','Pesak','Staklo','Papir','Knjige','Novac']
R.push(...newGoods);symbols.push(...'🍎 🍾 🧶 🟣 👘 ⌛ 🪟 📄 📚 🪙'.split(' '))
bonusCodes.KRUNA=R.map((_,i)=>i)
const districts=[
['Luka','Lučki kapetan',null,'Rečna obala • pristanište, brodogradilište i trgovina'],
['Voćnjak','Voćar',[45,6,6,{}]],['Presa','Podrumar',[46,3,4,{45:4}]],['Ovčarnik','Pastir',[25,4,6,{13:2}]],['Predionica','Prelac',[47,4,4,{25:3}]],['Bojadžinica','Bojadžija',[48,3,5,{26:2,44:1}]],['Krojački ceh','Krojač',[49,2,7,{48:3}]],['Peščara','Kopač',[50,5,4,{}]],['Staklara','Staklar',[51,3,6,{50:3,6:1}]],['Papirnica','Papirdžija',[52,5,5,{0:2}]],['Skriptorijum','Prepisivač',[53,2,6,{52:3}]],['Kovnica','Kovničar',[54,4,5,{5:2}]],['Bolnica','Vidar',null,'Ublažava epidemije'],['Škola','Učitelj',null,'Ubrzava učenje'],['Univerzitet','Profesor',null,'Ubrzava istraživanja uz školu']]
districts.forEach(([name,job,r,info],i)=>{
let k=58+i;N.push(name);jobs.push(job);duration.push(i?8:12);cost.push(i?[12+i,5+i]:[28,16]);recipes.push(r)
desc.push(info||((fmt(r[3])||'Rad')+' → '+r[1]+' '+R[r[0]]+' · '+r[2]+' dana'+([65,67].includes(k)?' · uz vodu':'')))
if(r){output[k]=r[0];freight[r[0]]=40+r[0]}})
groups.push(['⚓ Reka',58,65,66,67,68,69],['Cehovi',59,60,61,62,63,64,70,71,72])
const portOf=b=>yard(b).port??={ships:[],item:0,qty:5,sales:0,catch:0}
const riverAt=p=>tiles.find(a=>a.k=='river'&&!a.lake&&owns(a.i,a.j)&&Math.abs(p.i-a.i)+Math.abs(p.j-a.j)==1)
const seaPrice=i=>Math.max(1,basePrice(i)+rate(i)),basePrice=i=>[3,7,8,9,12,16,29,33,34,35,39,42,46,48,49,51,53,54].includes(i)?(i==42||i==49?10:5):2
function waterRoute(b,dir,fish=false){
let a=riverAt({i:b[0],j:b[1]});if(!a)return []
let queue=[[a]],seen=new Set([a]),best=queue[0]
for(let route of queue){
let p=route.at(-1)
if((p.j-a.j)*dir>(best.at(-1).j-a.j)*dir)best=route
if(dir*p.j==radius||fish&&route.length>=5){best=route;break}
for(let [x,y] of [[0,dir],[1,dir],[-1,dir],[1,0],[-1,0],[0,-dir]]){
let z=tile(p.i+x,p.j+y)
if(!z||seen.has(z)||z.lake||fish&&!owns(z.i,z.j))continue
let bridge=z.j==0&&z.i>=7&&z.i<=8&&z.k=='road'&&!s.build.some(h=>same(h,z))
if(z.k!='river'&&!bridge)continue
seen.add(z);queue.push([...route,z])}}
if(!fish&&best.at(-1).j*dir!=radius)return []
return best.map(p=>[p.x,p.y])}
function portAction(n,action,index=0,dir=1){
let b=s.build[n];if(!b||b[2]!=58||!working(b))return say('Potrebna je aktivna luka.')
let h=portOf(b),i=h.item,m=h.qty,boat=h.ships[index]
if(action=='build'){
if(h.job||h.ships.length>=(h.large?10:6))return say('Brodogradilište je zauzeto ili nema mesta.')
if(price(index?{14:18,8:4,26:2}:{14:8,8:1}))h.job={trade:!!index,left:index?96:48,total:index?96:48}
}else if(action=='buy'||action=='sell'){
if(blizzard())return say('Plovidba je obustavljena.');if(!visitor(b))return say('Sačekaj trgovački brod.')
let buy=action=='buy',id=buy?i:5,num=buy?m:m*seaPrice(i)
if(id!=5&&s.r.real[id]+num>space()&&!freeItem(id))return say('Nema mesta u magacinu.')
if(price(buy?{5:m*(seaPrice(i)+2)}:{[i]:m})){grant(id,num);marketMove(i,buy?m:-m)}
}else if(action=='send'&&boat?.trade&&!boat.damage&&!boat.route){
if(blizzard())return say('Sačekaj kraj mećave.');let path=waterRoute(b,dir)
if(path.length<2)return say('Plovni put je zatvoren. Pokušaj drugi smer.')
launchTrade(boat,i,m,dir,path)
}else if(action=='fish'&&boat&&!boat.trade)boat.rest=!boat.rest
ui()}
function visitor(b){return (s.day+Math.abs(b[0]+b[1]))%24<8}
function seaStep(){
for(let b of s.build)if(b[2]==58&&working(b)&&!blizzard()){
let h=portOf(b)
if(h.job&&--h.job.left<=0){h.ships.push({war:!!h.job.war,trade:!!h.job.trade,age:0});h.job=null;eventLog('Luka · brod je porinut.');ui()}
dispatchFleet(b,h)
for(let [n,o] of h.ships.entries()){if(o.war||o.damage&&!o.route)continue
if(o.route&&!o.trade&&o.route.some(([x,y])=>!owns(Math.round(x/120+y/60),Math.round(y/60-x/120)))){if(!o.sold){o.route=null;o.age=0}}
if(!o.route&&!o.trade&&!o.rest){
let path=waterRoute(b,n%2?-1:1,true)
if(path.length<2)path=waterRoute(b,n%2?1:-1,true)
if(path.length<2)continue
Object.assign(o,{route:path,leg:path.length*4,age:0,sold:false})}
if(!o.route)continue
o.age++
if(o.trade&&o.age===Math.ceil(o.leg/2))danger(h,o)
if(o.age===o.leg+12){o.sold=true;if(o.trade)eventLog('Prodato · '+R[o.item]+' × '+o.qty+' za '+o.value+' zlata. Brod se vraća.');if(!o.trade)o.value=s.learn[13]?12:8}
if(o.age<2*o.leg+12)continue
let id=o.trade?5:13,amount=id==5||freeItem(id)?o.value:Math.min(o.value,Math.max(0,space()-s.r.real[id]))
if(amount){grant(id,amount);o.value-=amount
if(o.trade){govt().revenue+=amount;h.sales+=amount;s.world.exports=(s.world.exports||0)+amount}
else{h.catch+=amount;s.world.fish=(s.world.fish||0)+amount}}
if(!o.value){o.raid=false;if(o.trade){marketMove(o.item,-o.qty);let d=h.deal;if(d&&d.item===o.item&&d.dir===o.dir&&!o.damage){d.count+=o.qty;if(d.count>=20){grant(5,40);govt().revenue+=40;h.deal=null;eventLog(L('Ugovor ispunjen · +40','Contract fulfilled · +40'))}}}o.route=null;o.age=0;o.sold=false;if(o.trade)eventLog('Brod se vratio · prihod od prodaje u riznici.')}
else o.age=2*o.leg+12
}}}
function portPanel(n){
let b=s.build[n],h=portOf(b),cmd=(name,a,i=0,d=1)=>B(name,"portAction("+n+",'"+a+"',"+i+","+d+")"),p='portOf(s.build['+n+'])'
let html='<h2>⚓ Pristanište</h2>'+(working(b)?'':'Luka ne radi. ')+(blizzard()?'Mećava · plovidba miruje':'')+'<p>Ulov '+h.catch+' · Prihod '+h.sales+'</p>'
html+=h.job?'Gradnja · '+Math.ceil(h.job.left/8)+' dana<progress max="'+h.job.total+'" value="'+(h.job.total-h.job.left)+'"></progress>':h.ships.length>=(h.large?10:6)?'Svi vezovi su zauzeti.':cmd('Ribarski · 8 dasaka, 1 gvožđe','build')+cmd('Trgovački · 18 dasaka, 4 gvožđa, 2 tkanine','build',1)
html+='<hr><b>Teret</b><select id="portCargo" style="width:100%;padding:6px" onchange="this.blur();'+p+'.item=+this.value;ui()">'+R.map((r,i)=>i==5?'':'<option value="'+i+'" '+(h.item==i?'selected':'')+'>'+r+' · '+resourceNumber(i)+'</option>').join('')+'</select>'+[1,5,10,20].map(m=>B('×'+m,p+'.qty='+m+';ui()',h.qty==m?'on':'')).join('')
html+=visitor(b)?'<p>Strani trgovac</p>'+cmd('Prodaj · +'+h.qty*seaPrice(h.item)+' zlata','sell')+cmd('Kupi · −'+h.qty*(seaPrice(h.item)+2)+' zlata','buy'):'<p>Trgovac stiže za '+(24-(s.day+Math.abs(b[0]+b[1]))%24)+' dana.</p>'
return html+masterPanel(n,h)+admiralUI(n,h)+h.ships.map((o,i)=>o.damage&&!o.route?B(L('Popravi','Repair')+' #'+(i+1)+' · 3 🪵 + 1 ⚙','admiral('+n+','+(10+i)+')'):o.war?'<p>⚔ '+L('Ratni brod','Warship')+' #'+(i+1)+'</p>':'<hr><b>'+(o.trade?'Trgovački':'Ribarski')+' '+(i+1)+'</b><p>'+(o.route?(o.age>=2*o.leg+12?'Magacin pun':o.sold?'Povratak · '+o.value+(o.trade?' zlata':' riba'):o.age>=o.leg?'Prodaja / ulov':o.trade?(o.dir<0?'Uzvodno':'Nizvodno')+' · '+R[o.item]+' × '+o.qty:'Na reci'):'Na vezu')+'</p>'+(!o.trade?cmd(o.rest?'Nastavi ribolov':'Odmor posle ulova','fish',i):o.route?'':[-1,1].map(d=>cmd((d<0?'Uzvodno':'Nizvodno')+' · '+h.qty*(seaPrice(h.item)+(d>0?h.item%2:1-h.item%2)+(s.learn[14]?2:0))+' zlata','send',i,d)).join(''))).join('')}
const town103=new Image(),winter103=new Image()
town103.src='assets/graphics/graphics-10.webp'
winter103.src='assets/graphics/graphics-11.webp'
function townArt103(k){
 const n=k===59?13+q():k-73,img=n===16?winter103:town103
 if(!img.naturalWidth)return false
 const bottom=[155,155,155,155,154,154,155,155,157,153,151,153,150,152,152,152,148][n]
 const width=[111,110,98,111,109,112,111,110,99,112,108,107,110,111,111,111,111][n]
 const u=n%4*160,v=Math.floor(n/4)*160
 g.save();g.translate(-width/2,21-bottom*width/160);g.scale(width/160,width/160)
 if(n===16)g.drawImage(img,0,0,160,160)
 else{
 const top=n===6?-3:0,low=n===2?156:159
 const draw=(x,y,w,h,dy=0)=>g.drawImage(img,(u+x)*img.width/640,(v+y)*img.height/640,w*img.width/640,h*img.height/640,x,y+dy,w,h)
 // Move the pennants without moving the tower or the roof beneath them.
 const flags={5:[[39,8,15,9],[123,8,16,9]],8:[[66,0,24,9]],11:[[110,0,17,12]]}[n]
 if(flags){
 g.save();g.beginPath();g.rect(0,top,160,low-top)
 for(let f of flags)g.rect(...f)
 g.clip('evenodd');draw(0,top,160,low-top);g.restore()
 for(let [x,y,w,h] of flags)for(let j=0;j<w;j+=2)draw(x+j,y,2.1,h,1.3*j/w*Math.sin(t*4-j*.35))
 }else draw(0,top,160,low-top)
 }
 if(n===0||n===9||n===6){
 const [x,y,w,h]=n===0?[81,86,20,25]:n===9?[81,77,14,10]:[108,105,4,13]
 for(let d of [-1,1])for(let j=0;j<10;j++){
 let p=(j/10+t*1.1)%1
 oval('#e3fbffb0',x+d*w*(.62+.38*p)-(n===6?6*p:0),y+h*p*p,.7,1.25)}
 }
 if(n===8||n===6){
 for(let j=0;j<10;j++){
 let p=(t*.35+j*.1)%1
 g.save();g.globalAlpha*=.24*(1-p)
 oval('#fff9eb',(n===8?109:108)+22*p+Math.sin(j+t)*3,(n===8?62:25)-31*p,4+p*7,4+p*5);g.restore()}
 }
 if(n===8||n===11||n===5){
 for(let [x,y] of n===8?[[66,29]]:n===11?[[35,95],[87,95]]:[[68,99],[94,99]]){
 let r=(n===8?23:9)*(1+.07*Math.sin(t*5+x))
 let glow=g.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,'#fff2a7bf');glow.addColorStop(1,'#ff9a1600');oval(glow,x,y,r,r)}
 }
 g.restore();return true
}
function dockHouse(k){
if(k===59&&townArt103(k))return true
if(k>58){
if(k==59){
 const season=q(),cache=dockHouse.orchard??=[],winter=season===3
 if(!cache[season]){
 const canvas=document.createElement('canvas');canvas.width=480;canvas.height=400
 const c=canvas.getContext('2d');c.scale(4,4);c.translate(60,70);c.lineCap='round'
 let seed=952
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function dot(x,y,w,h,col,a=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill()}
 function pen(x,y,X,Y,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
 const bark='#42271c',snow='#fffdf1'
 for(let i=0;i<750;i++){
 let a=rand()*49-24.5,b=rand()*49-24.5
 dot(a-b,(a+b)/2,3,1.55,(winter?['#c6d5dc','#e7e9e4','#afbfc8']:['#657339','#899447','#495e33','#9a913e'])[i%(winter?3:4)])
 }
 pen(5,21,19,2,8,winter?'#afbdbe':'#b49057')
 for(let i=0;i<180;i++){
 let x=rand()*90-45,y=(rand()-.5)*(47-Math.abs(x))
 pen(x,y,x+.6,y-1,.7,winter?snow:i%3?'#bec057':'#48392266')
 }
 function fence(d,f){
 for(let h of [2,5]){let y=-h;pen(d*f,y+24-f/2,d*48,y,1.8,bark);pen(d*f,y+23.4-f/2,d*48,y-.6,.8,winter?snow:'#d2a15b')}
 for(let x=f;x<=48;x+=12){
 let y=24-x/2;pen(d*x,y,d*x,y-8,2.5,bark);pen(d*x-.45,y-1,d*x-.45,y-8,.95,'#b68047');dot(d*x,y-8,1.4,.7,winter?snow:'#eed08b')
 }}
 function apple(x,y){
 dot(x,y+.4,1.62,1.7,'#69251d');dot(x,y,1.45,1.4,'#dd4222');dot(x-.55,y-.55,.55,.48,'#ffbd64');dot(x+.65,y-1.55,1,.4,'#a4bd43',-.5)
 }
 const colors=[['#27422b','#496c32','#7a9d43','#adbf5e'],['#173824','#365829','#638632','#9eaf3b'],['#64321b','#a6511c','#cf841d','#ffc446']][season]
 function tree(x,y,h){
 c.save();c.translate(x,y);dot(4,0,12,4,'#28201955');dot(0,0,6,2,'#251c16aa')
 function twig(a,b,u,v,w){pen(a,b,u,v,w,bark);pen(a-w*.2,b-.4,u-w*.2,v-.4,w*.35,winter?'#dce5e6':'#b37a42')}
 for(let i of [-1,1])twig(i*4,0,0,-4,2)
 twig(0,0,-1,-12,4.5);twig(-1,-12,2,-h,3)
 for(let i=-2;i<=2;i++){
 let u=i*5,v=-h+Math.abs(i)*3
 twig(-1,-11,u,v,2.1)
 for(let j of [-1,1]){twig(u,v,u+j*3,v-6,1.4);let r=rand()*4
 twig(u+j*3,v-6,u+j*(4+r),v-7-r,.8)
 if(winter){twig(u+j*3,v-6,u+j*(2-r),v-9-r,.6);dot(u,v-1,2,.8,snow)}}
 }
 if(!winter){
 for(let [u,v] of [[0,-7],[8,-2],[-8,-1],[6,5],[-5,6],[0,0]]){
 let X=u+rand()*2-1,Y=v-h
 dot(X,Y,8,7,colors[0])
 for(let i=0;i<62;i++){
 let a=i*2.4,r=8*Math.sqrt(rand()),dx=Math.cos(a)*r,dy=Math.sin(a)*r*.84
 dot(X+dx,Y+dy,1+rand()*1.7,.65+rand(),colors[Math.max(0,Math.min(3,Math.floor(1.9-(dx+dy)/5+rand()-.5)))],a)
 }}
 for(let i=0;i<12;i++){
 let X=(i%4-1.5)*6+rand()*3-1,Y=-h+Math.floor(i/4)*7-8+rand()*4+Math.abs(X)*.28
 if(season===0){for(let j=0;j<5;j++)dot(X+Math.sin(j*1.26),Y+Math.cos(j*1.26),.87,.9,j%2?'#ffbbbc':'#fff6df');dot(X,Y,.58,.58,'#f5b741')}
 else apple(X,Y)
 }}
 c.restore()
 }
 tree(0,-14,31);tree(-26,0,26);tree(26,0,29);tree(-4,11,24)
 fence(-1,12);fence(1,12)
 if(!winter){
 dot(16,14,8,2,'#32221688')
 for(let i=0;i<8;i++)dot(15,13-i*.8,5+i*.24,2.5,i%2?'#70401d':'#ce9142')
 if(season){for(let i=0;i<8;i++)apple(11+i%4*2.6,7-Math.floor(i/4)*2+rand());apple(24,12);apple(9,16)}
 }
 cache[season]=canvas
 }
 g.drawImage(cache[season],-60,-70,120,100);return true
}
else extraBuilding([25,33,30,30,32,39,24,23,35,35,36,35,36][k-60])
g.save();g.font='16px Georgia';rect('#422818',12,-18,24,23);g.fillText(symbols[output[k]]||['✚','✎','♜'][k-70],14,0);g.restore();return true}
block(-9,6,25,31,false,'#385567');rect('#49271b',-11,-17,13,22)
flag(-10,-57,'#247689');limb(25,9,25,-54,4,'#563722');limb(17,-53,50,-42,4,'#84552b');limb(24,-34,42,-44,3,'#b27d45')
oval('#56331b',48,-42,4,4);let h=-19+6*Math.sin(t*2)
limb(48,-42,48,h,1,'#33281c');loadGoods(40,48,h+8)
for(let i=0;i<3;i++)loadGoods(40,9+i*7,14-i*3)
g.save();g.fillStyle='#fff4c3';g.font='bold 16px Georgia';g.fillText('⚓',-30,-13);g.restore();return true}
function shipArt(x,y,dir,trade,loaded,foreign,moving,net,scale=1,mirror=false){
if(!mirror&&!s.world.low&&!offMap(x,y)){
 g.save();g.translate(x,y+2);g.globalAlpha*=.22
 g.transform(1,0,.08*Math.sin(t*3+x),-.34,0,0)
 shipArt(0,0,dir,trade,loaded,foreign,moving,net,scale,true)
 g.restore()
}
g.save();g.translate(x,y);g.scale(scale*dir,scale)
if(!mirror)reflections(0,3,48,trade?22:11,foreign?'#973926':'#d6cab0')
let col=foreign?'#a73e27':'#275d77'
oval('#183b4880',0,2,35,7)
for(let i=0;i<7;i++){let f=(i/7+t*.68)%1;oval('#ddfaff88',moving?-22-32*f:Math.sin(i*7)*26,Math.sin(i*3)*6,(1-f)*8,.9)}
g.translate(0,Math.sin(t*3+x*.02)*1.4);g.rotate(Math.sin(t*2.6)*.034)
poly('#59301c',-31,-10,-20,-16,26,-13,35,-18,24,-4,7,2,-19,1)
poly('#b17a42',-30,-10,-18,-15,25,-13,10,-7,-9,-6)
if(trade){
limb(2,-8,2,-57,2.4,'#533621');limb(-17,-49,20,-44,2,'#784f2d')
limb(2,-54,31,-13,.9,'#685033');limb(2,-54,-27,-10,.9,'#685033')
let f=moving?1:.22
for(let i=0;i<6;i++){let a=-17+i*6,b=-48+i*.8,c=22*f
let drift=Math.sin(t*3+i*.35)*f
poly(i%2?col:'#fff2ce',a,b,a+6,b+.8,a+9*f,b+c*.5,a+6+drift,b+c+1,a+drift,b+c,a+3*f,b+c*.5)}
poly(col,2,-57,16,-55+Math.sin(t*6),2,-52)
if(loaded)for(let i=0;i<3;i++)loadGoods(40,i*8-5,-8)
}else{
limb(13,-8,26+Math.sin(t*6)*6,5,2,'#dbaf68')
if(net){for(let i=0;i<=5;i++){limb(12,-10,18+i*5,7+Math.sin(i+t)*2,.8,'#ead7a1');limb(14+i*5,1,18+i*5,7,1,'#b49b6b')}
oval('#defaff88',29,7,15,2)}
if(loaded)for(let i=0;i<3;i++)trout(i*7,-10,1,.2,.42)}
g.save();g.translate(-15,-9);g.scale(.72,.72);townsman(0,0,trade?9:3,1,null,0,'cart');g.restore()
poly('#744127',-31,-10,4,-5,35,-17,22,-2,2,3,-20,1)
limb(-30,-10,4,-5,2,'#efba6b');limb(4,-5,34,-16,2,'#efba6b')
for(let i=-2;i<=2;i++)oval('#e5b768',i*8,-3-Math.abs(i),1.2,1.2)
g.restore()}
function portArt(b,list){
let p=riverAt({i:b[0],j:b[1]});if(!p)return
let h=portOf(b),[x,y]=xy(b),a=[p.x,p.y],sign=p.x>x?1:-1
for(let i=0;i<10;i++){let [u,w]=mix([x,y],a,.4+i*.05)
limb(u-6,w+3,u+6,w-3,4,i%2?'#805231':'#ac7946')
if(i%4==0)limb(u,w,u,w-8,3,'#482e20')}
if(h.job){let f=1-h.job.left/h.job.total;for(let i=0;i<12*f;i++)limb(p.x-21+i*3,p.y-9,p.x-16+i*3,p.y+3,2,'#ce9255')}
dockReflection(x,y,p);let phase=(s.day+Math.abs(b[0]+b[1])+(clock+fraction())/8)%24
if(phase<11||phase>21){
let f=phase>21?(24-phase)/3:Math.max(0,(phase-8)/3)
let path=h.visitor??=waterRoute(b,1)
if(path.length<2)path=h.other??=waterRoute(b,-1)
let pos=path.length?walkLine(path,f):a
list.push([pos[1]+14,()=>shipArt(pos[0],pos[1]+10,(path.at(-1)?.[0]<p.x?-1:1)*(phase>21?-1:1),true,true,true,f>0,false,.89)])}
quay(b,h,list,x,y,p);h.ships.forEach((o,i)=>{if(o.war)return
let age=o.age+(working(b)&&!blizzard()?fraction():0),f=o.route?Math.min(1,Math.max(0,Math.min(age,2*o.leg+12-age)/o.leg)):0
let [u,w]=o.route?walkLine(o.route,f):a
let ahead=o.route?walkLine(o.route,Math.min(.999,f)+.001):a
let dir=(ahead[0]<u?-1:1)*(o.sold?-1:1)
u+=(i%3-1)*16;w+=Math.floor(i/3)*8-5
if(o.raid&&!o.sold)list.push([w+10,()=>{shipArt(u+28,w+10,-dir,true,false,true,true,false,.56);flag(u+28,w-20,"#191617")}]);list.push([w+3,()=>shipArt(u,w,dir,o.trade,o.trade?!o.sold&&!!o.route:o.sold,false,!!o.route&&f<1&&working(b)&&!blizzard(),!o.trade&&f===1,f<.1?.54+f*3:.84)])})}
research.push(['Gvozdeni plug',25,8,'+3 žita',3],['Potporne grede',25,10,'Zaštita rudnika od potresa',6],['Dizalice',28,9,'Brža gradnja',4],['Higijena',20,7,'Kraće epidemije',0],['Čelični oklopi',38,14,'Jače jedinice',2],['Potkovice',25,10,'Brže zaprege',3],['Jedrenjaci',32,10,'Brža plovidba i veći ulov',1],['Navigacija',42,12,'+2 zlata po jedinici izvoza',13],['Pismenost',20,8,'Više knjiga',0])
const quests=['VI · Podigni luku i donesi 24 ribe.','VII · Zaradi 100 zlata rečnim izvozom.','VIII · Škola, skriptorijum i 6 knjiga.','IX · Bolnica i 10 lekova.','X · Istraži navigaciju i izgradi tri broda.','XI · Organizuj kraljevsko venčanje i izgradi palatu.','XII · Katedrala, 250 stanovnika i 500 zlata izvoza.']
const ranks=['Kopljanik','Strelac','Mačevalac','Samostrelac','Vitez','Izviđač']
function train(i){
if(!count(7))return say('Potrebna je kasarna.')
if(i>2&&!s.learn[11])return say('Potrebni su čelični oklopi.')
let req={5:4+3*i,[i==1||i==3?35:9]:1}
if(i>=4)req[30]=1
if(price(req)){s.world.units??=Array(6).fill(0);s.world.units[i]++;s.army++;if(i==5)s.patrol=true;ui()}}
function regiments(){return '<hr><b>Obuka specijalista</b>'+ranks.map((x,i)=>B(x+' · '+(s.world.units?.[i]||0)+'<br><small>'+ (4+3*i)+' zlata + '+(i==1||i==3?'luk':'oprema')+(i>=4?' + konj':'')+'</small>','train('+i+')')).join('')}
function ledger(){
let w=s.world
return B('Knjiga robe · 10 dana','s.world.stats=!s.world.stats;ui()')+(w.stats?R.map((x,i)=>'<div class="row">'+x+'<b>+'+(w.lastIn?.[i]||0)+' / −'+(w.lastOut?.[i]||0)+'</b></div>').join(''):'')}
function peopleRoll(){
let w=s.world,a=w.people??=[],houses=homes()
w.serial??=0
while(a.length<pop()){
let id=w.serial++,name=['Petar','Vera','Mila','Ivan','Anica','Lazar','Vuk','Sofija','Ognjen','Zora','Stefan','Dara'][id%12]
a.push({id,name:name+' '+(id+1),born:year()-(18+id*19%39),home:houses.length?houses[id%houses.length].slice(0,2):[0,0]})}
a.length=pop()
let posts=s.build.filter((b,i)=>i&&working(b)&&!exhausted(b)).sort((a,b)=>(a[8]||0)-(b[8]||0))
for(let p of a){
if((p.home[0]===0&&p.home[1]===0&&houses.length)||!s.build.some(b=>!b[3]&&b[0]==p.home[0]&&b[1]==p.home[1]))p.home=(houses[p.id%houses.length]||s.build[0]).slice(0,2)
p.job=null}
for(let b of posts){let c=yard(b),p=a.find(p=>p.id===c.resident&&!p.job&&year()-p.born<65)||a.find(p=>!p.job&&year()-p.born<65)
if(p){p.job=b.slice(0,3);if(c.resident!==p.id)c.skill=p.skills120?.[b[2]]??((p.lkCareer?.skills?.[b[2]]||0)*3);c.resident=p.id}}
return a}
function registry(){
let w=s.world,people=peopleRoll()
return B('Stanovnici · '+people.length,'s.world.showPeople=!s.world.showPeople;ui()')+(w.showPeople?people.map(p=>B(p.name+' · '+(year()-p.born)+' god.<br><small>Dom '+p.home.join(', ')+' · '+(year()-p.born>=65?'Penzija':p.cover99?coverLabel99(p):p.job?jobs[p.job[2]]:'Slobodan')+' · '+name98(mind98(p).state)+'</small>','followCitizen('+p.id+')')).join(''):'')+royalPanel()}
function royalWedding(){if(!s.world.wedding&&price({5:40,42:2})){crown().spouse=["Anđela","Stefan","Milica","Marko"][s.line%4];s.world.wedding=true;s.rel=Math.min(100,s.rel+20);s.world.feast={kind:0,end:s.day+7};ui()}}
function saveSlot(i,read){
try{let key='crownSlot'+i
if(read)return restoreState(localStorage[key])
localStorage[key]=JSON.stringify(s);say('Sačuvano · '+i);ui()}catch{say('Čuvanje nije dostupno.')}}
function council(){
return '<hr><b>Arhiva</b>'+[1,2,3].map(i=>B('Sačuvaj '+i,'saveSlot('+i+',false)')+B('Učitaj '+i,'saveSlot('+i+',true)')).join('')+B('Prethodna automatska kopija','restoreState(localStorage.crownBackup)')+B(s.world.low?'Uključi detalje':'Smanji detalje','s.world.low=!s.world.low;ui()')}
function kingdomDay(){
let w=s.world,d=s.day,r=s.r;peopleRoll();w.damage??={};for(let id of Object.keys(w.damage))if(!w.raid&&soldiers()&&w.damage[id]>0&&r[0]>0){r[0]--;w.damage[id]=Math.max(0,w.damage[id]-10)}
if(d%10==0){
w.lastIn=w.income;w.lastOut=w.used;w.income={};w.used={}
if(count(6))for(let i of [46,49,51,54])if(r[i]){r[i]--;grant(5,seaPrice(i))}
if(r[45]){let take=Math.min(4,r[45]);r[45]-=take;grant(13,take)}
if(q()==3){if(r[0]>=2)r[0]-=2;else s.mood=Math.max(0,s.mood-3)}
if(s.vehicle==2&&s.runs.some(j=>j.cart==2)){if(r[2])r[2]--;w.wear=Math.min(100,(w.wear||0)+4);if(w.wear>=100)eventLog('Zaprega čeka popravku · Uprava.')}
if(s.age>=16&&crown().talent==0)grant(1,2);if(s.age>=16&&crown().talent==1)grant(5,2)
if(s.age>=16&&crown().talent==2)s.mood=Math.min(100,s.mood+2)
}
if(s.cool.ill>d&&(count(70)||s.learn[10]))s.cool.ill--
if(d%80==0)peopleRoll()
if(d%73==31){
switch(Math.floor(d/73)%5){
case 0:for(let b of s.build)if([3,40].includes(b[2]))yard(b).p=0;eventLog('Skakavci su uništili useve.');break
case 1:w.eclipse=d+2;s.mood=Math.max(0,s.mood-6);eventLog('Pomračenje · strah među stanovnicima.');break
case 2:if(s.vacant){s.vacant-=Math.min(3,s.vacant);workforce();eventLog('Izbeglice su našle dom.')}break
case 3:if(garrisons().length){s.mood=Math.min(100,s.mood+8);for(let b of garrisons())b[13]=Array.from({length:b[7]},(_,i)=>(b[13]?.[i]||0)+2);eventLog('Kraljevski turnir · +2 iskustva.')}break
case 4:s.caravan=d+14;eventLog('Putujući trgovac je stigao.')}} 




}
function followCitizen(id){followCitizen90(id)}
const names98={
 work:['Na poslu','Working'],free:['Slobodno vreme','Free time'],home:['Kod kuće','At home'],sleep:['Spava','Sleeping'],rest:['Odmara se','Resting'],meal:['Obrok','Eating'],drink:['Pije vodu','Drinking'],warm:['Greje se','Warming up'],meet:['Druženje','Socializing'],heal:['Lečenje','Recovering'],safe:['U zaklonu','Sheltering'],escape:['Traži zaklon','Seeking shelter'],return:['Povratak na posao','Returning to work'],travel:['Na putu','Travelling'],carry:['Dostava','Delivery'],wait:['Čeka prolaz','Waiting for passage'],guard:['Straža','Guard duty'],patrol:['Patrola','Patrol'],combat:['Odbrana','Defending'],train:['Obuka','Training'],fire:['Gašenje požara','Firefighting'],forest:['Odlazak u šumu','Walking into the woods'],cut:['Seča stabla','Chopping'],fall:['Čeka pad stabla','Waiting for the tree to fall'],log:['Donosi stablo','Hauling timber'],saw:['Obrada drveta','Processing timber'],unload:['Istovar','Unloading'],track:['Prati trag','Tracking game'],aim:['Nišani','Aiming'],fetch:['Donosi ulov','Bringing back game'],follow:['Prati lovca','Following hunter'],sniff:['Njuši trag','Sniffing'],flush:['Tera divljač','Flushing game'],retrieve:['Nosi ulov','Retrieving'],flour:['Čeka brašno','Waiting for flour'],grain:['Čeka žito','Waiting for grain'],knead:['Mesi testo','Kneading dough'],bake:['Peče hleb','Baking'],load:['Preuzima teret','Picking up goods'],mine:['Kopa','Mining'],harvest:['Žetva','Harvesting'],fish:['Peca','Fishing'],flee:['Beži','Fleeing'],graze:['Pase','Grazing'],roam:['Obilazi teren','Roaming'],alert:['Na oprezu','Alert'],approach:['Prilazi','Approaching'],retreat:['Povlačenje','Retreating']
}
function name98(key){return L(...(names98[key]||names98.work))}
function change98(m,state){
 if(m.state!==state){m.prev=m.state;m.state=state;m.since=s.world.tick98||0}
}
function mind98(p){
 return p.mind98??={state:'home',since:0,hunger:12+p.id*13%34,thirst:14+p.id*11%30,fatigue:p.id*7%29,fear:0,cold:0,health:100,social:p.id*17%61,joy:s.mood,until:0}
}
const cell98=b=>b[0]+','+b[1]
let staff98=new Map(),forced98=null,block98=new Set(),roads98=new Map(),space98=new Map(),land98,sites98,alarm98=false
// A* for personal journeys. Production hauls keep their own road reservations.
function route98(a,b){
 let key=cell98(a)+'>'+cell98(b)
 if(roads98.has(key))return roads98.get(key)
 let open=[{i:a[0],j:a[1],d:0,f:0}],best=new Map([[cell98(a),0]])
 while(open.length){
 let idx=0;for(let i=1;i<open.length;i++)if(open[i].f<open[idx].f)idx=i
 let cur=open.splice(idx,1)[0]
 if(cur.i===b[0]&&cur.j===b[1]){
 let path=[dock(b)]
 for(let n=cur.prev;n?.prev;n=n.prev)path.unshift(point([n.i,n.j],0,18))
 path.unshift(dock(a));roads98.set(key,path);return path
 }
 for(let [i,j] of [[cur.i-1,cur.j],[cur.i+1,cur.j],[cur.i,cur.j+1],[cur.i,cur.j-1]]){
 let id=i+','+j,p=land98.get(id)
 if(!p||p.peak||p.k==='river'&&!s.roads[id]||block98.has(id)&&id!==cell98(b))continue
 let d=cur.d+(s.roads[id]?1:p.k==='wood'?2.2:1.25)
 if((best.get(id)??Infinity)<=d)continue
 best.set(id,d);open.push({i,j,d,prev:cur,f:d+Math.abs(i-b[0])+Math.abs(j-b[1])})
 }
 }
 roads98.set(key,null);return null
}
function duty98(b){
 let c=b[5]||{},n=c.p||0,k=b[2]
 if(posts[k]||k===7)return alarm98?'combat':b[7]?'guard':'train'
 if(lumber(b))return n<7?'forest':n<12?'cut':n<16?'fall':n<22?'log':n<26?'saw':'unload'
 if(k===18){let u=n-(c.tour95?.out??Infinity);return u<0?'track':u<16&&c.prey!=null?'aim':u>=16&&c.prey!=null?'fetch':'track'}
 if(k===5)return !n&&!(c.input>=2)?'flour':n<10?'load':n<15?'knead':n<21?'bake':'unload'
 if(k===4&&!n&&!(c.input>=3)&&s.r[2]<3)return 'grain'
 if(k===3&&n>=48)return n<62?'harvest':'unload'
 if(k===19)return 'fish'
 if(capacity[k])return n>=21?'unload':'mine'
 if(k===83||k===85)return 'train'
 return 'work'
}
function resume98(m){
 m.away=false;delete m.trip;delete m.paused;m.until=0;m.grace=14
}
function pause98(m,reason,path,stay,now,dog=false){
 m.paused=m.state;m.away=true
 const len=streetLength(path),time=len<1?0:Math.ceil(len/(reason==='safe'?5.7:4))
 m.trip={path,time,age:0,stay,reason,dog}
 change98(m,time?(reason==='safe'?'escape':'travel'):reason)
}
function step98(p,b,m,now,home,emergency){
 let trip=m.trip
 if(!emergency&&harvesting115(b)){
  if(m.away&&!trip)resume98(m)
  if(trip&&trip.age>=trip.time&&trip.age<trip.time+trip.stay)trip.stay=trip.age-trip.time
  if(!trip){change98(m,duty98(b));return}
 }
 if(trip){
 let {time,stay,reason}=trip
 if(emergency&&reason!=='safe'&&trip.age>=time&&trip.age<time+stay){trip.reason='safe';trip.stay=stay=Math.max(stay,trip.age-time+5);reason='safe'}
 if(trip.age>=time&&trip.age<time+stay){
 if(reason==='meal'&&food()>0)m.hunger=Math.max(0,m.hunger-10)
 if(reason==='drink')m.thirst=Math.max(0,m.thirst-14)
 if(reason==='meet')m.social=Math.max(0,m.social-6)
 if(reason==='heal')m.health=Math.min(100,m.health+3)
 if(['sleep','rest','safe','warm'].includes(reason)){m.fatigue=Math.max(0,m.fatigue-2);m.cold=Math.max(0,m.cold-4)}
 if((reason==='safe'&&emergency||reason==='sleep'&&darkness()>.18)&&trip.age===time+stay-1){trip.stay++;stay++}
 }
 if(++trip.age>=2*time+stay)resume98(m)
 else{change98(m,trip.age<time?reason==='safe'?'escape':'travel':trip.age<time+stay?reason:'return');return}
 }
 let k=b?.[2],c=b?.[5],base=b||home
 if(b&&(posts[k]||k===7||k===74)){
 const shift=(now+19*p.id)%128
 let role=k===74?(Object.keys(s.fire).length?'fire':'guard'):alarm98?'combat':k===7?'train':b[7]&&shift<64?'patrol':'guard'
 change98(m,role)
 if(!alarm98&&shift===64){m.fatigue=Math.max(0,m.fatigue-58);m.thirst=8;if(food())m.hunger=12;m.cold=12}
 return
 }
 change98(m,b?duty98(b):'free')
 if(m.grace>0){m.grace--;if(!emergency)return}
 // Long shifts finish their delivery first. In danger retrace the actual trail.
 let tour=c?.tour95||c?.wood95,n=c?.p||0
 if(tour&&n>0&&(k===18||n<22)){
 if(emergency){
 let f=k===18?Math.min(1,n/tour.out,1-(n-tour.out-16)/tour.home):Math.min(1,n/7,1-(n-16)/6)
 let at=walkingPoint(tour.path,f),path=[at.p],left=at.d
 for(let i=1;i<tour.path.length;i++){let d=streetLength(tour.path.slice(i-1,i+1));if(left<=d)break;path.push(tour.path[i]);left-=d}
 path.splice(1,path.length-1,...path.slice(1).reverse());path.push(tour.path[0])
 pause98(m,'safe',path,6,now,k===18,true);return
 }
 let f=k===18?Math.min(n/tour.out,1-(n-tour.out-16)/tour.home):Math.min(n/7,1-(n-16)/6)
 if(f>.02&&f<.99&&!m.grace&&(m.fatigue>85||m.hunger>78&&food()>0||m.thirst>82)){
 let a=walkingPoint(tour.path,f),reason=m.hunger>78&&food()>0?'meal':m.thirst>82?'drink':'rest'
 pause98(m,reason,[a.p,a.p],reason==='rest'?23:9,now,k===18,true)
 m.trip.cargo=n>16&&k!==18?24:k===18&&n>tour.out+16&&c.prey!=null?29:0

 }
 return
 }
 if(k===19&&n)return
 if(!emergency&&(harvesting115(b)||k===86&&c?.repair114))return
 if(!emergency&&b&&n&&([4,5,12,13,14,2].includes(k)||lumber(b)))return
 if(!emergency&&now<m.until)return
 m.until=now+5+(p.id%6)
 let choices=[]
 const offer=(score,reason,dest,time)=>{if(score>0&&dest)choices.push({score,reason,dest,time})}
 if(emergency)offer(500,'safe',alarm98?s.build[0]:home,10)
 if(m.health<68)offer(150,'heal',sites98.get(70)||home,18)
 if(darkness()>.25&&m.fatigue>23)offer(125,'sleep',home,24)
 if(m.hunger>=66&&food()>0)offer(m.hunger+12,'meal',base,8)
 if(m.thirst>=72)offer(m.thirst,'drink',sites98.get(38)||base,7)
 if(m.cold>72)offer(105,'warm',home,19)
 if(m.fatigue>72)offer(m.fatigue,'rest',base,16)
 if((!b||m.social>93&&sites98.has(73)&&darkness()<.1)&&m.social>48&&darkness()<.16)offer(m.social,'meet',sites98.get(73)||sites98.get(37)||sites98.get(6)||s.build[0],18)
 let top=choices.sort((a,b)=>b.score-a.score)[0]
 if(!top)return
 let path=route98(base,top.dest)
 if(!path){if(top.reason==='meet')return;path=[dock(base),dock(base)]}
 if(top.reason==='drink'&&path.length>4)path=[dock(base),dock(base)]
 pause98(m,top.reason,path,top.time,now)
}
function reliefCount99(){return s?.world?.people?.reduce((n,p)=>n+Number(!!p.cover99),0)||0}
function replacement99(b){
 let worker=staff98.get(b)
 return worker?.cover99&&worker.cover99.owner===b[5]?.resident&&worker.cover99.key===cell98(b)?worker:null
}
function coverLabel99(p){
 let info=p.cover99
 if(info)return L('Zamena za ','Covering for ')+info.name+' · '+localText(jobs[info.kind])
 let peer=s.world.people.find(a=>a.cover99?.owner===p.id)
 return peer?L('Menja me ','Covered by ')+peer.name:''
}
function assignRelief99(people,claimed,burning){
 let existing=new Map(),pool=[],posts=[]
 for(let p of people){
 let old=p.cover99
 if(old){existing.set(old.key,p);delete p.cover99}
 if(!p.job&&!claimed.has(p.id)&&!p.mind98?.trip&&!p.mind98?.away&&year()-p.born<65&&mind98(p).health>=40)pool.push(p)
 }
 let slots=Math.max(0,pop()-required-claimed.size-s.build.filter(b=>b[3]>0).length-(s.cool.ill>s.day?2:0)-(s.surveyor?1:0)-(s.vehicle===2?1:0))
 if(alarm98||s.cool.revolt>s.day||!slots||!pool.length)return
 for(let [b,owner] of staff98){
 let m=owner.mind98
 if((s.storm&&!lumber(b))||!b[2]||!m?.away||!m.trip||m.trip.reason==='safe'||burning.has(b)||!working(b))continue
 posts.push([b,owner,existing.get(cell98(b))])
 }
 posts.sort((a,b)=>Number(!!b[2])-Number(!!a[2])||Number(!!b[0][11])-Number(!!a[0][11]))
 for(let [b,owner,previous] of posts){
 if(!slots||!pool.length)break
 let index=pool.indexOf(previous)
 if(index<0){
 let best=Infinity
 for(let i=0;i<pool.length;i++){
 let p=pool[i],m=p.mind98,score=m.fatigue+near(p.home,b)*2+m.hunger*.25+m.thirst*.25
 if(score<best){best=score;index=i}
 }
 }
 let p=pool.splice(index,1)[0],m=p.mind98
 p.cover99={owner:owner.id,name:owner.name,key:cell98(b),kind:b[2]}
 staff98.set(b,p);slots--
 change98(m,duty98(b))
 if(b[2]===18){
 let c=yard(b),u=c.p-(c.tour95?.out??Infinity)
 change98(c.dog98??={},c.tour95?u< -6?'follow':u<0?'sniff':u<16?'flush':c.prey!=null?'retrieve':'follow':'rest')
 }
 }
}

function tick98(){
 const w=s.world,now=w.tick98=(w.tick98||0)+1
 alarm98=!!(s.encounter||w.raid||w.bear)
 if(s.encounter)change98(s.encounter,s.encounter.age<18?'approach':s.encounter.age<45?'combat':'retreat')
 if(w.bear)change98(w.bear,'alert')
 let people=(!w.people||w.people.length!==pop()||w.staffSize99!==s.build.length)?peopleRoll():w.people,build=new Map();w.staffSize99=s.build.length
 staff98.clear();sites98=new Map()
 for(let b of s.build){build.set(cell98(b),b);if(!b[3]&&!sites98.has(b[2])&&working(b))sites98.set(b[2],b)}
 let gate=gatesShut(),mapKey=[s.build.length,Object.keys(w.walls||{}).length,Object.keys(s.roads).length,gate,Math.floor(now/32)].join()
 if(land98?.src!==s||roads98.key!==mapKey){
 land98=new Map(tiles.map(p=>[[p.i,p.j].join(),p]));land98.src=s
 roads98.clear();roads98.key=mapKey;block98=new Set(build.keys())
 for(let id in w.walls)if(!w.gates?.[id]||gate)block98.add(id)
 }
 let jobless=people.filter(p=>!p.job&&!p.mind98?.trip),claimed=new Set()
 for(let j of s.runs){
 let p=jobless.find(a=>a.id===j.person98&&!claimed.has(a.id))
 if(p)claimed.add(p.id);else delete j.person98
 }
 for(let j of s.runs)if(j.person98==null){let p=jobless.find(a=>!a.cover99&&!claimed.has(a.id));if(!p)break;j.person98=p.id;claimed.add(p.id)}
 let loads=new Map(s.runs.map(j=>[j.person98,j]))
 const burning=new Set(Object.keys(s.fire).map(n=>s.build[n]))
 const cold=q()===3&&!s.r[12]&&!(s.cool.dress>s.day),ill=s.cool.ill>s.day
 for(let p of people){
 let m=mind98(p),b=p.job&&build.get(cell98(p.job)),home=build.get(cell98(p.home))||s.build[0]
 let key=b?cell98(b)+'/'+b[2]:'-'
 if(m.key!==key){if(m.key!=null)resume98(m);m.key=key}
 if(b)staff98.set(b,p)
 let load=loads.get(p.id),fire=b&&burning.has(b)
 if((now+p.id)%4===0){
 let clamp=x=>Math.max(0,Math.min(100,x))
 m.hunger=clamp(m.hunger+1.15);m.thirst=clamp(m.thirst+1.38)
 m.fatigue=clamp(m.fatigue+(m.away?.36:b||load||p.cover99?1.12:.88))
 m.social=clamp(m.social+(b?.36:1.72));if(m.state==='sleep')m.social=clamp(m.social-3)
 m.cold=clamp(m.cold+(cold?1.6:-3))
 m.health=clamp(m.health+(ill&&p.id%3===0?-3:m.hunger>=99?-.65:1))
 m.fear=clamp(m.fear+(alarm98||fire?22:-7))
 m.joy=clamp(s.mood-(m.hunger+m.fatigue+m.fear+m.cold+m.thirst)/16+(100-m.social)*.06)
 }
 if(load){if(load.age===0){m.thirst=15;if(food()>0)m.hunger=18;m.fatigue*=.75}change98(m,load.gateWait||load.yielding?'wait':load.qty?'carry':'load');continue}
 if(!b&&p.cover99&&!m.trip){change98(m,'free');continue}
 if(b&&(!working(b)||!b[2]))b=null
 step98(p,b,m,now,home,alarm98||!!fire||!!s.storm&&!harvesting115(b)&&!(b&&lumber(b)))
 if(b?.[2]===18){
 let c=yard(b),u=c.p-(c.tour95?.out??Infinity),dog=c.dog98??={}
 change98(dog,m.away?m.state:c.tour95?u< -6?'follow':u<0?'sniff':u<16?'flush':c.prey!=null?'retrieve':'follow':'rest')
 }
 }
 assignRelief99(people,claimed,burning)
 wildlife98(now)
}
function wildlife98(now){
 const near=[]
 for(let b of s.build){
 if(!working(b))continue
 let c=b[5],trip=c?.tour95||c?.wood95
 if(!trip||absent98(b))continue
 let u=c.p,f=c.tour95?Math.min(u/trip.out,1-(u-trip.out-16)/trip.home):Math.min(u/7,1-(u-16)/6)
 near.push([walkingPoint(trip.path,f).p,c.prey])
 }
 if(s.encounter)near.push([[s.encounter.x,s.encounter.y],-1])
 for(let i=0;i<s.gameAnimals.length;i++){
 let a=s.gameAnimals[i];if(a.rest)continue
 let m=a.wild98??={phase:(s.footsteps||0)*(a.kind===1?.047:.064)+i*3.2,rate:1}
 if((i+now)%4===0){
 let danger=near.find(([p,index])=>index!==i&&Math.hypot(p[0]-a.x,2*(p[1]-a.y))<80)
 if(danger){
 m.alert=now+10
 let away=danger[0][0]<a.x?1:-1
 if(Math.cos(m.phase)*away<0){m.sign=-1}else m.sign=1
 }
 let cycle=(now+i*17)%94
 change98(m,m.alert>now?'flee':cycle<21?'graze':cycle<27?'alert':'roam')
 }
 let goal=m.state==='flee'?2.4*m.sign:m.state==='graze'||m.state==='alert'?0:1
 m.phase+=(a.kind===1?.047:.064)*m.rate;m.rate+=(goal-m.rate)*.45
 }
}
function absent98(b){return !!staff98.get(b)?.mind98?.away}
function walk98(list){
 space98.clear()
 for(let p of s.world.people||[]){
 let m=p.mind98,j=m?.trip
 if(!j)continue
 let covered=s.world.people.some(a=>a.cover99?.owner===p.id)
 let age=j.age+fraction(),back=age>=j.time+j.stay,walk=age<j.time||back
 let f=walk?Math.max(0,Math.min(1,back?1-(age-j.time-j.stay)/j.time:age/j.time)):1
 // Ease in and out without changing the footfall distance.
 if(walk){const ramp=Math.min(.14,3/j.time),ease=u=>u<ramp?u*u/(2*ramp):u-ramp/2;f=f<.5?ease(f)/(1-ramp):1-ease(1-f)/(1-ramp)}
 let a=walkingPoint(j.path,f,back),[x,y]=a.p
 if(covered&&!walk&&j.time===0){a.p=[x+15,y+5];x+=15;y+=5}
 if(!walk&&['sleep','safe','heal','warm'].includes(j.reason)){tracked.set(p.id,a.p);continue}
 if(offMap(x,y,90)){tracked.set(p.id,a.p);continue}
 let cell=Math.round(x/12)+','+Math.round(y/8),occupied=space98.get(cell)||0
 space98.set(cell,occupied+1)
 let goal=occupied?Math.min(3,occupied)*4*(p.id%2?1:-1):0
 if(v)m.offset=(m.offset||0)+(goal-(m.offset||0))*.17
 x+=m.offset||0
 let face=walk?a.face:(p.id%2?1:-1)
 forced98=p
 actor(list,[x,y],p.job?workDress(p.job[2]):p.id%2?43:4,covered?0:j.cargo||0,face,1,0,walk?1:0,walk?a.heading:0,'',walk?0:j.reason==='rest'?.32:0,a.d)
 forced98=null
 if(j.dog&&!covered)list.push([y+4,()=>hound(x+8,y+5,face,walk?Math.PI*2*a.d/16:null,!!j.cargo,walk&&j.reason==='safe')])
 }
}
function details98(p){
 let m=mind98(p),b=p.job&&s.build.find(a=>a[0]===p.job[0]&&a[1]===p.job[1]),dog=b?.[2]===18&&b[5]?.dog98
 let stats=[['hunger','Glad','Hunger'],['thirst','Žeđ','Thirst'],['fatigue','Umor','Fatigue'],['fear','Strah','Fear'],['cold','Hladnoća','Cold'],['health','Zdravlje','Health'],['social','Potreba za društvom','Social need'],['joy','Zadovoljstvo','Happiness']]
 return '<div style="clear:both;margin:8px 0"><b>'+name98(m.state)+'</b>'+(coverLabel99(p)?'<br>♟ '+coverLabel99(p):'')+(m.paused?' · '+L('Prekinuto','Paused')+' '+name98(m.paused):'')+(dog?'<br>🐕 '+name98(dog.state):'')+'</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:3px 10px;font-size:13px">'+stats.map(([id,sr,en])=>'<div>'+L(sr,en)+' '+Math.round(m[id])+'%<progress style="width:100%;height:7px;accent-color:'+((['health','joy'].includes(id)?m[id]<35:m[id]>70)?'#cf6643':'#86a861')+'" max="100" value="'+m[id]+'"></progress></div>').join('')+'</div>'
}

function shiftAt(b){return absent98(b)}
function streetLife(list){
let w=s.world
if(!w.people)peopleRoll()
for(let b of s.build){
let [x,y]=xy(b)
if(b[3]||!inside(b))continue
currentWorker=b;if(b[2]==0&&offMap(x,y))continue
if(!w.low){
if(b[16]>s.day)list.push([y+15,()=>{for(let i of [-25,0,25])limb(x+i,y+15,x+i,y-48,2,'#694329');for(let h of [10,-12,-36])limb(x-27,y+h,x+27,y+h,3,'#c59964');builder(x+18,y+17,-1,t*8,1)}])
if(s.storm&&q()!=3)oval('#a1c4c260',x+19,y+24,14,4)
if(b[2]==34||b[2]==54)list.push([y+20,()=>{for(let i=0;i<Math.min(5,Math.ceil((b[5]?.handled||0)/20));i++)loadGoods(40,x-35+8*i,y+14)}])
if(b[2]==54&&!s.runs.some(r=>r.cart==2)&&s.vehicle==2)wagon(x+10,y+25,1,0,0,false)
}}
currentWorker=null;for(let [key,n] of Object.entries(w.damage||{})){
if(!n)continue
let [x,y]=xy(key.split(',').map(Number))
list.push([y+12,()=>{rect('#3a1716',x-15,y-42,30,4);rect('#ce8745',x-15,y-42,30*(1-n/100),4)
if(soldiers()&&!w.raid)builder(x-19,y+12,1,t*6,1)}])}}
function portGuide(){
let spots=tiles.filter(p=>!p.peak&&!p.site&&!p.ore&&!p.vein&&p.k!='wood'&&p.k!='river'&&!s.world.walls[[p.i,p.j]]&&!s.build.some(b=>same(b,p))&&tiles.some(a=>!a.lake&&a.k=='river'&&Math.abs(a.i-p.i)+Math.abs(a.j-p.j)==1))
let p=spots.sort((a,b)=>Number(!valid(a))-Number(!valid(b))||Math.hypot(a.i,a.j)-Math.hypot(b.i,b.j))[0]
if(!p)return say('Nema slobodne obale.')
X=-p.x*z;Y=-p.y*z;say(valid(p)?'Gradnja luke · klikni na zeleno polje.':'Proširi granicu do reke pomoću naseljene kule.')}
function villageDetails(list){
if(s.world.low)return
let daylight=1-darkness(),wind=Math.sin(t*.7)*(s.storm?2:1)
for(let b of s.build){
let [x,y]=xy(b),k=b[2]
if(b[3]||offMap(x,y,130)||Math.abs(x*z+X)>innerWidth||Math.abs(y*z+Y)>innerHeight)continue
if(k!==3&&k!==40){
let stretch=42*Math.cos((s.day+clock/8)*Math.PI/16)
for(let j=1;j<6;j++)oval('rgba(35,26,20,'+daylight*.035+')',x+stretch*j/5,y-j*2,36-j*3,14-j)
}
if(k==0){
for(let j=0;j<7;j++){let u=x+15+j*3,h=y+23-j*1.3;limb(u,h,u+wind,h-4,1,'#4c672e');oval(j%2?'#ffda72':'#bc534b',u+wind,h-4,1.4,1.4)}
if(s.mood<36)actor(list,[x-19,y+18],12,0,1,.85,0,0,0,'',.65)}
if(k==6||k==58){
list.push([y+28,()=>{for(let i=0;i<2;i++)limb(x-39+23*i,y+20,x-39+23*i,y-4,1.8,'#693619')
for(let i=0;i<6;i++){let u=x-40+i*4,j=Math.sin(t*4+i*.45)*1.5;poly(i%2?'#f1cc84':'#923928',u,y-5,u+4,y-5,u+6+wind,y+3+j,u+2+wind,y+3+j)}
for(let i=0;i<3;i++)oval(i%2?'#a77637':'#9e4722',x-37+i*7,y+15,4,3) }])}
if(k===58){
let p=riverAt({i:b[0],j:b[1]});if(p)for(let i=0;i<9;i++)oval(i%2?'#b5a7874a':'#372d2736',p.x+Math.sin(t*2+i)*3,p.y+i*2-10,22-i,1)}
}
}
function fleetDesk(){
let h=''
s.build.forEach((b,i)=>{if(b[2]!==58)return
let p=portOf(b)
h+=B('⚓ Luka '+b[0]+', '+b[1]+' · '+p.ships.length+'/'+(p.large?10:6)+'<br><small>Prihod '+p.sales+' · ulov '+p.catch+'</small>','X='+(-xy(b)[0])+'*z;Y='+(-xy(b)[1])+'*z;inspect('+i+')')})
return h}
function cartService(){
let w=s.world
if(s.vehicle!==2)return ''
return '<p>Stanje zaprege · '+Math.max(0,100-(w.wear||0))+'%</p>'+B('Popravi · stolarija i 2 daske','mendCart()')}
function mendCart(){if(!count(32))return say('Izgradi stolariju.');if(s.world.wear&&price({14:2})){s.world.wear=0;ui()}}

function L(a,b){return english?b:a}
function crown(){
 if(s.crown)return s.crown
 return s.crown={king:'Vukan',since:1240+year(),talent:s.line%3,kin:[{name:'Jelena',age:s.child,gift:0},{name:'Milan',age:Math.max(0,s.child-4),gift:1}],chosen:0,history:[],serial:2,spouse:s.world.wedding?'Ana':''}
}
function chooseKin(i,train){
 let c=crown(),p=c.kin[i];if(!p)return
 if(train){if(!price({5:12}))return;p.gift=(p.gift+1)%3}
 else c.chosen=i
 s.child=c.kin[c.chosen].age;ui()
}
function royalYear(){
 let c=crown();s.age++;c.kin.forEach(p=>p.age++)
 if(s.world.wedding&&s.age<=46&&c.kin.length<4&&(!c.kin.length||c.kin.every(p=>p.age>=3))){
 let name=['Teodor','Sofija','Petar','Danica','Lazar','Mila','Nikola','Vera'][c.serial++%8]
 c.kin.push({name,age:0,gift:c.serial%3});eventLog(L('Rođenje na dvoru · ','Royal birth · ')+name)}
 s.child=c.kin[c.chosen]?.age||0
 if(s.age<55)return
 let p=c.kin[c.chosen]||{name:'Radovan',age:24,gift:0}
 c.history.push({name:c.king,from:c.since,to:1240+year(),children:c.kin.map(q=>q.name),spouse:c.spouse})
 c.king=p.name;c.talent=p.gift;c.since=1240+year();s.age=p.age;s.line++
 c.kin=[{name:['Vesna','Branko','Una','Uroš'][s.line%4],age:Math.max(8,p.age-6),gift:(p.gift+1)%3,branch:true}]
 c.chosen=0;s.child=c.kin[0].age;s.world.wedding=false;c.spouse=''
 let message=L('Presto preuzima ','Crowned · ')+c.king;eventLog(message);say(message)
}
function royalPanel(){
 let c=crown(),gift=L(['Graditelj · +2 kamena','Trgovac · +2 zlata','Dobrotvor · +2 sreće'],['Builder · +2 stone','Trader · +2 gold','Patron · +2 happiness'])
 return '<hr><b>♛ Vranović · '+s.line+'</b><p>'+c.king+' ('+s.age+') '+(c.spouse?' ⚭ '+c.spouse:'')+'<br>'+ (s.age<16?L('Namesništvo do 16. godine','Regency until age 16'):gift[c.talent])+'</p>'+(!s.world.wedding&&s.age>=18?B(L('Brak · 40 zlata i 2 nakita','Marriage · 40 gold and 2 jewels'),'royalWedding()'):'')+'<p>'+L('Nasleđivanje sa 55 godina. Izaberi naslednika.','Succession at 55. Choose an heir.')+'</p>'+c.kin.map((p,i)=>B((i==c.chosen?'♛ ':'')+p.name+' ('+p.age+') '+(p.branch?L('· rođak','· cousin'):'')+'<br>'+gift[p.gift],'chooseKin('+i+')',i==c.chosen?'on':'')+B(L('Promeni obuku · 12 zlata','Change education · 12 gold'),'chooseKin('+i+',1)')).join('')+c.history.slice().reverse().map(q=>'<p>'+q.from+'–'+q.to+' '+q.name+(q.spouse?' ⚭ '+q.spouse:'')+'<br>↳ '+q.children.join(' · ')+'</p>').join('')
}
const tactics=document.createElement('div')
document.body.append(tactics)
tactics.style.cssText='position:fixed;left:2vw;bottom:10vh;z-index:24;background:#201914f5;color:#f6d89b;border:2px ridge #b78e51;padding:12px;width:min(295px,75vw);box-shadow:0 6px 30px #0009;font:15px Georgia'
tactics.hidden=true
function commandBox(){
 let e=s.encounter||s.world?.raid
 tactics.hidden=!e||!$('menu').hidden
 if(tactics.hidden)return
 let wild=e===s.encounter
 tactics.innerHTML='<b>⚔ '+(wild?e.dragon?L('Zmaj','Dragon'):L('Medved','Bear'):L('Razbojnici','Raiders'))+' · '+(wild?e.power+'/'+(e.dragon?3:2):fortStrength()+' ⚔')+'</b><p>'+L('Jedna naredba po napadu','One order per attack')+'</p>'+(e.order?['',L('Pojačanje','Reinforced'),L('Zaklon','Sheltered'),L('Bočni napad','Flanking')][e.order]:[L('Pojačanje · 1 rezervna četa','Reinforce · 1 reserve company'),L('Zaklon · 4 drveta','Shelter · 4 wood'),L('Bočni napad · 1 vitez ili izviđač','Flank · 1 knight or scout')].map((n,i)=>'<button style="display:block;width:100%;margin:4px 0;padding:7px" onclick="commandOrder('+(i+1)+')">'+n+'</button>').join(''))
}
function commandOrder(k){
 let e=s.encounter||s.world.raid,u=s.world.units||[]
 if(!e||e.order)return
 if(k==1&&!s.army||k==3&&!(u[4]||u[5]))return say(L('Nema odgovarajuće jedinice','No eligible unit'))
 if(k==2&&!price({0:4}))return
 e.order=k
 if(e===s.encounter){
 if(k==2)e.victims.splice(0,Math.ceil(e.victims.length/2))
 else{e.power++;e.from.push(point(s.build[0],k==3?-120:0,20));if(e.power>=(e.dragon?3:1))e.victims=[]}
 }commandBox();ui()
}
function offMap(x,y,pad=110){
 let u=innerWidth*.43+X+x*z,w=innerHeight*.53+Y+y*z
 return u<-pad*z||u>innerWidth+pad*z||w<-pad*z||w>innerHeight+pad*z
}
const figures=new Map()
function townsman(x,y,k,dir,phase,load=0,action='',stroke=0,back=false,bend=0,heading=0,variant=0){
 if(phase===null||s.build.length<45||action||load||bend||g.canvas!==c||z>1.95)return drawMan(...arguments)
 let step=((Math.round(phase*24/Math.PI)%48)+48)%48
 let key=[k,step,back,variant,Math.round(heading*12/Math.PI),+!!s.learn[0],+!!s.learn[2],+!!s.learn[3],+!!s.learn[5],+!!s.learn[6]].join()
 let img=figures.get(key)
 if(!img){
 img=document.createElement('canvas');img.width=128;img.height=160
 let old=g,oldctx=ctx
 try{g=ctx=img.getContext('2d');g.scale(2,2);drawMan(32,65,k,1,step<0?null:step*Math.PI/24,0,'',0,back,0,heading,variant)}
 finally{g=old;ctx=oldctx}
 if(figures.size>=512)figures.delete(figures.keys().next().value)
 figures.set(key,img)}
 g.save();g.translate(x,y);g.scale(dir,1);g.drawImage(img,-32,-65,64,80);g.restore()
}

let trailKey=null,landTrails=[]
function patrolPaths(){
 if(trailKey===edges)return landTrails
 trailKey=edges
 let land=new Map(),dirs=[[1,0],[0,1],[-1,0],[0,-1]]
 for(let p of tiles)if(owns(p.i,p.j)&&p.k!='river'&&!p.lake&&!p.peak)land.set(p.i+','+p.j,p)
 let adj=p=>dirs.map(([i,j])=>land.get((p.i+i)+','+(p.j+j))).filter(Boolean)
 let rim=new Set([...land.values()].filter(p=>adj(p).length<4))
 let paths=[]
 while(rim.size){
 let first=rim.values().next().value,route=[first],p=first
 rim.delete(p)
 while(true){
 let next=adj(p).find(x=>rim.has(x))
 if(!next){
 let mid=adj(p).find(x=>!route.includes(x)&&adj(x).some(y=>rim.has(y)))
 if(!mid)break
 route.push(mid);next=adj(mid).find(y=>rim.has(y))}
 route.push(next);rim.delete(next);p=next}
 if(route.length<2)continue
 if(!adj(p).includes(first))route.push(...route.slice(1,-1).reverse())
 paths.push(route)}
 return landTrails=paths.sort((a,b)=>b.length-a.length)
}
function watchBorder(list){
 if(s.encounter||s.world.raid)return;let paths=patrolPaths()
 if(!paths.length)return
 let watch=garrisons()
 for(let j=0;j<Math.min(watch.length,6);j++){
 let patrol=staff98.get(watch[j])
 if(patrol&&patrol.mind98?.state!=='patrol')continue
 forced98=patrol||null
 let path=paths[j%paths.length],f=(t*.44+j*7)%path.length,i=Math.floor(f),a=path[i],b=path[(i+1)%path.length]
 let pos=mix([a.x,a.y],[b.x,b.y],f-i),dir=b.x>a.x?1:-1
 if((s.patrol||count(76))&&j===0){
 list.push([pos[1],()=>horse(...pos,dir)])
 actor(list,[pos[0],pos[1]-17],18,0,dir,1,0,0)
 }else actor(list,pos,18,0,dir,1,0,t,Math.atan2(2*(b.y-a.y),b.x-a.x),'',0,(t*.44+j*7)*Math.hypot(60,60))
 forced98=null
 }}
function masterPanel(n,h){
 let a=h.master,btn=(label,key,on=false)=>B(label,"setMaster("+n+","+key+")",on?'on':'')
 let v='<hr><b>⚓ '+L('Upravnik luke','Harbourmaster')+'</b><p style="font-size:13px">'+L('Šalje slobodne trgovačke brodove sa izabranim teretom. Rezerva ostaje u zamku.','Dispatches idle merchant ships with your selected cargo. The reserve stays in the castle.')+'</p>'
 if(!a)return v+btn(L('Postavi upravnika','Appoint harbourmaster'),1)
 let busy=h.ships.filter(o=>o.trade),state=!a.on?L('Pauziran','Paused'):!working(s.build[n])?L('Luka ne radi','Harbour inactive'):blizzard()?L('Mećava','Blizzard'):!busy.length?L('Čeka trgovački brod','Waiting for a merchant ship'):busy.every(o=>o.damage&&!o.route)?L('Potrebna popravka','Repairs needed'):busy.every(o=>o.route)?L('Flota na putu','Fleet sailing'):s.r[a.item]<a.qty+a.keep?L('Čeka višak robe','Waiting for surplus'):a.blocked?L('Plovni put zatvoren','Route blocked'):L('Spreman','Ready')
 return v+'<p>'+state+'<br>'+R[a.item]+' × '+a.qty+' · '+L('Polasci','Departures')+' '+a.sent+'</p>'+btn(a.on?L('Pauziraj','Pause'):L('Pokreni','Resume'),2,a.on)+btn(L('Preuzmi izbor tereta i količine','Use selected cargo and quantity'),3)+'<p>'+L('Rezerva','Reserve')+' · '+a.keep+'</p>'+[0,10,25,50,100].map(x=>btn(String(x),100+x,a.keep==x)).join('')+'<p>'+L('Smer','Route')+'</p>'+[L('Najbolja cena','Best price'),L('Uzvodno','Upstream'),L('Nizvodno','Downstream')].map((x,i)=>btn(x,4+i,a.mode==i)).join('')
}
function setMaster(n,k){
 let h=portOf(s.build[n]),a=h.master
 if(k==1)h.master={item:h.item,qty:h.qty,mode:0,on:true,keep:25,sent:0}
 else if(k==2)a.on=!a.on
 else if(k==3){a.item=h.item;a.qty=h.qty}
 else if(k>=100)a.keep=k-100
 else a.mode=k-4
 if(a)a.blocked=false
 ui()
}
function dispatchFleet(b,h){
 let a=h.master
 if(!a?.on||a.item==5||!R[a.item]||![1,5,10,20].includes(a.qty))return
 let d=a.mode==1?-1:a.mode==2?1:a.item%2?1:-1,route
 for(let ship of h.ships){
 if(!ship.trade||ship.damage||ship.route||s.r[a.item]<a.qty+a.keep)continue
 if(!route){
 route=waterRoute(b,d)
 if(route.length<2&&!a.mode){d=-d;route=waterRoute(b,d)}
 a.blocked=route.length<2
 if(a.blocked)return}
 if(launchTrade(ship,a.item,a.qty,d,route))a.sent++
 }}
function launchTrade(boat,i,m,dir,path){
 if(!price({[i]:m}))return false
 let unit=seaPrice(i)+(dir>0?i%2:1-i%2)+(s.learn[14]?2:0)
 Object.assign(boat,{route:path,dir,age:0,item:i,qty:m,value:unit*m,leg:Math.max(24,path.length*(s.learn[13]?2:3)),sold:false})
 return true
}
function localText(str){
 return english?str.replace(englishPattern,k=>dict[k]||englishLookup.get(k.toLocaleLowerCase("sr"))||k):str
}
function chooseLanguage(en){
 if(en!==english)toggleLanguage()
 else localStorage.ironLanguage=en?'en':'sr'
 showCrownMenu()
}
function toggleLanguage(){
 english=!english
 try{localStorage.ironLanguage=english?'en':'sr'}catch{}
 document.documentElement.lang=english?'en':'sr'
 let note=$('note')
 if(note.dataset.raw)note.innerHTML=localText(note.dataset.raw)
}

function govt(){
 return s.world.cabinet??={auto:[false,false,false,false],prices:{},ledger:[],runs:[],month:0,revenue:0,children:[],born:0}
}
function rate(i){let a=govt(),f=(a.prices[i]||0),winter=q()==3&&[0,2,3,4,13].includes(+i)
return Math.max(-2,Math.min(4,Math.round(f)+(winter?2:0)+(q()==2&&[2,3,4].includes(+i)?-1:0)))}
function quote(i){return Math.max(2,[4,6,3,5,7][i]+rate(i))}
function marketMove(i,n){let a=govt();a.prices[i]=Math.max(-2,Math.min(3,(a.prices[i]||0)+n/5))}
function councilDay(){
 let a=govt(),d=s.day,w=s.world,r=s.r
 if(a.auto[0]){
 let need=b=>b[11]?0:food()<20&&[3,4,5,11,18,19].includes(b[2])?1:[17,2,1,34,6,58].includes(b[2])?2:3
 a.priority=s.build.map(need);workforce()
 }
 if(a.auto[1]&&!s.encounter){let i=s.build.findIndex((b,n)=>n&&posts[b[2]]&&working(b)&&!b[7]&&s.army>=posts[b[2]][0]);if(i>0)staff(i)}
 if(a.auto[2])s.tax=s.mood<56?0:s.mood>80?2:1
 if(d%4==0){
 for(let i=0;i<R.length;i++)a.prices[i]=Math.max(-2,Math.min(3,(a.prices[i]||0)*.7+(r[i]<6?.6:r[i]>40?-.7:0)+.28*Math.sin(i*3+d*.12)))
 if(a.auto[3]&&count(6))for(let i of [4,0,1,2,3])if(r[i]<5&&r[5]>=13+quote(i)&&r[i]+5<=space()){trade(i,true);break}
 let log=a.ledger,last=a.prev||{},sums=m=>Object.entries(m||{}).reduce((v,[k,n])=>v+(+k==5?0:n),0)
 let made=sums(w.income),used=sums(w.used)
 log.push([d,Math.round(made+(d%10<4?sums(w.lastIn):0)-(last.m||0)),Math.round(used+(d%10<4?sums(w.lastOut):0)-(last.u||0)),r[5]-(last.gold??r[5]),a.output||0]);a.output=0
 if(log.length>20)log.shift();a.prev={m:made,u:used,gold:r[5]}
 }
 if(d%30==0){a.month=a.revenue;a.revenue=0}
 for(let b of s.build){
 let c=b[5];if(c?.port?.deal&&d>c.port.deal.due)c.port.deal=null;if(!working(b)||!c)continue
 if(b[2]&&!b[4]){const p=replacement99(b)||(!absent98(b)&&w.people.find(x=>x.id===c.resident));xp120(p,b,c)}

 }
 for(let run of [...a.runs])if(d>=run.end){
 if(run.to){
 let dest=s.build.find(b=>b[5]?.village?.name===run.to&&working(b)&&b[7])
 if(dest){let h=dest[5].village;province(dest);h.local[run.item]+=run.qty;a.runs.splice(a.runs.indexOf(run),1);continue}
 }
 let n=Math.min(run.qty,Math.max(0,space()-r[run.item]))
 if(n){grant(run.item,n);run.qty-=n}
 if(!run.qty)a.runs.splice(a.runs.indexOf(run),1)
 }
 transportDay();if(d%20===0)familyDay()
}
function familyDay(){
 let a=govt(),people=peopleRoll(),houses=homes(),school=count(71)
 for(let child of [...a.children]){
 child.age+=.25;if(school)child.lessons++
 if(child.age>=16){
 let p=people.find(p=>year()-p.born>=65&&!p.graduate)
 if(!p&&s.vacant>0&&housing()-s.vacant>=5){s.vacant--;p=peopleRoll().at(-1)}
 if(!p&&s.vacant===0){let home=houses.find(b=>b.slice(0,2).join()==child.home.join());if(home&&!home[18]){home[18]=1;p=peopleRoll().at(-1)}}if(!p)continue
 delete p.skills120;delete p.mind98;delete p.spouse120;Object.assign(p,{parents120:child.parents,name:child.name,home:child.home,born:year()-16,graduate:true,xp:Math.min(60,child.lessons*3)})
 a.children.splice(a.children.indexOf(child),1);workforce()
 }}
 if(houses.length&&a.children.length<houses.length&&food()>=10){
 let b=houses.find(b=>!a.children.some(p=>p.home.join()==b.slice(0,2).join()))
 if(!b)return
 let id=a.born++,home=b.slice(0,2),parents=people.filter(p=>p.home.join()==home.join()).slice(0,2)
 s.world.feast={kind:1,end:s.day+5};eventLog(L('Rođenje deteta','Child born'));a.children.push({home,age:id<3?14-id:0,name:['Mira','Bogdan','Luka','Vesna','Ana','Marko'][id%6]+' '+(id+1),parents:parents.map(p=>p.name),lessons:0})
 }}
function settle(i){
 let b=s.build[i];if(!i||!b||!posts[b[2]]||!b[7]||!working(b)||yard(b).village)return
 if(Math.max(Math.abs(b[0]),Math.abs(b[1]))<2)return say(L('Izaberi pogranično utvrđenje.','Choose a frontier fort.'))
 if(!price({0:18,1:8,5:10}))return
 let n=govt().towns=(govt().towns||0)+1,near=tiles.filter(p=>Math.hypot(p.i-b[0],p.j-b[1])<3)
 let item=near.some(p=>p.peak)?1:near.some(p=>p.k=='river')?13:near.filter(p=>p.k=='wood').length>=3?0:2
 yard(b).village={name:['Brezik','Gradina','Vrbas','Ravno','Osoje'][(n-1)%5]+' '+n,item,stock:0,auto:false,manager:['Mara','Vladan','Filip','Jana'][n%4]}
 ui()
}
function cabinetChart(){
 let rows=govt().ledger
 if(!rows.length)return L('Prvi izveštaj 4. dana','First report on day 4')
 return '<div style="background:#191612;padding:6px">'+[L('Priliv robe','Goods in'),L('Odliv robe','Goods out'),L('Bilans zlata','Gold balance'),L('Proizvodnja radionica','Workshop output')].map((label,i)=>{
 let data=rows.map(r=>r[i+1]||0),max=Math.max(1,...data.map(Math.abs))
 return label+' · '+data.at(-1)+'<svg viewBox="0 0 210 42" width="100%"><path d="M0 21H210" stroke="#69594a"/>'+data.map((v,j)=>'<rect x="'+(j*10+4)+'" y="'+(21-Math.max(0,v)*19/max)+'" width="8" height="'+Math.abs(v)*19/max+'" fill="'+(v<0?'#db7955':['#90bb84','#dfac65','#ffd47b','#90cad5'][i])+'"><title>'+rows[j][0]+' · '+v+'</title></rect>').join('')+'</svg>'}).join('')+'</div>'
}
function cabinetPanel(){
 let a=govt()
 return B('♜ '+L('Naselja','Settlements'),'showProvince()')+B('⇄ '+L('Trgovačke rute','Trade routes'),'showProvince(0,1)')+levelDetail()+'<h2>♛ '+L('Kraljevski savet','Royal council')+'</h2>'+L(['Prioritet hrane i radnika','Popuna posada','Porez prema zadovoljstvu','Kupovina nestašica'],['Food and staffing priority','Fill garrisons','Tax by happiness','Buy shortages']).map((name,i)=>B((a.auto[i]?'✓ ':'○ ')+name,'councilToggle('+i+')',a.auto[i]?'on':'')).join('')+'<p>'+L('Trgovac čuva 10 zlata. Potrebna je tržnica.','Merchant keeps 10 gold. Requires market.')+'</p><b>'+L('Rečni prihod · 30 dana','River earnings · 30 days')+'</b><p>'+a.month+' → '+a.revenue+' 🪙</p>'+cabinetChart()+'<hr><b>'+L('Naselja · 18 drva, 8 kamena, 10 zlata','Settlements · 18 wood, 8 stone, 10 gold')+'</b>'+s.build.map((b,i)=>{
 if(!i||!posts[b[2]]||!b[7])return ''
 let h=b[5]?.village
 if(!h)return Math.max(Math.abs(b[0]),Math.abs(b[1]))>=2?B(L('Osnuj selo','Found village')+' '+b.slice(0,2),'foundTown('+i+')'):''
 province(b);return B(safeLabel(h.name)+' · ♟ '+h.people,'showProvince('+h.uid+')')
 }).join('')+'<hr><b>'+L('Deca','Children')+' · '+a.children.length+'</b>'+a.children.map(p=>'<p>'+p.name+' · '+Math.floor(p.age)+' · 📚 '+p.lessons+'<br>'+p.parents.join(' & ')+'</p>').join('')+'<hr>'
}
function councilToggle(i){let a=govt();a.auto[i]=!a.auto[i];workforce();ui()}
function admiral(n,k){
 let b=s.build[n],h=portOf(b)
 if(!working(b))return
 if(k==0&&!h.large&&price({14:20,1:20}))h.large=true
 if(k==1&&!h.light&&price({1:15,5:10}))h.light=true
 if(k==2&&!h.store&&price({14:12,1:5}))h.store=true
 if(k==3&&!h.job&&h.ships.length<(h.large?10:6)&&price({14:24,8:6,9:2}))h.job={war:true,total:112,left:112}
 if(k>=10){let boat=h.ships[k-10];if(boat?.damage&&!boat.route&&price({14:3,8:1}))boat.damage=0}
 if(k==4){
 if(h.deal)h.deal=null
 else h.deal={item:h.item,dir:h.item%2?1:-1,qty:20,due:s.day+30,count:0}}
 ui()
}
function admiralUI(n,h){
 let btn=(name,k)=>B(name,'admiral('+n+','+k+')'),d=h.deal
 return '<hr><b>⚓ '+L('Admiralitet','Admiralty')+'</b><p>'+h.ships.length+'/'+(h.large?10:6)+' · '+L('Zaštita','Escort')+' '+h.ships.filter(o=>o.war&&!o.damage).length+'</p>'+
 (!h.large?btn(L('10 vezova · 20 dasaka, 20 kamena','10 berths · 20 boards, 20 stone'),0):'')+
 (!h.light?btn(L('Svetionik · 15 kamena, 10 zlata','Lighthouse · 15 stone, 10 gold'),1):'')+
 (!h.store?btn(L('Magacin +60 · 12 dasaka, 5 kamena','Storehouse +60 · 12 boards, 5 stone'),2):'')+
 (!h.job?btn(L('Ratni brod · 24 daske, 6 gvožđa, 2 opreme','Warship · 24 boards, 6 iron, 2 equipment'),3):'')+
 '<p>'+L('Svetionik smanjuje rizik. Ratni brod prati trgovce.','Lighthouse reduces risk. Warship escorts merchants.')+'</p>'+
 (d?'<p>'+localText(R[d.item])+' · '+d.count+'/20 · '+(d.dir==1?'↓':'↑')+' '+(d.due-s.day)+' '+L('dana','days')+'</p>'+btn(L('Raskini ugovor','Cancel contract'),4):btn(L('Ugovor za izabranu robu','Selected cargo contract')+' · '+(h.item%2?L('Južna luka ↓','Southport ↓'):L('Severgrad ↑','Northgate ↑'))+' · 20 / 30 '+L('dana','days')+' · +40 🪙',4))
}
function escort(h,o){
 return h.ships.find(w=>w.war&&!w.damage&&h.ships.filter(a=>a.trade&&a.route&&!a.sold).indexOf(o)===h.ships.filter(a=>a.war&&!a.damage).indexOf(w))
}
function danger(h,o){
 if(s.day<30||Math.random()>(count(81)?.04:h.light?.08:.2))return
 o.raid=true
 let guard=escort(h,o)
 if(guard){guard.wear=(guard.wear||0)+1;if(guard.wear%4==0)guard.damage=1;eventLog(L('Pratnja odbila pirate','Escort repelled pirates'));return}
 o.damage=1;o.value=Math.floor(o.value/2);eventLog(L('Pirati · pola prihoda izgubljeno','Pirates · half the proceeds lost'))
}
function reflections(x,y,w,h,col){
 if(s.world.low)return
 g.save();g.globalAlpha*=.24
 for(let i=0;i<8;i++){
 let a=(1-i*.085)*w;rect(col,x-a*.5+Math.sin(i+t*3)*3,y+2+i*h/8,a,h/10)}
 g.restore()
}
function quay(b,h,list,x,y,p){
 let sign=p.x>x?1:-1
 if(h.light){let u=x-32*sign;list.push([y+13,()=>{block(u,y+12,9,51,true,'#983525');oval('#fff29a',u,y-43,4,4);if(darkness()>.1){let m=Math.sin(t)*68;poly('#fff4a03a',u,y-43,p.x+m-20,p.y,p.x+m+20,p.y+7)}}])}
 if(h.store)list.push([y+19,()=>block(x+28,y+18,14,20,false,'#774633')])
 if(h.large)for(let i=0;i<8;i++)limb(p.x-28+i*5,p.y+5,p.x-22+i*5,p.y+10,4,'#9e6634')
 if(h.ships.some(o=>o.route&&(o.age<10||o.age>2*o.leg+2))){
 let f=.5-.5*Math.cos(t*3),pos=mix([x,y], [p.x,p.y],f)
 let v94=Math.sin(t*3)>0?1:-1
 actor(list,pos,9,40,sign*v94,1,0,1,Math.atan2((p.y-y)*2*v94,(p.x-x)*v94),'',0,streetLength([[x,y],[p.x,p.y]])*(v94>0?f:1-f))}
 for(let o of h.ships)if(o.war){
 let target=h.ships.find(a=>a.route&&!a.sold&&a.trade&&escort(h,a)==o)
 let [u,w]=target?walkLine(target.route,Math.min(1,target.age/target.leg)):[p.x,p.y]
 list.push([w+14,()=>{shipArt(u-16,w+12,-1,true,false,false,!!target,false,.61);for(let i=0;i<4;i++){oval('#952917',u-25+i*6,w+7,3,3);oval('#ffc25a',u-25+i*6,w+7,1,1)}}])}
}
function provincialArt(list){caravanView(list);
 let a=govt(),school=s.build.find(b=>b[2]==71&&working(b))
 for(let run of a.runs){
 let f=Math.min(.999,(s.day+(clock+fraction())/8-run.start)/(run.end-run.start)),p=walkLine(run.path,f)
 cartArt(list,p,2,walkLine(run.path,f+.001)[0]<p[0]?-1:1,run.qty,run.item,linePace(run.path,f),wagonHeading(p,walkLine(run.path,f+.001)))}
 for(let b of s.build){
 let h=b[5]?.village;if(!h||!b[7])continue
 let [x,y]=xy(b)
 list.push([y+27,()=>{for(let i of [-1,1])block(x+i*34,y+19,11,18,false,'#a25534');rect('#291d15de',x-58,y+22,116,14);g.fillStyle='#ffe2a0';g.font='11px Georgia';g.textAlign='center';g.fillText(safeLabel(h.name)+' ♟'+(h.people||4),x,y+33,112)}])}
 let hr=(s.day+clock/8)%32
 if(school&&hr<16)for(let kid of a.children.slice(0,12))if(kid.age>=6&&kid.age<16){
 let path=lane(kid.home,school)
 let span=Math.min(7,Math.max(3,streetLength(path)/30))
 if(path.blocked||path.length<2||hr>span&&hr<16-span)continue
 let pose=walkingPoint(path,hr<=span?hr/span:(16-hr)/span,hr>span),[x,y]=pose.p
 list.push([y,()=>{g.save();g.translate(x,y);g.scale(.65,.65);townsman(0,0,4,pose.face,strideAngle(pose.d/.65,4,0),0,'',0,Math.sin(pose.heading)<-.35,0,pose.heading);g.restore() }])}
}
const roofs=new Map()
function cachedHouse(b){
 let style=residence92(b[0],b[1],b),res=z>2?4:2
 let key=[style.level,style.straw,style.color,style.side,res,q(),Math.floor(snowLevel()*24),Math.round(darkness()*6),art.naturalWidth,extraArt.naturalWidth].join(),[x,y]=xy(b),img=roofs.get(key)
 if(!img){
 img=document.createElement('canvas');img.width=140*res;img.height=155*res
 let old=g,oc=ctx
 try{g=ctx=img.getContext('2d');g.scale(res,res);g.translate(70-x,115-y);building(b)}
 finally{g=old;ctx=oc}
 if(roofs.size>24)roofs.clear()
 roofs.set(key,img)}
 g.drawImage(img,x-70,y-115,140,155)
 if(style.level===3)flag(x+style.side*style.scale,y-55*style.scale,'#902937')
}
function drawRegion(img){
 let x=radius*120+120,y=radius*60+120,u=Math.floor(x-(innerWidth*.43+X)/z)-2,w=Math.floor(y-(innerHeight*.53+Y)/z)-2,W=Math.ceil(innerWidth/z)+4,H=Math.ceil(innerHeight/z)+4
 g.drawImage(img,u,w,W,H,u-x,w-y,W,H)
}
function exchangeRate(i){return Math.max(1,(i==30?14:4)+rate(i))}
function levelDetail(){
 return B(s.world.low?L('HD detalji','HD detail'):L('Brzi prikaz','Performance mode'),'s.world.low=!s.world.low;ui()')
}
function dockReflection(x,y,p){
 if(s.world.low||offMap(p.x,p.y))return
 let u=p.x+(x-p.x)*.23,w=p.y+(y-p.y)*.23
 g.save();g.beginPath();g.moveTo(p.x-57,p.y);g.lineTo(p.x,p.y-28);g.lineTo(p.x+57,p.y);g.lineTo(p.x,p.y+28);g.closePath();g.clip()
 g.translate(u,w);g.transform(.68,0,Math.sin(t)*.06,-.34,0,0);g.globalAlpha*=.26;dockHouse(58)
 g.restore()
}

const civic=[
 [0,6,2,4],[17,4,1,4],[2,6,1,6],[11,5,2,5],[34,9,4,6],[3,4,1,4],[4,7,3,6],[5,8,4,7],[23,8,4,6],[6,12,6,8]
]
const civicGoods=[-1,0,1,13,-1,2,3,4,14,-1]
const safeLabel=n=>String(n).replace(/[^\p{L}\p{N} ._-]/gu,'').slice(0,26)
function province(b){
 let h=b?.[5]?.village;if(!h)return
 let a=govt()
 if(!h.local){
 a.uid=(a.uid||0)+1
 h.uid=a.uid
 h.local=Array(R.length).fill(0)
 h.local[0]=10;h.local[1]=4;h.local[13]=12
 h.local[h.item]+=h.stock||0
 ;(h.imports||[]).forEach((n,i)=>h.local[i]+=n||0)
 h.stock=0;h.imports=[]
 h.people=4;h.lots=[];h.keep=6;h.hunger=0
 h.sheriff=false;h.buildAuto=false;h.tradeAuto=false
 h.legacy=!!h.auto;h.auto=false
 }
 return h
}
function domain(){
 let a=govt();a.routes??=[];a.trips??=[];a.journal??=[]
 let m=new Map([[0,{b:s.build[0],id:0,name:L('Zamak','Castle'),r:s.r,cap:space(),on:true}]])
 for(let b of s.build){
 let h=province(b);if(!h)continue
 m.set(h.uid,{id:h.uid,b,h,name:safeLabel(h.name),r:h.local,cap:40+40*h.lots.filter(x=>x===4).length,on:!!b[7]&&working(b)})
 if(h.legacy){h.legacy=false;addLine(h.uid,0,h.item,8,-1,0,6,false).legacy=true}
 }
 return m
}
function addLine(src,dst,item,qty,back,load,every,guard){
 let a=govt();a.rid=(a.rid||0)+1
 let l={id:a.rid,src,dst,item,qty,back,load,every,guard,on:true,next:s.day,count:0}
 a.routes.push(l);return l
}
function logTown(sr,en){
 let a=govt();a.journal.unshift([s.day,sr,en]);a.journal.length=Math.min(a.journal.length,16)
}
function workers(h){return h.lots.filter(i=>![0,4].includes(i)).length}
function beds(h){return 5+4*h.lots.filter(x=>!x).length}
function planLot(p,i){
 let h=p.h,c=civic[i]
 if(!p.on||!c||h.site||h.lots.length>=16||p.r[0]<c[1]||p.r[1]<c[2])return false
 p.r[0]-=c[1];p.r[1]-=c[2];h.site={i,left:c[3]};return true
}
function villageDay(p){
 let {h,r}=p,d=s.day
 if(h.site&&!--h.site.left){h.lots.push(h.site.i);h.site=null}
 if(d%6===0){
 let need=Math.ceil(h.people/4),ok=r[13]+r[4]>=need
 for(let i of [4,13]){let amount=Math.min(need,r[i]);r[i]-=amount;need-=amount}
 if(!ok){h.hunger++;if(h.hunger>=2)h.people=Math.max(1,h.people-1)}
 else{h.hunger=0;if(r[13]+r[4]>=5&&h.people<beds(h))h.people++}
 }
 if(d%3===0){
 let produce=(i,n)=>{if(r[i]<p.cap)r[i]=Math.min(p.cap,r[i]+n)}
 if(q()!=3||h.item!=2)produce(h.item,2)
 let free=h.people
 for(let i of h.lots){
 if(i===0||i===4)continue
 if(free--<=0)break
 if(i===9){if(d%9===0)produce(5,1);continue}
 let k=civicGoods[i];if(r[k]>=p.cap)continue
 if(i>=6){let input=[2,3,0][i-6];if(r[input]<2)continue;r[input]-=2}
 if(i===5&&q()===3)continue
 produce(k,(i===7?4:i===2?1:2)+(k===h.item?1:0))
 }}
 if(h.sheriff&&h.buildAuto&&!h.site){
 let has=i=>h.lots.includes(i)
 let i=!has(3)?3:!has(1)?1:!has(2)?2:workers(h)>=beds(h)?0:Math.max(...r)>=p.cap-5?4:[5,6,7,8,9].find(i=>!has(i))
 if(i!=null)planLot(p,i)
 }
}
function startTrip(src,dst,l,managed=false){
 if(!src?.on||!dst?.on||src===dst)return 1
 let a=govt(),item=l.item
 if(a.trips.some(o=>o.src===src.id))return 2
 let path=route113(src.b,dst.b)
 if(!path||path.length<2)return 3
 if(l.guard&&s.army<1)return 4
 if(item>=0&&(src.r[item]<l.qty||!(dst.id===0&&freeItem(item))&&dst.cap-dst.r[item]<l.qty))return 5
 if(l.guard)s.army--
 if(item>=0)src.r[item]-=l.qty
 let days=Math.max(3,Math.ceil(path.length/3))
 a.trips.push({safe113:true,src:src.id,dst:dst.id,route:l.id||0,guard:l.guard,managed,item,qty:l.qty,back:l.back,load:l.load,path,start:s.day,end:s.day+days,days,returning:false})
 if(l.id){l.next=s.day+l.every;l.count++}
 return 0
}
function govern(p,m){
 let {h,r}=p,a=govt(),castle=m.get(0)
 if(!h.sheriff||!h.tradeAuto||a.trips.some(t=>t.src===p.id)||s.day%3)return
 let extra=[...new Set([h.item,0,1,2,3,4,13,14])].find(i=>r[i]>(i===13||i===4?Math.max(10,h.keep):h.keep)+2&&(freeItem(i)||castle.r[i]<castle.cap))
 let need=r[13]+r[4]<6&&castle.r[13]>15?13:r[13]+r[4]<6&&castle.r[4]>15?4:[0,1].find(i=>r[i]<(i===0?6:4)&&castle.r[i]>15)
 if(extra==null&&need==null)return
 let qty=extra==null?0:Math.min(10,r[extra]-Math.max([13,4].includes(extra)?10:0,h.keep),freeItem(extra)?10:castle.cap-castle.r[extra])
 startTrip(p,castle,{item:extra??-1,qty,back:need??-1,load:need==null?0:Math.min(8,castle.r[need]-15),guard:h.guard},true)
}
function transportDay(){
 let m=domain(),a=govt(),day=s.day
 for(let p of m.values())if(p.h&&p.on)villageDay(p)
 for(let t of [...a.trips]){
 let from=m.get(t.src),to=m.get(t.dst),target=t.returning?from:to
 if(!t.checked&&day>=t.start+t.days/2){
 t.checked=true
 if(banditsAllowed109()&&t.qty&&day>=(s.banditRest||0)&&Math.random()<(s.world.raid?.12:.035)){
 s.banditRest=day+60
 t.ambush=day+2
 if(!t.guard){
 let n=Math.ceil(t.qty/2);t.qty-=n
 logTown('Banditi odneli '+n+' × '+R[t.item],'Bandits stole '+n+' × '+localTextEN(R[t.item]))
 }else logTown('Pratnja je odbila bandite.','Escort repelled bandits.')
 }}
 if(day<t.end)continue
 if(target?.on&&t.safe113&&(!t.car113||t.car113.n<t.path.length-1)){t.end=day+1;continue}
 if(!target?.on){
 if(!t.returning){t.returning=true;t.path.reverse();delete t.car113;t.start=day;t.end=day+t.days;t.checked=false;continue}
 target=m.get(0)
 }
 if(t.qty){
 let n=target.id===0&&freeItem(t.item)?t.qty:Math.max(0,Math.min(t.qty,target.cap-target.r[t.item]))
 target.r[t.item]+=n;t.qty-=n
  if(n){let book=realm120();book.loads=(book.loads||0)+1;book.profit[t.route]=(book.profit[t.route]||0)+n*(t.item<5?quote(t.item):2)-t.days-(t.guard?2:0)}
 if(n)logTown(target.name+' · +'+n+' '+R[t.item],target.name+' · +'+n+' '+localTextEN(R[t.item]))
 if(t.qty&&t.returning)continue
 }
 if(t.returning){
 if(t.guard)s.army++
 a.trips.splice(a.trips.indexOf(t),1);continue
 }
 if(!t.qty&&t.back>=0&&from?.on){
 let i=t.back,keep=t.managed?15:0
 t.qty=Math.max(0,Math.min(t.load,to.r[i]-keep,from.id===0&&freeItem(i)?10:from.cap-from.r[i]));t.item=i
 to.r[i]-=t.qty
 }
 t.returning=true;t.path.reverse();delete t.car113;t.start=day;t.end=day+t.days;t.checked=false
 }
 for(let l of a.routes)if(l.on&&l.next<=day)l.reason=startTrip(m.get(l.src),m.get(l.dst),l)
 for(let p of m.values())if(p.h&&p.on)govern(p,m)
 if(provDlg.open&&s.encounter)provDlg.close();if(provDlg.open&&!provDlg.querySelector('input:focus,select:focus')&&provMode!==2)renderProvince()
}
function localTextEN(x){return dict[x]||x}
function caravanView(list){
 for(let trip of govt().trips||[]){
 let f=Math.min(.999,(s.day+(clock+fraction())/8-trip.start)/trip.days),p=walkLine(trip.path,f),ahead=walkLine(trip.path,f+.001),dir=ahead[0]<p[0]?-1:1
 if(trip.safe113){
  p=location113(trip);dir=trip.car113?.face||dir
  list.push([p[1]+2,()=>{g.save();g.translate(...p);g.scale(.78,.78);wagon(0,0,dir,teamPace(trip.car113,p,.78),trip.item,trip.qty,false,trip.car113?.heading??wagonHeading(p,ahead));g.restore()}])
 }else cartArt(list,p,2,dir,trip.qty,trip.item,f<.999?linePace(trip.path,f):0,wagonHeading(p,ahead))
 if(trip.guard)for(let i of [-1,1])actor(list,[p[0]+i*24,p[1]+i*9],18,0,dir)
 if(trip.ambush>s.day)for(let i of [-1,1])actor(list,[p[0]+i*37,p[1]+14],17,0,-i)
 }
}
function miniRoutes(a,m){
 let data=govt()
 if(!data.routes)return
 let towns=domain(),dot=([x,y])=>[(x/120+y/60+radius+.5)*m,(y/60-x/120+radius+.5)*m]
 a.save()
 for(let line of data.routes){
 let b=towns.get(line.src)?.b,c=towns.get(line.dst)?.b;if(!b||!c)continue
 let path=lane(b,c);a.beginPath();a.strokeStyle=!line.on?'#948b7a':path.blocked?'#e36549':'#ffe289';a.lineWidth=1.7
 path.forEach(p=>a.lineTo(...dot(p)));a.stroke()}
 for(let tr of data.trips){
 a.strokeStyle=tr.managed?'#75f0cb':'#fcab47';a.beginPath();tr.path.forEach(p=>a.lineTo(...dot(p)));a.stroke()
 let p=walkLine(tr.path,Math.min(.999,(s.day-tr.start)/tr.days))
 a.fillStyle='#fff';a.fillRect(...dot(p),4,4)}
 for(let p of towns.values()){a.fillStyle=p.id?'#58e5e1':'#ffd561';a.beginPath();a.arc(...dot(xy(p.b)),3.5,0,7);a.fill();a.strokeStyle='#15232c';a.stroke()}
 a.restore()
}
const provDlg=document.createElement('dialog')
provDlg.id='provDlg';document.body.append(provDlg)
let provMode=0,provId=0
function townButton(title,action,on=false,disabled=false){
 return '<button type="button" '+(disabled?'disabled ':'')+'class="'+(on?'on':'')+'" onclick="'+action+'">'+title+'</button>'
}
function showProvince(id=0,mode=0){
 provId=id;provMode=mode
 if(!provDlg.open)provDlg.showModal()
 renderProvince();provDlg.scrollTop=0
}
function townAct(cmd,i){
 let m=domain(),p=m.get(provId),h=p?.h
 if(cmd==='fort'){provDlg.close();inspect(s.build.indexOf(p.b));return}
 if(cmd==='look'){[X,Y]=xy(p.b).map(v=>-v*z);provDlg.close();return}
 if(cmd==='hire'){h.sheriff=!h.sheriff;if(h.sheriff)for(let l of govt().routes)if(l.legacy&&l.src===p.id){l.on=false;l.legacy=false}h.tradeAuto=h.sheriff;h.buildAuto=false;h.guard=false}
 if(cmd==='trade'&&h.sheriff)h.tradeAuto=!h.tradeAuto
 if(cmd==='build'&&h.sheriff)h.buildAuto=!h.buildAuto
 if(cmd==='guard'&&h.sheriff)h.guard=!h.guard
 if(cmd==='keep')h.keep=i
 if(cmd==='lot')planLot(p,i)
 if(cmd==='rename'){
 let name=safeLabel($('townName').value).trim()
 if(!name||[...m.values()].some(n=>n!==p&&n.name.toLowerCase()==name.toLowerCase())){$('townName').focus();$('townName').select();$('townErr').textContent=L('Izaberi jedinstveno ime.','Choose a unique name.');return}
 for(let run of govt().runs){if(run.id===h.name)run.id=name;if(run.to===h.name)run.to=name}
 h.name=name
 }
 if(cmd==='toggle'){let l=govt().routes.find(l=>l.id==i);l.on=!l.on;l.reason=0}
 if(cmd==='remove')govt().routes=govt().routes.filter(l=>l.id!==i)
 if(cmd==='send'){let l=govt().routes.find(l=>l.id==i);l.reason=startTrip(m.get(l.src),m.get(l.dst),l)}
 if(cmd==='speed')v=v?0:1
 renderProvince();ui()
}
function registerLine(){
 let m=domain(),read=id=>+$(id).value,src=read('lineFrom'),dst=read('lineTo'),from=m.get(src),to=m.get(dst)
 if(!from||!to||src==dst||lane(from.b,to.b).blocked){$('routeError').textContent=L('Izaberi dva različita povezana mesta.','Select two different connected settlements.');return}
 let l=addLine(src,dst,read('outItem'),read('outQty'),read('inItem'),read('inQty'),read('repeatDays'),$('guardRoute').checked)
 l.reason=startTrip(from,to,l)
 showProvince(src,1)
}
function lineForm(m){
 let places=[...m].map(([i,p])=>[i,p.name]),goods=R.map((n,i)=>[i,symbols[i]+' '+localText(n)]),amount=[1,2,5,8,10].map(i=>[i,i])
 let sel=(title,id,items,choice)=>'<label>'+title+'<select id="'+id+'">'+items.map(([i,n])=>'<option value="'+i+'" '+(choice===i?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'
 return '<div class="townGrid">'+sel(L('Polazak','Origin'),'lineFrom',places,provId)+sel(L('Odredište','Destination'),'lineTo',places,places.find(([i])=>i!==provId)?.[0])+sel(L('Teret','Outbound cargo'),'outItem',goods,m.get(provId)?.h?.item||0)+sel(L('Količina','Quantity'),'outQty',amount,5)+sel(L('Povratni teret','Return cargo'),'inItem',[[-1,L('Bez tereta','Empty')],...goods],-1)+sel(L('Količina','Quantity'),'inQty',amount,5)+sel(L('Razmak polazaka u danima','Days between departures'),'repeatDays',[3,5,10,15,30].map(i=>[i,i]),10)+'<label><input type="checkbox" id="guardRoute"> '+L('Pratnja · jedna slobodna četa','Escort · one reserve company')+'</label></div><p>'+L('Jedna zaprega po polazištu. Povratni teret se utovara prema dostupnim zalihama.','One wagon per origin. Return cargo is loaded from available stock.')+'</p><b id="routeError"></b>'+townButton(L('Uspostavi rutu','Create route'),'registerLine()',true)
}
function routesPage(m){
 let a=govt(),name=id=>m.get(id)?.name||'—',act=(title,cmd,id)=>townButton(title,"townAct('"+cmd+"',"+id+")")
 let reasons=L(['Zakazano','Naselje ne radi','Zaprega zauzeta','Put blokiran','Nema slobodne čete','Nedostaje roba ili prostor'],['Scheduled','Settlement inactive','Wagon busy','Road blocked','No reserve company','Not enough goods or space'])
 return (m.size>1?townButton(L('＋ Nova ruta','＋ New route'),'showProvince('+provId+',2)',true):L('Osnuj selo u pograničnom utvrđenju.','Found a village at a frontier fort.'))+
 '<p>'+L('Zlatno · rute　Tirkizno · šerif　Belo · zaprege','Gold · routes　Teal · sheriff　White · wagons')+'</p>'+
 a.trips.map(t=>'<section>🐎 '+name(t.returning?t.dst:t.src)+' → '+name(t.returning?t.src:t.dst)+' · '+(t.qty?localText(R[t.item])+' × '+t.qty:'—')+' '+(t.guard?'⚔':'')+(t.managed?' ★':'')+'<progress max="'+t.days+'" value="'+(s.day-t.start)+'"></progress>'+ (t.end<=s.day?L('Čeka istovar','Waiting to unload'):L('Preostalo dana · ','Days left · ')+(t.end-s.day))+'</section>').join('')+
 a.routes.map(l=>'<section><b>'+name(l.src)+' → '+name(l.dst)+(l.guard?' ⚔':'')+'</b><p>'+localText(R[l.item])+' × '+l.qty+(l.back>=0?'　↩ '+localText(R[l.back])+' × '+l.load:'')+' · '+l.every+' '+L('dana','days')+'</p>'+(l.on?reasons[l.reason||0]+' · '+L('Dan ','Day ')+Math.max(s.day,l.next):L('Pauza','Paused'))+'<div>'+act(l.on?L('Pauza','Pause'):L('Nastavi','Resume'),'toggle',l.id)+act(L('Pošalji sada','Dispatch now'),'send',l.id)+act(L('Ukloni','Remove'),'remove',l.id)+'</div></section>').join('')+
 '<h3>'+L('Dnevnik karavana','Caravan journal')+'</h3>'+a.journal.map(j=>'<p>'+j[0]+' · '+j[english?2:1]+'</p>').join('')
}
function townPage(p){
 let {h,r}=p,act=(title,cmd,on=false)=>townButton(title,"townAct('"+cmd+"')",on)
 let stock=r.map((n,i)=>n||[0,1,13,h.item].includes(i)?'<span>'+symbols[i]+' '+localText(R[i])+' <b>'+n+'</b></span>':'').join('')
 let lots=h.lots.map(i=>buildingIcon(civic[i][0])).join('')
 return '<div class="townTop"><input id="townName" maxlength="26" value="'+p.name+'">'+act(L('Preimenuj','Rename'),'rename')+act(L('Prikaži na mapi','Locate'),'look')+act(L('Utvrđenje','Fort'),'fort')+'</div><b id="townErr"></b>'+
 (!p.on?'<p>'+L('Obnovi posadu i proveri granice.','Restore the garrison and check borders.')+'</p>':'')+
 '<p>♟ '+L('Stanovnici','Residents')+' '+h.people+'/'+beds(h)+'　⚒ '+L('Radna mesta','Jobs')+' '+workers(h)+'　'+L('Magacin po robi','Storage per item')+' '+p.cap+'</p><div class="townStock">'+stock+'</div><p>'+L('Lokalna proizvodnja','Local specialty')+' · '+localText(R[h.item])+(h.hunger?' · ⚠ '+L('Glad','Hunger'):'')+'</p>'+
 '<section><h3>★ '+L('Šerif','Sheriff')+' · '+(h.sheriff?safeLabel(h.manager):'—')+'</h3>'+act(h.sheriff?L('Razreši šerifa','Dismiss sheriff'):L('Postavi šerifa','Appoint sheriff'),'hire',h.sheriff)+
 (h.sheriff?act(L('Trgovina','Trade'),'trade',h.tradeAuto)+act(L('Automatska gradnja','Auto-build'),'build',h.buildAuto)+act(L('Pratnja','Escort'),'guard',h.guard)+'<div>'+L('Zadrži po robi','Reserve per item')+' '+[3,6,10,20].map(i=>townButton(i,"townAct('keep',"+i+")",h.keep===i)).join('')+'</div><small>'+L('Šerif šalje viškove i uvozi hranu, drvo i kamen. Čuva najmanje 10 hrane u selu i 15 jedinica u zamku. Gradi samo iz lokalnih zaliha.','Sends surplus and imports food, wood and stone. Keeps at least 10 food in town and 15 units at the castle. Builds using local stock only.')+'</small>':'')+'</section>'+
 districtMap(p)+'<h3>'+L('Gradnja','Construction')+' · '+h.lots.length+'/16</h3>'+lots+
 (h.site?'<p>'+localText(N[civic[h.site.i][0]])+' · '+h.site.left+' '+L('dana','days')+'</p><progress max="'+civic[h.site.i][3]+'" value="'+(civic[h.site.i][3]-h.site.left)+'"></progress>':'')+
 '<div class="townLots">'+civic.map(([k,w,z,d],i)=>townButton(buildingIcon(k)+localText(N[k])+'<br><small>🪵 '+w+'　🪨 '+z+'　◷ '+d+'</small>',"townAct('lot',"+i+")",false,!!h.site||!p.on||h.lots.length>=16||r[0]<w||r[1]<z)).join('')+'</div>'
}
function renderProvince(){
 let m=domain(),p=m.get(provId)
 if(!p){provId=0;p=m.get(0)}
 let scroll=provDlg.scrollTop
 provDlg.innerHTML='<div class="townTop"><h2>♜ '+L('Naselja','Settlements')+' · '+s.day+'</h2>'+townButton(v?'Ⅱ':'▶',"townAct('speed')")+townButton('✕','provDlg.close()')+'</div><div>'+[...m.values()].map(p=>townButton(p.name,'showProvince('+p.id+')',!provMode&&provId==p.id)).join('')+townButton('⇄ '+L('Trgovačke rute','Trade routes'),'showProvince('+provId+',1)',!!provMode)+'</div><hr>'+
 (provMode===2?lineForm(m):provMode===1?routesPage(m):p.h?townPage(p):'<p>'+L('Osnivanje · 18 drveta, 8 kamena i 10 zlata. Potrebna je posada najmanje dva polja od zamka.','Founding · 18 wood, 8 stone and 10 gold. Garrison a fort at least two tiles from the castle.')+'</p>'+s.build.map((b,i)=>i&&posts[b[2]]&&!b[5]?.village&&Math.max(Math.abs(b[0]),Math.abs(b[1]))>=2?townButton(localText(N[b[2]])+' '+b.slice(0,2)+' · '+(b[7]?L('Osnuj','Found'):L('Bez posade','No garrison')),'foundTown('+i+')',false,!b[7]||!working(b)||s.r[0]<18||s.r[1]<8||s.r[5]<10):'').join('')+townButton(L('Vojska','Army'),'provDlg.close();openTab(3)'))
 provDlg.scrollTop=scroll
}
function foundTown(i){settle(i);let h=province(s.build[i]);if(h)showProvince(h.uid)}
function districtMap(p){
 let h=p.h,slots=[5,6,9,10,1,4,8,13,14,11,7,2,0,3,12,15],paths='',sprites='',pad=''
 for(let k=0;k<16;k++){
 let i=k%4,j=Math.floor(k/4),x=190+(i-j)*43,y=68+(i+j)*21,n=slots.indexOf(k),kind=h.lots[n],busy=n===h.lots.length&&h.site
 pad+='<path fill="'+((i+j)%2?'#627638':'#718541')+'" stroke="#4f622e" d="M'+x+' '+(y-21)+'l43 21 -43 21 -43 -21Z"/>'
 if(i<3)paths+='M'+x+' '+y+'l43 21'
 if(j<3)paths+='M'+x+' '+y+'l-43 21'
 if(kind!=null||busy){
 let idx=civic[busy?h.site.i:kind][0];buildingIcon(idx)
 sprites+='<image x="'+(x-32)+'" y="'+(y-48)+'" width="64" height="64" opacity="'+(busy?.5:1)+'" href="'+miniatures.get(idx)+'"><title>'+localText(N[idx])+'</title></image>'
 if(busy)sprites+='<text x="'+x+'" y="'+y+'" fill="#fff">⚒</text>'
 }}
 let jobsHere=h.lots.filter(i=>![0,4].includes(i))
 let names=['Anica','Stefan','Milan','Zora','Dara','Nikola','Vid','Ilija','Mila','Petar','Vera','Pavle','Luka','Vuk','Jelena','Bogdan']
 let workersList=Array.from({length:h.people},(_,i)=>'<div>'+names[(i+h.uid*3)%16]+' '+(i+1)+' · '+(jobsHere[i]!=null?localText(N[civic[jobsHere[i]][0]]):L('Slobodan','Available'))+'</div>').join('')
 return '<div class="provinceScene"><svg viewBox="0 0 380 225">'+pad+'<path d="'+paths+'" stroke="#b39a69" stroke-width="5"/>'+sprites+'</svg><div><h3>'+p.name+'</h3>'+workersList+(jobsHere.length>h.people?'<strong>⚠ '+L('Nedostaje radnika','Missing workers')+' '+(jobsHere.length-h.people)+'</strong>':'')+'</div></div>'
}

const peopleSheets=['assets/graphics/graphics-12.webp','assets/graphics/graphics-13.webp'].map(url=>{
 let sheet=new Image();sheet.onload=()=>{figures.clear();if(typeof s!=='undefined'&&s&&tab===7&&$('face'))portraitPlus()};sheet.src=url;return sheet
})
function suit(k){return ({2:10,3:1,4:2,5:3,9:4,12:5,13:5,14:5,15:6,16:6,17:7,18:8,22:9,42:0,43:11,44:5})[k]??0}
const textiles=['#916138','#b8a280','#26324a','#d9cbb8','#283f56','#51493e','#792b20','#444326','#685f58','#756544','#bda17d','#672529']
function bust(context,id,rear,x,y,w,h){
 let img=peopleSheets[+rear];if(!img.naturalWidth)return
 let u=id%4,v=Math.floor(id/4),m=[3,5,6,5][u]
 context.drawImage(img,u*362+m,v*362+2,362-2*m,356,x,y,w,h)
}
function roundShade(x,y,w,h,lo,mid,hi){
 let f=g.createLinearGradient(x-w,y-h*.25,x+w,y+h*.25)
 f.addColorStop(0,lo);f.addColorStop(.28,hi);f.addColorStop(.57,mid);f.addColorStop(1,lo);return f
}
function muscle(x,y,u,v,r,b,col,shadow,bright){
 let len=Math.hypot(u-x,v-y);if(len<.05)return
 g.save();g.translate(x,y);g.rotate(Math.atan2(y-v,x-u)+Math.PI*.5)
 let f=roundShade(0,0,r,0,shadow,col,bright)
 g.fillStyle=f;g.beginPath();g.moveTo(-r,0);g.bezierCurveTo(-r,-r*1.26,r,-r*1.26,r,0);g.quadraticCurveTo(r*1.14,len*.44,b,len)
 g.quadraticCurveTo(0,len+b,-b,len);g.quadraticCurveTo(-r,len*.5,-r,0);g.fill();if(r>1.4)clothSurface(arguments[9]??5,-r*1.2,-r,2.4*r,len+2*r,arguments[9]!=null?.57:.26);g.restore()
}
function craftBody(k,s,dx,sy,back,hit,log,rank,tailor,twist=0){
 let id=suit(k),skirt=id===2||id===11,cloth=textiles[id]
 g.save();g.translate(dx,sy);g.rotate(Math.atan2(dx,23)+s*.018)
 let hem=skirt?27.5:id===8?21:18.5,flare=skirt?9:6.5
 let grad=roundShade(0,20,flare,0,'#271d19',cloth,id===2?'#54617d':id===11?'#973e35':'#a37a54')
 g.fillStyle=grad;g.beginPath();g.moveTo(-5,10);g.lineTo(5,10);g.quadraticCurveTo(5.2,hem-4,flare+s,hem-.6);g.bezierCurveTo(3+s,hem+.6,-2+s,hem+1.1,-flare+s*.8,hem);g.quadraticCurveTo(-5.1,hem-3,-5,10);g.closePath();g.fill()
 clothSurface(id,-10,10,20,20,.46);for(let j=-4;j<=4;j+=2)limb(j,12,j*flare/5+s*.5,hem-.6,.5,j%4?'#ffedba35':'#160c0a4a')
 let w=[18,19,18,18,18,17.5,19,19,18.7,18,18,18][id]
 g.save()
 g.beginPath();g.moveTo(-12,-12);g.lineTo(12,-12);g.lineTo(12,1);g.lineTo(6.4,3);g.lineTo(5,11.7);g.lineTo(-5,11.7);g.lineTo(-6,3);g.lineTo(-12,1);g.closePath();g.clip()
 g.translate(0,4);g.transform(1,twist*.026,-.018*twist,1,0,0);g.translate(0,-4)
 bust(g,id,back,-w*.5,-9.5,w,22.4)
 g.restore()
 if(!back&&[6,10,0,3].includes(id)){
 let fabric=id===3?'#ebdfc8':'#70452b'
 poly(roundShade(1,14,5,0,'#342014',fabric,id===3?'#fff4de':'#b68252'),-3,11,5,11,6,21,2,22,-3,21)
 }
 if(rank&&id===8){
 poly(roundShade(1,5,6,0,'#302d2e','#687685','#cad1ce'),-4,4,5,4,4,12,-4,12)
 for(let i=6;i<12;i+=2)limb(-4,i,5,i-.3,.48,'#d3e3ef')
 }
 if(tailor)limb(-5.8,hem-1,5.9,hem-1,.75,tailor===2?'#dca958':'#d3b379')
 for(let i=-4;i<5;i+=2){
  let end=hem-.28+Math.sin(i*2+s)*.48
  g.beginPath();g.moveTo(i,13);g.quadraticCurveTo(i+.29*twist,15,i*flare/5+s*.77,end)
  g.strokeStyle=i%4?'#f4d49c45':'#1c110c58';g.lineWidth=.48;g.stroke()
 }
 limb(-5.5,12,5.3,12,2.1,'#392213');limb(-5,11.5,5,11.5,.55,'#bc8550')
 if(!back){rect('#d7ac6b',1,11,2.6,2);rect('#59412c',1.5,11.5,1.6,1)}
 oval(roundShade(-4,14,2.3,0,'#2b1b11','#634427','#92633e'),-4,14.5,2.35,2.6);limb(-6,13.6,-2,13.6,.48,'#d09860')
 if((id===5&&techLook()[6])||k===44){let x=back?-3:4;oval('#ffd05c44',x,-5,4,4);oval('#d49f41',x,-5,1.6,1.5);oval('#fff6bd',x,-5,1,1)}
 g.restore()
}
function realArm(ax,ay,ex,ey,hx,hy,k,far){
 let id=suit(k),cloth=textiles[id],long=[2,4,7,8,9,11].includes(id)
 let col=far?'#513827':cloth
 muscle(ax,ay,ex,ey,2.52,1.95,col,'#241915',far?cloth:['#ba8151','#e5caa4','#45536d','#fff2d8','#496389','#777063','#aa4f32','#686442','#a8a299','#958866','#dec7a5','#9c4841'][id],id)
 let mx=(ax+ex)/2,my=(ay+ey)/2
 oval(roundShade(ex,ey,1.98,0,'#30221a',col,far?cloth:'#b38a66'),ex,ey,1.95,1.9)
 limb(mx-1.4,my,mx+1.3,my-.7,.46,'#150e0d47')
 muscle(ex,ey,hx,hy,1.85,1.22,long?cloth:far?'#77472c':'#b57751','#381f15',long?(id===8?'#a9a6a0':'#96724c'):'#e8b588')
 let sleeve=Math.atan2(hy-ey,hx-ex)
 g.save();g.translate(ex,ey);g.rotate(sleeve)
 limb(.5,-1.68,.5,1.68,1.16,long?col:'#b09068')
 limb(.96,-1.55,.96,1.55,.32,long?'#beaa8f':'#e6c59d');g.restore()
 let u=hx*.78+ex*.22,v=hy*.78+ey*.22
 if(long||id===0||id===6)muscle(u,v,hx,hy,1.62,1.34,'#644028','#281913','#a97849')
 g.save();g.translate(hx,hy);g.rotate(sleeve)
 oval(roundShade(.4,0,2,0,'#522f1e',far?'#815239':'#ad7149','#e5aa7c'),.4,0,1.9,1.34)
 for(let j=0;j<3;j++)limb(1,-.72+j*.62,2.26-j*.19,-.54+j*.6,.61,far?'#946142':'#c3875c')
 oval(far?'#95603b':'#e5a678',.32,-1.05,.94,.55);g.restore()
}
function forgedTool(action,x,y,a){
 g.save();g.translate(x,y);g.rotate(a)
 let steel=roundShade(2,-16,8,0,'#272526','#65727b','#f1f3e8')
 muscle(0,-17,0,4,1.1,.88,'#8f532c','#472917','#dfad6b')
 for(let j=2;j<6;j++)limb(-1,-j,1,-j+.28,.62,'#482816')
 if(action==='axe'){
 poly(steel,-2,-19,2,-19,8,-21,10,-18,10,-14,9,-11,3,-15,-2,-15)
 limb(8,-21,9.8,-17,.8,'#f9f3de');limb(9.8,-17,9,-11,.8,'#cfdbdd')
 }else if(action==='hammer'){
 poly(steel,-6,-19,4,-19,6,-18,6,-15,3,-15,-6,-15)
 rect('#d7d2b9',-6,-19,11,.64);rect('#3d3e40',-6,-18.5,1.6,3.5)
 }else{
 g.beginPath()
 if(action==='sickle'){g.moveTo(0,-14);g.bezierCurveTo(13,-19,10,-27,4,-28);g.bezierCurveTo(13,-26,12,-16,0,-11)}
 else{g.moveTo(-11,-13);g.quadraticCurveTo(0,-24,12,-13);g.quadraticCurveTo(0,-18,-11,-13)}
 g.fillStyle=steel;g.fill();g.strokeStyle='#d8d7c5';g.lineWidth=.5;g.stroke()
 }
 g.restore()
}
const carriedProps=new Image()
carriedProps.src='assets/graphics/graphics-14.webp'
function showHandLoad(code){
 const index=({2:7,3:0,4:2,12:8,13:9,14:10,20:4,21:3,24:5,25:1,40:6,99:11,46:8,47:10})[code]??(code>=40&&code<=94?6:-1)
 if(index<0||!carriedProps.naturalWidth)return loadGoods(code,0,0)
 let w=[12,19,15,13,16,30,13,12,14,14,14,10][index],h=[13,14,12,12,12,12,13,14,12,12,12,11][index]
 g.drawImage(carriedProps,index%4*362+1,Math.floor(index/4)*362+1,360,360,-w/2,-h+(index===5?3:1.5),w,h)
}
function clothSurface(id,x,y,w,h,amount){
 let sheet=peopleSheets[1]
 if(!sheet.naturalWidth)return
 g.save();g.clip();g.globalAlpha*=amount
 g.drawImage(sheet,id%4*362+139,Math.floor(id/4)*362+190,83,119,x,y,w,h)
 g.restore()
}

const civicLots=[
['Gradski trg','Town square',14,12,'Sajam svakih 20 dana donosi 4 zlata i raspoloženje.','Fair every 20 days earns 4 gold and lifts spirits.'],
['Vatrogasna stanica','Fire station',18,8,'Gasi požare za dva dana. Sa bunarom za jedan.','Extinguishes fires in two days, one with a well.'],
['Ledara','Icehouse',12,18,'Usporava kvarenje hrane za 75%.','Reduces spoilage by 75%.'],
['Konjička straža','Patrol stable',24,10,'Konjička patrola uz jednu posadu. Odbrana +2.','Mounted patrol with a garrison. Defence +2.'],
['Groblje','Cemetery',7,8,'Smanjuje posledice gladi i bolesti.','Softens the impact of hunger and illness.'],
['Pozorište','Theatre',26,12,'Predstave povećavaju zadovoljstvo za 7.','Performances increase happiness by 7.'],
['Javno kupatilo','Bathhouse',18,18,'Skraćuje epidemije. Zahteva bunar.','Shortens outbreaks. Requires a well.'],
['Pijaca stoke','Livestock market',16,6,'Kupovina i prodaja goveda i konja.','Buy and sell cattle and horses.'],
['Svetionik','Lighthouse',16,30,'Na obali. Rizik od pirata pada na 4%.','Coastal. Reduces piracy risk to 4%.'],
['Kraljevski vrt','Royal garden',20,8,'Prestiž i odnosi sa susedima rastu svakih 10 dana.','Prestige and relations improve every ten days.'],
['Strelište','Archery range',16,5,'Posade treniraju i stiču iskustvo.','Garrisons practise and earn experience.'],
['Zatvor','Prison',15,23,'Zadržava razbojnike posle pobede i odlaže njihov povratak.','Detains defeated raiders and delays new raids.'],
['Poligon','Training yard',14,8,'Trening mačevanja za posade.','Sword drills for garrisons.'],
['Građevinci','Builders',18,8,'Automatske popravke pri stanju od 75% ili manje. Trošak 2 drveta po objektu.','Automatically repairs buildings at 75% condition or below. Costs 2 wood per repair.'],
['Šumar','Forester',12,3,'Sadi stabla na slobodnim poljima.','Plants trees on open land.'],
['Vojna radionica','Military workshop',22,10,'Pravi strele od drveta i popravlja opremu gvožđem.','Makes arrows from wood and repairs gear with iron.']]
for(let [i,[sr,en,w,h,a,b]] of civicLots.entries()){
 let k=i+73;N[k]=sr;dict[sr]=en;dict[a]=b;desc[k]=a;cost[k]=[w,h];duration[k]=6+Math.ceil((w+h)/9);jobs[k]='Upravnik';recipes[k-23]=null
}
groups.push(['Opština',73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88])
jobs[87]=N[87];jobs[88]=jobs[16];jobs[86]='Građevinar'
dict['Građevinar']='Builder' 
const civicTitle=k=>k>=73?civicLots[k-73][+english]:localText(N[k])
const civicDesc=k=>k===21?L(desc[21],'2 leather or 2 cloth → 1 clothes in 4 days'):k>=73?civicLots[k-73][4+Number(english)]:desc[k]
const commons=()=>s.world.commons??={wage:1,prestige:0,prison:0,lost:0,arrears:0,autoSalt:false}
function preserveMeal(){
 let r=s.r,i=r[24]?24:r[13]?13:-1
 if(i<0||!r[38]||!count(49)||r[39]>=space())return false
 let n=Math.min(4,r[i],space()-r[39])
 if(i===13&&food()-n<4)return false
 r[38]--;r[i]-=n;grant(39,n)
 if(i===13)s.world.fish=Math.min(r[13],s.world.fish||0)
 return true
}
function civicDay(){
 let d=s.day,r=s.r,o=commons(),w=s.world,gs=garrisons()
 if(s.storm&&q()!=3)o.wet=d+3
 if(s.storm&&q()!==3&&d%6===2){
  let candidates=s.build.map((b,n)=>n).filter(n=>n&&!s.build[n][3]&&!posts[s.build[n][2]])
  w.bolt=d
  if(candidates.length&&Math.random()<.16){let n=candidates[Math.floor(Math.random()*candidates.length)];s.fire[n]=d+9;eventLog(L('Grom je izazvao požar','Lightning started a fire'))}
 }
 if(w.bolt===d)emitFX('thunder',.32)
 if(count(36)&&d%32===15)emitFX('castle',.26)
 if(d%8===0&&count(77)&&s.vacant>(o.vacant||0))s.mood=Math.min(100,s.mood+2)
 o.vacant=s.vacant
 if(count(74))for(let key of Object.keys(s.fire))if(s.fire[key]-d<=(count(38)?8:7))delete s.fire[key]
 if(count(79)&&count(38)&&s.cool.ill>d)s.cool.ill--
 if(o.autoSalt&&d%4===0)preserveMeal()
 if(d%10===0){
 let wages=Math.ceil(w.people.filter(p=>p.job).length*o.wage/5)
 o.arrears=Math.max(0,wages-r[5]);r[5]=Math.max(0,r[5]-wages);o.paid=wages-o.arrears
 if(o.arrears)s.mood=Math.max(0,s.mood-3)
 if(count(82)){o.prestige++;s.rel=Math.min(100,s.rel+1)}
 if(count(73)&&d%20===0){grant(5,4);s.mood=Math.min(100,s.mood+5);o.fair=d+3;eventLog(L('Sajam na trgu','Market fair'))}
 let train=+!!count(83)+ +!!count(85)
 if(train)for(let b of gs)b[13]=Array.from({length:b[7]},(_,i)=>Math.min(50,(b[13]?.[i]||0)+train))
 if(o.prison)o.prison=Math.max(0,o.prison-1)
 for(let b of s.build.slice(1))if(!b[3]&&b[2]!==3&&b[2]!==40){
 let c=yard(b)
 c.wear=Math.min(100,(c.wear||0)+(working(b)?1:4))
 
 }
 }
 if(d%5===0){
 for(let i of [13,24,21,4]){
 let excess=Math.max(0,r[i]-(i===4||i===13?24:2))
 let left=o['rot'+i]=(o['rot'+i]||0)+excess*(i===4||i===13?.5:1)*(q()===3?.01:q()===1?.07:.04)*(count(75)?.25:1)
 let loss=Math.min(excess,Math.floor(left))
 r[i]-=loss;o.lost+=loss;o['rot'+i]=left%1
 }
 w.fish=Math.min(w.fish||0,r[13])
 }
 if(food()<4&&r[39]){let n=Math.min(4,r[39]);r[39]-=n;grant(13,n)}
}
function buildersArt114(){
 g.save()
 g.scale(-1,1);extraBuilding(32);g.restore()
 const beam=(x,y,u,v)=>{limb(x,y,u,v,3,'#452719');limb(x-.5,y-.5,u-.5,v-.5,1.25,'#c28a4f')}
 for(let x of [-39,-29])beam(x,4,x+15,-46)
 for(let i=0;i<10;i++)beam(-38+i*1.5,-i*5,-28+i*1.5,-i*5)
 for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
  let x=13+j*8+i*4,y=14-j*3-i*7
  poly('#776859',x,y,x+8,y-3,x+8,y-9,x,y-6)
  poly('#b4a58d',x,y,x-7,y-3,x-7,y-9,x,y-6)
  diamond('#e7d8bb',x,y-6,7.6)}
 beam(27,-38,44,-38)
 for(let x of [32,42])limb(x,-38,x,-32,1,'#281810')
 rect('#412116',29,-33,17,16);rect('#923d26',30,-32,15,14)
 limb(34,-20,41,-29,2,'#e0ad62');limb(38,-31,44,-26,3,'#fff1c4')
 limb(42,-20,34,-30,1.6,'#ffdd99');limb(31,-27,37,-31,2.6,'#dce1d2')
 return true
}
function repairTarget114(job){
 return s.build.find(a=>cell98(a)===job.key&&a[2]===job.kind&&!a[3])
}
function upkeep114(b){
 const c=yard(b)
 let job=c.repair114
 if(!job){
  if((c.check114||0)>s.world.tick98)return
  c.check114=s.world.tick98+8
  if(s.r[0]<2)return
  const busy=new Set(s.build.filter(a=>a[2]===86&&working(a)).map(a=>a[5]?.repair114?.key))
  const candidates=s.build.slice(1).filter(a=>!a[3]&&inside(a)&&a[5]?.wear>=25&&!exhausted(a)&&!busy.has(cell98(a)))
  candidates.sort((a,d)=>d[5].wear-a[5].wear||streetLength([dock(b),dock(a)])-streetLength([dock(b),dock(d)]))
  for(const a of candidates){
   const path=a===b?[dock(b),point(b,14,16)]:route98(b,a)
   if(!path)continue
   job=c.repair114={key:cell98(a),kind:a[2],path,age:0,travel:Math.max(4,Math.ceil(streetLength(path)/4))}
   break
  }
  if(!job)return
 }
 const finish=job.travel+16
 if(++job.age===finish){
  const a=repairTarget114(job)
  if(a&&inside(a)&&!exhausted(a)&&yard(a).wear>=25&&s.r[0]>=2){
   s.r[0]-=2;yard(a).wear=0;c.fixed114=(c.fixed114||0)+1;workforce()
  }
 }
 if(job.age>=finish+job.travel)delete c.repair114
}
function repairView114(b,list){
 const j=b[5]?.repair114
 if(!j||!working(b)||absent98(b)||s.cool.revolt>s.day)return
 const age=j.age+fraction(),back=age>=j.travel+16
 if(age<j.travel||back){
  let a=walkingPoint(j.path,back?Math.max(0,1-(age-j.travel-16)/j.travel):age/j.travel,back)
  actor(list,a.p,42,back?0:21,a.face,1,0,1,a.heading,'',0,a.d)
 }else{
  let [x,y]=j.path.at(-1),target=repairTarget114(j),face=target&&xy(target)[0]<x?-1:1
  list.push([y+4,()=>builder(x,y,face,age*.98,0)])
 }
}
function repairInfo114(c){
 const j=c.repair114
 const status=j?(j.age>=j.travel+16?L('Povratak','Returning'):j.age<j.travel?L('Na putu','On the way'):L('Popravka','Repairing'))+' · '+civicTitle(j.kind):s.r[0]<2?L('Nedostaje drvo','Needs wood'):L('Čeka posao','On standby')
 return '<p>'+status+'</p>'+L('Završene popravke','Completed repairs')+' · '+(c.fixed114||0)
}

function civicArt(k){
 if(k===87){sprite(1,17);for(let x of [-32,-22,31]){g.save();g.translate(x,11);g.scale(.36,.36);woodSprite();g.restore()}return true}
 if(k===88){extraBuilding(45);for(let j=-2;j<=2;j++)limb(23+j*2,10,24+j*4,-10,1.6,'#edc782');return true}
 if(k===86)return buildersArt114()
 if(townArt103(k))return true
 const line=(color,x,y,u,v,w)=>limb(x,y,u,v,w,color)
 const wood='#482b20',oak='#945329',gold='#efbd64',red='#982e28',slate='#344450',cream='#f5dfaf',stone='#938574',ink='#241e20'
 const meadow=k===77||k===82, yard=[76,80,83,85].includes(k)
 diamond('#514534',0,1,52);diamond(meadow?'#647334':yard?'#ae8955':'#968876',0,-1,51)
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
 let x=(i-j)*5.5,y=(i+j)*2.75-1
 if(meadow||yard){line('#57351e44',x-2,y,x+2,y-1,1);line(meadow?'#b6bb5c':'#dcc180',x,y,x+2,y-(meadow?3:1),1)}
 else diamond(['#b6a48b','#c9b99d','#ad9a84','#c2ae90'][Math.abs(i*7+j*3+i*j)%4],x,y,5)
 }
 function rail(side,back=false,h=9){
 let y=u=>(back?-1:1)*(23-u/2)
 for(let v of [2,h-2]){
 line(wood,side*10,y(10)-v,side*46,y(46)-v,2.8)
 line('#c18a4c',side*10,y(10)-v-.8,side*46,y(46)-v-.8,1)}
 for(let u=10;u<=46;u+=9){
 let x=side*u,b=y(u)
 rect(wood,x-1.6,b-h,3.2,h+1);rect(oak,x-1.5,b-h,1.5,h);diamond(gold,x,b-h,2)}
 }
 function keg(x,y){
 oval('#21151055',x+2,y,6,2.5)
 oval(wood,x,y-5,5.4,7);for(let i=-3;i<=3;i+=2)rect(i<0?'#c58344':oak,x+i,y-10,1.6,10)
 for(let i of [2,8])line(slate,x-4.6,y-i,x+4.6,y-i,1.3)
 oval('#d6a259',x,y-10,5,2);oval('#543520',x,y-10,4,1.4)}
 function bush(x,y,flowers){
 oval('#242b1e66',x+2,y,7,3)
 for(let i=0;i<9;i++){
 let u=x+4*Math.sin(i*4),v=y-4+Math.cos(i*4)*2
 oval('#23462a',u,v,3,3);oval(i%2?'#567937':'#709440',u-.6,v-1,2.5,2)
 if(flowers)oval(i%3?'#f6d284':'#dd4955',u-.6,v-2,1.2,1.2)}
 }
 function canopy(x,y,col){
 g.save();g.translate(x,y)
 for(let a of [-12,12]){rect(wood,a-1,-21,2,22);rect(gold,a-1,-21,1,21)}
 rect(wood,-13,-9,26,10);for(let i=0;i<3;i++)rect(oak,-12,-8+i*3,24,2.3)
 rect('#dfb377',-14,-11,28,3)
 for(let i=0;i<7;i++){
 let x=i*4-14,c=i%2?cream:col
 poly(c,x,-18,x+4,-18,x+4,-15,x+2,-14,x,-15)
 poly(c,x,-18,x+4,-18,x+4-2,-27,x-2,-27)
 oval(i%3?'#c94f24':gold,x+2,-12,2.3,1.8)}
 line(wood,-16,-27,12,-27,1.4);g.restore()
 }
 if(k===73||k===82){
 if(k===73){canopy(-26,-3,red);canopy(26,-3,'#346267');flag(-31,-29,red)}
 else for(let d of [-1,1]){
 for(let i=0;i<5;i++)bush(d*(16+i*6),-12+i*3,true)
 for(let i=0;i<4;i++)bush(d*(13+i*7),18-i*3.5,true)
 for(let x of [21,34]){rect(wood,d*x-1,-27,3,27);for(let j=0;j<3;j++)bush(d*x,-10-j*7,false)}}
 for(let [y,r,col] of [[8,21,'#514238'],[6,21,stone],[3,21,cream],[2,18,'#35505a'],[3,16,'#5e9eaa'],[2,13,'#7ebaba']])oval(col,0,y,r,r*.44)
 for(let i=-3;i<=3;i++)line('#655746',i*5,12-i*i*.49,i*5,15-i*i*.49,1)
 rect(stone,-3,-23,6,28);rect(cream,-3,-23,2,27)
 for(let y of [-11,-22]){oval('#645141',0,y+2,11,4);oval(cream,0,y,11,4);oval('#458291',0,y,9,3)}
 oval(gold,0,-27,3,4)
 for(let d of [-1,1])for(let j=0;j<15;j++){let u=(j/15+t)%1;oval('#e5fcff',d*(8+7*u),-22-9*u+34*u*u,.7,1.25)}
 return true}
 if(k===77||k===83||k===85){
 for(let d of [-1,1])rail(d,true)
 if(k===77){
 for(let d of [-1,1]){for(let i=0;i<4;i++)bush(d*34,-i*6,false)}
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
 let x=(i-j)*12,y=(i+j)*6+3
 diamond('#47402c',x,y,10);diamond('#9a8059',x,y-1,9)
 rect('#66584f',x-2,y-15,5,14);rect('#e0d4b9',x-2,y-16,3,15)
 rect('#685d54',x-5,y-12,11,4);rect(cream,x-5,y-12,10,2)
 oval('#c23838',x+4,y,1.6,1.3)}
 }else{
 for(let x of [-23,0,23]){
 let y=Math.abs(x)*.38-5
 for(let d of [-1,1])line(wood,x+d*7,y,x,y-20,3)
 rect(oak,x-2,y-30,4,31)
 if(k===83){
 for(let i=6;i;i--)oval([red,cream,red,cream,slate,'#bd8d49'][i-1],x,y-20,1.9*i,2*i)
 line(wood,x,y-20,x+10,y-14,1);line(cream,x+8,y-16,x+11,y-14,2)}
 else{
 line(wood,x-10,y-21,x+10,y-21,4);oval('#c69146',x,y-27,5,6)
 for(let i=0;i<3;i++)rect('#8c572a',x-5,y-30+3*i,10,1)
 oval(wood,x,y-15,8,9);oval(red,x,y-16,7,8);rect(gold,x-1,y-23,2,14);rect(gold,x-6,y-18,12,2);oval(slate,x,y-16,2,2)}
 }
 keg(-11,15);keg(11,15)}
 for(let d of [-1,1])rail(d)
 return true}
 if(k===81){
 for(let i=0;i<10;i++){let w=21-i*.95,y=5-i*7
 oval(i===3||i===7?red:i%2?'#998979':'#ae9d85',0,y,w,8)
 oval(i===3||i===7?'#cf5636':'#d5c6a8',-5,y-1,w-6,7)
 if(i%3===1)rect(ink,-4,y-3,3,6)
 for(let j=0;j<4;j++)rect('#45342944',j*8-13+i%2*3,y+2,1,4)}
 for(let y of [-62,-66])oval(y===-62?ink:stone,0,y,19,7)
 rect(ink,-12,-85,24,19)
 for(let x of [-10,-3,4]){rect('#ee9432',x,-84,5,16);rect('#ffec98',x,-83,4,13)}
 oval('#ffd06a77',0,-75,16+Math.sin(t*4),10)
 for(let x=-15;x<=15;x+=5)rect(ink,x,-68,1,9)
 line(ink,-15,-68,15,-68,1.5)
 poly(slate,-17,-85,0,-103,17,-85);poly('#657889',-17,-85,0,-103,-4,-85);oval(gold,0,-103,2,2)
 keg(24,7);return true}
 if(k===80||k===76){
 for(let d of [-1,1])rail(d,true)
 if(k===80){canopy(-17,-9,'#9c5629');canopy(15,-9,'#576d47');animal(-12,9,2,-1);animal(15,8,1,1)}
 else{block(-12,-4,20,21,false,'#624335');g.save();g.translate(-12,-4);g.transform(1,.5,0,1,0,0)
 rect(wood,-18,-18,16,18);rect(ink,-16,-16,12,14)
 for(let i=0;i<4;i++)rect(oak,-16,-8+i*2,12,1.6)
 line(gold,-16,-8,-4,-1,1);rect('#b78048',-18,-18,16,2);g.restore();flag(-13,-53,red);horse(10,13,1,0)}
 for(let d of [-1,1])rail(d)
 return true}
 if(k===74){block(-20,-7,13,46,true,red);oval(ink,-20,-48,7,8);oval(gold,-20,-48,4,5);rect(gold,-25,-45,10,2)}
 if(k===79){block(-21,-4,14,26,true,'#397271');rect(wood,14,-54,8,30);rect(stone,12,-56,12,5)}
 const w=k===78?33:27,h=k===75?17:30,x=k===74?8:0
 g.save();g.translate(x,12)
 block(0,0,w,h,k!==78,k===84?null:k===74?red:k===75?'#55758a':k===78?'#96354a':'#367a77')
 if(k!==84){
 let a=w+4,b=-h-w*1.65
 for(let d of [-1,1])for(let row=1;row<10;row++){
 let u=row/10,Y=b+(w*1.65+3)*u
 line(d===1?'#170f143b':'#fbd59366',0,Y,d*a*u,Y-u*(3+a/2),.7)
 for(let j=1;j<row;j++){
 let z=(j+(row%2)*.5)/row
 line('#33181444',d*a*u*z,Y-u*(3+a/2)*z,d*a*(u+.1)*z,Y+(w*1.65+3)*.1-(u+.1)*(3+a/2)*z,.6)
 }}
 line(wood,0,b,0,3-h,1.5);oval(gold,0,b,1.6,1.6)}
 for(let d of [-1,1]){
 g.save();g.transform(d,-.5,0,1,0,0)
 for(let y of [-h,-3]){rect(wood,0,y,w,3);rect('#bd915b',0,y,w,1)}
 for(let a of [1,w-3]){rect(wood,a,-h,2,h);rect('#ae7848',a,-h,1,h)}
 if(k===78){
 rect('#2f1a27',3,-27,27,24)
 for(let i=0;i<4;i++){
 let a=4+i*7;poly(i%2?'#cf4952':'#871e39',a,-26,a+7,-26,a+4,-19,a,-18)}
 for(let a of [4,23]){rect(red,a,-25,5,22);rect('#e55352',a,-25,1,22);rect(gold,a,-14,5,2)}
 rect(gold,2,-28,29,2);rect('#e2a750',1,-5,31,3)
 }else{
 let y=k===75?-9:-16
 oval(ink,13,y,8,6);rect(ink,5,y,16,-y)
 for(let i=0;i<5;i++)rect(k===84?stone:i%2?wood:oak,7+i*3,y-3,k===84?1.2:2.7,3-y)
 for(let a of [-3,y+1])rect(slate,6,a,14,1.7)
 if(k===75)for(let i=2;i<w;i+=3)poly('#daeff5',i,-17,i+2,-17,i,-14+i%5)
 if(k===84){rect(ink,8,-26,11,6);for(let a=9;a<19;a+=3)rect(stone,a,-26,1,6)}
 }
 g.restore()}
 g.restore()
 if(k===74){for(let i of [-32,-24])line(wood,i,9,i+13,-36,2.3);for(let i=0;i<=9;i++)line('#dbac67',-32+i*1.4,8-i*4.8,-24+i*1.4,8-i*4.8,1.6);keg(28,10);keg(17,15)}
 if(k===79){for(let i=0;i<8;i++){let p=(i/8+t*.24)%1;oval('#fff5db55',18+Math.sin(t+i)*5,-58-31*p,3+p*5,3+p*4)}
 oval(wood,-19,11,10,6);oval(cream,-19,8,10,5);oval('#61a8aa',-19,8,8,4)}
 if(k===75){for(let i=0;i<3;i++){let x=14+i*7,y=15-i*3;rect('#669ab3',x,y-7,7,7);diamond('#ddf7ff',x+3,y-7,5)}}
 if(k===84){block(-24,2,10,34,true,null);flag(-24,-39,red)}
 if(k===78){for(let d of [-1,1]){bush(d*26,8,true);flag(d*26,-34,red)}}
 return true
}
let followID=null,currentWorker=null,subjects=[],routesNow=[],lastStepSound=0,tracked=new Map(),tracks=[],lastScene,bridgeLift=0,peopleById=new Map(),social=[],nextWildSound=0
function citizenAt(b){return b&&(replacement99(b)||peopleById.get(b[5]?.resident))}
const bubbles97=[],heads97=[]
function complaints97(p){
 const list=[]
 if(food()<=0)list.push(['bread',L('Nema hrane','No food')])
 if(s.cool.ill>s.day)list.push(['health',L('Bolest u selu','Illness in the village')])
 if(q()===3&&!s.r[12]&&!(s.cool.dress>s.day))list.push(['coat',L('Nema zimske odeće','No winter clothes')])
 if((p?.job||p?.cover99)&&commons().arrears>0)list.push(['pay',L('Neisplaćena plata','Unpaid wages')])
 if(s.mood<55&&s.tax===2)list.push(['tax',L('Visok porez','High taxes')])
 if(s.mood<55&&s.cool.wolves>s.day)list.push(['wolf',L('Vukovi u blizini','Wolves nearby')])
 return list
}
function speech97(icon){
 const ink='#422819'
 g.lineJoin='round';g.lineCap='round'
 function paint(col,stroke=ink,w=1.1){g.fillStyle=col;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
 function dot(x,y,a,b,col,stroke=null){g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);paint(col,stroke)}
 function shape(col,...v){g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();paint(col)}
 function line(col,w,...v){g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 g.beginPath();g.moveTo(-6,10);g.bezierCurveTo(-23,6,-18,-12,0,-12);g.bezierCurveTo(22,-12,21,11,3,11);g.quadraticCurveTo(1,15,-4,17);g.quadraticCurveTo(-2,13,-3,11);g.closePath()
 g.shadowColor='#1a110b88';g.shadowBlur=3;g.shadowOffsetY=2;paint('#fff5d5','#361f15',1.65);g.shadowBlur=g.shadowOffsetY=0;g.shadowColor='transparent'
 if(icon==='bread'){
 g.save();g.rotate(-.35);dot(0,0,10,5.7,'#bb561a',ink);dot(0,-1,9,4.3,'#ee9c35')
 for(let x of [-5,0,5]){line('#96431b',2,x-1,-4,x+1,-.4);line('#ffe5a4',1,x,-4,x+2,-1)}g.restore()
 }else if(icon==='health'){
 shape('#bc3423',-2.7,-8,2.7,-8,2.7,-3,8,-3,8,3,2.7,3,2.7,8,-2.7,8,-2.7,3,-8,3,-8,-3,-2.7,-3)
 }else if(icon==='coat'){
 shape('#407497',-3,-7,-7,-5,-10,1,-6,3,-5,0,-5,7,5,7,5,0,6,3,10,1,7,-5,3,-7,0,-4)
 line('#f9d38d',1.5,-3,-6,0,-3,3,-6);line(ink,1,-5,3,5,3)
 }else if(icon==='wolf'){
 shape('#737577',-10,-8,-3,-5,3,-5,10,-8,8,2,0,9,-8,2)
 shape('#ddd4be',-5,1,0,3,5,1,0,8);dot(0,5,2,1.4,ink)
 for(let d of [-1,1])line('#ffca57',1.6,d*5,-2,d*2,-.5)
 }else{
 dot(-2,0,7.5,7.5,'#eda529',ink);dot(-2,0,5.2,5.2,'#ffd866','#af631f')
 line('#9f5217',1.5,-2,-3,-2,3)
 if(icon==='tax'){line(ink,3,7,6,7,-5);shape('#c3441e',3,-3,7,-9,11,-3)}
 else line('#ac2b18',3,-9,7,6,-7)
 }
}
function showNeeds97(){
 bubbles97.length=0
 if(!heads97.length||document.body.classList.contains('film90'))return
 const scale=Math.max(.78,Math.min(1.36,.62+z*.22)),ratio=screenDensity(),round=Math.floor(t/1.85)
 g.save();g.setTransform(ratio,0,0,ratio,0,0)
 for(let i=0;i<heads97.length;i++){
 let h=heads97[(i+round)%heads97.length],p=h.p
 let list=complaints97(p);if(!list.length)continue
 let x=h.x,y=h.y-20*scale+Math.sin(t*3+(p?.id||0))*.85
 if(x<0||x>innerWidth||y<10||y>innerHeight||bubbles97.some(b=>Math.abs(b.x-x)<34*scale&&Math.abs(b.y-y)<28*scale))continue
 let [icon,label]=list[(round+(p?.id||0))%list.length]
 bubbles97.push({x,y,p,label,r:scale*17})
 g.save();g.translate(x,y);g.scale(scale,scale);speech97(icon);g.restore()
 }
 g.restore()
}

function actorID(pos,k,pace){
 let worker=forced98||citizenAt(currentWorker);if(!forced98&&worker?.mind98?.away)worker=null
 if(!worker&&[9,43,4].includes(k))worker=s.world.people?.find(p=>!p.job&&!p.cover99&&!p.mind98?.away&&!s.runs.some(j=>j.person98===p.id)&&!tracked.has(p.id))
 if(!worker)return
 if(!tracked.has(worker.id))tracked.set(worker.id,pos)
 subjects.push({id:worker.id,x:pos[0],y:pos[1],k,moving:!!pace});return worker
}
function followCitizen90(id){
 let p=peopleRoll().find(p=>p.id===id);if(!p)return
 s.world.selectedCitizen=id;openTab(2);$('panel').scrollTop=0
}
function toggleFollow(id){
 followID=followID===id?null:id
 if(followID!==null)z=Math.max(z,1.7)
 ui()
}
function citizenCard(){
 let p=s.world.people?.find(p=>p.id===s.world.selectedCitizen)
 if(!p)return ''
 let a=govt(),home=p.home.join(),family=s.world.people.filter(m=>m.id!==p.id&&m.home.join()===home).map(m=>m.name)
 let children=a.children.filter(m=>m.parents?.includes(p.name)).map(m=>m.name)
 let needs=complaints97(p).map(n=>n[1])
 return '<div class="icCard"><canvas id="icFace" width="130" height="130"></canvas><b>'+p.name+'</b> · '+(year()-p.born)+'<br>'+(p.cover99?localText(jobs[p.cover99.kind]):p.job?localText(jobs[p.job[2]]):L('Slobodan','Idle'))+' · '+(p.job||p.cover99?rank120(p.xp):L('Meštanin','Commoner'))+'<br>XP '+(p.xp||0)+'<p>'+L('Domaćinstvo','Household')+' · '+home+'<br>'+family.concat(children).join(', ')+'</p>'+'<div id=life98>'+details98(p)+'</div>'+L('Potrebe','Needs')+' · '+(needs.join(', ')||'✓')+B(followID===p.id?L('Zaustavi praćenje','Stop following'):L('Prati kamerom','Follow with camera'),'toggleFollow('+p.id+')')+'</div>'
}
function animatePortrait(){
 let pad=$('icFace'),p=peopleById.get(s.world.selectedCitizen)
 if(!pad||!p||!$('menu').hidden)return
 let old=g,oldctx=ctx
 try{g=ctx=pad.getContext('2d');g.resetTransform();rect(glaze(0,0,0,130,'#856136','#221c18'),0,0,130,130);g.translate(64,211+2*Math.sin(t*4));g.scale(5,5);townsman(0,0,p.job?workDress(p.job[2]):4,1,null)}
 finally{g=old;ctx=oldctx}
}
setInterval(animatePortrait,140)
function civicPolicy(){
 let o=commons(),toggle=(name,key)=>B((o[key]?'✓ ':'○ ')+name,'commons().'+key+'=!commons().'+key+';ui()')
 return '<div class="icCard"><b>'+L('Opština','Town council')+'</b> · '+L('Prestiž','Prestige')+' '+o.prestige+'<p>'+L('Plate na 10 dana · po 5 zaposlenih','Wages per 5 workers every 10 days')+'</p>'+[0,1,2].map((n)=>B(['0','1','2'][n]+' 🪙','commons().wage='+n+';ui()',o.wage===n?'on':'')).join('')+'<p>'+L('Isplaćeno','Paid')+' '+(o.paid||0)+' · '+L('Manjak','Shortfall')+' '+o.arrears+'</p>'+toggle(L('Automatske popravke','Auto repairs'),'maintain')+toggle(L('Soljenje u pušnici','Salt at smokehouse'),'autoSalt')+B(L('Sakrij interfejs · C','Cinematic view · C'),'cinema90()')+'<small>'+L('Automatske kopije','Autosaves')+'</small>'+['crownAuto','crownBackup','crownThird'].map((key,i)=>localStorage[key]?B('↶ '+(i+1),'restoreState(localStorage.'+key+')'):'').join('')+'</div>'
}
function livestock(i,buy){
 if(!count(80)||![23,30].includes(i))return
 let price=i===30?10:6
 if(buy&&s.r[5]>=price&&s.r[i]<space()){s.r[5]-=price;grant(i,1)}
 else if(!buy&&s.r[i]>0){s.r[i]--;grant(5,price-2)}
 else say(L('Nedovoljno robe ili zlata','Insufficient stock or gold'))
 ui()
}
function civicTools(b,n){
 if(b[3])return ''
 let k=b[2],c=yard(b),o=commons()
 let h='<div class="icCard">'+L('Stanje','Condition')+' · '+(100-(c.wear||0))+'%'
 if(k===86)h+=repairInfo114(c)
 if(k===3)h+=field120(b,n)+B(L('Ograda','Fence')+' · 3 🪵','if(!yard(s.build['+n+']).fence120&&price({0:3})){yard(s.build['+n+']).fence120=true;ui()}',c.fence120?'on':'')
 if(k===11)h+=B(L('Pastirski pas','Sheepdog')+' · 3 🍞','if(!yard(s.build['+n+']).dog&&pay(0,0,0,0,3)){yard(s.build['+n+']).dog=true;ui()}',c.dog?'on':'')
 if(k===34)h+='<p>'+bins120(b)+'</p>'
 if(k===87)h+='<p>'+L('Posađeno','Planted')+' '+(c.planted||0)+'</p>'
 if(k===88)h+='<p>'+L('Strele','Arrows')+' '+realm120().arrows+'</p>'
 if(c.wear)h+=B(L('Popravi · 2 drveta','Repair · 2 wood'),'if(price({0:2})){yard(s.build['+n+']).wear=0;ui()}')
 if(k in output)h+=B((c.rush?'★ ':'☆ ')+L('Prioritet prevoza','Freight priority'),'yard(s.build['+n+']).rush=!yard(s.build['+n+']).rush;ui()')
 if(k===34)h+='<p>'+L('Domet · 4 polja • Prevezeno','Radius · 4 tiles • Handled')+' '+(c.handled||0)+'</p>'
 if(k===49)h+=B(L('Usoli do 4 porcije · 1 so','Salt up to 4 portions · 1 salt'),'if(!preserveMeal())say(L("Potrebni su so i meso ili višak hrane","Requires salt and meat or spare food"));ui()')
 if(k===80&&working(b))for(let i of [23,30])h+='<p>'+localText(R[i])+' · '+s.r[i]+'</p>'+B(L('Kupi','Buy')+' '+(i==30?10:6),'livestock('+i+',1)')+B(L('Prodaj','Sell')+' '+(i==30?8:4),'livestock('+i+',0)')
 if(k===84)h+='<p>'+L('Zatvorenici','Prisoners')+' · '+o.prison+'</p>'
 if(replacement99(b))h+=B(L('Zamena · ','Relief · ')+replacement99(b).name,'followCitizen90('+replacement99(b).id+')')
 if(c.resident!=null)h+=B(L('Stanovnik','Resident'),'followCitizen90('+c.resident+')')
 return h+'</div>'
}
function supplyChains(){
 return '<div class="icCard"><b>'+L('Proizvodni lanci','Supply chains')+'</b><p>'+L('Pokvareno od početka igre','Spoilage to date')+' · '+commons().lost+'</p>'+[[3,4,5],[17,23,32],[11,20,21],[14,15,16],[48,49],[11,62,63,64]].map(row=>'<div style="margin:9px 0">'+row.map(k=>'<span style="color:'+(count(k)?'#afe19e':'#df9e7d')+'">'+civicTitle(k)+'</span>').join(' → ')+'</div>').join('')+'</div>'
}
function cinema90(){
 document.body.classList.toggle('film90')
 $('return90').hidden=!document.body.classList.contains('film90')
}
let exitView=document.createElement('button');exitView.id='return90';exitView.textContent='◈';exitView.hidden=true;exitView.onclick=cinema90;document.body.append(exitView)
window.addEventListener('keydown',e=>{
 if(!$('menu').hidden||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.matches('input,textarea,select')||provDlg.open)return
 if((e.code==='KeyC'&&!e.shiftKey)||e.key==='Escape'&&document.body.classList.contains('film90')){e.stopImmediatePropagation();cinema90()}
},true)
function sceneStart(){
 if(lastScene!==s){lastScene=s;followID=null;tracks=[];aim=null;nextWildSound=0;social=[];reflected.clear();flushed.clear();bridgeLift=0}
 if(!s.world.people)peopleRoll();if(s.world!==staff98.world){staff98.clear();staff98.world=s.world;for(let b of s.build){let p=s.world.people.find(p=>p.id===b[5]?.resident);let temp=s.world.people.find(t=>t.cover99?.owner===p?.id&&t.cover99&&t.cover99.key===cell98(b));if(p?.mind98)staff98.set(b,temp||p)}}
 peopleById=new Map(s.world.people.map(p=>[p.id,p]))
 if(tab===2&&$('life98')&&v&&performance.now()-(sceneStart.ui98||0)>450){let p=peopleById.get(s.world.selectedCitizen);if(p)$('life98').innerHTML=details98(p);sceneStart.ui98=performance.now()}
 if(followID!==null){
 let p=peopleById.get(followID)
 if(!p)followID=null
 else{
 let [u,w]=tracked.get(followID)||point(p.job||p.home,0,10)
 X+=(-u*z-X)*.18;Y+=(-w*z-Y)*.18
 }}
 walkers113=[];wagons113=[];yield113=[]
 const visit=s.world.visit113
 if(visit&&!visit.gone&&visit.end===s.caravan&&s.caravan>s.day)wagons113.push(location113(visit))
 for(const trip of s.world.cabinet?.trips||[])if(trip.safe113)wagons113.push(location113(trip))
 for(const ride of [visit,...(s.world.cabinet?.trips||[])]){
  const a=ride?.car113
  if(a?.wait>=3&&a.ahead&&(!ride.end||ride.end>=s.day))yield113.push(a.ahead)
 }
 heads97.length=0;subjects=[];tracked.clear();currentWorker=null;routesNow=[]
}
function worldLife(list,night){scene120(list,night);
 let o=commons(),snow=q()===3,wet=o.wet>s.day&&!snow
 if(!s.world.low){
 for(let i=0;i<subjects.length;i++){
 let p=subjects[i];if(p.moving&&!offMap(p.x,p.y)&&i<40&&v&&(snow||wet)&&Math.floor(t*6)!==worldLife.step)tracks.push([p.x,p.y,t,0])
 }
 if(Math.floor(t*6)!==worldLife.step)for(let p of routesNow)if(p.cart&&v)tracks.push([...p.p,t,p.heading+7])
 worldLife.step=Math.floor(t*6);tracks=tracks.slice(-310).filter(p=>t-p[2]<6)
 for(let [x,y,b,a] of tracks){
 g.save();g.translate(x,y);g.globalAlpha=.45*(1-(t-b)/6)
 if(a){g.scale(1,.5);g.rotate(a-7);for(let u of [-7,7])rect('#452b19',-3,u,6,1.3)}
 else oval(snow?'#586a77':'#57351c',0,0,1.35,.84)
 g.restore()
 }
 }
 if(!s.world.low&&night<.22&&!s.storm){
 for(let i=0;i<subjects.length-1;i++){
 let a=subjects[i],b=subjects[i+1]
 if(Math.hypot(a.x-b.x,a.y-b.y)<14&&Math.sin(t*1.8+i)>.25){
 list.push([a.y+5,()=>{for(let j=0;j<3;j++)oval('#ffebbc',a.x-4+j*3,a.y-42-Math.sin(t*9+j),1,1)}]);break}
 }}
 for(let b of s.build){
 let k=b[2],[x,y]=xy(b);if(b[3]||offMap(x,y,170))continue
 let c=b[5],id=b[0]*17+b[1];currentWorker=b
 if(k===0&&!s.world.low&&Math.abs(b[0]+2*b[1])%3===1){
 list.push([y+24,()=>{
 g.save();g.translate(x,y+lift93(b));g.scale(side93(b)*residence92(b[0],b[1],b).side*.76,.76);g.translate(-x-18,-y+8);for(let u of [-44,-16])limb(x+u,y+18,x+u,y-4,1.7,'#69431f')
 limb(x-44,y-3,x-16,y-3,.65,'#372518')
 if(!s.storm&&!snow)for(let i=0;i<3;i++){let u=x-41+i*8,w=y-3,wind=Math.sin(t*3+i)*2;poly(['#d7cfb3','#984531','#839db2'][i],u,w,u+6,w,u+6+wind,w+11,u+wind,w+10)}
 g.restore();for(let j=0;j<5;j++){let u=x+side93(b)*(31+(j%3)*4),w=y+lift93(b)+13-Math.floor(j/3)*4;limb(u,w,u+8,w-4,4,'#62361d');oval('#d6a765',u,w,2,2)}
 }])}
 if(k===9){
 let open=1-bridgeLift
 if(k===9)list.push([y+17,()=>{let h=18*open-11;for(let i=-8;i<8;i+=3)limb(x+i+16,y+4,x+i+16,y+4+h,2.8,'#8c5930');for(let i of [8,24])limb(x+i,y-12,x+i,y+4+h,.9,'#473c2d') }])
 }
 if(k===81&&night>.1)list.push([y+2,()=>{let u=Math.cos(t)*110;poly('#ffe69820',x,y-75,x+u,y-66,x+u,y-95)}])
 if(!working(b)||absent98(b))continue
 if(k===73||k===78||k===37){
 if(k===73&&!s.storm&&night<.4){
 if((s.day%12)<4)actor(list,[x+36,y+10],9,40,-1,1,0,0)
 if(s.mood<53||o.arrears)actor(list,[x-32,y+17],12,0,1,.96,0,0,0,'',.68)
 }
 if(night<.5&&!s.storm){
 actor(list,[x-13,y+21],43,0,1,1,0,0)
 actor(list,[x+15,y+23],4,0,-1,1,0,0)
 list.push([y+26,()=>{oval('#b57439',x-8,y+4,4,6);limb(x-7,y+4,x+1,y-5,2,'#6f381d');g.fillStyle='#ffe198';g.font='11px Georgia';g.fillText('♪',x-9,y-19-(t*7)%12)}])
 if(k===73&&o.fair>s.day)list.push([y+32,()=>{for(let i=-1;i<=1;i++)oval(i?'#a83623':'#f4ce64',x+25+6*i,y+24,4,3)}])
 }}
 if(k===83||k===85||k===7&&soldiers()){
 let f=(t*.84+Math.abs(id))%1
 actor(list,[x-13,y+24],18,0,1,1,k===83?0:f*6.28,0,0,k===83?'archer':'drill')
 if(k===83)list.push([y+25,()=>{limb(x-7,y+12,x-2,y+2,1.6,'#9c5b2e');limb(x-2,y+2,x-7,y-7,1.6,'#9c5b2e');limb(x-7,y-7,x-7,y+12,.64,'#ffe2ae')}])
 if(k===83&&f>.48)list.push([y+26,()=>{let u=(f-.48)/.52;limb(x-6+u*23,y+6-u*33,x+1+u*23,y+3-u*33,1,'#e2c38b')}])
 }
 if(k===34&&routesNow.some(p=>p.hub&&p.hub[0]===b[0]&&p.hub[1]===b[1]))actor(list,[x+10*Math.sin(t),y+19],9,40,Math.cos(t)>0?1:-1,1,0,1,0,'',0,10+Math.sin(t)*10)
 }
 currentWorker=null;bridgeLift+=((gatesShut()?1:0)-bridgeLift)*.055
}
const reflected=new Map(),flushed=new Map(),doorOpen=new WeakMap()
function mirrorWater(p){
 if(q()===3&&p.lake||s.world.low||z<.8)return
 let {x,y}=p
 g.save();g.beginPath();g.moveTo(x-58,y);g.lineTo(x,y-28);g.lineTo(x+58,y);g.lineTo(x,y+28);g.closePath();g.clip()
 // Approximate Fresnel response and animated shallow-water caustics.
 const quality=window.ICRenderer?.getQuality()||'classic';
 if(quality!=='classic'){
  g.globalAlpha=.12*(1-darkness());
  g.strokeStyle='#b8efdb';g.lineWidth=.7;
  for(let j=0;j<9;j++){g.beginPath();for(let i=0;i<=12;i++){const u=x-60+i*10,w=y-28+j*7+Math.sin(i*.8+j*1.7+t*.9)*3+Math.sin(i*1.6-j+t*.6)*2;if(i===0)g.moveTo(u,w);else g.lineTo(u,w);}g.stroke();}
 }
 g.globalAlpha=quality==='classic'?.27:.24+.12*Math.min(1,Math.abs(y)/Math.max(1,radius*60));
 for(let [u,w,pic] of shoreMirrors){
 if(Math.abs(u-x)>109||w>y+20||w<y-92)continue
 g.save();g.translate(u,w);g.scale(1,-.58)
 for(let i=0;i<14;i++)g.drawImage(pic,0,i*10,144,10,-72+Math.sin(t*4+i*2)*1.9,-123+i*10,144,10.2)
 g.restore()
 }
 if((s.day+1)%32<4)oval('#f2f3e935',x+Math.sin(t)*10,y,64,13)
 g.restore()
}
let shoreMirrors=[]
function bankImages(){
 shoreMirrors=[]
 if(s.world.low||z<.8)return
 function add(u,w,key,paint){
 let pic=reflected.get(key)
 if(!pic){
 pic=document.createElement('canvas');pic.width=144;pic.height=140
 let old=g,oc=ctx
 try{g=ctx=pic.getContext('2d');g.translate(72-u,123-w);paint()}finally{g=old;ctx=oc}
 if(reflected.size>128)reflected.clear()
 reflected.set(key,pic)
 }
 shoreMirrors.push([u,w,pic])
 }
 for(let b of s.build){
 let [x,y]=xy(b)
 if(b[3]||offMap(x,y,120)||!waterNear(x,y))continue
 add(x,y,'b'+b[2]+'-'+(b[9]||0)+'-'+q(),()=>building(b))
 }
 for(let a of forestLayer)if(!offMap(a[2],a[0],120)&&waterNear(a[2],a[0]))add(a[2],a[0],a,a[1])
}
let waterCells=new Set(),waterTiles
function waterNear(x,y){
 if(waterTiles!==tiles){waterTiles=tiles;waterCells=new Set(tiles.filter(p=>p.k==='river').map(p=>p.i+','+p.j))}
 let i=Math.round(x/120+y/60),j=Math.round(y/60-x/120)
 return waterCells.has([i+1,j].join())||waterCells.has([i,j+1].join())||waterCells.has([i+1,j+1].join())
}
function landLife(p){
 let {x,y,i,j}=p
 if(p.k==='river'){mirrorWater(p);return}
 if(s.cool.flood>s.day&&waterNear(x,y)&&!p.peak){
 let u=Math.min(1,(s.cool.flood-s.day)/3,(11-s.cool.flood+s.day)/3)
 diamond('#548e9b88',x,y,54*u);ripple(x,y,18+Math.sin(t*3+i)*8,.4)
 }
 if(s.world.low)return
 if(p.k==='wood'&&q()===2)for(let l=0;l<4;l++){
 let f=(t*.32+l*.25+Math.abs(i*2+j)*.14)%1
 oval(l%2?'#ebb13c':'#a95422',x+Math.sin(f*8+l)*23+f*15,y-68+f*76,1.8,.54+Math.abs(Math.cos(f*12)))
 }
 if(commons().wet>s.day&&q()!==3&&!p.peak&&p.k==='grass'&&(i+j)%3===0){
 oval('#58432677',x,y+16,27,7);oval('#8bb1b580',x,y+15,19,4);if(s.storm)ripple(x,y+15,2+9*(t%1),1-t%1)
 }}
function birds(list){
 if(s.world.low)return
 if(v&&darkness()<.32)for(let p of subjects.slice(0,24)){
 let i=Math.round(p.x/120+p.y/60),j=Math.round(p.y/60-p.x/120),key=i+','+j
 if((i*3+j)%5||flushed.has(key)&&t-flushed.get(key).t<29)continue
 flushed.set(key,{x:p.x+14,y:p.y-8,t})
 }
 for(let a of flushed.values()){
 let f=(t-a.t)/2;if(f<0||f>=1)continue
 list.push([a.y+110,()=>{g.save();g.globalAlpha=Math.min(1,(1-f)*4);for(let i=0;i<5;i++){
 let x=a.x+f*(80+16*i)+i*5,y=a.y-130*f+Math.sin(i*7)*11,h=Math.cos(t*21+i)*4
 for(let m of [-1,1])limb(x,y,x+m*5,y+h,1.2,'#352e24')
 }g.restore()}])
 }}
// Local coordinates of each visible door: left and right jambs, sill heights,
// panel height, arch rise, and whether the entrance has paired leaves.
const portals91={
 1:[-2.5,9.5,4,-.2,13,2,1],
 4:[-8,-2,1,3,14,0],
 18:[9,18,-5.5,-7,22,0],
 19:[-3.5,3.5,-11,-12.8,18,0],
 22:[-6.8,6.8,7,7,17,6.5,1]
}
function entry91(b){
 if(b[2]!==0)return portals91[b[2]]
 const {scale,side,straw}=residence92(b[0],b[1],b)
 const [l,r,u,v,h,a]=straw?[5.5,12,-15,-16,15,0]:[9.6,16.6,0,-1.7,13,3.5]
 return (side===1?[l,r,u,v,h,a]:[-r,-l,v,u,h,a]).map(n=>n*scale)
}
function swing91(b,x,y,[l,r,base,end,height,arch,pair]){
 const width=r-l,mid=x+side93(b)*(l+r)/2,foot=y+lift93(b)+(base+end)/2
 const near=subjects.some(a=>Math.abs(a.x-mid)<width/2+6&&a.y>=foot-3&&a.y<foot+14)
 let f=doorOpen.get(b)||0
 if(!near&&!f)return
 if(v)f+=((near?1:0)-f)*.19
 if(f<.02){doorOpen.delete(b);return}
 doorOpen.set(b,f)
 g.save()
 g.translate(x+l,y+base)
 g.transform(1,(end-base)/width,0,1,0,0)
 g.beginPath();g.moveTo(0,0);g.lineTo(0,-height)
 if(arch)g.bezierCurveTo(0,-height-arch*4/3,width,-height-arch*4/3,width,-height)
 else g.lineTo(width,-height)
 g.lineTo(width,0);g.closePath();g.clip()
 const light=g.createLinearGradient(0,-height,0,0)
 light.addColorStop(0,'#130e0a');light.addColorStop(.7,'#29180d');light.addColorStop(1,'#563721')
 g.fillStyle=light;g.fillRect(0,-height-arch,width,height+arch)
 for(let i=0;i<(pair?2:1);i++){
  g.save()
  if(i){g.translate(width,0);g.scale(-1,1)}
  const w=width/(pair?2:1),angle=f*1.4
  g.transform(Math.cos(angle),-.32*Math.sin(angle),0,1,0,0)
  for(let j=0;j<3;j++){
   g.fillStyle=['#55321c','#734023','#64391e'][j]
   g.fillRect(j*w/3,-height-arch,w/3+.05,height+arch)
  }
  g.fillStyle='#301e16'
  for(let h of [.2,.79])g.fillRect(0,-height*h,w,.78)
  g.fillStyle='#bf8d4c';g.fillRect(w-1.55,-height*.48,.82,1)
  g.restore()
 }
 g.restore()
}
// The remastered keep has its own painted arch. Animate the grille inside
// that opening instead of drawing the classic gate beside the new castle.
function keepGate91(b,x,y,frame){
 const [l,r,base,end,height,arch]=frame,w=r-l;
 g.save();g.translate(x+l,y+base);g.transform(1,(end-base)/w,0,1,0,0);
 g.beginPath();g.moveTo(0,0);g.lineTo(0,-height);
 g.bezierCurveTo(0,-height-arch*1.33,w,-height-arch*1.33,w,-height);
 g.lineTo(w,0);g.closePath();g.clip();
 const shade=g.createLinearGradient(0,-height-arch,0,0);shade.addColorStop(0,'#1c1916');shade.addColorStop(1,'#44382a');
 g.fillStyle=shade;g.fillRect(0,-height-arch,w,height+arch);
 const closed=Math.max(0,Math.min(1,bridgeLift)),bottom=-(height+arch)*(1-closed);
 g.fillStyle='#242629';const gap=w/5;
 for(let j=0;j<=5;j++){let u=j*gap;g.fillRect(u-.75,-height-arch,1.5,Math.max(0,bottom+height+arch));g.fillStyle='#86827a';g.fillRect(u-.6,-height-arch,.45,Math.max(0,bottom+height+arch));g.fillStyle='#242629';}
 for(let z=bottom-3;z>-height-arch;z-=5)g.fillRect(0,z,w,1.2);
 g.restore();
}
function doorstep(b){
 let [x,y]=xy(b),k=b[2],c=b[5]
 if(s.world.low||[3,40,55,59,73,77,82,83,85].includes(k))return
 let frame=entry91(b)
 if(frame&&!b[3]){if([9,10].includes(k)&&window.LivingRemastered?.hasBuilding(b))keepGate91(b,x,y,frame);else if(frame.animated!==false)swing91(b,x,y,frame);}
 if(k!==0&&k<23&&c?.stock>0&&k!==3&&!window.LivingGoods?.active()){
 let u=x-31;oval('#5d3724',u,y+14,4,2);rect('#8f542f',u-4,y+5,8,9);oval('#cb9152',u,y+5,4,2);for(let h of [7,12])rect('#493a30',u-4,y+h,8,1)
 }
 if(c?.wear>28)for(let i=0;i<c.wear/18;i++)limb(x+i*3,y-22+i*2,x+i*3-3,y-17+i*2,1,'#352b22')
 if(c?.stock&&k!==3&&!window.LivingGoods?.active())for(let i=0;i<Math.min(3,c.stock);i++) {let a=x+25+i*6;rect('#6a4528',a,y+8,6,7);rect('#cea166',a,y+8,6,1);rect('#d8b786',a+2,y+8,1,7)}
 if(c?.skill>=25){
 flag(x+18,y-32,c.skill>=60?'#92431f':'#425879')
 if(c.skill>=60){limb(x+15,y-8,x+39,y-14,3,'#734324');for(let j=0;j<6;j++){let u=x+15+j*4,w=y-8-j;poly(j%2?'#cbb792':'#883424',u,w,u+4,w-1,u+4,w+3,u,w+4)}}
 }
 if(b[4]&&/ček|nedost|nema|wait|missing/i.test(b[4])&&z>1&&!document.body.classList.contains('film90')){
 oval('#351d15',x,y-86,8,8);g.save();g.font='bold 13px Georgia';g.fillStyle='#efc156';g.fillText('!',x-2,y-82);g.restore()
 }}
function personDetail(x,y,k,face,carry,pace,job){
 if(s.world.low)return
 if(q()===3){limb(x-3,y-23,x+3,y-23,3,'#dec7a4');limb(x-2*face,y-22,x-4*face,y-17,2,'#8e3826')}

}
function otherSounds(now,night,wide){
 cartSound90(now)
 if(now>=nextWildSound){
 if(night)emitFX(Math.random()<.78?'owl':'wolf',wide*.14,Math.random()*1.6-.8)
 nextWildSound=now+8+Math.random()*13
 }
 if(z>1.6&&now>lastStepSound+.8){
 let p=subjects.find(p=>p.moving&&Math.hypot(p.x*z+X,p.y*z+Y)<180)
 if(p){let key=[Math.round(p.x/120+p.y/60),Math.round(p.y/60-p.x/120)].join()
 emitFX(q()===3?'snow':s.roads[key]?'gravel':'leaves',.13,(p.x*z+X)/innerWidth);lastStepSound=now}
 }}

let nextCart90=0
function cartSound90(now){
 if(muted||!audioCtx||now<nextCart90||document.hidden)return
 let a=routesNow.find(r=>r.cart&&Math.hypot(r.p[0]*z+X,r.p[1]*z+Y)<330)
 if(!a)return
 let dx=a.p[0]*z+X,dy=a.p[1]*z+Y,horse=a.cart===2&&Math.random()<.23
 let ac=audioCtx,t0=ac.currentTime,osc=ac.createOscillator(),amp=ac.createGain(),pan=ac.createStereoPanner()
 pan.pan.value=dx/340
 osc.type=horse?'triangle':'sine'
 let seq=horse?[450,720,840,790,820,724,760,670,697,596,615,482,515,390,310]:[292,320,365,352,365,340,284],dt=horse?.073:.048
 seq.forEach((f,i)=>osc.frequency.linearRampToValueAtTime(f,t0+i*dt))
 amp.gain.setValueAtTime(0,t0)
 amp.gain.linearRampToValueAtTime((1-Math.hypot(dx,dy)/330)*(horse?.034:.014),t0+.065)
 amp.gain.exponentialRampToValueAtTime(.00001,t0+seq.length*dt)
 osc.connect(amp).connect(pan).connect(ac.destination)
 osc.start(t0);osc.stop(t0+seq.length*dt)
 nextCart90=now+(horse?12:2)+Math.random()*3
}

const chronicles120=[
['Prvi kamen','The First Stone','Izgradi dve kuće, kolibu drvoseče i kamenolom.','Build two houses, a woodcutter and a quarry.'],
['Hleb i voda','Bread and Water','Bunar, mlin, pekara i šest ispečenih hlebova.','Build a well, mill and bakery and bake six loaves.'],
['Duga zima','The Long Winter','Dočekaj proleće sa 18 stanovnika i 25 hrane.','Reach spring with 18 residents and 25 food.'],
['Vukovi među nama','Wolves Among Us','Odbrani farmu ovaca psom ili stražom.','Protect a sheep farm from wolves with a dog or garrison.'],
['Zlatne žile','Veins of Gold','Iskopaj 20 zlata.','Mine 20 gold.'],
['Trgovački put','The Merchant’s Road','Izgradi pijacu i zaradi 30 zlata prodajom.','Build a market and earn 30 gold from sales.'],
['Crna groznica','The Black Fever','Suzbij epidemiju i zadrži 20 stanovnika i bunar.','End the epidemic with a well and 20 residents.'],
['Preko reke','Beyond the River','Izgradi most i osnuj drugo naselje.','Build a bridge and found a second settlement.'],
['Odmetnici','The Outlaws','Ukloni logor razbojnika.','Destroy a bandit camp.'],
['Veliki požar','The Great Fire','Ugasi veliki požar i osposobi šest objekata uz Građevince.','Put out the great fire and operate six buildings including Builders.'],
['Severni prolaz','The Northern Pass','Odbij napad sa tri posade i ojačanom kapijom.','Repel a raid with three garrisons and a reinforced gate.'],
['Podeljeno kraljevstvo','A Kingdom Divided','Tri naselja sa zamkom i dve završene dostave između naselja.','Establish three settlements including the castle and complete two deliveries.'],
['Krila vatre','Wings of Fire','Oteraj zmaja sa tri posade.','Drive off the dragon with three garrisons.'],
['Zlatno doba','The Golden Age','100 stanovnika, 70% zadovoljstva i 5 istraživanja.','Reach 100 residents, 70% happiness and five discoveries.'],
['Gvozdena kruna','The Iron Crown','400 stanovnika, palata i katedrala.','Reach 400 residents with a palace and cathedral.']]
function realm120(){return s.world.book120??={history:[],annual:[],manure:0,arrows:0,profit:{},priority:0}}
function mission120(i=s.stage){let m=chronicles120[i];return m?(i+1)+'. '+L(m[0],m[1])+' · '+L(m[2],m[3]):L('Kampanja završena','Campaign complete')}
function begin120(i){
 close120()
 // sledeca misija nastavlja isto naselje
 let carry=s.mode&&s.world?.book120?.won&&i===s.stage+1
 if(carry){
  s.stage=i;let b=realm120()
  for(let k of ['won','bread','sales','gold','loads','saved','repulsed','dragon','plague','blaze'])delete b[k]
  if(tiles.some(p=>p.site==='camp'))delete b.camp
  $('menu').hidden=true;v=1
 }else start(1,i)
 let a=realm120();a.chapter=i
 if(i>1){s.r[0]+=Math.min(66,i*6);s.r[1]+=i*3;s.r[5]+=i*3}
 if(i===2)s.day=Math.max(s.day,40)
 if(i===3)s.r[30]=1
 if(i===4)s.r[4]+=15
 if(i===7)s.learn[1]=true
 if(i>=8)s.army+=i-5
 if(i===12)s.r[9]=16
 if(i===14)s.learn[0]=true
 ui();say(mission120())
}
function chapter120(a){
 if(!s.mode||s.stage>=15||a.won)return
 let i=s.stage,d=s.day,p=pop(),gs=garrisons().length
 if(i===6&&!a.plague&&p>=18){a.plague=true;s.cool.ill=d+24;eventLog(L('Groznica u selu','Fever in the village'))}
 if(i===9&&!a.blaze&&s.build.filter(working).length>=6){
  a.blaze=d;for(let n of s.build.map((b,n)=>n).filter(n=>n&&working(s.build[n])&&!posts[s.build[n][2]]).slice(0,2))s.fire[n]=d+10
  eventLog(L('Veliki požar','The Great Fire'))
 }
 if(i===10&&p>=20&&!a.repulsed&&!s.world.raid&&gs>=3&&a.gate&&d%16===0){s.banditRest=0;s.world.nextSiege=d+1}
 if(i===12&&p>=50&&gs>=3&&!s.encounter&&!a.dragon)s.nextWild=Math.min(d+1,s.nextWild)
 let ok=[()=>count(0)>=2&&count(17)&&count(2),()=>count(38)&&count(4)&&count(5)&&a.bread>=6,()=>year()>=1&&q()===0&&p>=18&&food()>=25,()=>a.saved,()=>a.gold>=20,()=>count(6)&&a.sales>=30,()=>a.plague&&!(s.cool.ill>d)&&p>=20&&count(38),()=>Object.values(s.roads).includes(2)&&domain().size>=2,()=>a.camp,()=>a.blaze&&d>a.blaze&&!Object.keys(s.fire).length&&count(86)&&s.build.slice(1).filter(working).length>=6,()=>a.repulsed,()=>domain().size>=3&&a.loads>=2,()=>a.dragon,()=>p>=100&&s.mood>=70&&s.learn.filter(Boolean).length>=5,()=>p>=400&&count(56)&&count(57)][i]()
 if(ok){a.won=true;grant(5,30);try{localStorage.ic120wins=+localStorage.ic120wins|1<<i}catch{}
 eventLog(L('Misija završena','Mission complete')+' · +30');book120(5)}
}
let hold120=1
function folio121(n,dir=0){
let el=$('codex120'),old=el.querySelector('.leaves'),wins=0
try{wins=+localStorage.ic120wins}catch{}
let roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV']
let entry=i=>{let m=chronicles120[i];return `<button class="entry" onclick="begin120(${i})"><i>${roman[i]}</i><span><b>${L(m[0],m[1])}${wins>>i&1?' ✓':''}</b>${L(m[2],m[3])}</span></button>`}
let title=L(['Temelji','Vreme iskušenja','Put do krune'][n],['Foundations','Trials of the Realm','The Road to the Crown'][n]),k=n*5
let leaves=`<div class="leaves"><ic-section><ic-header>❧　${L('Knjiga','Book')} ${roman[n]}　❧</ic-header><h1>${title}</h1><div class="vista v${n}"></div>${entry(k)}${entry(k+1)}<ic-footer>${2*n+1}</ic-footer></ic-section><ic-section><ic-header>◆　${L('Kampanja','Campaign')}　◆</ic-header>${entry(k+2)}${entry(k+3)}${entry(k+4)}<ic-footer>${2*n+2}</ic-footer></ic-section></div>`
let turn=d=>{if(n+d>=0&&n+d<3)folio121(n+d,d)}
if(dir&&el.finish123){el.next123=[n,dir];return}
el.finish123?.();el.next123=null
let keepScroll=dir?el.scrollTop:0
let oldLand=old?.children[dir<0?1:0].innerHTML
let open=!dir,prev=old?.children[dir>0?1:0].outerHTML
el.innerHTML=`<div class="binding ${open?'opening':''}"><div class="boards"></div>${leaves}<div class="leaf ${dir<0?'reverse':''}"><div class="front">${open?'<div class="leather"><span>♛<br>Iron Crown</span></div>':prev}</div><div class="back"></div></div></div><nav><button id="back121" ${n?'':'disabled'}>◀</button>${[0,1,2].map(i=>`<button aria-current="${i===n}" onclick="if(${i!==n})folio121(${i},${Math.sign(i-n)})">${roman[i]}</button>`).join('')}<button id="next121" ${n===2?'disabled':''}>▶</button><button onclick="close120()">${L('Zatvori','Close')} ×</button></nav>`
if(!document.getElementById('view122')){
 let css=document.createElement('style');css.id='view122';document.head.append(css)
 css.sheet.insertRule('.folio .binding .vista{}')
 let rule=css.sheet.cssRules[0],src=getComputedStyle($('menu')).backgroundImage.match(/url\(.*\)/)?.[0]
  rule.style.backgroundImage=src||'none'
  if(src){let im=new Image();im.onload=()=>{let c=document.createElement('canvas'),x=c.getContext('2d');if(!('filter' in x))return
   c.width=Math.min(1600,im.width);c.height=Math.round(im.height*c.width/im.width);x.filter='grayscale(1) contrast(1.36) brightness(1.22) sepia(.68)';x.drawImage(im,0,0,c.width,c.height)
   try{rule.style.backgroundImage='url('+c.toDataURL('image/jpeg',.9)+')';rule.style.filter='none'}catch{}}
  im.src=src.slice(4,-1).replace(/^["']|["']$/g,'')}
}
let flip=el.querySelector('.leaf'),side=dir<0?1:0
flip.lastChild.innerHTML=el.querySelector('.leaves').children[side].outerHTML
if(dir&&!matchMedia('(max-width:680px), (prefers-reduced-motion:reduce)').matches)curl123(el,dir,prev,oldLand)
$('back121').onclick=()=>turn(-1);$('next121').onclick=()=>turn(1)
el.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}}
if($('menu').hidden)el.insertAdjacentHTML('beforeend','<ic-aside>'+ (realm120().won?mission120()+' ✓ '+(s.stage<14?B(L('Dalje','Next'),'begin120('+(s.stage+1)+')'):''):L('Sačuvaj partiju pre izbora nove misije.','Save your game before choosing another mission.'))+' '+B(L('Zapisi','Records'),'book120()')+'</ic-aside>')
el.scrollTop=keepScroll
}
function curl123(el,dir,prev,oldLand){
 const N=22,B=.9,T=1500,R=.0314
 let book=el.querySelector('.binding'),pages=book.querySelector('.leaves'),side=dir<0?1:0,under=pages.children[side]
 book.querySelector('.leaf').remove();book.classList.add('curling')
 let front=dir>0?prev:pages.children[1].outerHTML,back=dir>0?pages.children[0].outerHTML:prev
 let saved=under.innerHTML;under.innerHTML=oldLand
 let W=under.offsetWidth,w=W/N,strips=[]
 let cast=document.createElement('div');cast.className='cast123';book.append(cast)
 let leaf=document.createElement('div');leaf.className='leaf123';leaf.inert=true;book.append(leaf)
 leaf.style.setProperty('--pad123',getComputedStyle(under).padding)
 let parent=leaf
 for(let k=0;k<N;k++){
  let st=document.createElement('div');st.className='strip123'
  st.style.cssText='left:'+(k?w:0)+'px;width:'+w+'px'
  st.innerHTML=[[front,k,'right123'],[back,N-1-k,'back123']].map(([html,c,cls])=>'<div class="face123 '+cls+'" style="width:'+(w+1)+'px"><div class="sheet123" style="width:'+W+'px;left:'+(-c*w)+'px">'+html+'</div><div class="shade123"></div></div>').join('')
  parent.append(st);parent=st
  strips.push({st,shade:st.querySelectorAll(':scope>.face123>.shade123')})
 }
 let edge=document.createElement('div');edge.className='edge123';parent.append(edge);edge.style.left=w+'px'
 let raf,last0,run=0,warm=2,done=()=>{cancelAnimationFrame(raf);under.innerHTML=saved;leaf.remove();cast.remove();el.finish123=null
  let q=el.next123;el.next123=null;if(q&&el.open)folio121(...q)}
 el.finish123=done
 let dark=a=>(.04+.45*Math.pow(1-Math.abs(Math.cos(a)),1.3)).toFixed(3)
 let draw=p=>{
  let e=p*p*p*(p*(p*6-15)+10)
  e=(e+(1-Math.cos(Math.PI*p))/2)/2
  let t=dir>0?e:1-e,lift=Math.sin(Math.PI*t),angle=u=>-R-(Math.PI-2*R)*t+dir*B*lift*Math.pow(u,1.6),last=0,x=0
  strips.forEach(({st,shade},k)=>{
   let a=angle((k+.5)/N),l=dark(angle(k/N)),r=dark(angle((k+1)/N))
   st.style.transform='rotateY('+(a-last)+'rad)';last=a;x+=w*Math.cos(a)
   let g=a=>(.16*lift*Math.pow(Math.max(0,Math.cos(2*(a+(a>-Math.PI/2?.55:2.6)))),8)).toFixed(3)
   shade[0].style.background='linear-gradient(90deg,rgba(45,18,4,'+l*lift+'),rgba(45,18,4,'+r*lift+')),linear-gradient(90deg,rgba(255,244,212,'+g(angle(k/N))+'),rgba(255,244,212,'+g(angle((k+1)/N))+'))'
   shade[1].style.background='linear-gradient(270deg,rgba(45,18,4,'+l*lift+'),rgba(45,18,4,'+r*lift+')),linear-gradient(270deg,rgba(255,244,212,'+g(angle(k/N))+'),rgba(255,244,212,'+g(angle((k+1)/N))+'))'
  })
  cast.style.width=Math.abs(x)+W*.12+'px'
  cast.style.transform=x<0?'scaleX(-1)':'none'
  cast.style.opacity=lift
 }
 draw(0)
 let step=now=>{
  if(!leaf.isConnected)return
  if(warm){warm--;raf=requestAnimationFrame(step);return}
  run+=Math.min(22,now-(last0??now));last0=now
  let p=Math.min(1,run/T);draw(p)
  if(p<1)raf=requestAnimationFrame(step);else done()
 }
 raf=requestAnimationFrame(step)
}
function close120(){let el=$('codex120');if(el?.open){el.close();v=hold120}}
function book120(page=0){
 let el=$('codex120')
 if(!el){
 el=document.createElement('dialog');el.id='codex120';document.body.append(el)
 el.addEventListener('cancel',e=>{e.preventDefault();close120()})
 el.addEventListener('keydown',e=>e.stopPropagation())
 }
 if(!el.open){hold120=v;v=0;el.showModal()}
 let a=realm120(),h='<button style="float:right;width:38px" onclick="close120()">×</button><h2>'+L('Kraljevski zapisi','Royal records')+'</h2>'
 if($('menu').hidden)h+=[['Pregled','Overview'],['Ljudi','People'],['Prevoz','Freight'],['Odbrana','Defence'],['Letopis','Chronicle'],['Misije','Missions']].map((x,i)=>B(L(...x),'book120('+i+')',page===i?'on':'')).join('')+'<hr>'
 el.classList.toggle('folio',page===5);el.onkeydown=null
 if(page===5){return folio121(s.mode&&$('menu').hidden?Math.min(2,Math.floor(s.stage/5)):0)
 }else h+=pages120(page,a)
 el.innerHTML=h;el.scrollTop=0
}
function pages120(page,a){
 let people=s.world.people||[],charts=govt().ledger,days=Math.floor(food()*64/Math.max(1,pop()+troops()))
 if(page===0){
 const plot=(idx,col,rows=charts)=>{let hi=Math.max(1,...rows.map(r=>r[idx]));return '<svg viewBox="0 0 550 76" width="100%">'+rows.map((r,i)=>{let y=Math.max(1,Math.round(r[idx]*56/hi));return '<rect x="'+i*27+'" y="'+(57-y)+'" width="21" height="'+y+'" fill="'+col+'"/><text fill="currentColor" x="'+i*27+'" y="72" font-size="11">'+r[idx]+'</text>'}).join('')+'</svg>'}
 return '<h3>'+rankName()+' · '+pop()+' / '+housing()+'</h3>'+L('Hrana za približno ','Estimated food for ')+days+L(' dana bez novih isporuka i kvarenja.',' days excluding deliveries and spoilage.')+'<p>'+warnings120()+'</p>'+L('Priliv robe · svaka 4 dana','Goods received · every 4 days')+plot(1,'#a9bc70')+L('Potrošnja','Consumption')+plot(2,'#c77e50')+L('Zalihe hrane','Food stocks')+plot(1,'#d1ac57',a.history)+'<p>'+L('Stajnjak','Manure')+' '+a.manure+' · '+L('Strele','Arrows')+' '+a.arrows+'</p>'
 }
 if(page===1)return '<p>'+L('Zaposleni / Slobodni / Bolesni','Employed / Idle / Sick')+' · '+[people.filter(p=>p.job||p.cover99).length,freeWalkers(),people.filter(p=>p.mind98?.health<68).length].join(' / ')+'</p>'+people.map(p=>'<p>'+safeLabel(p.name)+' · '+(year()-p.born)+' · '+(p.job?civicTitle(p.job[2]):L('Slobodan','Idle'))+' · '+rank120(p.xp)+' '+(p.xp||0)+' XP '+(p.spouse120?' ⚭ '+safeLabel(p.spouse120):'')+'</p>').join('')+cabinetPanel()
 if(page===2)return L('Prednost isporuke','Delivery priority')+'<p>'+[L('Hrana','Food'),L('Gradnja','Construction'),L('Vojska','Military')].map((x,i)=>B(x,'realm120().priority='+i+';book120(2)',a.priority===i?'on':'')).join('')+'</p>'+B(L('Zagušenja na mapi','Traffic overlay'),'realm120().traffic=!realm120().traffic;close120()',a.traffic?'on':'')+'<h3>'+L('Rute · procenjena vrednost isporuka umanjena za prevoz','Routes · estimated delivered value less transport')+'</h3>'+Object.entries(a.profit).map(([k,n])=>'<p>#'+k+' · '+n+' ⚜</p>').join('')+s.build.filter(b=>b[2]===34).map(b=>'<p>'+civicTitle(34)+' '+cell98(b)+' · '+bins120(b)+'</p>').join('')
 if(page===3)return defence120(a)
 return a.annual.slice().reverse().map(r=>'<p>'+r.join(' · ')+'</p>').join('')+'<hr>'+s.history.map(x=>'<p>'+localText(x)+'</p>').join('')
}
function warnings120(){
 return [food()<pop()/2&&L('Malo hrane','Low food'),s.r[0]<5&&L('Malo drveta','Low wood'),s.r[1]<3&&L('Malo kamena','Low stone'),required>pop()&&L('Nedostaju radnici','Understaffed'),s.cool.ill>s.day&&L('Bolest','Disease')].filter(Boolean).join(' · ')||'✓'
}
function grade120(x){return x>=300?3:x>=150?2:x>=50?1:0}
function rank120(x){return L(['Šegrt','Radnik','Zanatlija','Majstor'],['Apprentice','Worker','Craftsman','Master'])[grade120(x)]}
function xp120(p,b,c){
 if(!p)return
 let a=p.skills120??={},k=b[2]
 let xp=a[k]??(Object.keys(a).length?0:p.xp||0)
 const mentor=xp<150&&s.world.people.some(other=>other!==p&&other.job?.[2]===k&&other.skills120?.[k]>=300)
 p.xp=a[k]=Math.min(999,xp+(mentor?2:1));c.skill=p.xp
}
function family120(){
 let w=s.world,people=peopleRoll(),a=realm120(),d=s.day
 if(d%40===12){
 let one=people.find(p=>!p.spouse120&&year()-p.born>=18)
 let two=one&&people.find(p=>p!==one&&!p.spouse120&&year()-p.born>=18&&p.home.join()===one.home.join()&&!p.parents120?.includes(one.name)&&!one.parents120?.includes(p.name)&&!p.parents120?.some(x=>one.parents120?.includes(x)))
 if(two){one.spouse120=two.name;two.spouse120=one.name;w.feast={kind:0,end:d+6};eventLog(one.name+' ⚭ '+two.name)}
 }
 if(d%80===0){
 const old=people.filter(p=>year()-p.born>=72+p.id%13)
 for(let p of old){
 let mate=people.find(o=>o.spouse120===p.name);if(mate)delete mate.spouse120
 people.splice(people.indexOf(p),1);if(pop()>5)s.vacant++
 a.deaths=(a.deaths||0)+1;w.feast={kind:2,end:d+6}
 eventLog('† '+p.name+' · '+(year()-p.born))
 }
 if(old.length){workforce();peopleRoll()}
 a.annual.push([1240+year()-1,rankName(),pop()+' ♟',s.mood+'%',food()+' 🍞',s.r[5]+' ⚜',govt().born+' ⚭',a.deaths||0])
 }
}
const crop120=[['Pšenica','Wheat',2,1],['Ječam','Barley',17,1],['Raž','Rye',2,1.15],['Kupus','Cabbage',13,.65],['Lan','Flax',26,.36],['Ugar','Fallow',2,0]]
function cropName120(n){return crop120[n||0][+english]}
function setCrop120(n,i){
 let b=s.build[n],c=yard(b)
 if(c.stock||s.runs.some(j=>j.n===n)||harvesting115(b))return say(L('Sačekaj kraj žetve i isporuke.','Wait for harvest and delivery.'))
 c.crop=i;c.p=0;ui()
}
function field120(b,n){
 let c=yard(b),a=realm120()
 return '<p>'+L('Plodnost','Fertility')+' '+(c.soil??100)+'% · '+L('Stajnjak','Manure')+' '+a.manure+'</p>'+crop120.map((_,i)=>B(cropName120(i),'setCrop120('+n+','+i+')',(c.crop||0)===i?'on':'')).join('')+B(L('Đubrenje','Fertilise')+' +25%','feed120('+n+')')+B(L('Automatski','Automatic'),'yard(s.build['+n+']).autoSoil=!yard(s.build['+n+']).autoSoil;ui()',c.autoSoil?'on':'')
}
function feed120(n,auto=false){
 let c=yard(s.build[n]),a=realm120()
 if(a.manure>0&&c.soil<100){a.manure--;c.soil=Math.min(100,c.soil+25)}
 if(!auto)ui()
}
function reap120(b,n){
 const c=yard(b),i=c.crop||0
 c.soil??=100
 put(b,Math.max(1,Math.round(n*c.soil/100*crop120[i][3])))
 c.soil=Math.max(40,c.soil-(i===2?14:9))
 if(c.autoSoil&&c.soil<=80)feed120(s.build.indexOf(b),true)
 c.birds=s.day+3
}
function item120(b){return b[2]===3?crop120[b[5]?.crop||0][2]:output[b[2]]}
function priority120(b){return [[4,13,2,3,22,24],[0,1,14,16,43],[9,34,35,8]][realm120().priority].includes(item120(b))?1:0}
function store120(b,i,n){
 s.world.bins120=true;let bin=yard(b).bins??={}
 bin[i]=(bin[i]||0)+n
}
function bins120(b){return Object.entries(yard(b).bins||{}).filter(x=>x[1]).map(([i,n])=>localText(R[i])+' × '+n).join(', ')||'—'}
let source120=null
function spend120(i,n,total){
 if(!s.build||n<=0)return
 const bins=s.build.filter(b=>b[2]===34&&b[5]?.bins?.[i]>0)
 if(!bins.length)return
 let core=Math.max(0,total-bins.reduce((v,b)=>v+b[5].bins[i],0))
 const from=source120||s.build[0]
 for(let b of [...bins,s.build[0]].sort((a,b)=>near(a,from)-near(b,from))){
 if(b===s.build[0])n-=Math.min(n,core)
 else{let used=Math.min(n,b[5].bins[i]);b[5].bins[i]-=used;n-=used}
 if(!n)break
 }
}
function freight120(j){
 let source=s.build[j.n],limit=loadLimit(source[2],2)-j.qty
 if(j.kind!=='ordinary'||j.cart!==2||limit<=0||!j.qty)return
 j.extra120=[]
 for(let b of s.build){
 if(b===source||!working(b)||!yard(b).stock||![1,2,12,13,14,17,23,24].includes(b[2])||s.runs.some(a=>s.build[a.n]===b))continue
 if(!j.route.some(p=>Math.hypot(p[0]-dock(b)[0],2*(p[1]-dock(b)[1]))<48))continue
 let i=item120(b),qty=Math.min(limit,yard(b).stock,space()-s.r.real[i]-(i===j.item?j.qty:0))
 if(qty>0){yard(b).stock-=qty;limit-=qty;j.extra120.push({i,qty,key:cell98(b)})}
 if(!limit)break
 }
}
function defence120(a){
 let gates=Object.keys(s.world.gates||{}).filter(id=>s.world.gates[id])
 return '<p>'+L('Strele','Arrows')+' × '+a.arrows+' · '+L('Oprema','Equipment')+' × '+s.r[9]+'</p>'+B(L('Ojačaj kapije','Reinforce gates')+' · 8 🪵 4 ◆','fort120()',a.gate?'on':'')+'<p>'+L('Kapije','Gates')+' '+gates.length+'</p>'+tiles.filter(p=>p.site==='camp').map(p=>B(L('Pošalji dve posade','Send two garrisons')+' · '+p.i+', '+p.j,'attack120('+p.i+','+p.j+')')).join('')+(a.attack?'<p>'+L('Pohod traje do dana ','Expedition until day ')+a.attack.end+'</p>':'')
}
function fort120(){
 let a=realm120()
 if(a.gate||!Object.values(s.world.gates||{}).some(Boolean))return
 if(price({0:8,1:4})){a.gate=true;book120(3)}
}
function attack120(i,j){
 const a=realm120(),p=tile(i,j)
 if(a.attack||p?.site!=='camp'||garrisons().length<2){close120();say(L('Potrebne su dve slobodne posade','Two available garrisons required'));return}
 const path=route98(s.build[0],[i,j,9])
 if(!path||!price({4:3}))return
 a.attack={i,j,path,start:s.day,end:s.day+Math.max(5,Math.ceil(path.length/2))}
 close120()
}
function eco120(a){
 let d=s.day,w=s.world
 for(let b of s.build){
 if(!working(b))continue
 let c=yard(b)
 if(b[2]===3&&c.crop===5)c.soil=Math.min(100,(c.soil??100)+3)
 if(b[2]===11&&c.mode&&d%8===0)a.manure=Math.min(99,a.manure+c.mode)
 if(b[2]===87&&(c.planted||0)<6&&d%8===0&&q()!==3){
 let p=tiles.filter(p=>near(b,[p.i,p.j])<=4&&owns(p.i,p.j)&&p.k==='grass'&&!p.ore&&!p.peak&&!p.site&&!s.roads[[p.i,p.j]]&&!w.walls[[p.i,p.j]]&&!s.build.some(o=>same(o,p))&&!w.trees.some(o=>same(o,p))).sort((x,y)=>near(b,[x.i,x.j])-near(b,[y.i,y.j]))[0]
 if(p){w.trees.push([p.i,p.j,d]);c.planted=(c.planted||0)+1}
 }
 if(d%6===0&&b[2]===88&&s.r[0]>2&&a.arrows<90){s.r[0]--;a.arrows+=10}
 if(b[2]===88&&d%12===0&&a.broken&&s.r[8]){s.r[8]--;a.broken--;grant(9,1)}
 }
 if(d%20===0){
 const animals=s.gameAnimals.filter(x=>!x.rest),deer=animals.filter(x=>x.kind===1)
 if(deer.length>3){let prey=deer[d%deer.length];a.wolf=[prey.x,prey.y,d];prey.rest=380}
 if(animals.length&&s.gameAnimals.length<tiles.filter(p=>p.k==='wood').length*1.35){
 let p=animals[(d/20)%animals.length];s.gameAnimals.push({x:p.x,y:p.y,kind:p.kind,rest:48})
 }
 const sheep=s.build.find(b=>b[2]===11&&working(b)&&yard(b).mode===1)
 if(sheep){
 let c=yard(sheep);a.wolf=[...xy(sheep),d]
 if(c.dog||garrisons().length){a.saved=true;eventLog(L('Ovce su odbranjene','Sheep protected'))}
 else{c.p=0;eventLog(L('Vukovi su rasterali ovce','Wolves scattered the sheep'))}
 }
 let field=s.build.find(b=>b[2]===3&&yard(b).p>10&&yard(b).p<48&&!yard(b).fence120)
 if(field&&animals.some(x=>x.kind===2&&Math.hypot(x.x-xy(field)[0],x.y-xy(field)[1])<160)){yard(field).p-=8;a.boar=[...xy(field),d]}
 }
}
function day120(){
 let a=realm120(),d=s.day,w=s.world
 if(d%4===0){a.history.push([d,food()]);if(a.history.length>20)a.history.shift()}
 if(d%20===0&&warnings120()!=='✓')say(warnings120())
 if(a.attack&&d>=a.attack.end){
 let p=tile(a.attack.i,a.attack.j)
 if(p?.site==='camp'&&garrisons().length>=2){p.site=null;s.seen[p.i+','+p.j]=1;a.camp=true;grant(5,18);eventLog(L('Logor je uklonjen','Camp cleared'))}
 delete a.attack
 }
 if(a.gate&&!Object.values(w.gates||{}).some(Boolean))a.gate=false
 family120();eco120(a);chapter120(a)
}
function scene120(list,night){
 const a=realm120(),w=s.world,rank=tier()
 if(a.attack){
 let j=a.attack,f=(s.day+(clock+fraction())/8-j.start)/(j.end-j.start)
 for(let i=0;i<3;i++){let r=walkingPoint(j.path,Math.max(0,f-i*.04));actor(list,r.p,18,0,r.face,1,0,1,r.heading,'',0,r.d)}
 }
 for(let p of [a.wolf,a.boar])if(p&&s.day-p[2]<4){
 let f=(s.day-p[2]+clock/8)/4,x=p[0]-Math.abs(2*f-1)*45,y=p[1]+14
 list.push([y,()=>{if(p===a.wolf){g.save();g.filter='grayscale(95%)';hound(x,y,f<.5?1:-1,t*6,false,true);g.restore()}else animal(x,y,2,f<.5?1:-1)}])
 }
 if(w.raid){let [x,y]=xy(w.raid.from),p=(w.raid.end-s.day-clock/8)/7
 if(p>.5)actor(list,[x*(p-.35),y*(p-.35)],17,0,x<0?1:-1)}
 if(soldiers()){
 let ids=Object.keys(w.walls).filter(id=>!w.gates?.[id])
 for(let id of ids.slice(0,Math.min(6,soldiers()))){
 let [x,y]=xy(id.split(',').map(Number)),f=Math.sin(t+x),dx=f*17
 list.push([y+10,()=>{g.save();g.translate(x+dx,y+(w.orientation?.[id]?-dx:dx)/2-24);g.scale(.72,.72);townsman(0,0,18,Math.cos(t+x)>0?1:-1,t*5);g.restore()}])}
 }
 if(a.traffic){
 const usage=new Map()
 for(let j of s.runs)for(let p of j.route){let k=p.join();usage.set(k,(usage.get(k)||0)+1)}
 for(let [k,n] of usage){let [x,y]=k.split(',').map(Number);list.push([y,()=>oval(n>1?'#ff532988':'#77c97b88',x,y,9,4)])}
 }
 if(w.low)return
 const dawn=(s.day+(clock+fraction())/8)%32
 if(!s.storm&&(q()===2||dawn>26&&dawn<31))for(let i=0;i<tiles.length;i+=5){
 let tile=tiles[i],[x,y]=xy([tile.i,tile.j])
 if(offMap(x,y,100))continue
 if(tile.k==='river'&&dawn>26&&dawn<31)list.push([y,()=>{
 g.save();g.globalAlpha*=Math.sin((dawn-26)*Math.PI/5);g.translate(x+Math.sin(t*.4+i)*24,y-6);g.scale(1,.24)
 let fog=g.createRadialGradient(0,0,0,0,0,72);fog.addColorStop(0,'#ebf5ff52');fog.addColorStop(1,'#e8efff00');g.fillStyle=fog;g.fillRect(-72,-72,144,144);g.restore()}])
 if(q()===2&&tile.k==='wood')list.push([y+10,()=>{let f=(t*.24+i*.371)%1;oval(i%2?'#c67b34':'#bc5321',x+Math.sin(i+t*2)*8+f*24,y-48+48*f,1.8,.9)}])
 }
 for(let b of s.build){
 let [x,y]=xy(b),k=b[2],c=b[5]||{}
 if(b[3]||offMap(x,y,150))continue
 if(k===11&&c.dog)list.push([y+19,()=>hound(x+Math.sin(t)*20,y+18,Math.cos(t)>0?1:-1,t*4)])
 if(k===3&&c.fence120)list.push([y+25,()=>{for(let i=-4;i<=4;i++){let u=x+i*11,v=y+24-Math.abs(i)*5;limb(u,v,u,v-7,2,'#66401d');if(i<4)limb(u,v-5,u+11,y+19-Math.abs(i+1)*5,1.4,'#ca985c')}}])
 if(k===3&&c.birds>s.day)for(let j=0;j<4;j++){let u=x+j*9-15,v=y+Math.cos(t+j)*6;list.push([v,()=>{oval('#393529',u,v,3,2);oval('#312a23',u+2,v-1+Math.sin(t*7+j)*2,1.4,1.5) }])}
 if(k===8&&b[7])list.push([y+5,()=>{g.save();g.translate(x,y-56);g.scale(.65,.65);townsman(0,0,18,1,null,0,'archer');g.restore()}])
 if(k===77&&w.feast?.kind===2&&w.feast.end>s.day)for(let j=0;j<3;j++)actor(list,[x-24+10*j,y+17],9,0,1,1,0,0,0,'',.45)
 if(k===0&&rank>=1)list.push([y+24,()=>{
 limb(x+10,y+19,x+26,y+11,4,'#693f27');limb(x+10,y+17,x+26,y+9,2,'#e7b978')
 if(rank>=2){limb(x+31,y+10,x+31,y-9,2,'#654023');rect('#bb8a51',x+25,y-8,13,4)}
 if(rank>=3)for(let i=0;i<4;i++)oval(i%2?'#eeb644':'#a63135',x-30+i*3,y+12,2,2)
 if(rank>=4&&night>.15&&Math.sin(t*.2+x+y)>0)oval('#ffcf713a',x-12,y-16,6,7)
 }])
 if(k===0&&night<.2&&!s.storm&&govt().children.some(child=>child.home.join()===cell98(b))){
 let u=x+Math.sin(t*2)*21
 list.push([y+24,()=>{g.save();g.translate(u,y+22);g.scale(.57,.57);townsman(0,0,4,Math.cos(t*2)>0?1:-1,t*9);g.restore();yardHen(u+Math.cos(t*2)*10,y+24,1,1)}])}
 }
}

reset(1);setup();showCrownMenu();requestAnimationFrame(frame)
