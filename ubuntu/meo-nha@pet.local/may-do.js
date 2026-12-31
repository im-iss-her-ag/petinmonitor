// Tiệm may: tự may đồ cho mèo, nằm ngay trong bảng mèo. Dùng chung cho cả hai bản, vẽ bằng mấy mảnh ghép của bang.js (B).
// Chỉnh tới đâu thì con mèo ngoài màn hình mặc theo tới đó (lệnh maythu trong dieu-khien.js), không lưu thì nó mặc lại đồ cũ.
// Máy (xem đầu tệp bang.js) lo giúp trong H: tu tủ đồ (lớp Tu trong tumay.js) · moTep('hinh'|'do',xong([tệp…])) hộp chọn tệp · luuTep(tên,chữ,xong(được không)) hộp lưu tệp
//   nenHinh(p,W,H,x,y,w,h,cỡ) cắt ô x,y,w,h của tấm hình, thu cho cạnh dài không quá cỡ, trả về {d: PNG kiểu base64, p, W, H}
//   một tệp là {ten, hinh() trả về {p,W,H} màu RGBA cạnh dài không quá 480, chu()}; hỏng thì ném lỗi
import {KIEU,CHO,HINH_TOI_DA,MUON,THU,kiem,lamDo} from './tumay.js';
import {clamp,hop,to,net} from './do-vat.js';
import {net_} from './bieu.js';
const {min,max,round,floor,ceil,random,abs}=Math;

const BANG=['#ffffff','#f4efe4','#ffd23f','#f6893d','#e23b3b','#ff8fa3','#8e6cc3','#2f6db3','#5aa9e6','#3fb8af','#4f9e5a','#7a4b2e','#30303c'];   // mấy màu bấm nhanh
const THE=[['ao','Áo'],['hoa','Hoa văn'],['mu','Mũ'],['mat','Kính, râu'],['co','Đeo cổ'],['hinh','Hình riêng']],DANG=[['ngoi','Ngồi'],['di','Đi'],['ngu','Ngủ'],['xach','Nhấc']];
const HOA={tron:'Chấm bi',sao:'Ngôi sao',tim:'Trái tim',hoa:'Bông hoa',ca:'Con cá',xuong:'Cục xương',ngang:'Sọc ngang',doc:'Sọc dọc',caro:'Ca rô',bung:'Bụng khác màu'};
const TEN_CHO={dau:'Trên đầu',mat:'Trên mặt',nguc:'Trước ngực'},DAT={dau:{y:-118,w:150},mat:{y:-2,w:150},nguc:{y:6,w:96}},GAN={mu:[-285,350],mat:[-240,262],co:[-165,270],hoa:[-112,250]};   // GAN: [tâm, bề cao] của phần muốn nhìn gần
const PHOI=[['#ff8fa3','#fff1e0','#d9363e'],['#5aa9e6','#ffffff','#ffd23f'],['#7cc68d','#fff6d8','#e4567c'],['#f6b93b','#7a3b1d','#ffffff'],['#8e7cc3','#fbe7ff','#ffd23f'],['#e2574c','#ffe08a','#ffffff'],['#2f4858','#f6ae2d','#f26419'],['#f4efe4','#c0392b','#2f6db3'],['#3fb8af','#fff3c4','#ff6f61']];
const MOI=()=>({meodo:1,ten:'',ao:{m:'#5aa9e6',v:'#ffffff',co:'#ffd23f',tay:.6,dai:.93},hoa:{k:'ca',m:'#ffffff',r:1},mu:'',mat:'',co:'',anh:[]}),P=a=>a[random()*a.length|0],TRONG={ten:'',ao:null,hoa:null,mu:'',mat:'',co:'',anh:[]};

