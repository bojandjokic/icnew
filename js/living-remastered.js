/* Iron Crown II: Living Kingdom — original remastered artwork.
 * All artwork is local; game state, paths, construction and simulation remain
 * in the original engine. Incomplete/failed assets gracefully use classic art. */
(function(){
"use strict";
const M=window.LKAtlasManifest;
const images={},loaded=new Set(),stats={terrain:0,buildings:0,people:0,livestock:0,trees:0,rotors:0};
const classic={land,building,buildingIcon,drawMan,animal,ridge,fieldArt,deposits};
const entries={
 0:['buildings',0,104],1:['buildings',1,110],2:['buildings',2,114],
 4:['mill',0,65],5:['bakery',0,108],6:['buildings',3,118],
 7:['buildings',12,116],8:['buildings',11,77],9:['buildings',13,151],
 10:['buildings',13,151],11:['buildings',8,111],12:['buildings',9,113],
 13:['buildings',9,113],14:['buildings',9,113],15:['buildings',7,112],
 16:['buildings',7,112],17:['buildings',1,108],18:['advanced',0,110],
 19:['advanced',1,115],20:['advanced',2,112],21:['advanced',3,108],
 22:['buildings',11,69],23:['mill',2,107],24:['advanced',5,111],
 25:['advanced',6,108],27:['advanced',7,108],28:['advanced',8,108],
 29:['advanced',9,108],30:['advanced',10,108],31:['advanced',11,106],
 32:['buildings',14,111],33:['advanced',12,113],34:['buildings',15,118],
 35:['advanced',13,108],36:['buildings',10,112],37:['advanced',14,116],
 38:['advanced',15,67],41:['buildings',14,105]
};
const rnd=n=>{const a=Math.sin(n*12.9898+78.233)*43758.5453;return a-Math.floor(a);};
let enabled=true;
function has(key){return enabled&&loaded.has(key);}
function ready(){return Object.keys(M).every(key=>loaded.has(key));}
function invalidate(){season=-1;miniatures.clear();roofs.clear();}
for(const key of Object.keys(M)){
 const im=new Image();images[key]=im;
 im.onload=()=>{if(im.naturalWidth){loaded.add(key);invalidate();}};
 im.onerror=()=>{console.warn('Remastered atlas unavailable:',key);};
 im.src='assets/graphics/remastered-'+key+'.webp';
}
function sprite(a,key,index,x,y,w,h){
 const r=M[key][index];a.drawImage(images[key],...r,x,y,w,h);
}
function grounded(a,key,index,x,y,w,h=null){
 const r=M[key][index];if(h===null)h=w*r[3]/r[2];
 sprite(a,key,index,x-w/2,y-h,w,h);return h;
}
function shadow(a,x,y,w,h,alpha=.22){
 a.save();a.translate(x,y);a.scale(w,h);
 const contact=a.createRadialGradient(0,0,.12,0,0,1);
 contact.addColorStop(0,'rgba(24,26,17,'+Math.min(.65,alpha*1.6)+')');contact.addColorStop(.55,'rgba(24,26,17,'+alpha+')');contact.addColorStop(1,'rgba(24,26,17,0)');
 a.fillStyle=contact;a.fillRect(-1,-1,2,2);a.restore();
}
function diamondPath(a,x,y,w=61){
 a.beginPath();a.moveTo(x-w,y);a.lineTo(x,y-w/2);a.lineTo(x+w,y);a.lineTo(x,y+w/2);a.closePath();
}
const tileCache=new Map();
function tileMaterial(kind,variant,stage){
 const key=[kind,variant,stage].join(':');if(tileCache.has(key))return tileCache.get(key);
 const pad=document.createElement('canvas');pad.width=124;pad.height=64;const a=pad.getContext('2d');
 const [sx,sy,sw,sh]=M.terrain[kind],size=330;
 const u=sx+Math.floor(rnd(variant*11+kind*3)*Math.max(1,sw-size));
 const v=sy+Math.floor(rnd(variant*29+kind*7+4)*Math.max(1,sh-size));
 a.save();diamondPath(a,62,32,62);a.clip();
 // Affine projection makes a square of photographed terrain follow the tile.
 a.translate(62,1);a.transform(62/size,31/size,-62/size,31/size,0,0);
 a.drawImage(images.terrain,u,v,size,size,0,0,size,size);
 a.restore();
 a.save();diamondPath(a,62,32,62);a.clip();
 if(kind===0){
  a.fillStyle=stage===2?'rgba(173,126,43,.19)':stage===1?'rgba(146,131,52,.10)':'rgba(78,120,41,.055)';
  a.fillRect(0,0,124,64);
 }else if(kind===2){a.fillStyle='rgba(23,102,113,.19)';a.fillRect(0,0,124,64);}
 a.restore();
 // Deterministic, tile-local fractal detail, baked once into the existing atlas cache.
 const data=a.getImageData(0,0,124,64), pixels=data.data;
 const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(variant+kind*19,1274126177);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;};
 const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;};
 for(let y=0;y<64;y++)for(let x=0;x<124;x++){
  const p=(y*124+x)*4;if(!pixels[p+3])continue;
  const u=(x-62)/2+y,v=y-(x-62)/2;
  const n=.55*noise(u/19,v/19)+.28*noise(u/7,v/7)+.12*noise(u/2.5,v/2.5)+.05*hash(x,y);
  const strength=[.22,.26,.09,.12][kind];
  // Height-derived normal and material roughness; baked directional response.
  const h=(u,v)=>.65*noise(u/7,v/7)+.35*noise(u/2.5,v/2.5);
  const dx=(h(u+1,v)-h(u-1,v))*1.6,dy=(h(u,v+1)-h(u,v-1))*1.6;
  const inv=1/Math.sqrt(1+dx*dx+dy*dy);
  const diffuse=(.45*dx+.35*dy+.82)*inv;
  const rough=[.88,.76,.22,.65][kind];
  const spec=Math.pow(Math.max(0,(.22*dx+.17*dy+.96)*inv),8+48*(1-rough))*(1-rough)*.12;
  const factor=1+(n-.5)*strength+(diffuse-.82)*.20+spec;
  for(let k=0;k<3;k++)pixels[p+k]=Math.round(pixels[p+k]*factor);
 }
 a.putImageData(data,0,0);
 tileCache.set(key,pad);return pad;
}
land=function(){
 if(!has('terrain')||!has('nature'))return classic.land();
 season=q();seed=24;terrain=document.createElement('canvas');terrain.width=radius*240+240;terrain.height=radius*120+240;
 ctx=terrain.getContext('2d');ctx.translate(radius*120+120,radius*60+120);
 forestLayer=[];stats.terrain=0;stats.trees=0;
 for(const p of tiles){
  const {x,y,k,i,j}=p,n=(i+150)*7831+(j+150)*9721;
  const road=k==='road'&&j===0&&i>=6,kind=k==='river'?2:road?1:season===3?3:0;
  // Underpainting closes antialiased seams between projected tiles.
  ctx.fillStyle=['#687a45','#ab855c','#35636c','#c9d2cd'][kind];diamondPath(ctx,x,y,62);ctx.fill();
  ctx.drawImage(tileMaterial(kind,Math.floor(rnd(n)*10),season),x-62,y-32);
  stats.terrain++;
  if(road&&i>=7&&i<=8)for(let a=-28;a<=28;a+=5)poly('#805637',x+a-29,y+a/2+15,x+a+29,y+a/2-15,x+a+33,y+a/2-13,x+a-25,y+a/2+17);
  if(kind===0&&k==='grass'&&Math.max(Math.abs(i),Math.abs(j))>3&&rnd(n+2)>.77&&!p.ore&&!p.peak){
   const index=rnd(n+3)>.6?8:9;
   grounded(ctx,'nature',index,x+rnd(n+4)*34-17,y+3,10+rnd(n+5)*14);
  }
  if(k!=='wood'||([i,j].join() in s.forest))continue;
  for(let a=0;a<2;a++){
   const r=rnd(n+a*17),index=r>.68?1:season===3?3:season===2?2:r>.42?4:0;
   const u=x+(a?18:-19)+(rnd(n+a*17+8)-.5)*10,b=y+(a?10:-6);
   const h=72+rnd(n+a*9+6)*34,cut=M.nature[index],w=h*cut[2]/cut[3];
   shadow(ctx,u+5,b,w*.36,7,.25);
   forestLayer.push([b,()=>grounded(g,'nature',index,u,b+5,w,h),u]);stats.trees++;
  }
 }
 ctx=g;
};
function spec(b){
 const k=b[2],e=entries[k];if(!e||!has(e[0]))return null;
 if(k===0){const style=residence92(b[0],b[1],b);return ['buildings',style.straw?4:0,e[2]*style.scale,style.side];}
 return [...e,1];
}
window.LKSpec=spec;
// Sprite-specific entrances: normalized pixel bounds of the actual painted
// opening (left/right jamb, left/right sill, height, arch, paired, animated).
// Shops with open counters, yards and wells have an approach anchor, not a fake door.
const portals={
 buildings:[
  [57,66,90,88,24,0,0,1],[40,49,75,73,24,0,0,1],[19,35,76,81,27,5,0,0],[45,52,89,91,8,0,0,0],
  [15,23,77,79,15,0,0,0],[39,50,89,90,17,2,0,1],[23,37,91,94,15,0,0,0],[36,45,87,90,12,0,0,0],
  [35,46,89,91,13,0,0,0],[43,64,87,88,30,0,0,0],[25,35,90,92,15,4,1,1],[30,43,92,93,13,3,1,1],
  [42,56,81,86,26,4,1,1],[34,46,89,91,16,3,1,0],[36,48,87,89,15,0,0,0],[27,40,86,89,20,4,0,0]
 ],
 advanced:[
  [26,34,88,90,20,0,0,1],[43,54,66,68,23,0,0,0],[26,39,85,89,14,0,0,0],[67,75,83,80,25,0,0,1],
  [22,34,86,88,14,0,0,0],[26,39,88,92,13,0,0,0],[34,46,90,92,16,0,0,0],[40,53,91,92,16,0,0,0],
  [33,44,88,91,11,0,0,0],[33,45,89,91,11,0,0,0],[34,45,87,91,11,0,0,0],[37,49,88,91,11,0,0,0],
  [25,37,88,91,15,0,0,0],[18,26,91,93,19,4,1,1],[25,37,92,94,17,3,0,0],[44,57,94,95,4,0,0,0]
 ],
 bakery:[[23,37,91,94,15,0,0,0]],
 mill:[[50,69,89,89,17,1,1,1],null,[13,24,82,87,24,0,0,1],null]
};
const vents={
 buildings:{0:[34,4],4:[39,4],7:[74,5]},
 bakery:{0:[60.5,18.3]},
 advanced:{0:[74,4],4:[60,3],5:[67,3],6:[68,4],7:[68,4],8:[70,3],9:[76,3],10:[80,4],11:[74,4],12:[25,10],14:[69,5]},
 mill:{2:[27,3]}
};
function features(b){
 const e=spec(b);if(!e)return null;
 const [key,index,w,flip]=e,r=M[key][index],h=w*r[3]/r[2],p=portals[key]?.[index];
 const local=(u,v)=>[(u/100-.5)*w*flip,19-(1-v/100)*h];
 let door=null;
 if(p){const [l,r,a,d,height,arch,pair,animated]=p,L=local(l,a),R=local(r,d),ordered=flip<0?[R,L]:[L,R];
  door=[ordered[0][0],ordered[1][0],ordered[0][1],ordered[1][1],height*h/100,arch*h/100,pair];door.animated=!!animated;
 }
 const vent=vents[key]?.[index];return {door,vent:vent?local(...vent):null,key,index,width:w,height:h,flip};
}
function smokeAt(b){
 const f=features(b);return f?.vent?offset93(b,...f.vent):null;
}
const oldEntry=entry91;
entry91=function(b){const f=features(b);return f?f.door:oldEntry(b);};

