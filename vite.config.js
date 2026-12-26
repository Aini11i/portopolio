import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import {readFile,writeFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
const file=new URL('./.guestbook.json',import.meta.url)
let queue=Promise.resolve()
const localGuestbook=()=>({name:'local-guestbook',configureServer(server){server.middlewares.use('/api/guestbook',async(req,res)=>{
 res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store')
 const send=(status,data)=>{res.statusCode=status;res.end(JSON.stringify(data))}
 const read=async()=>{try{return JSON.parse(await readFile(file,'utf8'))}catch{return []}}
 if(req.method==='GET')return send(200,await read())
 if(req.method!=='POST')return send(405,{error:'Method not allowed'})
 if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return send(403,{error:'Invalid origin'})
 let body='';for await(const chunk of req){body+=chunk;if(body.length>3000)return send(413,{error:'Too long'})}
 let data;try{data=JSON.parse(body)}catch{return send(400,{error:'Invalid JSON'})}
 const name=typeof data?.name==='string'?data.name.trim():'',text=typeof data?.text==='string'?data.text.trim():''
 if(!name||name.length>40||!text||text.length>180)return send(400,{error:'Invalid input'})
 const entry={id:randomUUID(),name,text,date:new Date().toISOString().slice(0,10),createdAt:Date.now()}
 queue=queue.catch(()=>{}).then(async()=>{const list=await read();await writeFile(file,JSON.stringify([entry,...list].slice(0,100),null,2))})
 try{await queue;send(201,entry)}catch{send(503,{error:'Storage unavailable'})}
 })}})
export default defineConfig({plugins:[vue(),localGuestbook()],base:'./'})
