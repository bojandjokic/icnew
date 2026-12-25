/* Load the original locally stored title illustration, with no remote fallback. */
(async()=>{
 const menu=document.getElementById('menu');
 let url;
 try{
  const parts=await Promise.all(Array.from({length:23},async(_,i)=>{
   const r=await fetch('assets/graphics/title-parts/part-'+String(i).padStart(2,'0')+'.txt');
   if(!r.ok)throw Error('Missing title segment '+i);
   return (await r.text()).replace(/\s/g,'');
  }));
  // Each non-final segment contains a multiple of four base64 characters.
  const bytes=parts.map(part=>Uint8Array.from(atob(part),c=>c.charCodeAt(0)));
  url=URL.createObjectURL(new Blob(bytes,{type:'image/png'}));
  const img=new Image();img.src=url;await img.decode();
  menu.style.backgroundImage='linear-gradient(90deg,#090e12eb,#100f13ae 27%,transparent 62%),url("'+url+'")';
  menu.style.backgroundSize='cover';
  menu.style.backgroundPosition='center';
  menu.style.imageRendering='auto';
  window.addEventListener('pagehide',e=>{if(!e.persisted)URL.revokeObjectURL(url);},{once:true});
 }catch(e){if(url)URL.revokeObjectURL(url);console.warn('Local title artwork unavailable; CSS fallback retained',e);}
})();