/* ======================== hình người dùng đưa vào ======================== */
/* tẩy nền: hình không có nền trong mà bốn góc gần cùng một màu thì tẩy màu đó, loang từ mép vào */
export function tay({p,W,H}){for(let i=3;i<p.length;i+=4)if(p[i]<250)return;const G=[0,W-1,(H-1)*W,H*W-1].map(i=>i*4),[a,b,c]=[0,1,2].map(k=>G.reduce((s,i)=>s+p[i+k],0)/4),xa=i=>(p[i]-a)**2+(p[i+1]-b)**2+(p[i+2]-c)**2;if(G.some(i=>xa(i)>1600))return;const q=[],da=new Uint8Array(W*H),them=i=>{if(!da[i]){da[i]=1;if(xa(i*4)<2116)q.push(i)}};
  for(let x=0;x<W;x++){them(x);them((H-1)*W+x)}for(let y=0;y<H;y++){them(y*W);them(y*W+W-1)}while(q.length){const i=q.pop(),x=i%W;p[i*4+3]=0;if(x)them(i-1);if(x<W-1)them(i+1);if(i>=W)them(i-W);if(i<W*(H-1))them(i+W)}}
/* đường bao quanh phần nhìn thấy, để viền trắng của mèo ôm theo hình */
export function bao({p,W,H}){const N=72,k=max(W,H)/N,w=ceil(W/k)+2,h=ceil(H/k)+2,o=(x,y)=>{if(x<1||y<1||x>w-2||y>h-2)return 0;const i=min(W-1,(x-.5)*k|0),j=min(H-1,(y-.5)*k|0);return p[(j*W+i)*4+3]>90?1:0},E=new Map(),key=(x,y)=>y*(w+1)+x,them=(a,b,c,e)=>{const K=key(a,b);(E.get(K)||E.set(K,[]).get(K)).push([c,e])};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(o(x,y)){if(!o(x,y-1))them(x,y,x+1,y);if(!o(x+1,y))them(x+1,y,x+1,y+1);if(!o(x,y+1))them(x+1,y+1,x,y+1);if(!o(x-1,y))them(x,y+1,x,y)}
  const R=[];for(const L of E.values())while(L.length){const V=[];let q=L.pop();while(q){V.push(q);const n=E.get(key(...q));q=n&&n.length?n.pop():null}let S=0;for(let i=0;i<V.length;i++){const a=V[i],b=V[(i+1)%V.length];S+=a[0]*b[1]-b[0]*a[1]}if(S>12)R.push([S,V])}   // S>0: đường ngoài; lỗ bên trong thì bỏ
  return R.sort((a,b)=>b[0]-a[0]).slice(0,6).map(([,V])=>{const n=V.length,tb=V.map((_,i)=>{let x=0,y=0;for(let j=-2;j<=2;j++){const q=V[(i+j+n)%n];x+=q[0];y+=q[1]}return[x/5,y/5]}),m=min(64,max(8,n>>1));return Array.from({length:m},(_,i)=>{const q=tb[i*n/m|0];return[+((q[0]-1)*k/W-.5).toFixed(3),+((q[1]-1)*k/H-.5).toFixed(3)]})})}
/* tẩy nền, cắt mép trống, thu nhỏ, kẻ đường bao; ti: cao chia rộng */
export function lamHinh(H,a){tay(a);const{p,W,H:C}=a;let x0=W,y0=C,x1=-1,y1=-1;for(let y=0,i=3;y<C;y++)for(let x=0;x<W;x++,i+=4)if(p[i]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y}if(x1<0)throw new Error('trong suốt hết');const w=x1-x0+1,h=y1-y0+1,q=H.nenHinh(p,W,C,x0,y0,w,h,256);return{d:q.d,vien:bao(q),ti:h/w}}

/* đặt mèo vào ô W x H: gốc toạ độ của hình mẫu ở x, y, phóng z lần */
function khung(M,p,W,H,a){if(a=='xach'){let y0=1e9,y1=-1e9;for(const q of[...p.than,...p.st.n,...p.duoi,[0,p.dau.y-190,0],[0,p.dau.y+110,0]]){y0=min(y0,q[1]-(q[2]||0));y1=max(y1,q[1]+(q[2]||0))}const z=min(H/(y1-y0+30),W/430);return{z,x:W/2,y:(H-(y1-y0+30)*z)/2+(15-y0)*z}}
  if(p.huong<.5){const z=min(H/530,W/480);return{z,x:W/2-36*z,y:H-(H-470*z)/2}}const z=min(W/620,H/430);return{z,x:W/2-30*z,y:H*.5+190*z}}