function rotor(key,index,x,y,width,angle){
 const a=g,r=M[key][index],h=width*r[3]/r[2];a.save();a.translate(x,y);a.rotate(angle);sprite(a,key,index,-width/2,-h/2,width,h);a.restore();stats.rotors++;
}
building=function(b){
 const k=b[2],e=spec(b);
 if(!e)return classic.building(b);
 const [key,index,width,flip]=e,[x,y]=xy(b),r=M[key][index],h=width*r[3]/r[2],bottom=19;
 g.save();g.translate(x,y);
 const night=darkness(),angle=(s.day%32)/32*Math.PI*2;
 if(night<.7)shadow(g,Math.cos(angle)*width*.24,8+Math.sin(angle)*12,width*.62,15,.18*(1-night));
 shadow(g,4,8,width*.40,12,.23);
 g.scale(flip,1);
 grounded(g,key,index,0,bottom,width,h);
 if(k===4)rotor('mill',1,3,bottom-h*.50,94,sails115(b[0],b[1]));
 if(k===23)rotor('mill',3,width*.30,bottom-h*.40,41,working(b)?t*2.1:0);
 // Keep mine ore identification, independent of the common mine architecture.
 if([12,13,14].includes(k)&&ore[k]){for(let j=0;j<3;j++){g.fillStyle=ore[k][1];diamondPath(g,26+j*7,10+j*3,5);g.fill();}}
 if(k===9||k===8||k===7||k===22){const top=bottom-h*.82,px=k===9?-29:k===7?-29:-8;flag(px,top,'#9b2923');}
 if(q()===3&&k!==4&&k!==23){g.save();g.globalAlpha=.13;g.fillStyle='#eaf5ef';g.beginPath();g.ellipse(0,bottom-h*.68,width*.16,3,-.18,0,Math.PI*2);g.fill();g.restore();}
 g.restore();
 stats.buildings++;
};
buildingIcon=function(k){
 if(!spec([0,0,k]))return classic.buildingIcon(k);
 const id='remastered:'+k;
 if(!miniatures.has(id)){
  let pad=document.createElement('canvas');pad.width=pad.height=96;const a=pad.getContext('2d'),[key,index,w]=spec([0,0,k]),r=M[key][index],h=w*r[3]/r[2];
  const scale=Math.min(82/w,82/h),dw=w*scale,dh=h*scale;
  grounded(a,key,index,48,90,dw,dh);
  if(k===4){const rw=94*scale,rh=rw*M.mill[1][3]/M.mill[1][2];sprite(a,'mill',1,48-rw/2,90-dh*.50-rh/2,rw,rh);}
  miniatures.set(id,pad.toDataURL());
 }
 return '<img class="crest" alt="" src="'+miniatures.get(id)+'">';
};
ridge=function(x,y,n){
 if(!has('nature'))return classic.ridge(x,y,n);
 shadow(g,x+5,y+6,42,10,.24);grounded(g,'nature',6,x,y+15,112);
};
deposits=function(){
 if(!has('nature'))return classic.deposits();
 const occupied=new Set(s.build.map(b=>b[0]+','+b[1]));
 if(sel===2)for(const p of tiles)if(!offMap(p.x,p.y,100)&&p.peak&&valid(p)){
  diamond('#ffd96388',p.x,p.y,55);g.save();g.fillStyle='#fff';g.font='bold 14px Georgia';g.fillText('◆ '+(s.mod[[p.i,p.j]]??300),p.x-18,p.y+19);g.restore();
 }
 for(const p of tiles){
  if(offMap(p.x,p.y,100))continue;
  if([17,18,19,58,65,67].includes(sel)&&valid(p))diamond('#d2f67770',p.x,p.y,54);
  if(!p.ore||occupied.has(p.i+','+p.j))continue;
  const {x,y}=p,[name,col]=ore[p.ore];if(sel===p.ore)diamond('#fce77792',x,y,40);
  shadow(g,x+3,y+4,29,8,.22);
  grounded(g,'nature',7,x,y+10,71);
  // Small mineral chips keep coal, gold and iron deposits recognizable.
  if(p.ore!==2)for(let j=0;j<4;j++){
   const u=x-17+j*10,v=y+7+Math.sin(j*5)*3;
   g.fillStyle=col;diamondPath(g,u,v,3.5);g.fill();
  }
  if(sel===p.ore||hover===p||sel<0){
   g.save();g.fillStyle='#1c2119dc';g.fillRect(x-39,y+12,78,14);g.fillStyle='#ffdf9e';g.font='11px Georgia';g.textAlign='center';g.fillText(localText(name+' · '+(p.limit||capacity[p.ore])),x,y+23);g.restore();
  }
 }
};
fieldArt=function(b){
 classic.fieldArt(b);
 if(!has('nature')||!b||q()===3||[3,4,5].includes(b[5]?.crop))return;
 const p=b[5]?.p||0;if(p<27)return;
 const cut=Math.max(0,Math.min(1,(p-48)/14)),f=Math.min(1,p/48);
 for(let i=-22;i<=22;i+=11)for(let j=-22;j<=22;j+=11){
  const x=i-j,y=(i+j)/2;
  if((i+24)/49<cut)grounded(g,'nature',11,x,y+2,13);
  else grounded(g,'nature',10,x+Math.sin(t*2+i)*.7,y+3,14,Math.max(4,16*f));
 }
};
drawMan=function(x,y,k,dir,phase,load=0,action='',stroke=0,back=false,bend=0,heading=0,variant=0){
 // Keep the established articulated tool, carry and rear-facing poses until
 // those complete animation sheets are available.
 if(!has('people')||load||action||back||bend||Math.abs(dir)<.5)return classic.drawMan.apply(this,arguments);
 const row=k===18?2:[4,43].includes(k)?1:[9,22].includes(k)?3:0;
 const walk=phase!==null&&Number.isFinite(phase),f=walk?((phase%(Math.PI*2)+Math.PI*2)%(Math.PI*2))/(Math.PI*2):0;
 const index=row*4+(walk?[1,2,3,2][Math.floor(f*4)]:0),r=M.people[index],height=34,width=height*r[2]/r[3];
 g.save();g.translate(x,y);shadow(g,0,0,8,2.3,.24);g.scale(dir<0?-1:1,1);
 grounded(g,'people',index,0,1+(walk?Math.sin(f*4*Math.PI)*.5:0),width,height);g.restore();stats.people++;
};
animal=function(x,y,type,dir){
 if(!has('nature')||![1,2].includes(type))return classic.animal.apply(this,arguments);
 const grazing=Math.sin(t*.8+x*.057+y*.031)>.38;
 // Retain articulated walking when not grazing; the new idle/grazing art
 // is used on the farm in both detail settings.
 if(!grazing&&!s.world.low)return classic.animal.apply(this,arguments);
 const w=type===1?28:37;g.save();g.translate(x,y);shadow(g,0,0,w*.31,3,.23);g.scale(dir<0?-1:1,1);
 grounded(g,'nature',type===1?12:13,0,2,w);g.restore();stats.livestock++;
};
window.LivingRemastered=Object.freeze({
 ready,features,smokeAt,hasBuilding:b=>!!spec(b),mode:()=>enabled?'remastered':'classic',
 stats:()=>({...stats,assets:loaded.size,mappedBuildings:Object.keys(entries).length}),
 setEnabled(value){enabled=!!value;invalidate();}
});
})();
