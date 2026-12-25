/* Living Kingdom: pasture ecology and farm-goods market.
   All simulation fields live in the existing save object. */
(function(){
"use strict";
const baseTick=tick, baseRural=ruralTick, baseUI=ui;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function pasture(b){
 const y=yard(b);
 return y.lkPasture=clamp(Number.isFinite(y.lkPasture)?y.lkPasture:100,0,100);
}
function factor(b){return .45+.55*pasture(b)/100;}
function livestock(b){return b?.[2]===11&&[1,2].includes(yard(b).mode);}
function scaled(y,key,n,mult){
 const carry=y.lkYield??={};
 const sum=(carry[key]||0)+n*mult;
 carry[key]=sum-Math.floor(sum+1e-9);
 return Math.floor(sum+1e-9);
}
tick=function(){
 const before=s.day;
 baseTick();
 if(s.day===before)return;
 for(const b of s.build){
  if(b[3]||!livestock(b))continue;
  const y=yard(b),was=pasture(b);
  const resting=y.lkRest||!working(b);
  const change=resting?(q()===3?1:5):q()===3?-3:s.cool.drought>s.day?-3:-2;
  y.lkPasture=clamp(was+change,0,100);
  if(was>=25&&y.lkPasture<25)eventLog(L('Pašnjak je iscrpljen. Odmori farmu.','Pasture depleted. Rest the farm.'));
 }
};
ruralTick=function(b){
 if(!livestock(b))return baseRural(b);
 const y=yard(b),a=optionsFarm[y.mode];
 if(y.lkRest){b[4]=L('Odmor pašnjaka','Pasture resting');return;}
 b[4]='';
 if(++y.p<8*a[1])return;
 y.p=0;
 const f=factor(b);
 const food=scaled(y,'food',a[2],f);
 put(b,food);
 y.hides=(y.hides||0)+scaled(y,'hides',a[3],f);
 if(y.mode===1)y.wool=(y.wool||0)+scaled(y,'wool',3,f);
 else{
  y.milk=(y.milk||0)+scaled(y,'milk',4,f);
  y.cattle=(y.cattle||0)+scaled(y,'cattle',1,f);
 }
};
const goods=[[21,8],[25,10],[23,18],[10,8]];
function farmQuote(i){const a=goods.find(x=>x[0]===i);return a?Math.max(2,a[1]+rate(i)):0;}
function farmTrade(i,buy){
 if(!workingMarket()||!goods.some(g=>g[0]===i))return;
 const p=farmQuote(i),r=s.r;
 if(buy){
  if(r.real[i]+1>space()||!price({5:p+3}))return;
  grant(i,1);marketMove(i,1);
 }else{
  if(r[i]<1)return;
  if(!price({[i]:1}))return;
  grant(5,p);marketMove(i,-1);
  realm120().sales=(realm120().sales||0)+p;
 }
 ui();
}
function workingMarket(){return count(6)>0;}
function panel(title){
 const el=document.createElement('section');el.className='lk-pasture';
 const head=document.createElement('strong');head.textContent=title;el.append(head);return el;
}
function textLine(el,text){const node=document.createElement('small');node.textContent=text;el.append(node);return node;}
function button(el,label,fn,disabled=false){
 const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.disabled=disabled;
 btn.addEventListener('click',fn);el.append(btn);return btn;
}
ui=function(){
 baseUI();
 if(!$('menu').hidden)return;
 if(tab===7){
  const b=s.build[selected];
  if(!b||b[3]||!livestock(b))return;
  const y=yard(b),el=panel(L('Pašnjak i stoka','Pasture & livestock'));
  textLine(el,L('Stanje pašnjaka: ','Pasture condition: ')+Math.round(pasture(b))+'%');
  const meter=document.createElement('progress');meter.max=100;meter.value=pasture(b);el.append(meter);
  textLine(el,L('Prinos u odnosu na osnovni: ','Yield relative to base: ')+Math.round(factor(b)*100)+'%');
  textLine(el,L('Mleko / vuna / stoka / koža na farmi: ','Milk / wool / cattle / hides awaiting collection: ')+[y.milk||0,y.wool||0,y.cattle||0,y.hides||0].join(' / '));
  textLine(el,L('Odmor čuva postojeću robu i napredak ciklusa.','Rest preserves existing goods and cycle progress.'));
  button(el,y.lkRest?L('Nastavi uzgoj','Resume husbandry'):L('Odmori pašnjak','Rest pasture'),()=>{y.lkRest=!y.lkRest;if(!y.lkRest)b[4]='';ui();});
  $('panel').append(el);
 }
 if(tab===1&&workingMarket()){
  const el=panel(L('Trgovina poljoprivrednim proizvodima','Farm goods market'));
  textLine(el,L('Cena se menja prema ponudi, potražnji i zalihama.','Prices change with supply, demand and stocks.'));
  for(const [i] of goods){
   const group=document.createElement('div');group.className='lk-market-row';
   textLine(group,localText(R[i])+' · '+resourceNumber(i));
   button(group,L('Kupi','Buy')+' '+(farmQuote(i)+3)+' ⚜',()=>farmTrade(i,true),s.r[5]<farmQuote(i)+3||s.r.real[i]>=space());
   button(group,L('Prodaj','Sell')+' '+farmQuote(i)+' ⚜',()=>farmTrade(i,false),s.r[i]<1);
   el.append(group);
  }
  $('panel').append(el);
 }
};
window.LivingEconomy=Object.freeze({pasture,factor,farmQuote,farmTrade});
})();