export class MayDo{
  constructor(B){this.B=B;this.H=B.H;this.o=MOI();this.goc=JSON.stringify(this.o);this.sua=null;this.the='ao';this.dang='ngoi';this.chon=-1;this.con=0;this.daMac=false;this.canMac=false;this.henMac=0}
  get M(){return this.H.M}
  get khac(){return JSON.stringify(this.o)!=this.goc}
  /* mở để may bộ mới, hay để sửa bộ id trong tủ */
  mo(id){let o=null;if(id)try{o=kiem(JSON.parse(this.H.tu.K.doc(id)),this.M)}catch{}if(id&&!o)return this.B.bao('Không mở được bộ này');this.con=this.B.i;this._bo(o||MOI(),o?id:null);this.B._toi('may')}
  _bo(o,id){this.o=o;this.sua=id;this.chon=o.anh.length-1;this.goc=JSON.stringify(o);this.doi()}
  /* vừa sửa một thứ gì đó */
  doi(){this.H.tu.thu(this.o);this.canMac=true;this.B._vl()}
  /* báo cho con mèo ngoài màn hình; kéo thanh trượt thì sửa dồn dập nên gom lại, bộ có hình thì nặng, gom thưa hơn */
  _mac(){if(!this.canMac)return;const B=this.B;if(B.T<this.henMac){B.chay=true;return}this.canMac=false;const mac=this.khac;this.henMac=B.T+(this.o.anh.length?.4:.1);if(mac||this.daMac)this.H.lam('maythu',mac?{con:this.con,o:this.o}:null);this.daMac=mac}
  /* rời tiệm: mèo mặc lại đồ cũ */
  roi(){if(this.daMac)this.H.lam('maythu',null);this.daMac=this.canMac=false;this.H.tu.quen(THU);this.o=MOI();this.goc=JSON.stringify(this.o);this.sua=null}
  /* đang may dở thì hỏi trước khi bỏ */
  hoiBo(tiep){if(!this.khac)return tiep();this.B.hoi({dau:'Bộ đang may chưa lưu',than:'Lưu vào tủ đồ luôn không?',nut:[['o','Ở lại',()=>{}],['bo','Bỏ',tiep,'nguy'],['luu','Lưu',()=>{if(this.luu(true))tiep()},'chinh']]})}
  thoat(){this.hoiBo(()=>{this.roi();this.B._toi('meo')})}

  /* ======================== tủ đồ, gửi, nhận ======================== */
  luu(o_lai){const{H,B,M}=this,o=kiem(this.o,M),s=JSON.stringify(o),cu=this.sua,K=H.tu.K;if(s.length>2e6){B.bao('Bộ đồ nặng quá, bỏ bớt một hình nhé');return false}let id;try{id=K.vanTay(s);K.ghi(id,s);if(cu&&cu!=id)K.xoa(cu,false)}catch(e){globalThis.console?.error?.(`Tiệm may: ${e}`);B.bao('Không lưu được vào tủ đồ');return false}
    this.daMac=false;H.tu.nap();H.lam('maycat',{con:this.con,id,cu});this.goc=JSON.stringify(this.o);B.bo='toi';if(!o_lai){this.roi();B._toi('meo')}B.bao(`Đã cất "${o.ten}" vào tủ, mèo mặc luôn rồi`);return true}
  xoa(){const{H,B}=this,id=this.sua;try{H.tu.K.xoa(id,true)}catch{return B.bao('Không bỏ được bộ này')}this.daMac=false;H.tu.nap();H.lam('maybo',id);this.roi();B._toi('meo');B.bao('Đã cho vào thùng rác')}
  gui(){const o=kiem(this.o,this.M),ten=o.ten.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'do-tu-may';this.H.luuTep(ten+'.meodo',JSON.stringify(o),ok=>this.B.bao(ok?'Đã lưu. Người nhận thả tệp này vào bảng mèo là được':'Không lưu được vào chỗ đó'))}
  /* tệp người dùng chọn hay thả vào bảng: một bộ đồ, hoặc mấy tấm hình */
  nhanTep(L){const B=this.B,vao=()=>{if(B.trang!='may')this.mo('')},d=L.find(t=>/\.(meodo|json)$/i.test(t.ten));
    if(d){let o=null;try{o=kiem(JSON.parse(d.chu()),this.M)}catch{}if(!o)return B.bao('Tệp này không phải bộ đồ của mèo');return this.hoiBo(()=>{vao();this._bo(o,null);this.goc='';B.bao('Ưng thì bấm "Lưu vào tủ"')})}
    vao();let hong='',nhieu=false;for(const t of L){if(this.o.anh.length>=HINH_TOI_DA){nhieu=true;break}try{const{d,vien,ti}=lamHinh(this.H,t.hinh()),cho=this.o.anh.length?'nguc':'dau',w=min(DAT[cho].w,ti>1.4?DAT[cho].w/ti*1.4:1e9);this.o.anh.push({cho,x:0,y:cho=='dau'?-52-w*ti/2:DAT[cho].y,w,h:w*ti,g:0,d,vien});this.chon=this.o.anh.length-1}catch{hong=t.ten}}
    this.the='hinh';this.doi();if(hong)B.bao(`Không dùng được hình ${hong}`);else if(nhieu)B.bao(`Mỗi bộ nhiều nhất ${HINH_TOI_DA} hình`)}
  boHinh(i){this.o.anh.splice(i,1);this.chon=this.o.anh.length-1;this.doi()}
  ngau(){const[m,v,h]=P(PHOI),MON=MUON(this.M);this.o={...this.o,ao:{m,v,co:random()<.6?h:'',tay:.4+random()*.28,dai:.86+random()*.1},hoa:random()<.88?{k:P(KIEU),m:random()<.5?v:h,r:.8+random()*.6}:null,mu:random()<.75?P(MON.mu):'',mat:random()<.4?P(MON.mat):'',co:random()<.5?P(MON.co):''};this.doi()}

