/* Remastered production, stockpiles, carried goods and cart payloads. */
(function(){
"use strict";
const rects=window.LKGoodsAtlas,im=new Image();
let ready=false,drawn=0;
const old={load:loadGoods,cargo,sheaf,cube,hand:showHandLoad};
const direct={2:0,3:4,4:5,12:6,14:7,20:3,21:1,22:8,23:9,24:3,25:2,26:10,27:11,28:12,29:15};
const byResource={0:3,1:1,2:0,3:4,4:5,6:6,7:7,8:8,9:9,10:10,11:11,12:12,13:15,17:0,18:14,20:14,21:13,26:12,27:14,31:9,32:6,33:8,37:14};
const widths=[16,18,15,25,19,20,16,17,17,17,18,17,17,13,15,19];
function indexFor(code){return direct[code]??(code>=40&&code<99?byResource[code-40]:undefined);}
function active(){return ready&&window.LivingRemastered?.mode()!=='classic';}
function drawIndex(index,x,y,w=null){
 if(!active()||index==null||!rects[index])return false;
 const r=rects[index];w=w??widths[index];const h=w*r[3]/r[2];
 g.drawImage(im,...r,x-w/2,y-h,w,h);drawn++;return true;
}

/* Mineral sprites: deterministic faceted rock clusters, cached offscreen. */
const mineralCodes={12:'coal',13:'gold',14:'iron',21:'stone',41:'stone',45:'gold',46:'coal',47:'iron'};
const mineralColors={
 coal:['#17191c','#33373b','#565b60','#777c80'],
 gold:['#332d25','#625746','#92816a','#c7ad76'],
 iron:['#343238','#646269','#969399','#c3b6a5'],
 stone:['#57534d','#8b8578','#b6b0a1','#ded8c8']
};
const mineralCache=new Map();
function mineralSprite(kind,variant){
 const key=kind+variant;if(mineralCache.has(key))return mineralCache.get(key);
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=96;
 const ctx=canvas.getContext('2d');ctx.scale(4,4);
 let seed=7919+variant*104729;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const colors=mineralColors[kind];
 function shape(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
 ctx.fillStyle='#211a1640';ctx.beginPath();ctx.ellipse(16,21,14,2.4,0,0,Math.PI*2);ctx.fill();
 for(const [x,y,w,h] of [[10,15,8,9],[21,15,9,10],[15,20,9,8],[5,21,5,5],[25,21,6,6]]){
  const a=[x-w/2,y-h*.4],b=[x-w*.22,y-h],d=[x+w*.35,y-h*(.65+rand()*.25)],e=[x+w*.55,y-h*.25],f=[x+w*.32,y],z=[x-w*.4,y+.3],m=[x+rand()*2-1,y-h*.48];
  shape([a,b,d,e,f,z],colors[0]);shape([a,b,d,m],colors[2]);shape([m,d,e,f],colors[1]);shape([a,m,f,z],colors[0]);shape([b,d,m],colors[3]);
  ctx.save();ctx.beginPath();[a,b,d,e,f,z].forEach(([u,v],i)=>i?ctx.lineTo(u,v):ctx.moveTo(u,v));ctx.closePath();ctx.clip();
  for(let j=0;j<28;j++){ctx.fillStyle=rand()>.5?'#ffffff24':'#08070635';ctx.fillRect(x-w/2+rand()*w,y-h+rand()*h,.25+rand()*.6,.2+rand()*.4);}
  if(kind==='gold'||kind==='iron'){ctx.strokeStyle=kind==='gold'?'#d5a63d':'#a15e3d';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(b[0],b[1]+1);ctx.lineTo(m[0],m[1]);ctx.lineTo(e[0]-1,e[1]+1);ctx.stroke();ctx.fillStyle=kind==='gold'?'#ffe39a':'#c68a63';ctx.fillRect(m[0],m[1]-.5,.9,.6);}
  ctx.restore();
 }
 mineralCache.set(key,canvas);return canvas;
}
function drawMineral(kind,x,y,w=24){
 if(window.LivingRemastered?.mode()==='classic')return false;
 const variant=Math.abs(Math.round(x*7+y*13))%6;
 g.drawImage(mineralSprite(kind,variant),x-w/2,y-w*.75,w,w*.75);drawn++;return true;
}

function draw(code,x,y,w=null){return (mineralCodes[code]&&drawMineral(mineralCodes[code],x,y,w??24))||drawIndex(indexFor(code),x,y,w);}
im.onload=()=>{ready=!!im.naturalWidth;};im.onerror=()=>console.warn('Remastered goods atlas unavailable');im.src='assets/graphics/remastered-goods.webp';
loadGoods=function(code,x,y){if(!draw(code,x,y))return old.load(code,x,y);};
cargo=function(code,x,y){if(!draw(code,x,y))return old.cargo(code,x,y);};
sheaf=function(x,y){if(!drawIndex(2,x,y,14))return old.sheaf(x,y);};
cube=function(x,y){if(!drawMineral("stone",x,y,20)&&!drawIndex(1,x,y,16))return old.cube(x,y);};
showHandLoad=function(code){if(mineralCodes[code]&&drawMineral(mineralCodes[code],0,1.5,17))return;const i=indexFor(code);if(!drawIndex(i,0,1.5,i==null?null:Math.min(24,widths[i])))return old.hand(code);};
window.LivingGoods=Object.freeze({ready:()=>ready,active,draw,drawIndex,indexFor,stats:()=>({sprites:rects.length,drawn})});
})();
