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
in vec2 uv;uniform sampler2D scene;out vec4 color;
void main(){color=texture(scene,uv);}`;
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
gl.drawArrays(gl.TRIANGLES,0,3);output.style.display="block";frames++;
}catch(e){available=false;reason=String(e);output.style.display="none";}}
window.ICRenderer=Object.freeze({setQuality(q){if(!levels.includes(q))return false;mode=q;try{localStorage.setItem("ic-render-quality",q)}catch{}return true;},getQuality:()=>mode,status:()=>({available,reason,frames,mode,backend:available&&mode!=="classic"?"webgl2-presentation":"canvas2d"})});
output.addEventListener("webglcontextrestored",()=>{tw=th=0;});
requestAnimationFrame(frame);
})();