  /* ======================== vẽ ======================== */
  ve(cr,x,y,w){const B=this.B,C=B.C,H_=B.H_,sua=this.sua;this._mac();
    B.nut(cr,'mayve',x,y,'Tủ đồ',()=>this.thoat(),{bieu:'lui'});const t1='Nhận bộ đồ',t2='May ngẫu nhiên',r1=round(B._rong(cr,t1,13,1)+28),r2=round(B._rong(cr,t2,13,1)+28);B.nut(cr,'maynhan',x+w-r1,y,t1,()=>this.H.moTep('do',L=>this.nhanTep(L)),{w:r1});B.nut(cr,'mayngau',x+w-r1-r2-8,y,t2,()=>this.ngau(),{w:r2});B.chu(cr,sua?'Sửa bộ đồ':'May đồ mới',x+round(B._rong(cr,'Tủ đồ',13,1))+62,y+22,{co:15,dam:1});y+=46;
    const G=14,wt=round(clamp(w*.4,228,290)),X=x+wt+G,wp=w-wt-G,hg=round(clamp(H_-46-48-156-(sua?42:0),170,300)),ht=hg+156+(sua?42:0),R=this._phai(cr,X,y,wp)-y,yt=ht+48<=H_?max(y,min(24,y+R-ht)):y;   // cột trái đứng yên khi cuộn cột phải
    this._trai(cr,x,yt,wt,ht,hg);return max(yt+ht,y+R)}
  _trai(cr,x,y,w,h,hg){const B=this.B,C=B.C,M=this.M,L=x+12,W=w-24,o=this.o;B.the(cr,x,y,w,h);const px=L,py=y+12,p=M.dang('beo',this.dang,.3),q=khung(M,p,W,hg-16,this.dang);this.z=q.z;B.vungSong=[px,py,W,hg];
    cr.save();hop(cr,px,py,W,hg,14);cr.clip();cr.newPath();cr.rectangle(px,py,W,hg);to(cr,C.tuong);if(this.dang!='xach'){cr.newPath();cr.rectangle(px,py+hg-round(hg*.2),W,round(hg*.2));to(cr,C.san)}B.meoSong(cr,B.i,px+q.x,py+8+q.y,q.z,{a:this.dang,mau:this.H.mau(this.con),ao:M.DO[THU]?THU:'',nhin:!this.dangDoi});cr.restore();
    const a=o.anh[this.chon],G=(v,a,b)=>clamp(v,a,b),dat=(X,Y)=>{a.x=G(X,-260,260);a.y=G(Y,-300,260);this.doi()};B._o({id:'mayguong',x:px,y:py,w:W,h:hg,ngoaiTab:!a,tro:a?'nam':'',...a?{nam:(x0,y0)=>{const{x,y}=a;this.dangDoi=true;return{di:(p,q)=>dat(x+(p-x0)/this.z,y+(q-y0)/this.z),tha:()=>{this.dangDoi=false}}},phim:k=>{const d={Left:[-4,0],Right:[4,0],Up:[0,-4],Down:[0,4]}[k];if(!d)return false;dat(a.x+d[0],a.y+d[1]);return true}}:{}});
    let Y=py+hg+10;const co=12.5,rc=DANG.reduce((s,q)=>s+B._rong(cr,q[1],co,1),0);B.day(cr,'maydang',L,Y,DANG,this.dang,k=>{this.dang=k;B._vl()},{pad:floor(clamp((W-6-rc)/8,4,20)),co});Y+=44;
    B.oChu(cr,'mayten',L,Y,W,o.ten,'Đặt tên cho bộ đồ',24,t=>{this.o.ten=t;this.doi()});Y+=44;B.nut(cr,'mayluu',L,Y,this.sua?'Lưu':'Lưu vào tủ',()=>this.luu(),{w:W,h:34,chinh:true,tat:!!this.sua&&!this.khac});
    if(this.sua){Y+=42;const b=(W-8)/2;B.nut(cr,'maygui',L,Y,'Gửi cho bạn',()=>this.gui(),{w:b,co:12.5});B.nut(cr,'mayxoa',L+b+8,Y,'Bỏ bộ này',()=>this.xoa(),{w:b,co:12.5,nguy:true})}}
  _phai(cr,x,y,w){const B=this.B,C=B.C,rong=co=>THE.reduce((s,q)=>s+B._rong(cr,q[1],co,1),0);let co=12.5,pad=(w-6-rong(co))/12;if(pad<5){co=11.5;pad=(w-6-rong(co))/12}B.day(cr,'maythe',x,y,THE,this.the,k=>{this.the=k;B._vl()},{pad:floor(clamp(pad,3,13)),co});y+=44;
    const k='caomay-'+this.the,h=B.R.get(k)||200,L=x+18,W=w-36;B.the(cr,x,y,w,h);const Y=this['_'+this.the](cr,L,y+18,W)+18;if(abs(Y-y-h)>.5){B.R.set(k,Y-y);B.chay=true}return Y}

