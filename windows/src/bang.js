// Bảng mèo: cửa sổ điều khiển của Mèo nhà. Ở đây chỉ nói trên từng trang có ô gì, ở đâu, đang chọn gì; src/bang.rs biến nó thành cửa sổ Windows thật.
// Cùng bảy trang, cùng tên gọi với bảng mèo của bản Ubuntu (bang-meo.js). Toạ độ tính bằng điểm ảnh ở mức phóng 100%. Bấm ô nào thì `ma` của ô đó được gửi về nha.chon.
//   nhom khung có tên · chu dòng chữ · nut nút bấm · tron nút tròn chọn một · bat ô đánh dấu · hinh nút có hình (khoa: vẽ hình gì, xem veHinh) · muc một dòng trong danh sách bên trái (phu: chữ mờ bên phải) · anh chỉ là hình · hop danh sách thả xuống · go ô gõ chữ · mau nút chọn màu
import {TINH} from './choi.js';
import {GIONG,KIEU,MAC,SAN,kiemLong} from './long.js';
import {NHOM,NEP,NHIP,trongNhom,tro,tenTro,thieu,coNut,demNhom,nhipCua,duocLam,cachDay} from './danh-muc.js';
import {NGHI_SAU,PHIEN,MUC_DEN,dai,conLai,tenViec,kiemGio} from './gio-giac.js';
import {MAU,TEN,TEN_CAY,TEN_DO,TEN_CO,TEN_TIENG,TEN_MU,TINH_TA,BO,CO,timLe,giong,goi,doCua,chon as lenh} from './dieu-khien.js';
import {veMeoNho,veMon,veTim,veTuan,bayNgay} from './ve-nho.js';
const {min,max,PI,ceil,random}=Math;
export const RONG=780,CAO=620,DAY=CAO-50;   // DAY: mép trên của dải nút dưới đáy
export const TRANG=[['tong','Tổng quan'],['meo','Mèo'],['do','Trang phục'],['tro','Trò của mèo'],['nha','Nhà cửa'],['gio','Giờ giấc'],['chinh','Cài đặt']];
const X0=20,X1=RONG-20,W=X1-X0,SAU=[5,10,15,30,60,120],TOI_DA=8;

/* mấy nút tròn trên một hàng: [mã, chữ, đang chọn, rộng] */
const hang=(x,y,L)=>L.map(([ma,t,chon,w],i)=>({l:'tron',ma,t,chon,x:x+L.slice(0,i).reduce((a,q)=>a+q[3],0),y,w:w-6,h:22,dau:!i}));
const luoi=(L,x,y,cot,w,h,g=8)=>L.map((q,i)=>({x:x+(i%cot)*(w+g),y:y+(i/cot|0)*(h+g),w,h,...q}));
const chu=(t,x,y,w,h=20,o)=>({l:'chu',t,x,y,w,h,...o}),mo=(t,x,y,w,h=20,o)=>chu(t,x,y,w,h,{nhat:true,...o}),nut=(ma,t,x,y,w,h=28,o)=>({l:'nut',ma,t,x,y,w,h,...o}),nhom=(t,x,y,w,h)=>({l:'nhom',t,x,y,w,h}),bat=(ma,t,chon,x,y,w,o)=>({l:'bat',ma,t,chon:!!chon,x,y,w,h:22,...o});
const tu=(o,ma)=>duocLam({...o,goc:false},ma);   // công tắc của một trò, không tính chuyện đang quây quần
const conMeo=(n,o,i,y)=>hang(X0,y,[0,1,2].slice(0,o.so).map(j=>[`con ${j}`,goi(o,j),j==i,124]));

