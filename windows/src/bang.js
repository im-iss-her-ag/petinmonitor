// Bảng cài đặt: cửa sổ riêng của Mèo nhà. Ở đây chỉ nói trên từng trang có ô gì, ở đâu, đang chọn gì; src/bang.rs biến nó thành cửa sổ Windows thật.
// Toạ độ tính bằng điểm ảnh ở mức phóng 100%. Bấm ô nào thì `ma` của ô đó được gửi về nha.chon.
//   nhom khung có tên · chu dòng chữ · nut nút bấm · tron nút tròn chọn một · bat ô đánh dấu · hinh nút có hình (khoa: vẽ hình gì, xem veHinh) · anh chỉ là hình · hop danh sách thả xuống · go ô gõ chữ · mau nút chọn màu
import {MAU,TEN,TEN_DO} from './ten.js';
import {SU,MU_TEN} from './su-kien.js';
import {TINH,TRO,PHA} from './choi.js';
import {GIONG,KIEU,MAC,SAN,kiemLong} from './long.js';
const {min,max,PI,ceil,random}=Math;
export const RONG=640,CAO=548,DAY=CAO-50;   // DAY: mép trên của dải nút dưới đáy
const TRANG=[['meo','Mèo'],['do','Trang phục'],['nha','Nhà cửa'],['choi','Chơi'],['chinh','Cài đặt']],BO=[['tet','Tết'],['que','Quê mình'],['giap','Con giáp'],['dep','Đồ đẹp']];
const X0=20,X1=RONG-20;

/* mấy nút tròn trên một hàng: [mã, chữ, đang chọn, rộng] */
const hang=(x,y,L)=>L.map(([ma,t,chon,w],i)=>({l:'tron',ma,t,chon,x:x+L.slice(0,i).reduce((a,q)=>a+q[3],0),y,w:w-6,h:22,dau:!i}));
const luoi=(L,x,y,cot,w,h,g=8)=>L.map((q,i)=>({x:x+(i%cot)*(w+g),y:y+(i/cot|0)*(h+g),w,h,...q}));

