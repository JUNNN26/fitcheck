// Server-side Clothsy client. Key from CLOTHSY_API_KEY env only, never sent to browser.
const BASE=process.env.CLOTHSY_BASE||'https://api.clothsyai.fabricvton.com/api/v1';
async function api(path,opts={},fetchFn=fetch){
  const key=process.env.CLOTHSY_API_KEY; if(!key) throw Object.assign(new Error('CLOTHSY_API_KEY not set'),{code:'NO_KEY'});
  const r=await fetchFn(BASE+path,{...opts,headers:{Authorization:`Bearer ${key}`,...(opts.headers||{})}});
  const body=await r.json().catch(()=>({}));
  if(!r.ok) throw Object.assign(new Error(body.error||`Clothsy ${r.status}`),{code:body.code||'CLOTHSY_ERROR',status:r.status});
  return body;
}
async function uploadImage(bytes,contentType,fetchFn){
  const fd=new FormData(); fd.append('file',new Blob([bytes],{type:contentType}),'photo.jpg');
  return api('/images',{method:'POST',body:fd},fetchFn);
}
async function createTryon({personImageId,garmentImageId,garmentImageUrl,title},fetchFn){
  return api('/tryons',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':crypto.randomUUID()},
    body:JSON.stringify({personImageId,garmentImageId,garmentImageUrl,title,consent:true})},fetchFn);
}
async function pollTryon(id,{tries=40,delayMs=2500,fetchFn,sleep=(ms)=>new Promise(r=>setTimeout(r,ms))}={}){
  for(let i=0;i<tries;i++){const t=await api(`/tryons/${id}`,{},fetchFn);
    if(t.status==='success')return t; if(t.status==='failed')throw Object.assign(new Error(t.message||'Try-on failed, credit refunded'),{code:'TRYON_FAILED'});
    await sleep(delayMs);}
  throw Object.assign(new Error('Try-on timed out'),{code:'TIMEOUT'});
}
module.exports={uploadImage,createTryon,pollTryon,BASE};