  _ao(cr,x,y,w){const B=this.B,o=this.o,A=o.ao,cu=this.aoCu??=MOI().ao,D=A||cu;y=B.dong(cr,x,y-8,w,'Mặc áo','',(x,y)=>B.bat(cr,'mayao',x-46,y-12,!!A,v=>{if(v)o.ao=this.aoCu;else{this.aoCu=o.ao;o.ao=null}this.doi()}),{h:42});y=B.dong(cr,x,y,w,'Có cổ áo','',(x,y)=>B.bat(cr,'mayco',x-46,y-12,!!D.co,v=>{if(!v)this.coCu=A.co;A.co=v?this.coCu||'#ffd23f':'';this.doi()},{tat:!A}),{h:42,a:A?1:.5})+10;
    y=this._mau(cr,'mm',`Màu áo`,x,y,w,D.m,m=>{A.m=m},!A);y=this._mau(cr,'mv','Màu viền',x,y,w,D.v,m=>{A.v=m},!A);y=this._mau(cr,'mc','Màu cổ áo',x,y,w,D.co,m=>{A.co=m},!A||!A.co);y=this._keo(cr,'maytay','Tay áo',x,y,w,D.tay,v=>{A.tay=v},.3,.7,!A);return this._keo(cr,'maydai','Thân áo',x,y,w,D.dai,v=>{A.dai=v},.7,.97,!A)}
  _hoa(cr,x,y,w){const o=this.o,A=o.hoa,cu=this.hoaCu??={m:'#ffffff',r:1},D=A||cu,dat=k=>{if(A)this.hoaCu={m:A.m,r:A.r};o.hoa=k?{k,m:D.m,r:D.r}:null;this.doi()},ao=JSON.stringify(o.ao);
    y=this._luoi(cr,'hoa',x,y,w,KIEU.map(k=>[k,HOA[k],`${ao}|${D.m}`,{...TRONG,ao:o.ao,hoa:{k,m:D.m,r:1}}]),A?.k||'',dat);y=this._mau(cr,'mh','Màu hoa văn',x,y,w,D.m,m=>{A.m=m},!A);return this._keo(cr,'mayto','To nhỏ',x,y,w,D.r,v=>{A.r=v},.5,1.8,!A)}
  _mu(...L){return this._muon('mu',...L)}
  _mat(...L){return this._muon('mat',...L)}
  _co(...L){return this._muon('co',...L)}
  /* mũ, kính, đồ đeo cổ: mượn của các bộ có sẵn */
  _muon(m,cr,x,y,w){const M=this.M,L=(this.mon??=MUON(M))[m];return this._luoi(cr,m,x,y,w,L.map(k=>[k,`Của bộ ${M.DO[k].ten}`,'',{...TRONG,[m]:k}]),this.o[m],k=>{this.o[m]=this.o[m]==k?'':k;this.doi()})-14}
  /* L: [mã, tên, dấu riêng để cất hình, bộ đồ vẽ thử]; ô đầu là "Không" */
  _luoi(cr,m,x,y,w,L,nay,dat){const B=this.B,C=B.C,M=this.M,mau=this.H.mau(this.con),cot=max(3,floor((w+8)/80)),b=(w-(cot-1)*8)/cot,re=L.find(q=>B.tren==`may${m}-${q[0]}`)||L.find(q=>q[0]==nay);B.chu(cr,re?re[1]:'Không dùng',x,y+8,{co:12.5,mau:C.mo,rong:w});y+=20;
    [['','Không'],...L].forEach(([k,t,dau,o],j)=>{const X=x+(j%cot)*(b+8),Y=y+floor(j/cot)*(b+8);B._oHinh(cr,`may${m}-${k||'khong'}`,X,Y,b,b,nay==k,()=>{if(!k)return void B.chu(cr,t,X+b/2,Y+b/2+4,{co:12,can:.5,mau:C.mo});B.anh(cr,`may|${mau}|${m}|${k}|${dau}`,X+4,Y+4,b-8,b-8,(c,w,h)=>{M.DO.tam=lamDo(M,o,'tam');try{this._nho(c,w,h,mau,GAN[m])}finally{delete M.DO.tam}})},{bam:()=>dat(k)})});return y+ceil((L.length+1)/cot)*(b+8)+6}
  _nho(cr,W,H,mau,gan){const M=this.M,p=M.dang('beo','ngoi',.3),z=H/gan[1];p.mat.nx=p.dau.x=p.dau.r=0;p.duoi=p.duoi.map(()=>[0,-90,10]);cr.save();cr.translate(W/2,H/2-gan[0]*z);cr.scale(z,z);M.cairo(cr,'beo',p,{mau,do:'tam',lat:1,vien:max(2.4,1.5/z),net:max(2.6,.85/z),h:9});cr.restore()}
  /* hàng màu: mấy màu bấm nhanh, ô cuối là màu bất kỳ */
  _mau(cr,id,ten,x,y,w,nay,f,tat){const B=this.B,C=B.C,a=tat?.35:1,b=27,g=max(5,min(9,(w-b*7)/6)),cot=floor((w+g)/(b+g)),dat=m=>{if(!m)return;f(m);this.doi()},rieng=!!nay&&!BANG.includes(nay);B.chu(cr,ten,x,y+10,{dam:1,a:tat?.5:1});y+=20;
    [...BANG,'khac'].forEach((m,j)=>{const X=x+(j%cot)*(b+g)+b/2,Y=y+floor(j/cot)*(b+8)+b/2,k=`may${id}-${m=='khac'?m:m.slice(1)}`,c=!tat&&(m=='khac'?rieng:m==nay),u=B._a(k+'~',B.tren==k&&!tat?1:0),r=b/2-2+u*1.5,v=m=='khac'?rieng?nay:C.lom:m;if(B._khuat(Y-b,b*2))return void B._o({id:k,x:X-b/2,y:Y-b/2,w:b,h:b,tat});hop(cr,X-r,Y-r,r*2,r*2,r);to(cr,v,a);hop(cr,X-r,Y-r,r*2,r*2,r);net(cr,C.chu,1.2,.28*a);if(m=='khac'&&!rieng)net_(cr,'them',X,Y,C.chu,{s:.72,d:2.2,a:a*.8});if(c){hop(cr,X-r-2.5,Y-r-2.5,r*2+5,r*2+5,r+2.5);net(cr,C.vang,2.6)}
      B._o({id:k,x:X-b/2-2,y:Y-b/2-2,w:b+4,h:b+4,tat,bam:()=>m=='khac'?this.H.chonMau(nay||'#ffffff',dat):dat(m)})});return y+ceil((BANG.length+1)/cot)*(b+8)+14}
  _keo(cr,id,ten,x,y,w,v,f,a,b,tat,nhan=74){const B=this.B;B.chu(cr,ten,x,y+18,{dam:1,a:tat?.5:1});if(tat){hop(cr,x+nhan,y+11,w-nhan-12,6,3);to(cr,B.C.ke,.6)}else B.truot(cr,id,x+nhan+12,y+14,w-nhan-24,v,v=>{f(v);this.doi()},{a,b});return y+34}

