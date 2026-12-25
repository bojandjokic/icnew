/* GPU scene renderer: G-buffer, instanced sprites, shadow map, SSAO, volumetric fog, bloom, ACES. */
(()=>{"use strict";
const src=document.getElementById("map"),menu=document.getElementById("menu");if(!src)return;
const out=document.createElement("canvas");out.id="ic-gpu";
Object.assign(out.style,{position:"fixed",left:0,top:0,width:"100%",height:"100%",pointerEvents:"none",display:"none"});src.after(out);
const gl=out.getContext("webgl2",{antialias:false});
let mode="classic",reason="",ready=false,frames=0,draws=0;try{if(localStorage.getItem("ic-render-quality")==="webgl2")mode="webgl2"}catch{}

/* 2D layers: ground decals, overlay (markers, weather), per-entity scratch and sprite atlas */
const layer=()=>{const c=document.createElement("canvas");return[c,c.getContext("2d")];};
const [ground,gc]=layer(),[over,oc]=layer(),[scratch,sc]=layer(),[sheet,ac]=layer();sheet.width=sheet.height=2048;
let active=false,main,ents=[],box;
const grow=(x,y,r=0)=>{const m=sc.getTransform(),px=m.a*x+m.c*y+m.e,py=m.b*x+m.d*y+m.f,q=(r+4)*Math.hypot(m.a,m.b);
 box[0]=Math.min(box[0],px-q);box[1]=Math.min(box[1],py-q);box[2]=Math.max(box[2],px+q);box[3]=Math.max(box[3],py+q);};
const rectBox=(x,y,w,h)=>{grow(x,y);grow(x+w,y);grow(x,y+h);grow(x+w,y+h);};
for(const [name,fn] of Object.entries({moveTo:grow,lineTo:grow,arc:(x,y,r)=>grow(x,y,r),ellipse:(x,y,a,b)=>grow(x,y,Math.max(a,b)),
 quadraticCurveTo:(a,b,x,y)=>{grow(a,b);grow(x,y);},bezierCurveTo:(a,b,c,d,x,y)=>{grow(a,b);grow(c,d);grow(x,y);},rect:rectBox,fillRect:rectBox,strokeRect:rectBox,
 fillText:(s,x,y)=>grow(x,y,60),drawImage:(im,...a)=>a.length===2?rectBox(a[0],a[1],im.width,im.height):a.length===4?rectBox(...a):rectBox(...a.slice(4))})){
 const real=sc[name].bind(sc);sc[name]=(...a)=>{if(box)fn(...a);return real(...a);};}
function use2d(c,m){g=ctx=c;if(m)c.setTransform(m);}
function begin(){if(!(ready&&mode==="webgl2"&&menu?.hidden&&atlas.terrain))return false;
 main=g;for(const c of [ground,over,scratch])if(c.width!==src.width||c.height!==src.height){c.width=src.width;c.height=src.height;}
 for(const c of [gc,oc]){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,src.width,src.height);}
 active=true;ents=[];use2d(gc,main.getTransform());return true;}
function capture(list){if(!active)return false;const m=g.getTransform(),W=scratch.width,H=scratch.height;let ax=0,ay=0,row=0;ac.clearRect(0,0,2048,2048);
 for(const [key,draw] of list){box=[1e9,1e9,-1e9,-1e9];sc.save();use2d(sc,m);try{draw()}catch(e){console.warn(e)}sc.restore();
  const x=Math.max(0,Math.floor(box[0])),y=Math.max(0,Math.floor(box[1])),w=Math.min(W,Math.ceil(box[2]))-x,h=Math.min(H,Math.ceil(box[3]))-y;box=null;
  if(w<=0||h<=0)continue;const k=Math.min(1,2046/w,2046/h),aw=Math.ceil(w*k),ah=Math.ceil(h*k);
  if(ax+aw>2048){ax=0;ay+=row+2;row=0;}
  if(ay+ah<=2048){ac.drawImage(scratch,x,y,w,h,ax,ay,aw,ah);ents.push({x,y,w,h,key,uv:[ax,ay,aw,ah]});ax+=aw+2;row=Math.max(row,ah);}
  sc.save();sc.setTransform(1,0,0,1,0,0);sc.clearRect(x,y,w,h);sc.restore();}
 use2d(oc,m);return true;}
function end(){if(!active)return;active=false;use2d(main);
 try{render(performance.now());out.style.display="block";out.style.zIndex=getComputedStyle(src).zIndex;}catch(e){ready=false;reason=String(e);out.style.display="none";console.error(e);}}
const H="#version 300 es\nprecision highp float;precision highp sampler3D;\n";
const quad=H+"out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0,1);}";
const spriteVS=H+`layout(location=0)in vec4 rect;layout(location=1)in vec4 tex;layout(location=2)in vec2 info;
uniform vec4 cam;uniform vec2 res,sun;uniform bool shadowPass;out vec2 uv;out vec3 P;flat out float mat;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);mat=info.y;vec2 w;
 if(mat==1.||mat==2.){w=rect.xy+vec2((c.x+c.y-1.)*62.,(c.y-c.x)*31.);P=vec3(w.x,0,w.y*2.);}
 else if(mat==0.){w=rect.xy+c*rect.zw;P=vec3(w.x,0,w.y*2.);}
 else{w=rect.xy+c*rect.zw;P=vec3(w.x,max(info.x-w.y,0.),info.x*2.);}
 uv=tex.xy+c*tex.zw;
 vec2 s=(w*cam.z+cam.xy)/res;float depth=mat==0.?.98:mat<3.?.99:.97-(mat-3.)*.9;
 if(shadowPass){s=(((P.xz-sun*P.y)*vec2(1,.5))*cam.z+cam.xy)/res;depth=1.-P.y/600.;s=s*.5+.25;}
 gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,depth*2.-1.,1);}`;
const gbufFS=H+`in vec2 uv;in vec3 P;flat in float mat;uniform sampler2D albedo,normalMap,emissive;uniform float time;uniform bool derive;
layout(location=0)out vec4 A;layout(location=1)out vec4 N;layout(location=2)out vec4 W;
float lum(vec2 p){vec4 c=texture(albedo,p);return dot(c.rgb,vec3(.3,.6,.1))*c.a;}
void main(){vec4 a=texture(albedo,uv);float dither=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))));if(a.a<mix(.04,.7,dither))discard;
 vec2 b;float rough,emit;
 if(derive){vec2 e=1./vec2(textureSize(albedo,0));b=-.43*vec2(lum(uv+vec2(e.x,0))-lum(uv-vec2(e.x,0)),lum(uv+vec2(0,e.y))-lum(uv-vec2(0,e.y)));
  rough=.92-lum(uv)*.35;emit=mat>=3.&&a.r>.84&&a.g>.5&&a.b<.36?1.:0.;}
 else{vec4 m=texture(normalMap,uv);b=m.xy*2.-1.;rough=m.z;emit=texture(emissive,uv).r;}
 vec3 n=mat<3.?normalize(vec3(b.x,1,b.y)):normalize(vec3(b.x,.35-b.y,.93));
 if(mat==2.){vec2 q=P.xz*.07;n=normalize(vec3(.18*sin(q.x+q.y*.6+time*1.7),1,.18*cos(q.y*1.3-time*1.3)));rough=.08;a.rgb*=vec3(.45,.7,.85);}
 A=vec4(a.rgb,emit);N=vec4(n*.5+.5,rough);W=vec4(P,1);}`;
const shadowFS=H+"in vec2 uv;flat in float mat;uniform sampler2D albedo;void main(){if(mat<3.||texture(albedo,uv).a<.5)discard;}";
const aoFS=H+`in vec2 uv;uniform sampler2D posT,normT;uniform float scale;out vec4 o;
void main(){vec4 p=texture(posT,uv);vec3 n=texture(normT,uv).xyz*2.-1.;float ao=0.;vec2 px=scale/vec2(textureSize(posT,0));
 float spin=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)*6.283;
 for(int i=0;i<16;i++){float a=spin+float(i)*2.4,r=3.+float(i)*1.8;vec4 q=texture(posT,uv+vec2(cos(a),sin(a))*r*px);
  vec3 v=q.xyz-p.xyz;float d=length(v);if(q.w>0.&&d>.5)ao+=max(dot(n,v/d)-.12,0.)*smoothstep(60.,10.,d);}
 o=vec4(clamp(1.-ao*.2,0.,1.));}`;
const lightFS=H+`in vec2 uv;uniform sampler2D albedoT,normT,posT,aoT,shadowT;uniform sampler3D fogT;
uniform vec4 cam,lamps[16];uniform vec2 res,sun;uniform float night,time;out vec4 o;
float lit(vec3 p){vec2 s=(((p.xz-sun*p.y)*vec2(1,.5))*cam.z+cam.xy)/res*.5+.25;s.y=1.-s.y;
 if(any(lessThan(s,vec2(0)))||any(greaterThan(s,vec2(1))))return 1.;return (1.-texture(shadowT,s).r)*600.>p.y+5.?0.:1.;}
void main(){vec4 p=texture(posT,uv);if(p.w==0.){o=vec4(.02,.05,.05,1);return;}
 vec4 a=texture(albedoT,uv),nr=texture(normT,uv);vec3 n=normalize(nr.xyz*2.-1.),base=pow(a.rgb,vec3(2.2));
 vec3 L=normalize(vec3(sun.x,1,sun.y)),V=normalize(vec3(0,1,2)),sunC=mix(vec3(2.3,2.,1.6),vec3(.12,.18,.35),night);
 float ao=0.;vec2 px=1./vec2(textureSize(aoT,0));for(int x=-1;x<=2;x++)for(int y=-1;y<=2;y++)ao+=texture(aoT,uv+vec2(x,y)*px).r/16.;
 float vis=lit(p.xyz+n*2.),spec=pow(max(dot(n,normalize(L+V)),0.),mix(120.,4.,nr.a))*(1.-nr.a);
 vec3 c=base*mix(vec3(.55,.65,.8),vec3(.08,.11,.22),night)*ao+sunC*vis*(base*max(dot(n,L),0.)+spec*.7);
 for(int i=0;i<16;i++){vec3 d=lamps[i].xyz-p.xyz;float f=max(1.-length(d)/170.,0.)*lamps[i].w;c+=base*vec3(3.,1.5,.5)*f*f*max(dot(n,normalize(d+.001)),.15);}
 c+=a.rgb*a.a*vec3(5.,2.6,.8)*night;
 float T=1.,dt=9.,j=fract(sin(dot(gl_FragCoord.xy,vec2(41.3,289.1)))*4375.5);vec3 scatter=vec3(0);
 for(int i=15;i>=0;i--){vec3 q=p.xyz+vec3(0,1,2)*(float(i)+j)*dt;
  float dens=smoothstep(.35,.8,texture(fogT,q*vec3(.0022,.011,.0022)+vec3(time*.006,0,0)).r)*exp(-q.y/45.)*(.0015+.004*night);
  float t=exp(-dens*dt*2.2);vec3 light=sunC*(.08+.35*lit(q))+mix(vec3(.25,.3,.35),vec3(.02,.03,.07),night);
  scatter=scatter*t+light*(1.-t);T*=t;}
 o=vec4(c*T+scatter,1);}`;
const blurFS=H+`in vec2 uv;uniform sampler2D t;uniform vec2 dir;uniform bool first;out vec4 o;
void main(){vec3 s=vec3(0);float w[5]=float[](.227,.195,.122,.054,.016);
 for(int i=-4;i<=4;i++){vec3 c=texture(t,uv+dir*float(i)).rgb;if(first)c=max(c-1.1,0.);s+=c*w[abs(i)];}o=vec4(s,1);}`;
const postFS=H+`in vec2 uv;uniform sampler2D hdr,bloom,over;out vec4 o;
void main(){vec3 x=(texture(hdr,uv).rgb+texture(bloom,uv).rgb*.8)*.85;
 x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);vec2 v=uv-.5;vec4 u=texture(over,vec2(uv.x,1.-uv.y));o=vec4(mix(pow(x,vec3(1./2.2))*(1.-dot(v,v)*.35),u.rgb,u.a),1);}`;

let overTex,P,buf,vao,G,AO,HDR,B1,B2,SH,fog,white,flat,black,size="";const atlas={},ext=gl&&gl.getExtension("EXT_color_buffer_float");
function prog(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
function texture(w,h,fmt,data=null,filter=gl.LINEAR){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 const [i,f,y]={rgba:[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE],f16:[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT],depth:[gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT]}[fmt];
 gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,y,data);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,filter],[gl.TEXTURE_MAG_FILTER,filter],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t;}
