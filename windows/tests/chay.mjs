// Thử bộ não mèo bằng node, nhanh hơn nhiều so với chạy trong QuickJS: node windows/tests/chay.mjs [bài[:phần]…]   (bỏ trống là chạy hết)
// Chép JavaScript dùng chung (ubuntu/) và JavaScript của Windows vào một thư mục tạm, dựng ngôi nhà với cái máy giả may-gia.js, rồi chạy từng phần song song.
import fs from 'fs';import os from 'os';import path from 'path';import vm from 'vm';import {spawn} from 'child_process';import {fileURLToPath,pathToFileURL} from 'url';
const DAY=path.dirname(fileURLToPath(import.meta.url)),GOC=path.resolve(DAY,'../..'),HET={'danh-muc':['nut','cat','con1','con2a','con2b','con3a','con3b'],'gio-giac':['ngoi','den','viec','tt','it','vua','nhieu'],bang:['ve','bam','keo','go']};
if(process.env.MEO_THU){   // tiến trình con: một phần của một bài
  const T=process.env.MEO_THU,[bai,phan]=process.argv[2].split(':'),but=()=>new Proxy({},{get:(o,k)=>k=='textExtents'?s=>({width:String(s).length*7}):k=='duong'?undefined:()=>{}}),mon=new Set;
  globalThis.may={but(w,h,f){f(but())},monLop(id,i,o,k,f){f(but())},monVe(id){mon.add(id)},monAn(id){mon.delete(id)},monBo(id){mon.delete(id)},monDem:()=>mon.size};
  const chay=(f,p)=>vm.runInThisContext(fs.readFileSync(path.join(p||DAY,f),'utf8'),f);chay('may-gia.js');may.doc=()=>'{"so":3}';chay('meo2d.js',path.join(GOC,'hai-meo'));await import(pathToFileURL(path.join(T,'nha.js')));globalThis.PHAN=phan;
  console.log(String(chay(bai+'.js')).slice(0,+process.env.DAI||160));
}else{
  const T=fs.mkdtempSync(path.join(os.tmpdir(),'meo-thu-'));for(const d of ['ubuntu/meo-nha@pet.local','windows/src'])for(const f of fs.readdirSync(path.join(GOC,d)))if(f.endsWith('.js'))fs.copyFileSync(path.join(GOC,d,f),path.join(T,f));fs.writeFileSync(path.join(T,'package.json'),'{"type":"module"}');
  const viec=(process.argv.length>2?process.argv.slice(2):Object.keys(HET)).flatMap(b=>b.includes(':')?[b]:HET[b].map(p=>`${b}:${p}`)),t0=Date.now();let hong=0;
  const mot=v=>new Promise(xong=>{const t=Date.now(),c=spawn(process.execPath,[fileURLToPath(import.meta.url),v],{env:{...process.env,MEO_THU:T}});let ra='';c.stdout.on('data',d=>ra+=d);c.stderr.on('data',d=>ra+=d);c.on('close',ma=>{if(ma)hong++;console.log(`${ma?'HỎNG':'đạt '} ${v.padEnd(16)} ${((Date.now()-t)/1e3).toFixed(1)}s  ${ma?ra.split('\n').filter(s=>/Error/.test(s)||/^ {4}at/.test(s)).slice(0,6).join('\n'):ra.trim().split('\n')[0]}`);xong()})});
  const hang=[...viec];await Promise.all(Array.from({length:Math.max(2,Math.min(6,os.cpus().length>>1))},async()=>{for(let v;v=hang.shift();)await mot(v)}));fs.rmSync(T,{recursive:true});console.log(`${viec.length-hong}/${viec.length} phần đạt, ${((Date.now()-t0)/1e3).toFixed(0)} giây`);process.exit(hong?1:0)}