const TR={
  tong(n,o,i,s){const g=s.gio,L=luoi([0,1,2].map(j=>j<o.so?{l:'hinh',ma:`xem ${j}`,t:`${goi(o,j)}\n${s.dang[j]||'…'}`,chon:false,khoa:`the|${n._ma(j)}|${doCua(n,j)}|${timLe(o,j).toFixed(1)}`}:{l:'hinh',ma:`so ${j+1}`,t:'Nuôi thêm',chon:false,khoa:'cong',mo:j>o.so}),X0,50,3,240,152,10);
    L.push(nhom('Nếp sống: mèo được tự làm gì khi không ai gọi',X0,210,W,98),...NEP.map(([k,t],j)=>({l:'tron',ma:`nep ${k}`,t,chon:o.nep==k,x:X0+14,y:230+j*24,w:186,h:22,dau:!j})),...NEP.map(([k,t,d],j)=>mo(d,X0+206,233+j*24,W-220,18)));
    L.push(nhom('Làm ngay',X0,316,W,62),...luoi([['ngau','Bảo mèo làm trò',{chinh:true}],['goi','Gọi ra đây'],['ngu','Đi ngủ'],['hat','Lắc hộp hạt'],['can',s.can?'Cất cần câu':'Cần câu lông vũ'],['chup','Chụp ảnh cả nhà']].map(([ma,t,x])=>({l:'nut',ma,t,...x})),X0+12,338,6,112.6,30,8));
    L.push(nhom('Hôm nay',X0,386,210,176));[['Ngồi máy',dai(g.hom)],['Liền một mạch tới giờ',dai(g.lam)],['Đứng dậy nghỉ',`${g.lan} lần`]].forEach(([t,v],j)=>L.push(mo(t,X0+14,408+j*50,182,18),chu(v,X0+14,426+j*50,182,20,{dam:true})));
    const x=X0+222,w=W-222;L.push(nhom('Vừa làm gì',x,386,w,176));if(!s.so.length)L.push(mo('Chưa có gì. Bấm "Bảo mèo làm trò" để xem thử.',x+14,412,w-28));
    s.so.slice(0,5).forEach((q,j)=>{const y=408+j*30,t=tro(q.ma),D=q.con.filter(j=>j<o.so),ai=D.length==1?goi(o,D[0]):!D.length?'':D.length==o.so?'cả nhà':`${D.length} con`;L.push(chu(tenTro(q.ma),x+14,y+3,140),mo([ai,q.goi?'bạn gọi':'tự bày',cachDay(q.luc)].filter(s=>s).join(', '),x+158,y+3,w-158-96));if(t&&!t.tu)L.push(nut(`thu ${q.ma}`,'Xem lại',x+w-86,y,74,25))});return L},

  meo(n,o,i){const L=[chu('Nuôi mấy con',X0,52,100),...hang(X0+104,50,[1,2,3].map(k=>[`so ${k}`,`${k} con`,o.so==k,72])),mo('Từ hai con thì mèo chơi với nhau.',X0+330,52,W-330)];
    // mỗi con một ô; ô trống bấm vào là nuôi thêm
    L.push(...luoi([0,1,2].map(j=>j<o.so?{l:'hinh',ma:`con ${j}`,t:`${goi(o,j)}\n${n.M.DO[o.do[j]]?.ten||'Tính '+TINH[giong(o,j)].ten}`,chon:o.so>1&&j==i,khoa:`the|${n._ma(j)}|${o.do[j]}|${timLe(o,j).toFixed(1)}`}:{l:'hinh',ma:`con ${o.so}`,t:'Nuôi thêm',chon:false,khoa:'cong',mo:j>o.so}),X0,80,3,240,152,10));
    const T=giong(o,i);L.push(chu('Tên',X0,247,60),{l:'go',ma:'ten',v:o.ten[i],goi:TEN[o.mau[i]]||'Tên mèo nhà bạn',dai:14,lan:i,x:X0+104,y:244,w:190,h:24},chu(`Tính ${TINH[T].ten}`,X0+314,240,W-314,18,{dam:true}),mo(TINH_TA[T],X0+314,258,W-314,18));
    L.push(chu('Màu lông',X0,300,90));L.push(...luoi([...MAU.map(k=>({l:'hinh',ma:`maucon ${k}`,t:TEN[k],chon:o.mau[i]==k,khoa:`dau|${k}`})),{l:'hinh',ma:'maucon rieng',t:'Của mình',chon:o.mau[i]=='rieng',khoa:o.long[i]?`dau|${n._tenLong[i]}`:'cong'}],X0+104,284,6,99,80,8.4));
    const r=o.mau[i]=='rieng'&&o.long[i]||kiemLong(SAN[o.mau[i]]||MAC),g=o.mau[i]=='rieng'?GIONG.findIndex(q=>JSON.stringify(kiemLong(q[1]))==JSON.stringify(r)):-1,Y=376,mang=r.kieu=='khoang',van=r.kieu!='tron';
    L.push(nhom('Pha màu lông cho giống mèo nhà bạn',X0,Y,W,138),
      chu('Giống con',X0+14,Y+27,66),{l:'hop',ma:'long giong',ds:GIONG.map(q=>q[0]),so:g,x:X0+84,y:Y+24,w:180,h:24},chu('Hoa văn',X0+292,Y+27,56),{l:'hop',ma:'long kieu',ds:Object.values(KIEU),so:Object.keys(KIEU).indexOf(r.kieu),x:X0+350,y:Y+24,w:120,h:24},chu('Tính',X0+500,Y+27,34),{l:'hop',ma:'long tinh',ds:MAU.map(k=>TINH[k].ten[0].toUpperCase()+TINH[k].ten.slice(1)),so:MAU.indexOf(r.tinh),x:X0+536,y:Y+24,w:190,h:24},
      ...luoi([['nen','Lông',r.nen,true],['m1',mang?'Mảng một':'Vằn',r.m1,van],['m2','Mảng hai',r.m2,mang],['mat','Mắt',r.mat,true],['mat2','Mắt kia',r.mat2||r.mat,!!r.mat2]].map(([k,t,m,co])=>({l:'mau',ma:`long ${k}`,t,mau:m,tat:!co})),X0+14,Y+62,5,136,28,8),
      ...[['nguc','Ngực trắng',r.nguc],['mom','Mõm trắng',r.mom],['tat','Chân trắng',r.tat],['mat2','Hai mắt hai màu',!!r.mat2]].map(([k,t,c],j)=>bat(`long ${k}`,t,c,X0+14+j*144,Y+104,j==3?190:136)));
    L.push(mo('Năm trái tim là độ thân. Vuốt ve, cho ăn, chơi cùng thì tăng dần, khoảng một tuần là đủ, và không bao giờ giảm.',X0,528,W,34));return L},

  do(n,o,i){const B=n._bang,D=n.M.DO,d=o.do[i],q=trongNhom('nghe').find(q=>q.do.some(L=>L.includes(d))&&q.it<=o.so),L=[...conMeo(n,o,i,50),{l:'anh',khoa:`to|${n._ma(i)}|${d}`,x:X0,y:82,w:210,h:236},chu(D[d]?.ten||'Không mặc gì',X0,324,210,22,{giua:true,dam:true}),mo(q?`${q.t}: ${q.mt}`:d?'Bộ này không có nghề riêng. Đứng gần con khác thì có khi có chuyện.':'Mặc đồ nào, làm nghề đó. Chọn một bộ ở bên phải.',X0,348,210,68,{giua:true})];
    if(q)L.push(nut(`thu ${q.ma}`,'Xem mèo làm nghề này',X0+20,422,170,30));const x=252;
    L.push(...hang(x,82,BO.map(([k,t])=>[`bo ${k}`,t,B.bo==k,104])),...luoi([{l:'hinh',ma:'mac',t:'Không mặc',chon:!d,khoa:`ao|${n._ma(i)}|`},...Object.keys(D).filter(k=>D[k].bo==B.bo).map(k=>({l:'hinh',ma:`mac ${k}`,t:D[k].ten,chon:d==k,khoa:`ao|${n._ma(i)}|${k}`}))],x,112,6,78,92,8));
    L.push(chu('Mũ khi không mặc đồ',x,532,140),{l:'hop',ma:'mu',ds:Object.values(TEN_MU),so:Object.keys(TEN_MU).indexOf(o.mu),x:x+146,y:529,w:150,h:24});return L},

  tro(n,o,i,s){const B=n._bang,tenDo=k=>n.M.DO[k]?.ten||k,L=[chu('Nếp sống',X0,52,84),...hang(X0+88,50,NEP.map(([k,t])=>[`nep ${k}`,t,o.nep==k,164])),chu('Tự bày trò',X0,78,84),...hang(X0+88,76,NHIP.map(([k,t])=>[`nhip ${k}`,t,nhipCua(o)==k,k=='tat'?120:106])),mo(NEP.find(q=>q[0]==o.nep)[2],X0+584,50,W-584,50)];
    // bên trái chọn nhóm, bên phải từng trò của nhóm đó
    NHOM.forEach(([k,t],j)=>{const[a,b]=demNhom(o,k);L.push({l:'muc',ma:`nhom ${k}`,t,phu:b?a==b?`${b}`:`${a}/${b}`:'',chon:B.nhom==k,x:X0,y:112+j*50,w:196,h:44})});
    const x=X0+212,w=W-212,[k,t,ta]=NHOM.find(q=>q[0]==B.nhom),D=trongNhom(k),[a,b]=demNhom(o,k),moi=D.length>8?7:8,so=ceil(D.length/moi),to=B.to=min(B.to,so-1);
    L.push(chu(t,x,112,w-110,20,{dam:true}),mo(ta,x,131,w-110,18));if(b)L.push(nut(`btnhom ${k}`,a?'Tắt cả nhóm':'Bật cả nhóm',x+w-102,114,102,26));
    D.slice(to*moi,(to+1)*moi).forEach((q,j)=>{const y=156+j*50,c=thieu(q,o,tenDo);L.push(coNut(q)?bat(`bt ${q.ma}`,q.t,tu(o,q.ma),x,y,170,{h:18}):chu(q.t,x+17,y+1,153,17));if(c||!coNut(q))L.push(mo(c?c.t:'Chỉ khi gọi',x+174,y+1,w-174-66,17));L.push(mo(q.mt,x+17,y+18,w-17-66,32));if(!q.tu)L.push(nut(`thu ${q.ma}`,'Thử',x+w-56,y+6,56,28,{tat:c?.k=='con'}))});
    if(so>1)L.push(nut('to -1','Trước',x,528,80,28,{tat:!to}),mo(`Trang ${to+1} trên ${so}`,x+92,533,110,20,{giua:true}),nut('to 1','Sau',x+214,528,80,28,{tat:to>=so-1}),mo('Thiếu đồ thì lúc thử mèo mượn tạm.',x+306,533,w-306));return L},

  nha(n,o){const the=(k,t,ma,chon)=>({l:'hinh',ma,t,chon,khoa:k?`mon|${k}`:'khong'});return[nhom('Đồ của mèo: có bát thì mèo ra ăn, xin ăn; có thùng thì mèo chui vào',X0,48,W,152),...luoi(['bat','thung'].map(k=>the(k,TEN_DO[k],`bay ${k}`,o.bay.includes(k))),X0+14,70,4,172,120,8),
      nhom('Cây Tết: mèo vỗ cành, trèo ngọn, rút trộm lì xì',X0,206,W,152),...luoi([['','Không bày'],...Object.entries(TEN_CAY)].map(([k,t])=>the(k,t,`cay ${k}`,o.cay==k)),X0+14,228,4,172,120,8),
      nhom('Đồ Tết',X0,364,W,132),...luoi(['noi','neu','doi'].map(k=>the(k,TEN_DO[k],`bay ${k}`,o.bay.includes(k))),X0+14,386,4,172,100,8),
      bat('goc','Quây quần ở góc cây: cả nhà xếp hàng cạnh cây rồi chơi quanh đó, không đi lung tung, không phá',o.goc,X0,504,W),mo('Kéo ngang món đồ trên màn hình để dời chỗ. Bấm vào cây thì lá rung, bấm vào bát là đổ thêm hạt.',X0,535,W-120),nut('choDo','Về chỗ cũ',X1-110,530,110,28,{tat:!Object.keys(o.doX).length})]},

  gio(n,o,i,s){const g=s.gio,B=n._bang,w=362,a=X0,b=X1-w,gd=Array.from({length:24},(_,i)=>`${i} giờ`),L=[nhom('Bạn ngồi máy bao lâu',a,48,w,244)];
    [['Hôm nay',dai(g.hom)],['Liền một mạch tới giờ',dai(g.lam)],['Mạch dài nhất',dai(g.dai)],['Phiên tập trung',`${g.tt} phiên`]].forEach(([t,v],j)=>{const x=a+14+j%2*172,y=68+(j>>1)*38;L.push(mo(t,x,y,164,17),chu(v,x,y+16,164,19,{dam:true}))});
    L.push({l:'anh',khoa:`tuan|${g.ngay}|${g.hom/60|0}`,x:a+12,y:148,w:w-24,h:118},mo('Rời máy 5 phút là tính lại. Số liệu chỉ nằm trên máy này.',a+14,268,w-28,18));
    const c=g.con>0;L.push(nhom('Phiên tập trung',a,300,w,92),mo(c?`Còn ${conLai(g.con)}. Mèo nằm yên ở góc, hết giờ mèo giơ bảng báo.`:'Cả nhà về góc nằm yên, không bày trò, không nhắc gì. Hết giờ mèo báo.',a+14,320,w-28,32),...c?[nut('tt 0','Thôi, không tập trung nữa',a+14,356,190)]:PHIEN.map((p,j)=>nut(`tt ${p}`,`${p} phút`,a+14+j*96,356,88)));
    L.push(nhom('Mèo nhắc',a,400,w,162),bat('bt nghi','Rủ nghỉ tay khi ngồi liền',tu(o,'nghi'),a+14,421,176),{l:'hop',ma:'nghiSau',ds:NGHI_SAU.map(p=>`${p} phút`),so:NGHI_SAU.indexOf(o.nghiSau),x:a+194,y:420,w:90,h:24,tat:!tu(o,'nghi')},nut('thu nghi','Thử',a+w-62,419,50,26));
    [['sang','Chào buổi sáng'],['doian','Đòi ăn trưa'],['khuya','Khuya thì nhắc đi ngủ'],['pin','Báo pin yếu'],['cuoituan','Chiều thứ sáu báo hết tuần']].forEach(([k,t],j)=>L.push(bat(`bt ${k}`,t,tu(o,k),a+14+(j%2)*168,452+(j>>1)*26,j%2?166:j==4?220:164)));
    // nhắc việc: tối đa tám dòng, thêm ở dưới
    const V=o.viec,day=V.length>=TOI_DA,hen=B.khi>=SAU.length;L.push(nhom('Nhắc việc',b,48,w,318));if(!V.length)L.push(mo('Chưa có gì. Tới giờ thì mèo giơ bảng có lời nhắc, máy cũng hiện thông báo.',b+14,72,w-28,34));
    V.forEach((q,j)=>{const y=68+j*27;L.push(chu(tenViec(q),b+14,y+4,176),mo(q.g?`${q.g} mỗi ngày`:`còn ${conLai(q.luc-Date.now())}`,b+194,y+4,100),nut(`boviec ${j}`,'Bỏ',b+w-60,y,48,24))});
    L.push({l:'go',ma:'loi',v:B.loi,goi:'Nhắc gì, ví dụ: uống thuốc',dai:42,lan:B.lan,x:b+14,y:294,w:w-28,h:24,tat:day},{l:'hop',ma:'khi',ds:[...SAU.map(p=>p<60?`${p} phút nữa`:`${p/60} giờ nữa`),'Mỗi ngày lúc'],so:B.khi,x:b+14,y:326,w:126,h:24,tat:day});if(hen)L.push({l:'go',ma:'gioViec',v:B.gioViec,goi:'8:30',dai:5,lan:B.lan,x:b+148,y:326,w:64,h:24,tat:day});
    L.push(nut('themviec','Thêm lời nhắc',b+w-128,324,114,28,{tat:day||hen&&!kiemGio(B.gioViec)}));
    const co=g.coDen,D=tu(o,'den');L.push(nhom('Đèn vàng buổi tối',b,374,w,188),mo(co?'Tối thì mèo kéo dây đèn, màn hình ngả vàng cho đỡ mỏi mắt.':'Chưa dùng được: máy không cho, hoặc đang bật lọc màu.',b+14,394,w-28,18),bat('bt den','Tối thì tự kéo đèn',D,b+14,416,170,{tat:!co}),nut('den',g.den?'Tắt đèn':'Bật ngay',b+w-142,413,78,26,{tat:!co}),nut('thu den','Thử',b+w-60,413,48,26,{tat:!co}));
    L.push(chu('Kéo đèn lúc',b+14,450,72),{l:'hop',ma:'denTu',ds:gd,so:o.denTu,x:b+90,y:447,w:78,h:24,tat:!co||!D},chu('Tắt lúc',b+192,450,48),{l:'hop',ma:'denDen',ds:gd,so:o.denDen,x:b+244,y:447,w:78,h:24,tat:!co},chu('Vàng tới đâu',b+14,482,80),...hang(b+98,480,MUC_DEN.map((q,j)=>[`denMuc ${j}`,q[0],o.denMuc==j,72])).map(q=>({...q,tat:!co})),mo('Đang dùng Ánh sáng đêm của Windows thì chỉ nên để một trong hai.',b+14,508,w-28,34));return L},

  chinh(n,o){const L=[],dong=(y,t,D)=>L.push(chu(t,X0+14,y+2,150),...hang(X0+170,y,D));L.push(nhom('Con mèo',X0,48,W,140));dong(72,'Cỡ mèo',TEN_CO.map((t,i)=>[`co ${i}`,t,CO[i]==o.size,84]));dong(100,'Tiếng mèo',TEN_TIENG.map((t,i)=>[`tieng ${i}`,t,o.tieng==i,84]));L.push(mo('Mèo tự im khi bạn họp hoặc xem toàn màn hình.',X0+430,102,W-444),bat('vien','Viền trắng quanh mèo, dễ thấy mèo trên nền tối',o.rim,X0+14,132,500),nut('moanh','Mở thư mục ảnh mèo',X0+14,156,160,26),
      nhom('Chương trình',X0,198,W,90),bat('tuchay','Tự chạy khi mở máy',may.tuChay(),X0+14,222,500),bat('hoi','Hiện bảng này mỗi khi mở Mèo nhà',o.hoi,X0+14,250,500),
      nhom('Mèo báo khi chạy xong một lệnh lâu',X0,298,W,80),mo('Thêm vào sau lệnh, mèo sẽ giơ bảng có dòng chữ đó. Ví dụ trong Command Prompt:',X0+14,320,W-28,18),chu('npm run build & meo-nha.exe nhac "Build xong"',X0+14,344,W-28,20,{dam:true}),
      mo('Đóng bảng này thì mèo vẫn ở lại. Muốn mở lại: bấm vào hình mèo ở khay đồng hồ, góc dưới bên phải màn hình.',X0,392,W,20),mo(`Mèo nhà ${may.ban||''}`,X0,536,300));return L}};