function target(w,h,formats,depth,filter){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
 const tex=formats.map((k,i)=>{const t=texture(w,h,k,null,filter);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0);return t;});
 let d=null;if(depth){d=texture(w,h,"depth",null,gl.NEAREST);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0);}
 gl.drawBuffers(tex.length?tex.map((_,i)=>gl.COLOR_ATTACHMENT0+i):[gl.NONE]);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Framebuffer incomplete");return{f,tex,d,w,h};}

/* material maps baked once per atlas from albedo */
function material(name){const im=new Image();im.onload=()=>{const w=im.width,h=im.height,c=document.createElement("canvas");c.width=w;c.height=h;
 const a=c.getContext("2d",{willReadFrequently:true});a.drawImage(im,0,0);const d=a.getImageData(0,0,w,h).data,n=new Uint8Array(w*h*4),e=new Uint8Array(w*h*4);
 const lum=i=>(d[i]*.3+d[i+1]*.6+d[i+2]*.1)/255;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,l=lum(i);
  const dx=lum(x<w-1?i+4:i)-lum(x?i-4:i),dy=lum(y<h-1?i+w*4:i)-lum(y?i-w*4:i);
  n[i]=128-dx*110;n[i+1]=128-dy*110;n[i+2]=235-l*90;n[i+3]=255;
  e[i+3]=255;}
 atlas[name]={w,h,a:texture(w,h,"rgba",d instanceof Uint8Array?d:new Uint8Array(d.buffer)),n:texture(w,h,"rgba",n),e:texture(w,h,"rgba",e)};};
 im.src="assets/graphics/remastered-"+name+".webp";}

