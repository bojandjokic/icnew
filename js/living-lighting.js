/* Living Kingdom: world lighting and ambient effects. */
(function(){
"use strict";
const baseFacade=facade,baseLights=lights;
const glowCache=new Map();
function glow(radius){
 if(glowCache.has(radius))return glowCache.get(radius);
 const pad=document.createElement('canvas');pad.width=pad.height=radius*2;
 const ctx=pad.getContext('2d'),grad=ctx.createRadialGradient(radius,radius,0,radius,radius,radius);
 grad.addColorStop(0,'rgba(255,190,82,.48)');grad.addColorStop(.35,'rgba(255,155,53,.18)');grad.addColorStop(1,'rgba(255,130,30,0)');
 ctx.fillStyle=grad;ctx.fillRect(0,0,pad.width,pad.height);glowCache.set(radius,pad);return pad;
}
facade=function(b,a){
 if(g.canvas===c&&!s.world.low&&!b[3]){
 const [x,y]=xy(b),size=b[2]===9?65:31;
 g.save();g.translate(x+12,y+5);g.transform(1,.15,-.65,.6,0,0);
 g.fillStyle='rgba(22,26,15,.19)';g.beginPath();g.ellipse(0,0,size,size*.46,0,0,Math.PI*2);g.fill();g.restore();
 }
 baseFacade(b,a);
};
lights=function(a=darkness()){
 baseLights(a);
 if(s.world.low||a<.12)return;
 g.save();g.globalCompositeOperation='screen';
 for(const b of s.build){
  if(b[3]||!gateLights[b[2]])continue;
  const [x,y]=xy(b);if(offMap(x,y,130))continue;
  let door=gateLights[b[2]],frame=window.LivingRemastered?.features(b)?.door;const radius=b[2]===9?48:30;
  if(frame)door=[[frame[0]-4,frame[2]-4],[frame[1]+4,frame[3]-4],door[2]];
  for(let i=0;i<2;i++){
   const [u,w]=door[i];g.globalAlpha=Math.min(1,a*(.75+.12*Math.sin(t*8+x+i)));
   const [sx,sy]=offset93(b,u,w);g.drawImage(glow(radius),sx-radius,sy-radius);
  }
 }
 g.restore();
};
})();