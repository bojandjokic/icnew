/* Living Kingdom HD: cached articulated livestock, seasonal foliage and yards.
   Existing painted building sprites remain intact. */
(function(){
"use strict";
const baseAnimal=animal,baseFacade=facade,baseForest=visibleForest;
const herd=new Map(),shadows=new Map(),yards=new Map();
const PI=Math.PI, TAU=PI*2;
const rnd=n=>{const h=Math.sin(n*127.1+311.7)*43758.5453;return h-Math.floor(h);};
function ellipse(a,x,y,rx,ry,fill,angle=0){
 a.fillStyle=fill;a.beginPath();a.ellipse(x,y,rx,ry,angle,0,TAU);a.fill();
}
function path(a,fill,points,stroke,width=.5){
 a.beginPath();a.moveTo(...points[0]);
 for(const p of points.slice(1)){if(p.length===4)a.quadraticCurveTo(...p);else if(p.length===6)a.bezierCurveTo(...p);else a.lineTo(...p);}
 a.closePath();a.fillStyle=fill;a.fill();
 if(stroke){a.strokeStyle=stroke;a.lineWidth=width;a.stroke();}
}
function gradient(a,x,y,u,v,stops){
 const grad=a.createLinearGradient(x,y,u,v);stops.forEach(([p,c])=>grad.addColorStop(p,c));return grad;
}
function canvas(w,h,scale=3){const pad=document.createElement('canvas');pad.width=w*scale;pad.height=h*scale;const a=pad.getContext('2d');a.scale(scale,scale);return [pad,a];}
function livestockFrame(type,variant,step,graze){
 const key=[type,variant,step,+graze].join();
 if(herd.has(key))return herd.get(key);
 const [pad,a]=canvas(56,40);
 a.translate(27,33);const wool=type===1, cow=type===2,phase=step*TAU/12;
 const color=wool?['#e1d4b6','#c9bea4','#9d9888'][variant]:['#8b492b','#453a30','#aa7448'][variant];
 const light=wool?['#fff4d8','#f3e8cf','#ddd0b6'][variant]:['#c78b54','#79654b','#d9a67b'][variant];
 const dark=wool?'#726451':'#392b24', scale=cow?1.21:1;
 a.scale(scale,scale);
 // Grounded feet, articulated lower legs, and hooves.
 ellipse(a,0,0,14,3,'#211b1743');
 for(const [x,side,back] of [[-8,1,true],[7,-1,true],[-7,-1,false],[8,1,false]]){
  const swing=graze?0:Math.sin(phase+side*PI/2)*2.8;
  const lift=graze?0:Math.max(0,Math.cos(phase+side*PI/2))*1.9;
  const y=back?-1:0;
  a.strokeStyle=back?dark:color;a.lineWidth=wool?2.4:2.8;a.lineCap='round';
  a.beginPath();a.moveTo(x,-11);a.lineTo(x+swing*.42,-5);a.lineTo(x+swing,y-lift-1.3);a.stroke();
  ellipse(a,x+swing+.4,y-lift-1,1.75,1.05,'#332a25');
 }
 // Body shape and soft directional shading.
 const body=gradient(a,-2,-18,0,-6,[[0,light],[.48,color],[1,dark]]);
 path(a,body,[[-12,-13],[-12,-19,-3,-19,5,-17],[12,-19,15,-12,9,-9],[5,-6,-7,-7,-11,-9],[-13,-9,-13,-11]],dark,.4);
 if(wool){
  for(let j=0;j<31;j++){
   const x=-10+rnd(j*17+variant)*20,y=-16+rnd(j*29+9)*7;
   if(Math.abs(x)>8&&y>-11)continue;
   ellipse(a,x,y,2.1+rnd(j*5)*1.8,1.5+rnd(j*7)*1.3,j%5===0?dark+'30':j%3?light+'a0':color);
  }
 }else{
  a.save();a.beginPath();a.ellipse(0,-13,12,6,0,0,TAU);a.clip();
  for(let j=0;j<4;j++){const x=-12+j*7+rnd(j+variant)*3;
   path(a,variant===1?'#b4a487':'#ead5b6',[[x,-18],[x+5,-17,x+4,-13],[x+1,-11,x+5,-9],[x-1,-7,x-3,-12],[x-3,-15]]);}
  a.restore();
  ellipse(a,-5,-7,3.4,1.8,'#c89a87');ellipse(a,-5,-6,1.2,.7,'#986d5c');
 }
 // Neck and moving head. Grazing interpolates down toward the grass.
 const hx=graze?17:13,hy=graze?-5:-17;
 path(a,gradient(a,8,-18,13,-5,[[0,light],[1,color]]),[[6,-16],[9,-18,hx-2,hy-4],[hx+1,hy+3],[10,-8],[6,-8]],dark,.4);
 a.save();a.translate(hx,hy);a.rotate(graze?.31:-.10);
 ellipse(a,-1,-1,4.9,3.45,wool?dark:color);
 ellipse(a,3,1.1,3.8,2.1,wool?'#a99a87':'#b88a74');
 ellipse(a,4.5,.55,.65,.48,'#3d3029');
 ellipse(a,.9,-1.65,.62,.78,'#171814');ellipse(a,1,-1.9,.2,.23,'#eee2c9');
 path(a,dark,[[-3,-1],[-7,-4],[-5,1],[-2,2]]);
 path(a,light,[[-2,-2],[-6,-6],[-4,-2],[-2,0]]);
 if(cow){path(a,'#e5cc9e',[[-3,-3],[-6,-7],[-6,-3],[-2,-1]]);path(a,'#e8d2af',[[1,-3],[3,-7],[4,-4],[3,-1]]);}
 if(wool)ellipse(a,-1,-3,3,1.8,light);
 a.restore();
 a.strokeStyle=dark;a.lineWidth=1.1;a.beginPath();a.moveTo(-11,-14);a.quadraticCurveTo(-15,-11,-13+(graze?0:Math.sin(phase)*2),-7);a.stroke();
 ellipse(a,-13+(graze?0:Math.sin(phase)*2),-7,1.4,1.4,dark);
 herd.set(key,pad);return pad;
}
animal=function(x,y,type,dir){
 if(type!==1&&type!==2||s.world.low&&g.canvas===c)return baseAnimal.apply(this,arguments);
 const variant=Math.abs(Math.floor(y/4))%3;
 const graze=Math.sin(t*.8+x*.057+y*.031)>.45;
 const step=((Math.floor(t*10+x*.13)%12)+12)%12,pad=livestockFrame(type,variant,step,graze);
 g.save();g.translate(x,y);g.scale(dir<0?-1:1,1);g.drawImage(pad,-27,-33,56,40);g.restore();
};
function shadow(size){
 if(shadows.has(size))return shadows.get(size);
 const [pad,a]=canvas(size*2,size*2,1),grad=a.createRadialGradient(size,size,2,size,size,size);
 grad.addColorStop(0,'#191e175c');grad.addColorStop(.55,'#191e173b');grad.addColorStop(1,'#191e1700');a.fillStyle=grad;a.fillRect(0,0,size*2,size*2);
 shadows.set(size,pad);return pad;
}
function landscaping(season,kind,variant){
 const key=[season,kind,variant].join();
 if(yards.has(key))return yards.get(key);
 const [pad,a]=canvas(120,48,2);a.translate(60,24);
 const palette=season===3?['#e7eae1','#aebbae','#66776a']:season===2?['#c4a65d','#92753e','#655936']:['#bec17e','#769053','#435c37'];
 for(let i=0;i<28;i++){
  const sign=i%2?1:-1,x=sign*(34+rnd(i*5+variant)*20),y=5+rnd(i*19+variant)*13-Math.abs(x)*.12;
  if(kind===3||kind===11)continue;
  if(i%4===0){ellipse(a,x,y,2.5,1.2,'#3d392e55');ellipse(a,x-.2,y-.6,1.7,1,palette[1]);}
  else{
   const h=season===3?1.9:2+rnd(i*2)*4;a.strokeStyle=palette[i%3];a.lineWidth=.65;
   a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(x-1,y-h*.5,x-1.8,y-h);
   a.moveTo(x,y);a.quadraticCurveTo(x+1,y-h*.5,x+1.4,y-h*.8);a.stroke();
   if(season===0&&i%7===0)ellipse(a,x+1.4,y-h*.8,.9,.9,'#e7d5a8');
  }
 }
 // Building-specific foreground accessories at the edge of the isometric lot.
 if(kind===0&&season!==3){
  for(const x of [-49,44]){
   ellipse(a,x,11,6,2.2,'#3f392e66');ellipse(a,x,10,5,2,'#795238');
   for(let i=0;i<5;i++){
    const u=x+i*1.9-4,yy=10-rnd(variant*9+i)*3;
    a.strokeStyle='#526d35';a.lineWidth=.8;a.beginPath();a.moveTo(u,10);a.lineTo(u-.7,yy-3);a.stroke();
    ellipse(a,u-.7,yy-3,1.2,.9,i%2?'#d9bf70':'#b65e48');
   }
  }
 }
 if(kind===11){
  // Stone drinking trough, with water visible even while the pasture rests.
  const x=44,y=10;
  path(a,'#676358',[[x-10,y],[x-3,y-6],[x+10,y-3],[x+4,y+4]],'#49463d');
  path(a,'#a8a38c',[[x-10,y-3],[x-3,y-9],[x+10,y-6],[x+4,y+1]],'#57574b');
  path(a,'#587f85',[[x-7,y-3],[x-3,y-7],[x+7,y-5],[x+3,y-1]]);
  ellipse(a,x+1,y-4,3,.55,'#b9d4c1a0',.05);
 }
 if(kind===1||kind===17){
  // A low firewood rack, drawn with log end rings and depth.
  for(let row=0;row<2;row++)for(let i=0;i<3-row;i++){
   const x=-50+i*5+row*2.5,y=11-row*3;
   path(a,'#775034',[[x-3,y-2],[x+9,y-8],[x+13,y-6],[x+2,y]],'#493524',.35);
   ellipse(a,x,y-1,2.4,1.8,'#bd9765');ellipse(a,x,y-1,1.25,.9,'#815737');
  }
 }
 if(kind===6){
  for(let i=0;i<2;i++){
   const x=44+i*7,y=10+i*2;
   path(a,'#855c36',[[x-5,y-7],[x+5,y-6],[x+4,y+1],[x-4,y]],'#594027');
   ellipse(a,x,y-7,5,2,'#c89e65');ellipse(a,x,y-7,3.9,1.4,'#533d29');
   for(let j=0;j<4;j++)ellipse(a,x+(j-1.5)*1.9,y-7-rnd(j+variant)*2,1.5,1.2,j%2?'#ad4a34':'#a3a44e');
  }
 }
 if(kind===9){
  // Granite entrance apron; stays behind the original painted castle.
  for(let i=-3;i<=3;i++)for(let j=0;j<2;j++){
   const x=i*10+j*5,y=15+j*5;
   path(a,j?'#8c8b7b':'#a4a28e',[[x-5,y],[x,y-2.5],[x+5,y],[x,y+2.5]],'#67685d',.35);
  }
 }
 if(yards.size>=128)yards.delete(yards.keys().next().value);
 yards.set(key,pad);return pad;
}
facade=function(b,night){
 if(g.canvas===c&&!s.world.low&&!b[3]){
  const [x,y]=xy(b),size=b[2]===9?62:35;g.save();
  if(z>=.8){g.translate(x+9,y+4);g.scale(1,.33);g.drawImage(shadow(size),-size,-size);g.restore();g.save();}
  if(z>=1){const pad=landscaping(q(),[0,1,3,6,9,11,17].includes(b[2])?b[2]:-1,Math.abs(b[0]*7+b[1]*3)%8);g.drawImage(pad,x-60,y-24,120,48);}
  g.restore();
 }
 baseFacade(b,night);
};
// More organic branch clusters for the cached autumn/winter trees.
grove=function(u,w,h){
 const a=ctx,seasonColors=[
 ['#28472c','#416941','#769454','#b3c684'],
 ['#354b26','#58753c','#8b9c50','#bfbc64'],
 ['#553c28','#865422','#b77a2f','#dfb05d'],
 ['#4f625d','#73877f','#b0c2bc','#eaf1ec']
 ][season];
 for(let level=0;level<7;level++){
  const y=w-h*.26-level*h*.09,spread=h*(.35-level*.039);
  const count=level===6?2:5;
  for(let j=0;j<count;j++){
   const x=u+(rand()-.5)*spread*1.7,ry=(.08+rand()*.085)*h,rx=ry*(1.01+rand()*.5);
   const grad=a.createRadialGradient(x-rx*.25,y-ry*.3,0,x,y,rx);
   grad.addColorStop(0,seasonColors[2]);grad.addColorStop(.64,seasonColors[1]);grad.addColorStop(1,seasonColors[0]);
   ellipse(a,x,y,rx,ry,grad);
   for(let l=0;l<18;l++){
    const angle=rand()*TAU,r=Math.sqrt(rand()),dx=Math.cos(angle)*rx*r,dy=Math.sin(angle)*ry*r;
    ellipse(a,x+dx,y+dy,1+rand()*h*.042,.7+rand()*h*.018,seasonColors[(l+level)%4]+'bf',angle*.2);
   }
  }
 }
};
visibleForest=function(list){
 if(!s.world.low)return baseForest(list);
 // Preserve depth ordering in performance mode without per-tree matrix operations.
 const left=(-innerWidth*.43-X)/z,right=left+innerWidth/z,top=(-innerHeight*.53-Y)/z,bottom=top+innerHeight/z;
 for(const tree of forestLayer)if(tree[2]>left-58&&tree[2]<right+58&&tree[0]>top-12&&tree[0]<bottom+115)list.push([tree[0],tree[1]]);
};
window.LivingVisuals=Object.freeze({livestockFrame,cacheSizes:()=>({herd:herd.size,yards:yards.size,shadows:shadows.size})});
})();
