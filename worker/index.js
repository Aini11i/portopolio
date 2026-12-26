// ASSETS is injected by the build script. D1 is provisioned by Sites.
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default {
  async fetch(request,env){
    const url=new URL(request.url);
    if(url.pathname==='/api/guestbook'){
      try{
        if(request.method==='GET'){
          const result=await env.DB.prepare('SELECT id, name, text, date, created_at AS createdAt FROM guestbook ORDER BY created_at DESC LIMIT 100').all();
          return json(result.results||[]);
        }
        if(request.method==='POST'){
          const origin=request.headers.get('Origin');
          if(origin&&origin!==url.origin)return json({error:'Origin tidak diizinkan'},403);
          if(!request.headers.get('Content-Type')?.includes('application/json'))return json({error:'Format tidak valid'},415);
          const body=await request.text();
          if(body.length>3000)return json({error:'Pesan terlalu panjang'},413);
          let data;try{data=JSON.parse(body)}catch{return json({error:'Format tidak valid'},400)}
          const name=typeof data?.name==='string'?data.name.trim():'',text=typeof data?.text==='string'?data.text.trim():'';
          if(!name||name.length>40||!text||text.length>180)return json({error:'Nama atau pesan tidak valid'},400);
          const id=crypto.randomUUID(),created=Date.now(),date=new Date(created).toISOString().slice(0,10);
          // Basic per-client submission throttling, without storing IP addresses.
          const client=request.headers.get('CF-Connecting-IP')||'unknown';
          const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(client+':'+new Date(created).toISOString().slice(0,10)));
          const clientKey=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
          const recent=await env.DB.prepare('SELECT COUNT(*) AS n FROM guestbook WHERE client_key=? AND created_at>?').bind(clientKey,created-60000).first();
          if(recent?.n>=5)return json({error:'Tunggu sebentar sebelum mengirim lagi'},429);
          await env.DB.prepare('INSERT INTO guestbook(id,name,text,date,created_at,client_key) VALUES(?,?,?,?,?,?)').bind(id,name,text,date,created,clientKey).run();
          return json({id,name,text,date,createdAt:created},201);
        }
        return json({error:'Metode tidak didukung'},405);
      }catch(error){console.error('Guestbook unavailable',error);return json({error:'Guestbook belum tersedia'},503)}
    }
    if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405});
    const asset=ASSETS[url.pathname==='/'?'/index.html':url.pathname];
    if(!asset)return new Response('Not found',{status:404});
    const bytes=Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0));
    return new Response(request.method==='HEAD'?null:bytes,{headers:{'Content-Type':asset.type,'Cache-Control':url.pathname.startsWith('/assets/')?'public, max-age=31536000, immutable':'no-cache','X-Content-Type-Options':'nosniff'}});
  }
};