function init(){if(!gl||!ext)throw Error("WebGL2 float targets unavailable");
 P={g:prog(spriteVS,gbufFS),s:prog(spriteVS,shadowFS),ao:prog(quad,aoFS),light:prog(quad,lightFS),blur:prog(quad,blurFS),post:prog(quad,postFS)};
 vao=gl.createVertexArray();buf=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 [[4,0],[4,16],[2,32]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o);gl.vertexAttribDivisor(i,1);});
 const N=32,noise=new Uint8Array(N*N*N);for(let i=0;i<noise.length;i++)noise[i]=Math.random()*255;
 fog=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,fog);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,N,N,N,0,gl.RED,gl.UNSIGNED_BYTE,noise);
 gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 material("terrain");
 for(const k of ["ground","sprites"])atlas[k]={a:texture(1,1,"rgba"),derive:1};overTex=texture(1,1,"rgba");ready=true;}

function upload(tex,canvas){gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);}
function scene(cam){const list={terrain:[],ground:[],sprites:[]},lamps=[],A=atlas.terrain;
 const rnd=n=>{const a=Math.sin(n*12.9898+78.233)*43758.5453;return a-Math.floor(a);};
 for(const p of tiles){const n=(p.i+150)*7831+(p.j+150)*9721,water=p.k==="river",kind=water?2:p.k==="road"&&!p.j&&p.i>=6?1:q()===3?3:0,[u,v,sw,sh]=LKAtlasManifest.terrain[kind];
  list.terrain.push(p.x,p.y,0,0,(u+rnd(n)*(sw-330))/A.w,(v+rnd(n+1)*(sh-330))/A.h,330/A.w,330/A.h,0,water?2:1);}
 const wx=x=>(x-cam[0])/cam[2],wy=y=>(y-cam[1])/cam[2];
 list.ground.push(wx(0),wy(0),src.width/cam[2],src.height/cam[2],0,0,1,1,0,0);
 ents.forEach((e,i)=>{const bottom=wy(e.y+e.h),base=Math.min(Math.max(e.key,bottom-40),bottom),[u,v,w,h]=e.uv;
  list.sprites.push(wx(e.x),wy(e.y),e.w/cam[2],e.h/cam[2],u/2048,v/2048,w/2048,h/2048,base,3+(i+1)/(ents.length+1));});
 const night=darkness();if(night>.2)for(const b of s.build){const [x,y]=xy(b);lamps.push(x,20,(y+26)*2,night);}
 upload(atlas.ground.a,ground);upload(atlas.sprites.a,sheet);upload(overTex,over);
 return{list,lamps};}

