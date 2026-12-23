const assert=require('assert');const {recommend,scoreSize}=require('../lib/fit');const {GARMENTS}=require('../lib/catalog');
process.env.CLOTHSY_API_KEY='test-key-not-real';
const clothsy=require('../lib/clothsy');
(async()=>{
 const g=GARMENTS[0]; const r=recommend({chest:96,waist:80},g.sizes);
 assert(r.recommended.size&&r.confidence>50,'fit recommends'); assert(scoreSize({chest:96,waist:80},g.sizes).length===5);
 assert(recommend({chest:130,waist:120},g.sizes).confidence<recommend({chest:96,waist:80},g.sizes).confidence,'bigger body lower confidence');
 // mock Clothsy fetch: upload -> create -> poll success
 let calls=[];const fake=async(url,opts)=>{calls.push(url);
   const body=url.endsWith('/images')?{id:'img_x',expiresAt:'2026-12-21T00:00:00Z'}:
     url.endsWith('/tryons')?{id:'t1',status:'pending'}:{id:'t1',status:'success',resultUrl:'https://example.com/r.jpg'};
   assert(opts.headers.Authorization.startsWith('Bearer '));
   if(url.endsWith('/tryons')){assert(opts.headers['Idempotency-Key'].length>=8);assert(JSON.parse(opts.body).consent===true);}
   return {ok:true,json:async()=>body};};
 const up=await clothsy.uploadImage(Buffer.from('x'),'image/jpeg',fake);assert(up.id==='img_x');
 const st=await clothsy.createTryon({personImageId:up.id,garmentImageId:'img_y',title:g.title},fake);
 const done=await clothsy.pollTryon(st.id,{fetchFn:fake,delayMs:1});assert(done.resultUrl.includes('r.jpg'));
 // server smoke
 delete process.env.CLOTHSY_API_KEY;
 const server=require('../server');await new Promise(r=>server.listen(0,r));
 const port=server.address().port;
 const h=await (await fetch(`http://127.0.0.1:${port}/api/health`)).json();assert(h.mode==='mock');
 const noConsent=await fetch(`http://127.0.0.1:${port}/api/tryon`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({garmentId:g.id,photo:'data:image/png;base64,AAAA'})});
 assert(noConsent.status===403,'consent gate');
 const ok=await (await fetch(`http://127.0.0.1:${port}/api/tryon`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({garmentId:g.id,photo:'data:image/png;base64,AAAA',consent:true})})).json();
 assert(ok.mode==='mock'&&ok.note.includes('MOCK'));
 server.close();console.log('ALL TESTS PASS (fit, clothsy mock flow, consent gate, mock try-on, health)');
})().catch(e=>{console.error(e);process.exit(1);});
