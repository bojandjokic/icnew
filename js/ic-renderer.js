/* Phase 2: optional GPU presentation layer; simulation remains Canvas 2D. */
(()=>{"use strict";
const source=document.getElementById("map"), menu=document.getElementById("menu");
if(!source)return;
const output=document.createElement("canvas");
output.id="ic-gpu";output.setAttribute("aria-hidden","true");
Object.assign(output.style,{position:"fixed",pointerEvents:"none",display:"none",margin:"0"});
source.after(output);
const gl=output.getContext("webgl2",{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:false});
let mode="classic",available=false,reason="",frames=0,program,texture,vao;
const levels=["classic","enhanced","ultra","cinematic"];
try{mode=localStorage.getItem("ic-render-quality")||"classic"}catch{}
if(!levels.includes(mode))mode="classic";
const vs=`#version 300 es
out vec2 uv;
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));uv=vec2(p.x,1.0-p.y);gl_Position=vec4(p*2.0-1.0,0,1);}`;
const fs=`#version 300 es
precision highp float;
in vec2 uv;uniform sampler2D scene;uniform vec2 pixel;uniform float quality,night,clockTime;out vec4 color;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 bright(vec2 p){vec3 c=texture(scene,p).rgb;return c* smoothstep(.65,.95,max(c.r,max(c.g,c.b)))*smoothstep(.08,.35,c.r-c.b);}
void main(){vec3 base=texture(scene,uv).rgb;vec3 glow=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785398;glow+=bright(uv+vec2(cos(a),sin(a))*pixel*(3.+quality*2.));}base+=glow*(.012+.022*night)*quality;float fog=(.5+.5*sin(uv.x*8.+sin(uv.y*7.)+clockTime*.025))*(.5+.5*sin(uv.y*13.-clockTime*.019));base=mix(base,vec3(.64,.70,.71),fog*.035*max(0.,quality-1.)*(1.-night));vec3 linear=pow(max(base,vec3(0.)),vec3(2.2));vec3 film=pow(aces(linear*1.15),vec3(1./2.2));color=vec4(mix(base,film,.12*quality),1.);}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
function init(){if(!gl)throw Error("WebGL2 unavailable");const v=shader(gl.VERTEX_SHADER,vs),f=shader(gl.FRAGMENT_SHADER,fs);program=gl.createProgram();gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));vao=gl.createVertexArray();texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);available=true;reason="";}
try{init()}catch(e){reason=String(e)}
output.addEventListener("webglcontextlost",e=>{e.preventDefault();available=false;output.style.display="none";reason="Context lost"});
output.addEventListener("webglcontextrestored",()=>{try{init()}catch(e){reason=String(e)}});
let tw=0,th=0;
function frame(){requestAnimationFrame(frame);if(!available||mode==="classic"||!menu?.hidden||!source.width||!source.height){output.style.display="none";return;}try{
const r=source.getBoundingClientRect();if(!r.width||!r.height){output.style.display="none";return;}
Object.assign(output.style,{left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px",zIndex:getComputedStyle(source).zIndex});
if(output.width!==source.width||output.height!==source.height){output.width=source.width;output.height=source.height;}
gl.viewport(0,0,output.width,output.height);gl.useProgram(program);gl.bindVertexArray(vao);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
if(tw!==source.width||th!==source.height){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);tw=source.width;th=source.height;}else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,source);
gl.uniform2f(gl.getUniformLocation(program,"pixel"),1/output.width,1/output.height);
gl.uniform1f(gl.getUniformLocation(program,"quality"),levels.indexOf(mode));
gl.uniform1f(gl.getUniformLocation(program,"night"),typeof darkness==="function"?darkness():0);
gl.uniform1f(gl.getUniformLocation(program,"clockTime"),performance.now()/1000);
gl.drawArrays(gl.TRIANGLES,0,3);output.style.display="block";frames++;
}catch(e){available=false;reason=String(e);output.style.display="none";}}
window.ICRenderer=Object.freeze({setQuality(q){if(!levels.includes(q))return false;mode=q;try{localStorage.setItem("ic-render-quality",q)}catch{}return true;},getQuality:()=>mode,status:()=>({available,reason,frames,mode,backend:available&&mode!=="classic"?"webgl2-presentation":"canvas2d"})});
output.addEventListener("webglcontextrestored",()=>{tw=th=0;});
const control=document.createElement("select");control.setAttribute("aria-label","Graphics quality");control.title="Graphics quality";Object.assign(control.style,{position:"fixed",right:"12px",bottom:"12px",zIndex:"1000",background:"#29251c",color:"#f1dfb5",padding:"5px",maxWidth:"145px"});
for(const q of levels){const o=document.createElement("option");o.value=q;o.textContent=q[0].toUpperCase()+q.slice(1);control.append(o);}control.value=mode;control.addEventListener("change",()=>window.ICRenderer.setQuality(control.value));document.body.append(control);
requestAnimationFrame(frame);
})();