function use(p,uniforms={},textures={}){gl.useProgram(p);let unit=0;
 for(const [n,t] of Object.entries(textures)){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(n==="fogT"?gl.TEXTURE_3D:gl.TEXTURE_2D,t);gl.uniform1i(gl.getUniformLocation(p,n),unit++);}
 for(const [n,v] of Object.entries(uniforms)){const l=gl.getUniformLocation(p,n);if(typeof v==="number")gl.uniform1f(l,v);else gl["uniform"+v.length+"f"](l,...v);}}
function full(t,p,u,x){gl.bindFramebuffer(gl.FRAMEBUFFER,t&&t.f);gl.viewport(0,0,t?t.w:out.width,t?t.h:out.height);use(p,u,x);gl.drawArrays(gl.TRIANGLES,0,3);}

function render(now){
 const w=src.width,h=src.height;if(size!==w+"x"+h){size=w+"x"+h;out.width=w;out.height=h;
  for(const t of [G,AO,HDR,B1,B2,SH])if(t){t.tex.forEach(x=>gl.deleteTexture(x));if(t.d)gl.deleteTexture(t.d);gl.deleteFramebuffer(t.f);}
  G=target(w,h,["rgba","rgba","f16"],true,gl.NEAREST);AO=target(w>>1,h>>1,["rgba"]);HDR=target(w,h,["f16"]);B1=target(w>>2,h>>2,["f16"]);B2=target(w>>2,h>>2,["f16"]);SH=target(2048,2048,[],true,gl.NEAREST);}
 const d=w/innerWidth,cam=[(innerWidth*.43+X)*d,(innerHeight*.53+Y)*d,z*d,0],res=[w,h],time=now/1000,night=darkness();
 const sun=[Math.sin(time*.01)*.9+.3,-.55],{list,lamps}=scene(cam);
 gl.bindVertexArray(vao);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);draws=0;
 const batches=Object.keys(list);
 for(const [fb,p,shadowPass] of [[G,P.g,0],[SH,P.s,1]]){gl.bindFramebuffer(gl.FRAMEBUFFER,fb.f);gl.viewport(0,0,fb.w,fb.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  for(const k of batches){const a=list[k];if(!a.length)continue;use(p,{cam,res,sun,time},{albedo:atlas[k].a,normalMap:atlas[k].n||atlas.terrain.n,emissive:atlas[k].e||atlas.terrain.e});
   gl.uniform1i(gl.getUniformLocation(p,"derive"),atlas[k].derive||0);
   gl.uniform1i(gl.getUniformLocation(p,"shadowPass"),shadowPass);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STREAM_DRAW);
   gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,a.length/10);draws++;}}
 gl.disable(gl.DEPTH_TEST);
 full(AO,P.ao,{scale:z*d},{posT:G.tex[2],normT:G.tex[1]});
 /* 16 lamps nearest to screen centre */
 const cx=(w/2-cam[0])/cam[2],cz=(h/2-cam[1])/cam[2]*2,near=[];for(let i=0;i<lamps.length;i+=4)near.push(lamps.slice(i,i+4));
 near.sort((a,b)=>Math.hypot(a[0]-cx,a[2]-cz)-Math.hypot(b[0]-cx,b[2]-cz));
 const L=new Float32Array(64);near.slice(0,16).forEach((l,i)=>L.set(l,i*4));
 use(P.light);gl.uniform4fv(gl.getUniformLocation(P.light,"lamps"),L);
 full(HDR,P.light,{cam,res,sun,night,time},{albedoT:G.tex[0],normT:G.tex[1],posT:G.tex[2],aoT:AO.tex[0],shadowT:SH.d,fogT:fog});
 for(const [to,from,dir,first] of [[B1,HDR,[1/B1.w,0],1],[B2,B1,[0,1/B1.h],0]]){use(P.blur);gl.uniform1i(gl.getUniformLocation(P.blur,"first"),first);full(to,P.blur,{dir},{t:from.tex[0]});}
 full(null,P.post,{},{hdr:HDR.tex[0],bloom:B2.tex[0],over:overTex});frames++;}

