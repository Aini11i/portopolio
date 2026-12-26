import {randomUUID,createHmac} from 'node:crypto'
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 const url=process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL,token=process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN,key='aini:guestbook:v1'
 if(!url||!token)return res.status(503).json({error:'Guestbook storage is not configured'})
 async function redis(command){const response=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command)});if(!response.ok)throw Error('Storage unavailable');const data=await response.json();if(data.error)throw Error(data.error);return data.result}
 try{
  if(req.method==='GET'){const data=await redis(['LRANGE',key,0,99]);return res.json(data.map(v=>JSON.parse(v)))}
  if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'})
  if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return res.status(403).json({error:'Invalid origin'})
  const body=typeof req.body==='string'?JSON.parse(req.body):req.body
  const name=typeof body?.name==='string'?body.name.trim():'',text=typeof body?.text==='string'?body.text.trim():''
  if(!name||name.length>40||!text||text.length>180)return res.status(400).json({error:'Invalid input'})
  const hash=createHmac('sha256',token).update(String(req.headers['x-forwarded-for']||'unknown')).digest('hex')
  if(!await redis(['SET',key+':rate:'+hash,'1','EX',12,'NX']))return res.status(429).json({error:'Please wait before commenting again'})
  const entry={id:randomUUID(),name,text,date:new Date().toISOString().slice(0,10),createdAt:Date.now()}
  await redis(['LPUSH',key,JSON.stringify(entry)]);await redis(['LTRIM',key,0,99]);return res.status(201).json(entry)
 }catch{return res.status(503).json({error:'Guestbook unavailable'})}
}