/* n: nhà mèo; s: tình hình, xem trangThai trong dieu-khien.js */
export function taoBang(n,s){const o=n._opt,B=n._bang,i=B.con=min(B.con,o.so-1),L=o.tat?[chu('Mèo đang tắt. Bấm "Bật mèo" ở dưới để gọi về.',X0,240,W,24,{giua:true})]:TR[B.trang](n,o,i,s);
  return{rong:RONG,cao:CAO,day:DAY,trang:TRANG,nay:TRANG.findIndex(q=>q[0]==B.trang),o:[...L,nut('tat',o.tat?'Bật mèo':'Tắt mèo',X0,DAY+10,96,30),nut('thoat','Thoát hẳn',X0+104,DAY+10,96,30),nut('dong','Đóng',X1-96,DAY+10,96,30,{chinh:true})]}}
/* lệnh chỉ có ở cái bảng này. Trả về true là đã làm xong, còn lại để bộ lệnh chung lo */
export function lenhBang(n,ma,v){const[k,a]=ma.split(' '),o=n._opt,B=n._bang,theoDo=()=>{const b=n.M.DO[o.do[B.con]]?.bo;if(b)B.bo=b};
  switch(k){case'trang':if(TR[a]){B.trang=a;if(a=='do')theoDo()}return true;case'bo':B.bo=a;return true;case'nhom':if(NHOM.some(q=>q[0]==a)){B.nhom=a;B.to=0}return true;
    case'to':{if(B.trang=='tro'){const L=trongNhom(B.nhom).length;B.to=max(0,min(ceil(L/(L>8?7:8))-1,B.to+ +a))}return true}
    case'xem':B.trang='meo';lenh(n,`con ${a}`);return true;case'con':lenh(n,ma);theoDo();return true;
    case'loi':B.loi=String(v??'');return true;case'gioViec':B.gioViec=String(v??'');return true;case'khi':B.khi=+v||0;return true;
    case'themviec':{const L=o.viec.length;if(B.khi<SAU.length)lenh(n,`hen ${SAU[B.khi]}`,B.loi);else lenh(n,'viec',{t:B.loi,g:B.gioViec});if(o.viec.length>L){B.loi=B.gioViec='';B.lan++}return true}
    case'nghiSau':lenh(n,`nghiSau ${v==null?a:NGHI_SAU[v]}`);return true}
  return false}

