import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'

const port=Number(process.env.PORT||4189)
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css','.mjs':'text/javascript','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg'}
export const server=createServer(async (req,res)=>{
  const path = new URL(req.url,'http://localhost').pathname.slice(1) || 'index.html'
  try {
    if (path!=='output/Strates.html' && (!/^(assets\/(audio\/)?)?[\w-]+\.\w+$/.test(path) || !mime[extname(path)])) throw Error()
    const bytes=await readFile(new URL(path,import.meta.url))
    res.writeHead(200,{'Content-Type':mime[extname(path)]}).end(bytes)
  } catch { res.writeHead(404).end() }
}).listen(port,'127.0.0.1',()=>console.log('Strates · http://127.0.0.1:'+server.address().port+'/'))
