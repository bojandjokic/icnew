/* Shared ground-level navigation for Living Kingdom. Coordinates are SVG-like
 * world coordinates, but the graph lives on the boundaries of isometric lots.
 * Buildings may be adjacent: the common edge is a lane, never a route through
 * either building's centre. Only the final local animation enters a doorway. */
(function(){
"use strict";
const old={pad:pad93,approach:approach93,scene:sceneStart,tick:tick98,roads,expedition:expedition95,pause:pause98};
let source=null,signature='',terrainMap=new Map(),occupancy=new Map(),cache=new Map(),repathPending=false,entered=null,rendering=false;
const key=(i,j)=>i+','+j;
const cell=p=>{const x=p[0]/120,y=p[1]/60;return [Math.round(x+y),Math.round(y-x)]};
const corner=(i,j)=>[(i-j)*60,(i+j)*30+30];
const solid=b=>b&&![3,40,55].includes(b[2]);
function identity(b){return [b[0],b[1],b[2]??-1,face93(b),b[9]||0].join(':');}
function signatureOf(){
 return [radius,tier(),window.LivingRemastered?.mode(),window.LivingRemastered?.stats().assets,s.build.map(identity).join('|'),Object.entries(s.roads||{}).sort().join('|'),Object.entries(s.world.walls||{}).sort().join('|'),Object.keys(s.world.gates||{}).sort().join('|'),gatesShut(),s.lagoon?.length].join(';');
}
function ensure(){
 if(!s?.world)return false;
 const next=signatureOf();
 if(source===s&&signature===next)return false;
 source=s;signature=next;cache.clear();
 terrainMap=new Map(tiles.map(p=>[key(p.i,p.j),p]));
 occupancy=new Map(s.build.map(b=>[key(b[0],b[1]),b]));
 cachedRoads.clear();roads98.clear();streetKey='';repathPending=true;
 return true;
}
function doorLocal(b){
 const frame=entry91(b);
 if(frame)return [(frame[0]+frame[1])/2,(frame[2]+frame[3])/2];
 return [0,12];
}
pad93=function(b){
 // The actual painted front entrance determines the approach; rotation in
 // this engine mirrors/lifts the silhouette rather than exposing a back door.
 const actual=(source===s?occupancy.get(key(b[0],b[1])):null)||b;
 if(actual.length<3)return [0,30];
 const [x]=doorLocal(actual),u=Math.max(-42,Math.min(42,x*side93(actual)));
 return [u,30-Math.abs(u)/2];
};
approach93=function(){return [];};
function property(i,j){
 let id=key(i,j),p=terrainMap.get(id),b=occupancy.get(id),wall=s.world.walls?.[id],gate=s.world.gates?.[id];
 return {p,b,barrier:!!wall&&(!gate||gatesShut()),openGate:!!gate&&!gatesShut(),paved:!!s.roads?.[id],water:p?.k==='river'&&!s.roads?.[id],rough:!!(p?.peak||p?.site||p?.ore||p?.k==='wood')&&!b};
}
function edge(i,j,u,w,nature=false){
 let a,b;
 if(i!==u){let n=Math.max(i,u);a=property(n,j);b=property(n,j+1);}
 else{let n=Math.max(j,w);a=property(i,n);b=property(i+1,n);}
 if(!a.p&&!b.p||a.barrier||b.barrier)return Infinity;
 if((!a.p||a.water)&&(!b.p||b.water))return Infinity;
 if(!nature&&a.rough&&b.rough&&!a.paved&&!b.paved)return Infinity;
 return (a.paved||b.paved)?0.82:(a.rough||b.rough)?1.24:1;
}
// Make a closed gate/river return a marked, stationary path; never a direct
// line through blocked ground, even for old callers expecting two points.
function blocked(b){const p=dock(b),path=[p,p.slice()];path.blocked=true;return path;}
function actual(b){return occupancy.get(key(b[0],b[1]))||b;}
function clone(path){const a=path.map(p=>p.slice());if(path.blocked)a.blocked=true;return a;}
function solve(from,to,busy,nature=false,stand=null){
 const start=actual(from),end=actual(to);
 if(!nature&&start[0]===end[0]&&start[1]===end[1])return [dock(start),dock(end)];
 const goal=(nature?'g:':'')+key(end[0],end[1]),id=key(start[0],start[1]),open=[{i:start[0],j:start[1],g:0,f:0,center:false}],best=new Map([[id,0]]);
 const nodeKey=n=>(n.center?'g:':'')+key(n.i,n.j),nodePoint=n=>n.center?xy([n.i,n.j]):corner(n.i,n.j);
 function passage(i,j){
  const p=property(i,j);
  if(!nature)return !p.b&&(p.openGate||p.p?.k==='river'&&p.paved);
  return !!p.p&&!solid(p.b)&&!p.barrier&&!p.water&&!p.p.peak;
 }
 if(nature&&!passage(end[0],end[1]))return blocked(start);
 let found=null;
 while(open.length){
  let n=0;for(let a=1;a<open.length;a++)if(open[a].f<open[n].f)n=a;
  let cur=open.splice(n,1)[0],cid=nodeKey(cur);
  if(cur.g!==best.get(cid))continue;
  if(cid===goal){found=cur;break;}
  const candidates=[];
  if(cur.center){
   if(nature)for(const [i,j] of [[cur.i+1,cur.j],[cur.i,cur.j+1],[cur.i-1,cur.j],[cur.i,cur.j-1]])if(passage(i,j))candidates.push({i,j,center:true,weight:.85});
   for(const i of [cur.i-1,cur.i])for(const j of [cur.j-1,cur.j])candidates.push({i,j,center:false,weight:.58});
  }else{
   for(const [i,j] of [[cur.i+1,cur.j],[cur.i,cur.j+1],[cur.i-1,cur.j],[cur.i,cur.j-1]])candidates.push({i,j,center:false,weight:edge(cur.i,cur.j,i,j,nature)});
   // Explicit center connectors keep open gates and player-built bridges usable.
   for(const i of [cur.i,cur.i+1])for(const j of [cur.j,cur.j+1])if(passage(i,j))candidates.push({i,j,center:true,weight:.58});
  }
  for(const next of candidates){
   const {i,j}=next;let weight=next.weight;
   if(i< -radius-1||j< -radius-1||i>radius||j>radius||!Number.isFinite(weight))continue;
   let nid=nodeKey(next);
   if(busy?.has(nodePoint(next).join())&&nid!==goal)weight+=3;
   let d=cur.g+weight;
   if((best.get(nid)??Infinity)<=d)continue;
   best.set(nid,d);open.push({...next,g:d,f:d+.7*(Math.abs(i-end[0])+Math.abs(j-end[1])),prev:cur});
  }
 }
 if(!found)return blocked(start);
 let path=[];for(let n=found;n;n=n.prev)path.unshift(nodePoint(n));
 path.unshift(dock(start));path.push(nature?(stand||xy(end)):dock(end));
 const clean=path.filter((p,i)=>!i||p[0]!==path[i-1][0]||p[1]!==path[i-1][1]);
 if(nature&&!noCross(clean))return blocked(start);
 return clean.length>1?clean:[clean[0],clean[0].slice()];
}
function shared(from,to,busy){
 if(!rendering||source!==s)ensure();
 if(!from||!to)return blocked(from||to||s.build[0]);
 let id=identity(actual(from))+'>'+identity(actual(to));
 if(busy)return solve(from,to,busy);
 if(!cache.has(id)){if(cache.size>=4096)cache.delete(cache.keys().next().value);cache.set(id,solve(from,to));}
 return clone(cache.get(id));
}
// Forest expeditions are temporary walks, not infrastructure. Ground centres
// are available only to these jobs; other residents keep the village lanes.
function forestPath(from,target,stand){
 if(!rendering||source!==s)ensure();
 if(!target||!Array.isArray(stand)||cell(stand).join()!==target.slice(0,2).join())return blocked(from);
 return solve(from,target,null,true,stand);
}
lane=shared;findRoad=shared;directLane=shared;
route98=function(from,to){const path=shared(from,to);return path.blocked?null:path;};
function nearBuilding(p){
 if(!Array.isArray(p))return null;
 let near=null,dist=Infinity;
 for(let b of s.build){
  const center=xy(b),distance=Math.hypot(p[0]-center[0],2*(p[1]-center[1]));
  if(distance<dist){dist=distance;near=b;}
 }
 return dist<=77?near:null;
}
function pathForRun(j){
 const b=s.build[j.n],hub=j.hub&&occupancy.get(key(...j.hub))||s.build[0],mill=s.build[j.to];
 if(!b)return null;
 if(j.kind==='grain'&&mill){
  j.fieldRoute=shared(b,mill);j.fieldLen=Math.max(6,Math.ceil(streetLength(j.fieldRoute)/4));
  if(j.leg==='field')return shared(hub,b);
  if(j.leg==='mill'||!j.leg)return clone(j.fieldRoute);
  if(j.leg==='home'){const origin=nearBuilding(j.route?.[0]);return shared(origin===b?b:mill,hub);}
 }
 if(j.kind==='flour'||j.leg==='home')return shared(b,hub);
 return shared(hub,b);
}
function noCross(path){
 if(!path||path.blocked)return false;
 for(let n=1;n<path.length;n++){
  let a=path[n-1],b=path[n],steps=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],2*(a[1]-b[1]))/6));
  for(let i=0;i<=steps;i++)if(insideLot(mix(a,b,i/steps)))return false;
 }
 return true;
}
function insideLot(p){
 const [i,j]=cell(p),b=occupancy.get(key(i,j));
 if(!solid(b))return null;
 const [x,y]=xy(b);return Math.abs(p[0]-x)/60+Math.abs(p[1]-y)/30<.995?b:null;
}
function safeFoot(pos,worker=null,kind=null){
 let b=insideLot(pos);
 if(!b||b===entered||kind===18&&worker===b&&[8,22].includes(b[2])&&pos[1]<xy(b)[1]-24)return pos;
 let [x,y]=xy(b),u=pos[0]-x,w=pos[1]-y;
 if(worker===b)return [x+u,y+30-Math.abs(u)/2];
 // Project to the nearest diamond edge in ground coordinates.
 let sx=u<0?-1:1,sy=w<0?-1:1,extra=(60-Math.abs(u)-2*Math.abs(w))/2;
 return [pos[0]+sx*extra,pos[1]+sy*extra/2];
}
function withEntry(b,fn){const prev=entered;entered=b;try{return fn();}finally{entered=prev;}}
function natureTrip(p,trip){
 if(trip.lkNature||trip.dog)return true;
 // Recover retreat markers from saves made before nature paths were separated.
 const job=p.job,b=job&&occupancy.get(key(job[0],job[1]));
 return !!b&&[1,17,18].includes(b[2])&&['forest','cut','fall','log','track','aim','fetch'].includes(p.mind98?.paused)&&
  (trip.path[0].join()===trip.path.at(-1).join()||trip.reason==='safe'&&trip.path.at(-1).join()===dock(b).join());
}
function repath(){
 if(!repathPending)return;repathPending=false;
 for(let j of s.runs||[]){const path=pathForRun(j);if(path)j.route=path;}
 for(const b of s.build){
  if(b[12]?.path)b[12].path=shared(s.build[0],b);
  if(b[15]?.path){const a=b[15],path=shared(a.from||b,a.to||b);if(path.blocked){a.path=null;a.dist=0;}else{a.dist=Math.min(routeSize(path),a.dist*routeSize(path)/Math.max(1,a.len));a.path=path;a.len=routeSize(path);}}
  // Recalculate nature routes on construction, gate changes and old saves.
  // An obstructed destination is abandoned rather than walked through.
  for(const name of ['wood95','tour95']){
   const c=b[5],trip=c?.[name];if(!trip?.path?.length)continue;
   const end=trip.path.at(-1),route=forestPath(b,trip.target||cell(end),end);
   if(route.blocked){
    if(name==='wood95'){
     if(b[6]&&c.p<16&&s.forest[b[6].join()]===0){delete s.forest[b[6].join()];season=-1;}
     b[6]=null;
    }else{c.prey=null;delete c.track;}
    delete c[name];c.p=0;continue;
   }
   const length=streetLength(route);
   if(name==='tour95'&&trip.out&&trip.home){
    const out=Math.max(12,Math.ceil(length/4)),home=Math.max(12,Math.ceil(length/3.5));
    c.p=Math.floor(c.p<trip.out?c.p*out/trip.out:c.p<trip.out+16?out+c.p-trip.out:out+16+(c.p-trip.out-16)*home/trip.home);
    trip.out=out;trip.home=home;
   }
   trip.path=route;trip.len=length;trip.lkNature=true;
  }
 }
 for(const p of s.world.people||[]){
  const m=p.mind98,trip=m?.trip;if(!trip?.path?.length||trip.path.length===2&&streetLength(trip.path)<1)continue;
  if(natureTrip(p,trip)){trip.lkNature=true;if(!noCross(trip.path))resume98(m);continue;}
  let a=trip.lkFrom&&occupancy.get(key(...trip.lkFrom))||nearBuilding(trip.path[0]);
  let b=trip.lkTo&&occupancy.get(key(...trip.lkTo))||nearBuilding(trip.path.at(-1));
  if(a&&b&&a!==b){
   let path=shared(a,b);
   if(path.blocked){resume98(m);continue;}
   const oldTime=trip.time,newTime=Math.max(1,Math.ceil(streetLength(path)/(trip.reason==='safe'?5.7:4)));
   trip.age=trip.age<=oldTime?Math.floor(trip.age*newTime/Math.max(1,oldTime)):trip.age<=oldTime+trip.stay?newTime+trip.age-oldTime:newTime+trip.stay+Math.floor((trip.age-oldTime-trip.stay)*newTime/Math.max(1,oldTime));
   trip.path=path;trip.time=newTime;trip.lkFrom=a.slice(0,2);trip.lkTo=b.slice(0,2);
  }else if(!noCross(trip.path))resume98(m);
 }
}
pause98=function(m,reason,path,stay,now,dog,nature=false){
 old.pause(m,reason,path,stay,now,dog);
 if(nature){if(m.trip)m.trip.lkNature=true;return;}
 if(m.trip&&path.length>1){const a=nearBuilding(path[0]),b=nearBuilding(path.at(-1));if(a&&b&&a!==b){m.trip.lkFrom=a.slice(0,2);m.trip.lkTo=b.slice(0,2);}}
};
expedition95=function(b,hunt){
 const trip=old.expedition(b,hunt);if(!trip)return null;
 const path=forestPath(b,trip.target,trip.path.at(-1));
 if(path.blocked)return null;
 trip.path=path;trip.len=streetLength(path);trip.lkNature=true;return trip;
};
function trailPaths(){
 let paths=[];
 for(const j of s.runs||[]){paths.push(j.route);if(j.fieldRoute)paths.push(j.fieldRoute);}
 for(const b of s.build){paths.push(b[12]?.path);}
 for(const p of s.world.people||[]){const trip=p.mind98?.trip;if(trip?.path?.length&&!natureTrip(p,trip))paths.push(trip.path);}
 if(s.surveyor?.route)paths.push(s.surveyor.route);
 if(s.world.visit113?.path)paths.push(s.world.visit113.path);
 for(const trip of s.world.cabinet?.trips||[])if(trip.path)paths.push(trip.path);
 return paths.filter(p=>p?.length>1&&!p.blocked);
}
function paintTrails(){
 const seen=new Set(),segments=[];
 for(const p of trailPaths())for(let i=1;i<p.length;i++){
  const a=p[i-1],b=p[i];if(a[0]===b[0]&&a[1]===b[1]||offMap(...a,120)&&offMap(...b,120))continue;
  const id=[a.join(','),b.join(',')].sort().join('>');if(seen.has(id))continue;seen.add(id);
  if(!noCross([a,b]))continue;segments.push([a,b]);
 }
 if(!segments.length)return;
 g.save();g.lineCap='round';g.lineJoin='round';g.scale(1,.5);
 for(const [color,width] of [['#49332399',20],[[ '#c49c64','#ae956f','#978b78','#999d9e'][roadEra()],15]]){
  g.beginPath();for(const [[x,y],[u,w]] of segments){g.moveTo(x,y*2);g.lineTo(u,w*2);}g.strokeStyle=color;g.lineWidth=width;g.stroke();
 }
 g.restore();
}
roads=function(list){ensure();old.roads(list);paintTrails();};
sceneStart=function(){ensure();repath();old.scene();};
tick98=function(){ensure();repath();old.tick();};
window.LivingNavigation=Object.freeze({beginFrame:()=>{rendering=true;},finishFrame:()=>{rendering=false;},path:shared,forestPath,paintedPaths:()=>trailPaths().map(clone),ensure,clear:()=>{signature='';ensure();},safeFoot,withEntry,noCross,entry:b=>door(b),apron:b=>dock(b),stats:()=>({routes:cache.size,plots:occupancy.size})});
})();