/* ======================== hình nhỏ trong bảng ======================== */
const mauChu=(cr,h,a=1)=>{const n=parseInt(h.slice(1),16);cr.setSourceRGBA((n>>16)/255,(n>>8&255)/255,(n&255)/255,a)};
export function veHinh(n,khoa,cr,W,H){const M=n.M,[k,a,b,c]=khoa.split('|');
  if(k=='the'){const h=H*.13;veMeoNho(M,cr,W,H-h,a,b);veTim(cr,W/2,H-h*.45,h,+c)}
  else if(k=='dau')veMeoNho(M,cr,W,H,a,'',{mat:true});else if(k=='ao')veMeoNho(M,cr,W,H,a,b,{mat:true});else if(k=='to')veMeoNho(M,cr,W,H,a,b);else if(k=='mon')veMon(cr,W,H,a);
  else if(k=='tuan'){const z=H/118;cr.scale(z,z);veTuan(cr,W/z,118,bayNgay(n.gg.tom()),'#8a929c',(cr,s,x,y,co,mo)=>{cr.setFontSize(co);mauChu(cr,mo?'#6b6b6b':'#1a1a1a');cr.moveTo(x-cr.textExtents(s).width/2,y);cr.showText(s)})}
  else if(k=='cong'||k=='khong'){const r=min(W,H)*(k=='cong'?.16:.2),x=W/2,y=H/2;cr.setLineCap(1);cr.setLineWidth(r*.24);mauChu(cr,'#9aa0a8');cr.newPath();if(k=='cong'){cr.moveTo(x-r,y);cr.lineTo(x+r,y);cr.moveTo(x,y-r);cr.lineTo(x,y+r)}else{cr.arc(x,y,r,0,2*PI);cr.moveTo(x-r*.7,y+r*.7);cr.lineTo(x+r*.7,y-r*.7)}cr.stroke()}}