const TR={
  meo(n,o,i){const L=[{l:'chu',t:'Nuôi mấy con',x:X0,y:52,w:100,h:20},...hang(X0+104,50,[1,2,3].map(k=>[`so ${k}`,`${k} con`,o.so==k,72]))];
    // mỗi con một ô; ô trống bấm vào là nuôi thêm
    L.push(...luoi([0,1,2].map(j=>j<o.so?{l:'hinh',ma:`con ${j}`,t:`${n._goi(j)}\n${n.M.DO[o.do[j]]?.ten||'Tính '+TINH[n._giong(j)].ten}`,chon:o.so>1&&j==i,khoa:`the|${n._ma(j)}|${o.do[j]}|${n._timLe(j).toFixed(1)}`}:{l:'hinh',ma:`con ${o.so}`,t:'Nuôi thêm',chon:false,khoa:'cong',mo:j>o.so}),X0,80,3,194,150,9));
    L.push({l:'chu',t:'Tên',x:X0,y:245,w:60,h:20},{l:'go',ma:'ten',v:o.ten[i],goi:TEN[o.mau[i]]||'Tên mèo nhà bạn',dai:14,lan:i,x:X0+104,y:242,w:190,h:24},{l:'chu',t:'Năm trái tim là độ thân. Vuốt ve, cho ăn, chơi cùng thì tăng dần.',nhat:true,x:X0+308,y:236,w:292,h:34},{l:'chu',t:'Màu lông',x:X0,y:292,w:90,h:20});
    L.push(...luoi([...MAU.map(k=>({l:'hinh',ma:`maucon ${k}`,t:TEN[k],chon:o.mau[i]==k,khoa:`dau|${k}`})),{l:'hinh',ma:'maucon rieng',t:'Của mình',chon:o.mau[i]=='rieng',khoa:o.long[i]?`dau|${n._tenLong[i]}`:'cong'}],X0+104,274,6,76,72,7));
    const r=o.mau[i]=='rieng'&&o.long[i]||kiemLong(SAN[o.mau[i]]||MAC),g=o.mau[i]=='rieng'?GIONG.findIndex(q=>JSON.stringify(kiemLong(q[1]))==JSON.stringify(r)):-1,Y=356;
    const mang=r.kieu=='khoang',van=r.kieu!='tron';
    L.push({l:'nhom',t:'Pha màu lông cho giống mèo nhà bạn',x:X0,y:Y,w:X1-X0,h:132},
      {l:'chu',t:'Giống con',x:X0+14,y:Y+25,w:64,h:20},{l:'hop',ma:'long giong',ds:GIONG.map(q=>q[0]),so:g,x:X0+80,y:Y+22,w:150,h:24},{l:'chu',t:'Hoa văn',x:X0+248,y:Y+25,w:54,h:20},{l:'hop',ma:'long kieu',ds:Object.values(KIEU),so:Object.keys(KIEU).indexOf(r.kieu),x:X0+304,y:Y+22,w:92,h:24},{l:'chu',t:'Tính',x:X0+414,y:Y+25,w:32,h:20},{l:'hop',ma:'long tinh',ds:MAU.map(k=>TINH[k].ten[0].toUpperCase()+TINH[k].ten.slice(1)),so:MAU.indexOf(r.tinh),x:X0+448,y:Y+22,w:138,h:24},
      ...luoi([['nen','Lông',r.nen,true],['m1',mang?'Mảng một':'Vằn',r.m1,van],['m2','Mảng hai',r.m2,mang],['mat','Mắt',r.mat,true],['mat2','Mắt kia',r.mat2||r.mat,!!r.mat2]].map(([k,t,m,co])=>({l:'mau',ma:`long ${k}`,t,mau:m,tat:!co})),X0+14,Y+58,5,109,28,7),
      ...[['nguc','Ngực trắng',r.nguc,110],['mom','Mõm trắng',r.mom,110],['tat','Chân trắng',r.tat,110],['mat2','Hai mắt hai màu',!!r.mat2,150]].map(([k,t,chon],j)=>({l:'bat',ma:`long ${k}`,t,chon,x:X0+14+j*116,y:Y+98,w:j==3?170:108,h:22})));return L},

  do(n,o,i){const B=n._bang,D=n.M.DO,L=[...hang(X0,50,[0,1,2].slice(0,o.so).map(j=>[`con ${j}`,n._goi(j),j==i,118])),{l:'anh',khoa:`to|${n._ma(i)}|${o.do[i]}`,x:X0,y:82,w:190,h:228},{l:'chu',giua:true,dam:true,t:D[o.do[i]]?.ten||'Không mặc gì',x:X0,y:314,w:190,h:22},{l:'chu',giua:true,nhat:true,t:'Mặc đồ nào, làm nghề đó: bấm "Bảo mèo làm trò" để xem.',x:X0,y:338,w:190,h:36},{l:'nut',ma:'ngau',t:'Bảo mèo làm trò',x:X0+22,y:380,w:146,h:30}];
    L.push(...hang(232,82,BO.map(([k,t])=>[`bo ${k}`,t,B.bo==k,92])),...luoi([{l:'hinh',ma:'mac',t:'Không mặc',chon:!o.do[i],khoa:`ao|${n._ma(i)}|`},...Object.keys(D).filter(k=>D[k].bo==B.bo).map(k=>({l:'hinh',ma:`mac ${k}`,t:D[k].ten,chon:o.do[i]==k,khoa:`ao|${n._ma(i)}|${k}`}))],232,112,5,71,88,8.25));
    L.push({l:'chu',t:'Mũ khi không mặc đồ',x:232,y:414,w:140,h:20},{l:'hop',ma:'mu',ds:Object.values(MU_TEN),so:Object.keys(MU_TEN).indexOf(o.mu),x:376,y:411,w:150,h:24});return L},

  nha(n,o){const the=(k,t,ma,chon)=>({l:'hinh',ma,t,chon,khoa:k?`mon|${k}`:'khong'});return[{l:'nhom',t:'Cây Tết',x:X0,y:48,w:X1-X0,h:182},...luoi([['','Không bày'],['dao','Đào'],['mai','Mai'],['quat','Quất']].map(([k,t])=>the(k,t,`cay ${k}`,o.cay==k)),X0+14,70,4,137,148,8),
      {l:'nhom',t:'Đồ Tết và đồ của mèo (bấm để bày, bấm lại để cất)',x:X0,y:240,w:X1-X0,h:152},...luoi(Object.entries(TEN_DO).map(([k,t])=>({...the(k,t,`bay ${k}`,o.bay.includes(k)),nhieu:true})),X0+14,262,5,108,118,8),
      {l:'bat',ma:'goc',t:'Quây quần ở góc cây: cả nhà xếp hàng cạnh cây rồi chơi quanh đó, không đi lung tung',chon:o.goc,x:X0,y:402,w:X1-X0,h:22},{l:'chu',nhat:true,t:'Kéo ngang món đồ trên màn hình để dời chỗ. Bấm vào cây thì lá rung, bấm vào bát là đổ thêm hạt.',x:X0,y:430,w:470,h:34},{l:'nut',ma:'choDo',t:'Về chỗ cũ',x:X1-110,y:430,w:110,h:28,tat:!Object.keys(o.doX).length}]},

  choi(n,o){const N=L=>L.map(([ma,t,x])=>({l:'nut',ma,t,...x}));return[...luoi(N([['ngau','Bảo mèo làm trò',{chinh:true}],['goi','Gọi mèo ra đây'],['ngu','Đi ngủ'],['chup','Chụp ảnh cả nhà'],['hat','Lắc hộp hạt'],['can',n._can?'Cất cần câu':'Cần câu lông vũ'],['moanh','Mở thư mục ảnh']]),X0,50,4,144,32,8),{l:'chu',nhat:true,t:'Cần câu nằm ở con trỏ: rê chuột cho mèo nhảy bắt, bấm chuột để cất.',x:X0,y:132,w:X1-X0,h:20},
      {l:'nhom',t:'Chuyện vui',x:X0,y:156,w:X1-X0,h:214},...luoi(N(SU.filter(q=>q).map(q=>[`su ${q.ma}`,q.t.replace(/ \(.*/,''),{tat:(q.it||1)>o.so}])),X0+12,178,4,138,26,5),
      {l:'nhom',t:o.so>1?'Chơi với nhau, và phá':'Phá (nuôi từ hai con thì còn chơi với nhau)',x:X0,y:378,w:X1-X0,h:88},...luoi(N([...TRO,...PHA].map(q=>[`choi ${q.ma}`,q.t,{tat:TRO.includes(q)&&o.so<2}])),X0+12,400,4,138,26,5)]},

  chinh(n,o){const L=[],dong=(y,t,D)=>L.push({l:'chu',t,x:X0+14,y:y+2,w:150,h:20},...hang(X0+170,y,D));L.push({l:'nhom',t:'Con mèo',x:X0,y:48,w:X1-X0,h:116});dong(72,'Cỡ mèo',['Nhỏ','Vừa','To'].map((t,i)=>[`co ${i}`,t,[.55,.78,1.15][i]==o.size,84]));dong(100,'Tiếng mèo',['Tắt','Nhỏ','Vừa'].map((t,i)=>[`tieng ${i}`,t,o.tieng==i,84]));
    L.push({l:'bat',ma:'vien',t:'Viền trắng quanh mèo',chon:o.rim,x:X0+14,y:130,w:300,h:22},{l:'nhom',t:'Tính tự chủ',x:X0,y:174,w:X1-X0,h:116});dong(198,'Tự có chuyện vui',[['nhieu','Thường xuyên'],['vua','Thỉnh thoảng'],['it','Ít thôi'],['tat','Tắt']].map(([k,t])=>[`chuyen ${k}`,t,o.chuyen==k,k=='tat'?60:k=='it'?76:112]));
    L.push({l:'bat',ma:'pha',t:'Cho mèo tự đi phá: đẩy đồ, cắp con trỏ chuột…',chon:o.pha,x:X0+14,y:228,w:500,h:22},{l:'bat',ma:'nhac',t:'Nhắc nghỉ mắt, nhắc ngủ, nhắc pin yếu',chon:o.nhac,x:X0+14,y:256,w:500,h:22},{l:'nhom',t:'Chương trình',x:X0,y:300,w:X1-X0,h:88},
      {l:'bat',ma:'tuchay',t:'Tự chạy khi mở máy',chon:may.tuChay(),x:X0+14,y:324,w:500,h:22},{l:'bat',ma:'hoi',t:'Hiện bảng này mỗi khi mở Mèo nhà',chon:o.hoi,x:X0+14,y:352,w:500,h:22},{l:'chu',nhat:true,t:'Đóng bảng này thì mèo vẫn ở lại. Muốn mở lại: bấm vào hình mèo ở khay đồng hồ, góc dưới bên phải màn hình.',x:X0,y:400,w:X1-X0,h:36},{l:'chu',nhat:true,t:`Mèo nhà ${may.ban||''}`,x:X0,y:462,w:300,h:20});return L}};

export function taoBang(n){const o=n._opt,B=n._bang,i=B.con=min(B.con,o.so-1),L=o.tat?[{l:'chu',giua:true,t:'Mèo đang tắt. Bấm "Bật mèo" ở dưới để gọi về.',x:X0,y:230,w:X1-X0,h:24}]:TR[B.trang](n,o,i);
  return{rong:RONG,cao:CAO,day:DAY,trang:TRANG,nay:TRANG.findIndex(q=>q[0]==B.trang),o:[...L,{l:'nut',ma:'tat',t:o.tat?'Bật mèo':'Tắt mèo',x:X0,y:DAY+10,w:96,h:30},{l:'nut',ma:'thoat',t:'Thoát hẳn',x:X0+104,y:DAY+10,w:96,h:30},{l:'nut',ma:'dong',t:'Đóng',chinh:true,x:X1-96,y:DAY+10,w:96,h:30}]}}

/* ======================== hình nhỏ trong bảng ======================== */
const son=(cr,h,a=1)=>{const n=parseInt(h.slice(1),16);cr.setSourceRGBA((n>>16)/255,(n>>8&255)/255,(n&255)/255,a)};
/* con mèo đang ngồi; mat: chỉ lấy cái đầu */
function meo(M,cr,W,H,mau,ao,mat){if(!M.MAU[mau])return;const p=M.dang('beo','ngoi',.6),z=min(H/(mat?372:ao?540:500),W/(mat?330:480));if(mat){p.mat.nx=p.dau.x=p.dau.r=0;p.duoi=p.duoi.map(()=>[0,-90,10])}cr.save();cr.translate(W/2-(mat?0:40*z),mat?(H+372*z)/2+110*z:H-10*z);cr.scale(z,z);M.cairo(cr,'beo',p,{mau,do:ao||'',lat:1,vien:max(3,1.6/z),net:max(2.6,.85/z),h:z>.4?6:9});cr.restore()}
const TIM=(cr,x,y,s)=>{cr.newPath();cr.moveTo(x,y+s);cr.curveTo(x-s*1.9,y-s*.3,x-s*.8,y-s*1.4,x,y-s*.4);cr.curveTo(x+s*.8,y-s*1.4,x+s*1.9,y-s*.3,x,y+s)};
export function veHinh(n,khoa,cr,W,H){const M=n.M,[k,a,b,c]=khoa.split('|');
  if(k=='the'){const h=H*.13;meo(M,cr,W,H-h,a,b);for(let i=0;i<5;i++){const x=W/2+(i-2)*h*1.25,y=H-h*.45,s=h*.42,u=max(0,min(1,+c-i));TIM(cr,x,y,s);son(cr,'#8a8a8a',.35);cr.fill();if(u>.02){cr.save();cr.newPath();cr.rectangle(x-s*1.2,y-s*1.6,s*2.4*u,s*3);cr.clip();TIM(cr,x,y,s);son(cr,'#f06b8c');cr.fill();cr.restore()}}}
  else if(k=='dau')meo(M,cr,W,H,a,'',true);else if(k=='ao')meo(M,cr,W,H,a,b,true);else if(k=='to')meo(M,cr,W,H,a,b);
  else if(k=='cong'||k=='khong'){const r=min(W,H)*(k=='cong'?.16:.2),x=W/2,y=H/2;cr.setLineCap(1);cr.setLineWidth(r*.24);son(cr,'#9aa0a8');cr.newPath();if(k=='cong'){cr.moveTo(x-r,y);cr.lineTo(x+r,y);cr.moveTo(x,y-r);cr.lineTo(x,y+r)}else{cr.arc(x,y,r,0,2*PI);cr.moveTo(x-r*.7,y+r*.7);cr.lineTo(x+r*.7,y-r*.7)}cr.stroke()}
  else if(k=='mon'){const L=n._lamDo(a,1),rong={neu:150,noi:190,bat:120,thung:180}[a]||L.rong*2,cao={bat:92,thung:120}[a]||L.cao,z=min(H/cao,W/rong)*.96,T=i=>{const{cha,goc:[x,y]}=L.lop[i],t=L.tt[i];if(cha>=0)T(cha);cr.translate(t.x+x,t.y+y);cr.rotate(t.g);cr.scale(t.kx,t.ky);cr.translate(-x,-y)};
    cr.translate(W/2-({neu:36,noi:-18}[a]||0)*z,H-(H-cao*z)/2-4*z);cr.scale(z,z);L.lop.forEach((q,i)=>{if(!q.ve||L.tt[i].an)return;cr.save();T(i);q.ve(cr,L.tt[i]);cr.restore()})}}

/* ---------- chụp ảnh khoe: cả nhà ngồi cạnh nhau, nền trong suốt, viền dày như nhãn dán ---------- */
export function anhKhoe(n){const M=n.M,o=n._opt,so=o.so,z=.9,RO=430,CAO=640,D=['ngoi','xoa','bep','ngoi','xoa','ngap'].sort(()=>random()-.5),coTen=o.ten.slice(0,so).some(t=>t),be=D.slice(0,so).map(k=>k=='bep'?610:RO),tam=be.map((b,i)=>200+be.slice(0,i).reduce((a,b)=>a+b,0)+b/2);
  return may.chupAnh(ceil((be.reduce((a,b)=>a+b,0)+400)*z),ceil((CAO+(coTen?64:0))*z),c=>{for(let i=0;i<so;i++){const k=D[i],p=M.dang('beo',k,k=='ngap'?1.1:.35),x=(tam[i]-(k=='bep'?-60:20))*z,lat=k!='ngap'&&i==so-1&&so>1?-1:1;p.dau.r+=(random()-.5)*.14;if(k!='xoa')p.mat={...p.mat,mo:max(p.mat.mo,k=='ngap'?0:.95),nx:.12,ny:.05};c.save();c.translate(k=='bep'&&lat<0?x-120*z:x,(CAO-26)*z);c.scale(z*lat,z);M.cairo(c,'beo',p,{mau:n._ma(i),do:o.do[i],lat,vien:9,net:3.2,h:6});c.restore();
    const t=o.ten[i];if(t){c.setFontSize(32*z);const w=c.textExtents(t).width+44*z,cx=tam[i]*z,y=(CAO+28)*z,r=27*z;c.newPath();c.arc(cx+w/2-r,y,r,-PI/2,PI/2);c.arc(cx-w/2+r,y,r,PI/2,PI*1.5);c.closePath();c.setSourceRGB(1,1,1);c.fill();c.setSourceRGB(.16,.17,.19);c.moveTo(cx-w/2+22*z,y+12*z);c.showText(t)}}})}