try{init()}catch(e){reason=String(e);console.warn(reason)}
out.addEventListener("webglcontextlost",e=>{e.preventDefault();ready=false;out.style.display="none";});
out.addEventListener("webglcontextrestored",()=>{size="";G=AO=HDR=B1=B2=SH=null;try{init()}catch(e){reason=String(e)}});
window.ICRenderer=Object.freeze({begin,capture,end,setQuality(m){if(m!=="classic"&&m!=="webgl2")return false;mode=m;try{localStorage.setItem("ic-render-quality",m)}catch{}if(m!=="webgl2")out.style.display="none";return true;},getQuality:()=>mode,status:()=>({available:ready,reason,frames,draws,mode})});
const sel=document.createElement("select");sel.setAttribute("aria-label","Graphics quality");Object.assign(sel.style,{position:"fixed",right:"12px",bottom:"12px",zIndex:1000,background:"#29251c",color:"#f1dfb5",padding:"5px"});
for(const [v,t] of [["classic","Classic"],["webgl2","WebGL 2"]])sel.add(new Option(t,v));sel.value=mode;sel.onchange=()=>window.ICRenderer.setQuality(sel.value);document.body.append(sel);
/* hide the GPU layer whenever the menu is open */
if(menu)new MutationObserver(()=>{if(!menu.hidden)out.style.display="none";}).observe(menu,{attributes:true});
})();