/* ---------- chụp ảnh khoe: cả nhà ngồi cạnh nhau, nền trong suốt, viền dày như nhãn dán ---------- */
export function anhKhoe(n){const M=n.M,o=n._opt,so=o.so,z=.9,RO=430,CAO=640,D=['ngoi','xoa','bep','ngoi','xoa','ngap'].sort(()=>random()-.5),coTen=o.ten.slice(0,so).some(t=>t),be=D.slice(0,so).map(k=>k=='bep'?610:RO),tam=be.map((b,i)=>200+be.slice(0,i).reduce((a,b)=>a+b,0)+b/2);
  return may.chupAnh(ceil((be.reduce((a,b)=>a+b,0)+400)*z),ceil((CAO+(coTen?64:0))*z),c=>{for(let i=0;i<so;i++){const k=D[i],p=M.dang('beo',k,k=='ngap'?1.1:.35),x=(tam[i]-(k=='bep'?-60:20))*z,lat=k!='ngap'&&i==so-1&&so>1?-1:1;p.dau.r+=(random()-.5)*.14;if(k!='xoa')p.mat={...p.mat,mo:max(p.mat.mo,k=='ngap'?0:.95),nx:.12,ny:.05};c.save();c.translate(k=='bep'&&lat<0?x-120*z:x,(CAO-26)*z);c.scale(z*lat,z);M.cairo(c,'beo',p,{mau:n._ma(i),do:o.do[i],lat,vien:9,net:3.2,h:6});c.restore();
    const t=o.ten[i];if(t){c.setFontSize(32*z);const w=c.textExtents(t).width+44*z,cx=tam[i]*z,y=(CAO+28)*z,r=27*z;c.newPath();c.arc(cx+w/2-r,y,r,-PI/2,PI/2);c.arc(cx-w/2+r,y,r,PI/2,PI*1.5);c.closePath();c.setSourceRGB(1,1,1);c.fill();c.setSourceRGB(.16,.17,.19);c.moveTo(cx-w/2+22*z,y+12*z);c.showText(t)}}})}