  /* hình của người dùng: mỗi hình một thẻ */
  _hinh(cr,x,y,w){const B=this.B,C=B.C,L=this.o.anh,du=L.length>=HINH_TOI_DA;y=B.doan(cr,`Thêm mũ, kính, logo của riêng bạn, nhiều nhất ${HINH_TOI_DA} hình. Kéo tệp hình thả vào bảng này cũng được. Nền một màu thì được tẩy giúp.`,x,y+6,w,{co:12.5})+2;B.nut(cr,'mayhinh',x,y,'Chọn hình',()=>this.H.moTep('hinh',L=>this.nhanTep(L)),{bieu:'them',tat:du});if(L.length)B.chu(cr,'Kéo trên người mèo để dời',x+w,y+21,{co:12,mau:C.mo,can:1,rong:w-130});y+=46;
    L.forEach((a,i)=>{const h=126,k='mayh'+i,c=i==this.chon,u=B._a(k+'~',B.tren==k?1:0),s=this.M.ANH[`${THU}:${i}`];if(!B._khuat(y,h)){hop(cr,x,y,w,h,14);to(cr,C.lom);if(c||u>0){hop(cr,x+1.25,y+1.25,w-2.5,h-2.5,13);net(cr,C.vang,2.5,c?1:u*.5)}}B._o({id:k,x,y,w,h,bam:()=>{this.chon=i;B._vl()},phim:q=>q=='Delete'&&(this.boHinh(i),true)});
      if(s)B.anh(cr,`mayh|${a.d.length}|${a.d.slice(-48)}`,x+12,y+12,56,56,(c,W,H)=>{const z=min(W/s.getWidth(),H/s.getHeight());c.translate((W-s.getWidth()*z)/2,(H-s.getHeight()*z)/2);c.scale(z,z);c.setSourceSurface(s,0,0);c.paint()});
      const X=x+80,W=w-80-34,chinh=f=>v=>{this.chon=i;f(v)};this._keo(cr,k+'co','Cỡ',X,y+9,W,a.w,chinh(v=>{a.h=a.h/a.w*v;a.w=v}),20,400,false,58);this._keo(cr,k+'nghieng','Nghiêng',X,y+39,W,a.g,chinh(v=>{a.g=v}),-3.14,3.14,false,58);
      const v=B._a(k+'bo~',B.tren==k+'bo'?1:0);net_(cr,'bo',x+w-20,y+21,v?C.do:C.mo,{s:.78,d:2.2});B._o({id:k+'bo',x:x+w-34,y:y+7,w:28,h:28,bam:()=>this.boHinh(i)});
      const D=CHO.map(k=>[k,TEN_CHO[k]]),rc=D.reduce((s,q)=>s+B._rong(cr,q[1],12,1),0);B.day(cr,k+'cho',x+12,y+82,D,a.cho,q=>{const ti=a.h/a.w;this.chon=i;Object.assign(a,{cho:q,x:0,y:DAT[q].y,w:DAT[q].w,h:DAT[q].w*ti});this.doi()},{h:32,co:12,pad:floor(clamp((w-30-rc)/6,4,16))});y+=h+10});return y-(L.length?10:14)}
}
