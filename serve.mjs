import http from 'node:http';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import os from 'node:os';
import path from 'node:path';
const root=fileURLToPath(new URL('./dist/',import.meta.url));
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.css':'text/css','.woff2':'font/woff2'};
const headers = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'"
};
const server=http.createServer(async(req,res)=>{
  try {
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(pathname.includes('\0')) throw Error();
    const file=path.resolve(root,'.'+pathname.replace(/\/$/,'/index.html'));
    const rel=path.relative(root,file);
    if(rel.startsWith('..')||path.isAbsolute(rel)) throw Error();
    const data=await fs.readFile(file);
    res.writeHead(200,{...headers,'Content-Type':(types[path.extname(file)]||'application/octet-stream')+'; charset=utf-8'});res.end(data);
  } catch {res.writeHead(404,{'X-Content-Type-Options':'nosniff'});res.end('File not found')}
});
const host=process.argv[2]||process.env.HOST||'127.0.0.1';
const port=Number(process.argv[3]||process.env.PORT||4173);
server.listen(port,host,()=>{
  const p=server.address().port;
  console.log('Mindfinity at http://'+(host==='0.0.0.0'?'127.0.0.1':host)+':'+p);
  if(host==='0.0.0.0'){
    for(const list of Object.values(os.networkInterfaces())){
      for(const info of list||[])if(info.family==='IPv4'&&!info.internal)console.log('Network URL: http://'+info.address+':'+p);
    }
  }
});
