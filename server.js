const http=require('http'),fs=require('fs'),path=require('path');
const {GARMENTS}=require('./lib/catalog'); const {recommend}=require('./lib/fit');
const clothsy=require('./lib/clothsy');
const PORT=process.env.PORT||3210, PUB=path.join(__dirname,'public');
const history=[]; // in-memory demo store
const json=(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj));};
const readBody=req=>new Promise((ok,no)=>{const c=[];let n=0;req.on('data',d=>{n+=d.length;if(n>6e6)no(new Error('too large'));c.push(d);});req.on('end',()=>ok(Buffer.concat(c)));});
const server=http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://x');
  try{
    if(u.pathname==='/api/health')return json(res,200,{ok:true,mode:process.env.CLOTHSY_API_KEY?'live':'mock',service:'FitCheck'});
    if(u.pathname==='/api/garments')return json(res,200,{garments:GARMENTS});
    if(u.pathname==='/api/history')return json(res,200,{history});
    if(u.pathname==='/api/fit'&&req.method==='POST'){
      const b=JSON.parse(await readBody(req)); const g=GARMENTS.find(x=>x.id===b.garmentId);
      if(!g)return json(res,404,{error:'garment not found'});
      if(!(b.chest>50&&b.chest<200&&b.waist>40&&b.waist<200))return json(res,400,{error:'Enter chest and waist in cm (realistic range).'});
      return json(res,200,recommend({chest:+b.chest,waist:+b.waist},g.sizes,b.preference));
    }
    if(u.pathname==='/api/tryon'&&req.method==='POST'){
      const b=JSON.parse(await readBody(req));
      if(b.consent!==true)return json(res,403,{error:'Consent required: confirm the photo is of an adult who agreed to AI try-on processing.'});
      const g=GARMENTS.find(x=>x.id===b.garmentId); if(!g)return json(res,404,{error:'garment not found'});
      if(!b.photo||!b.photo.startsWith('data:image/'))return json(res,400,{error:'Upload a JPEG/PNG photo.'});
      const bytes=Buffer.from(b.photo.split(',')[1],'base64');
      if(bytes.length>4*1024*1024)return json(res,413,{error:'Photo over 4 MB.'});
      let result;
      if(process.env.CLOTHSY_API_KEY){
        const person=await clothsy.uploadImage(bytes,b.photo.includes('png')?'image/png':'image/jpeg');
        const garmentBytes=fs.readFileSync(path.join(PUB,'garments',g.id+'.png'));
        const garment=await clothsy.uploadImage(garmentBytes,'image/png');
        const started=await clothsy.createTryon({personImageId:person.id,garmentImageId:garment.id,title:g.title});
        const done=await clothsy.pollTryon(started.id);
        result={mode:'live',resultUrl:done.resultUrl,tryonId:done.id};
      }else{
        result={mode:'mock',resultUrl:null,note:'MOCK MODE (local dev, no API key): result preview is a labeled composite, not a Clothsy generation.'};
      }
      const entry={id:Date.now().toString(36),garment:g.title,size:b.size||null,mode:result.mode,at:new Date().toISOString()};
      history.unshift(entry);
      return json(res,200,{...result,entry,aiLabel:'AI-generated try-on preview'});
    }
    // static
    let f=u.pathname==='/'?'index.html':u.pathname.slice(1);
    const fp=path.join(PUB,f);
    if(!fp.startsWith(PUB)||!fs.existsSync(fp)||fs.statSync(fp).isDirectory()){res.writeHead(404);return res.end('not found');}
    const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png'};
    res.writeHead(200,{'Content-Type':types[path.extname(fp)]||'application/octet-stream'});res.end(fs.readFileSync(fp));
  }catch(e){json(res,e.status||500,{error:e.message,code:e.code});}
});
if(require.main===module)server.listen(PORT,()=>console.log(`FitCheck http://localhost:${PORT} mode=${process.env.CLOTHSY_API_KEY?'live':'mock'}`));
module.exports=server;
