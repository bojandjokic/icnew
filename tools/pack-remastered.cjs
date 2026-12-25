/* Technical atlas packing. Supply original generated transparent PNGs in the
   order recorded below, preserving the source artwork and cell alignment. */
const {loadImage,createCanvas}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path');
const names=['buildings','nature','terrain','advanced','people','mill'];
(async()=>{
 if(process.argv.length!==8)throw Error('Usage: node tools/pack-remastered.cjs buildings.png nature.png terrain.png advanced.png people.png mill.png');
 let manifest={};
 for(let n=0;n<names.length;n++){
  const key=names[n],img=await loadImage(process.argv[n+2]),c=createCanvas(img.width,img.height),ctx=c.getContext('2d');ctx.drawImage(img,0,0);
  const grid=n===2||n===5?2:4, data=ctx.getImageData(0,0,c.width,c.height),rects=[];
  if(n!==2){for(let i=3;i<data.data.length;i+=4)if(data.data[i]<=8)data.data[i]=0;ctx.putImageData(data,0,0);}
  for(let j=0;j<grid;j++)for(let i=0;i<grid;i++){
   const x=Math.floor(i*c.width/grid),y=Math.floor(j*c.height/grid),endX=Math.floor((i+1)*c.width/grid),endY=Math.floor((j+1)*c.height/grid);
   let l=endX,top=endY,r=x,b=y;
   if(n===2){rects.push([x,y,endX-x,endY-y]);continue;}
   for(let v=y;v<endY;v++)for(let u=x;u<endX;u++)if(data.data[(v*c.width+u)*4+3]>60){l=Math.min(l,u);top=Math.min(top,v);r=Math.max(r,u);b=Math.max(b,v);}
   l=Math.max(x,l-2);top=Math.max(y,top-2);r=Math.min(endX-1,r+2);b=Math.min(endY-1,b+2);
   if(l>r||top>b)throw Error('Missing tile '+key+' '+i+','+j);
   rects.push([l,top,r-l+1,b-top+1]);
  }
  manifest[key]=rects;const file=path.join('assets','graphics','remastered-'+key+'.webp');fs.writeFileSync(file,c.toBuffer('image/webp',86));console.log(key,fs.statSync(file).size,rects);
 }
 fs.writeFileSync('js/living-remastered-atlas.js','/* Generated artwork crop rectangles (pixel coordinates). */\nwindow.LKAtlasManifest='+JSON.stringify(manifest)+';\n');
})().catch(e=>{console.error(e);process.exit(1)});
