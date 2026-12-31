// Bộ đồ tự may: đọc và kiểm một file .meodo (Tiệm may làm ra, xem may-do.js), rồi biến nó thành một bộ trang phục cho meo2d.js. Dùng chung cho cả hai bản.
// File .meodo có thể do người khác gửi nên cái gì cũng kiểm: màu, số, tên, hình.
export const KIEU=['tron','sao','tim','hoa','ca','xuong','ngang','doc','caro','bung'];
export const CHO=['dau','mat','nguc'];
export const HINH_TOI_DA=4,SO_DO=30,THU='toi:thu';   // một bộ thêm được mấy hình; tủ bày mấy bộ mới nhất; THU: tên của bộ đang may dở
const so=(v,a,b,m)=>typeof v=='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):m,mau=(v,m)=>/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():m;
/* mấy món mượn được từ các bộ có sẵn */
export const MUON=M=>{const L=(f,bo=[])=>{const da=new Set();return Object.keys(M.DO).filter(k=>{const v=f(M.DO[k]);if(['toi','thu'].includes(M.DO[k].bo)||!v||da.has(v)||bo.includes(k))return false;da.add(v);return true})};return{mu:L(q=>q.mu||q.trum),mat:L(q=>q.mat,['dautrang','daudo','quanho','cungdinh']),co:L(q=>q.sauDau)}};   // mấy bộ dùng chung một món (cái chuông, má hồng) thì chỉ lấy một
/* trả về bản sạch, hoặc null nếu file hỏng */
export function kiem(o,M){
  if(!o||typeof o!='object'||o.meodo!==1)return null;const A=o.ao&&typeof o.ao=='object'?o.ao:null,B=MUON(M),chon=(k,v)=>B[k].includes(v)?v:'',H=o.hoa&&KIEU.includes(o.hoa.k)?o.hoa:null,ten=String(o.ten??'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,24)||'Đồ tự may';
  const anh=(Array.isArray(o.anh)?o.anh:[]).slice(0,HINH_TOI_DA).map(q=>{if(!q||typeof q.d!='string'||q.d.length>7e5||!/^iVBORw0KGgo[A-Za-z0-9+/]+={0,2}$/.test(q.d))return null;
    const vien=(Array.isArray(q.vien)?q.vien:[]).slice(0,6).filter(v=>Array.isArray(v)&&v.length>2&&v.length<=80).map(v=>v.map(p=>[so(p?.[0],-.6,.6,0),so(p?.[1],-.6,.6,0)]));
    return{cho:CHO.includes(q.cho)?q.cho:'dau',x:so(q.x,-260,260,0),y:so(q.y,-300,260,0),w:so(q.w,12,420,120),h:so(q.h,12,420,120),g:so(q.g,-3.2,3.2,0),d:q.d,...vien.length?{vien}:{}}}).filter(Boolean);
  return{meodo:1,ten,ao:A?{m:mau(A.m,'#5aa9e6'),v:mau(A.v,'#ffffff'),co:A.co?mau(A.co,'#ffffff'):'',tay:so(A.tay,.3,.7,.6),dai:so(A.dai,.7,.97,.93)}:null,hoa:H?{k:H.k,m:mau(H.m,'#ffffff'),r:so(H.r,.5,1.8,1)}:null,mu:chon('mu',o.mu),mat:chon('mat',o.mat),co:chon('co',o.co),anh}}

const NGOI=[[.34,-.84],[.40,.82],[.64,-.52],[.70,.60],[.98,-.86],[1.0,.84],[1.02,.06]],NGANG=[[.10,-.50],[.28,-.70],[.42,-.32],[.56,-.68],[.72,-.36],[.88,-.66],[.30,.12],[.58,.12]];
function hoaVan(M,g,{k,m,r}){
  const{tren,vung,ell,tron,HOA5,SAO,traiTim,xuong,brush,blob}=M.H,W=g.W,doi=g.h<.5,q2=(t,e)=>tren(W,t,e).slice(0,2),dai=L=>g.than(m,brush(L,11*r,12*r,11*r));
  if(k=='bung'){if(doi){if(!g.sau)g.than(m,ell(0,g.p.than[2][1]+30,92*r,98*r,0,30))}else g.than(m,vung(W,-.1,g.ao.t-.07,.62,2.3));return}
  if(k=='ngang'||k=='caro')for(const t of doi?[.36,.60,.84,1.06]:[.06,.24,.42,.60,.78])dai([-1.2,-.6,0,.7,1.5].map(e=>q2(t,e)));
  if(k=='doc'||k=='caro')for(const e of doi?[-.9,-.45,0,.45,.9]:[-.75,-.30,.15,.6])dai([-.05,.2,.45,.7,doi?1.1:g.ao.t-.06].map(t=>q2(t,e)));
  const hinh={tron:(x,y)=>g.than(m,tron(x,y,17*r)),sao:(x,y)=>g.than(m,SAO(x,y,23*r)),tim:(x,y)=>g.than(m,traiTim(x,y,19*r)),hoa:(x,y)=>HOA5(g.than,x,y,20*r,m,'#ffc93c'),xuong:(x,y)=>{for(const Q of xuong(x,y,19*r))g.than(m,Q)},
    ca:(x,y)=>{const l=g.lat;g.than(m,ell(x,y,18*r,11*r,0,20));g.than(m,[[x-l*14*r,y],[x-l*30*r,y-11*r],[x-l*26*r,y],[x-l*30*r,y+11*r]])}}[k];
  if(hinh)for(const[t,e]of doi?NGOI:NGANG)hinh(...q2(t,e))}
// khung vẽ mèo chỉ chừa chừng này quanh đầu; hình to hay xa quá thì co lại cho khỏi bị cắt mất góc
const XA=218;
function gon(q){if(q.cho=='nguc')return q;const c=Math.cos(q.g),s=Math.sin(q.g),V=(q.vien||[[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]]).flat();let r=0;for(const[u,v]of V)for(const d of[-31,31]){const x=u*q.w,y=v*q.h;r=Math.max(r,Math.hypot(q.x+d+x*c-y*s,q.y+x*s+y*c))}const f=Math.min(1,XA/r);return f==1?q:{...q,x:q.x*f,y:q.y*f,w:q.w*f,h:q.h*f}}
/* o: bản đã kiểm; khoa: tên riêng của bộ, hình thứ i nằm ở M.ANH[khoa+':'+i] */
export function lamDo(M,o,khoa){
  const D=M.DO,mu=D[o.mu],mat=D[o.mat],co=D[o.co],A=o.ao,anh=o.anh.map((q,i)=>({...gon(q),kho:`${khoa}:${i}`})),cho=k=>anh.filter(q=>q.cho==k),dau=cho('dau'),mt=cho('mat'),ng=cho('nguc');
  const T=(g,x,y,z=1)=>{const H=g.p.dau;return[['t',H.x,H.y],['r',H.r],['s',H.sx,H.sy],['t',x,y],['s',z*g.lat,1]]};   // lat: con mèo quay sang trái thì cả hình bị lật, lật thêm lần nữa cho chữ trong hình đọc xuôi
  return{bo:'toi',ten:o.ten,ao:A?{m:A.m,v:A.v,t:A.dai,tay:A.tay,...A.co?{co:A.co}:{}}:{m:null,t:.93,tay:.6},
    than:g=>{if(o.hoa)hoaVan(M,g,o.hoa)},
    // hình trước ngực vẽ sau hai chân trước cho khỏi bị che
    ...co||ng.length?{sauDau:g=>{co?.sauDau(g);if(g.sau)return;const doi=g.h<.5;for(const a of ng){const[x,y]=M.H.tren(g.W,doi?.66:.40,doi?0:-.05);g.hinh({...a,x:0,y:0},[['t',x+a.x*(doi?1:.8)*(doi?1:g.lat),y+a.y*(doi?1:.8)],['s',(doi?1:.8)*g.lat,doi?1:.8]],g.THAN)}}}:{},
    ...mu?.trum?{trum:g=>mu.trum(g)}:{},
    ...mat||mt.length?{mat:g=>{mat?.mat(g);if(!g.sau)for(const a of mt){const e=g.cau(a.x*g.lat,Math.max(-120,Math.min(120,a.y)));if(e[2]>.12)g.hinh({...a,x:0,y:0},T(g,e[0],e[1]+g.p.mat.ny*15,Math.min(1,e[2]*1.03)))}}}:{},
    ...mu?.mu||dau.length?{mu:g=>{mu?.mu?.(g);for(const a of dau)g.hinh({...a,x:0,y:0},T(g,g.x*.9+a.x*g.lat,a.y))}}:{}}}

/* ======================== tủ đồ tự may ======================== */
/* M: hình vẽ mèo. K: cái kho của từng máy, mỗi bộ là một file <mã>.meodo:
   ds() [[mã, giờ sửa]…] · doc(mã) chữ trong file · hinh(khoá, PNG kiểu base64) đặt hình vào M.ANH, hỏng thì ném lỗi · quen(khoá) thôi giữ hình. Bảng mèo cần thêm: ghi(mã, chữ) · xoa(mã, vào thùng rác?) · vanTay(chữ) */
export class Tu{
  constructor(M,K){this.M=M;this.K=K;this.ds=[];this.d=[]}
  /* biến bản đã kiểm thành một bộ đồ tên k, hình thứ i nằm ở M.ANH[k:i]. Bộ đang may dở được lắp lại liên tục: hình nào vẫn như lần trước thì khỏi giải lại */
  lap(o,k){const thu=k==THU;for(let i=0;i<HINH_TOI_DA;i++){const t=`${k}:${i}`,d=o.anh[i]?.d;if(!d){if(this.M.ANH[t])this._quenHinh(t);continue}if(thu&&this.d[i]==d&&this.M.ANH[t])continue;this.K.hinh(t,d);if(thu)this.d[i]=d}this.M.DO[k]=lamDo(this.M,o,k)}
  _quenHinh(t){delete this.M.ANH[t];this.K.quen?.(t)}
  quen(k){delete this.M.DO[k];for(const t of Object.keys(this.M.ANH))if(t.startsWith(k+':'))this._quenHinh(t);if(k==THU)this.d=[]}
  /* cho M.DO khớp với kho; ds là tên các bộ, mới nhất đứng đầu. Trả về true nếu có gì đổi */
  nap(){const{M,K}=this;let L=[],doi=false;try{L=K.ds()}catch{}const co=L.filter(q=>/^[0-9a-f]{12}$/.test(q[0])).sort((a,b)=>b[1]-a[1]).slice(0,SO_DO).map(q=>'toi:'+q[0]);for(const k of Object.keys(M.DO))if(k.startsWith('toi:')&&k!=THU&&!co.includes(k)){this.quen(k);doi=true}
    for(const k of co)if(!M.DO[k])try{const o=kiem(JSON.parse(K.doc(k.slice(4))),M);if(o){this.lap(o,k);doi=true}}catch(e){this.quen(k);globalThis.console?.warn?.(`Mèo nhà: bộ đồ ${k} hỏng: ${e.message}`)}this.ds=co.filter(k=>M.DO[k]);return doi}
  /* bộ đang may dở */
  thu(o){const q=kiem(o,this.M);if(!q)return false;try{this.lap(q,THU)}catch{return false}this.M.DO[THU].bo='thu';return true}
}
