// Lõi điều khiển: một bộ lệnh dùng chung cho menu, bảng mèo và lệnh ngoài, ở cả hai bản. Không biết gì về GNOME hay Windows.
// Nhà mèo n (chinh.js bên Ubuntu, nha.js bên Windows) phải có: _opt, meo, bay, sk, gg, so_, M (hình vẽ), _cay() cây đang bày;
//   _tu tủ đồ tự may (xem tumay.js) · _save() _du() đủ số mèo · _mac() _trong(het) bày đồ · _veGoc() _wake() _cham() chủ vừa đụng · _napLong(i) _keuLen(i) · loa · hat() can() chup() tat(v)
import {tro,NHAC,NHIP,muonDo,muonMon,thieu,xepUu,docNep,duocLam,thua,dangLam} from './danh-muc.js';
import {docGio,NGHI_SAU,MUC_DEN,thuGio,dangTapTrung} from './gio-giac.js';
import {kiemLong,kiemTen,GIONG,KIEU,SAN,MAC} from './long.js';
import {TINH} from './choi.js';
import {THU} from './tumay.js';

/* ======================== lựa chọn ======================== */
export const MAU=['den','trang','tamthe','muop','xam'],DAU=['den','trang','tamthe'],LOAI_CAY=['dao','mai','quat'],DO_BAY=['bat','thung','noi','neu','doi'];   // màu lông, màu lúc đầu của ba con, đồ bày được
export const CO_MIN=.4,CO_MAX=1.3;   // mèo bé nhất, to nhất; .55 là nhỏ, .78 là vừa, 1.15 là to
export const TEN={den:'Đen',trang:'Trắng',tamthe:'Tam thể',muop:'Mướp',xam:'Xám tro'},TEN_CAY={dao:'Đào',mai:'Mai',quat:'Quất'},TEN_DO={bat:'Bát ăn',thung:'Thùng các-tông',noi:'Nồi bánh chưng',neu:'Cây nêu',doi:'Câu đối'};
export const TEN_MU={mua:'Theo mùa lễ',khong:'Không đội',nonLa:'Nón lá',muLen:'Mũ len',vuongMien:'Vương miện',kinh:'Kính râm',taiNghe:'Tai nghe'},BO=[['tet','Tết'],['que','Quê mình'],['giap','Con giáp'],['dep','Đồ đẹp']];
const TINH_DAU=['quan','nghich','luoi'],TINH_CU={den:'lon',trang:'quan',tamthe:'lon',muop:'nghich',xam:'luoi'};   // bản cũ mỗi màu lông một tính
export const MOC=[6,22,42,66,100];   // độ thân (0..100) bao nhiêu thì thêm một trái tim
const chua=v=>typeof v=='number'&&v>=0&&v<=100?v:0,co_=v=>typeof v=='number'&&v>=CO_MIN&&v<=CO_MAX;
export const GOC=()=>({size:.78,co:[.78,.78,.78],tinh:[...TINH_DAU],rim:true,tieng:1,so:1,mau:[...DAU],do:['','',''],ten:['','',''],long:[null,null,null],than:[0,0,0],ngay:{d:'',c:[0,0,0]},mu:'mua',cay:'',bay:[],doX:{},goc:false,tat:false,hoi:true,chay:true,denBao:false,im:false,...docNep({}),...docGio({})});
/* đọc file lựa chọn: thứ gì lạ thì bỏ, về mặc định. coDo(k): có bộ đồ tên đó không */
export function docChon(o,coDo=()=>true){const k=GOC();if(!o||typeof o!='object')return k;const co=t=>{if(typeof o[t]=='boolean')k[t]=o[t]};for(const t of['rim','goc','tat','hoi','chay','denBao','im'])co(t);
  if(co_(o.size))k.size=o.size;k.co=DAU.map((d,i)=>co_(o.co?.[i])?o.co[i]:k.size);if([1,2,3].includes(o.so))k.so=o.so;if([0,1,2].includes(o.tieng))k.tieng=o.tieng;if(o.mu in TEN_MU)k.mu=o.mu;if(LOAI_CAY.includes(o.cay))k.cay=o.cay;if(Array.isArray(o.bay))k.bay=DO_BAY.filter(t=>o.bay.includes(t));
  k.ten=DAU.map((d,i)=>kiemTen(o.ten?.[i]));k.long=DAU.map((d,i)=>kiemLong(o.long?.[i]));k.mau=DAU.map((d,i)=>MAU.includes(o.mau?.[i])||o.mau?.[i]=='rieng'&&k.long[i]?o.mau[i]:d);k.do=DAU.map((d,i)=>typeof o.do?.[i]=='string'&&coDo(o.do[i])?o.do[i]:'');
  // tính nết: bản cũ đi theo màu lông. Con nào trùng tính với con đứng trước thì nhận tính khác, để mỗi con một nết
  if(Array.isArray(o.tinh))k.tinh=DAU.map((d,i)=>TINH[o.tinh[i]]?o.tinh[i]:TINH_DAU[i]);else if(o.mau){const L=[];for(let i=0;i<3;i++){const t=TINH_CU[k.mau[i]=='rieng'?k.long[i]?.tinh:k.mau[i]]||TINH_DAU[i];L.push(L.includes(t)?['quan','lon','luoi','nghich'].find(q=>!L.includes(q)):t)}k.tinh=L}
  k.than=DAU.map((d,i)=>chua(o.than?.[i]));if(typeof o.ngay?.d=='string')k.ngay={d:o.ngay.d,c:DAU.map((d,i)=>chua(o.ngay.c?.[i]))};const X=o.doX||{cay:o.cayX};for(const t of['cay',...DO_BAY])if(typeof X[t]=='number'&&X[t]>=0&&X[t]<=1)k.doX[t]=X[t];
  if(o.denCu&&typeof o.denCu=='object')k.denCu=o.denCu;return Object.assign(k,docNep(o),docGio(o))}
const tron=L=>L.map(v=>+v.toFixed(2));
export const ghiChon=o=>{const{di,...k}=o,h=o.dh;return JSON.stringify({...k,than:tron(o.than),ngay:{d:o.ngay.d,c:tron(o.ngay.c)},dh:{...h,lam:Math.round(h.lam),hom:Math.round(h.hom),dai:Math.round(h.dai)}})};

/* ======================== mèo được làm gì lúc này ======================== */
// im: chỉ có trong file lựa chọn, cho bài thử: mèo không tự bày trò, không tự mừng theo giờ
const THEO_GIO=['sang','doian','cuoituan'];
export const duoc=(o,ma)=>dangTapTrung(o)?ma=='pin':!(o.im&&THEO_GIO.includes(ma))&&duocLam(o,ma);
export const tuBay=o=>!o.im&&!dangTapTrung(o),nghiGiua=o=>thua(o);
export const tim=(o,i)=>MOC.filter(m=>o.than[i]>=m).length;
/* mấy trái tim, có phần lẻ */
export const timLe=(o,i)=>{const n=tim(o,i),a=MOC[n-1]||0;return n>=5?5:n+(o.than[i]-a)/(MOC[n]-a)};

/* ======================== mượn đồ để diễn thử, xong thì trả; _thu: con nào đang mặc bộ may dở trong Tiệm may ======================== */
export const doThat=(n,i)=>n._muon?.do?.[i]||n._opt.do[i],doCua=(n,i)=>n._thu?.con==i?THU:doThat(n,i),monCua=n=>({cay:n._opt.cay,bay:n._opt.bay,...n._muon?.mon});
export function traMuon(n){const m=n._muon;if(!m)return;n._muon=null;if(m.do)n._mac();if(m.mon)n._trong()}
/* gọi mỗi khung hình */
export function ngoMuon(n,dt){const m=n._muon;if(!m)return;if(n.bay.L.length||n.bay.doi||n.sk.dien){m.cho=1.2;return}if((m.cho-=dt)<0)traMuon(n)}
/* người dùng bấm "Thử": thiếu đồ gì thì mượn tạm. Trả về false là không diễn được */
export function thu(n,ma){const q=tro(ma),o=n._opt,het=()=>{n.meo[0]?.pet.say('MEO?',1.8);return false};if(!q||q.tu||!n.meo.length||thieu(q,o)?.k=='con')return het();n._cham();n.sk.dung();n.bay.dung();traMuon(n);
  if(ma=='cancau'){if(!n._can)n.can();return true}if(ma=='hat'){n.hat();return true}const D=muonDo(q,o),mon=muonMon(q,o),vay=D&&D.some(k=>k)?D:null;if(vay||mon){n._muon={do:vay,mon,cho:2};if(vay)n._mac();if(mon)n._trong()}
  const ok=ma=='den'?thuDen(n):n.sk.co(ma)?n.sk.bat(ma,true):n.bay.bat(ma,true,thuGio(ma,n.gg.o.nay()));if(!ok){traMuon(n);return het()}return true}
/* thử đèn vàng: bật cho xem mấy giây rồi trả lại như cũ */
function thuDen(n){const g=n.gg,dang=g.o.den.dang(),K=g._K();if(!g.o.den.co())return false;if(dang&&!n._opt.dh.den)return n.bay.bat('den',true,{bat:true});return n.bay.bat('den',true,{bat:!dang,thu:1,f:()=>g.o.den.bat(!dang,K),g:()=>g.o.den.bat(dang,K)})}

/* ======================== bộ lệnh: "tên lệnh tham số…", v là chữ, số hay cụm số liệu kèm theo; gọi từ dòng lệnh thì số viết luôn trong lệnh, như "co 0 1.15", "coDo 0.8", "dat bat 0.3". Trả về false là không phải lệnh ở đây ======================== */
const CAN_MEO=['goi','ngu','ngau','thu','hat','can','chup'],PHAN=v=>typeof v=='number'&&v>=0&&v<=1;
export function chon(n,ma,v){const[k,a,b]=ma.split(' '),o=n._opt,B=n._bang,i=B.con=Math.min(B.con,o.so-1),con=q=>[0,1,2].includes(+q)&&q!==''&&q!=null?+q:i,luu=()=>n._save(),bay=()=>{luu();if(!o.tat){n._trong();n._veGoc()}};
  if(k=='tat'){const v=a=='1'?true:a=='0'?false:!o.tat;if(v!=o.tat){n._muon=null;n.tat(v)}return true}if(o.tat&&CAN_MEO.includes(k))return true;
  if(['so','goi','ngu','cay','bay','dat','bo'].includes(k)){n.sk?.dung();n.bay?.dung();if(n._muon)traMuon(n)}   // đang diễn dở thì thôi
  switch(k){
    // từng con mèo. Con nào thì ghi số ở cuối lệnh, bỏ trống là con đang chọn trên bảng
    case'con':if(+a<o.so)B.con=+a;else return chon(n,`so ${o.so+1}`);break;
    case'so':if(![1,2,3].includes(+a))break;if(+a>o.so)B.con=+a-1;o.so=+a;luu();if(!o.tat)n._du();break;
    // cho con thứ mấy nghỉ: nó lùi về cuối hàng, mọi thứ của nó còn nguyên, nuôi thêm là gặp lại
    case'bocon':{const j=con(a);if(o.so<2||j>=o.so)break;n.sk?.dung();n.bay?.dung();for(const L of[o.co,o.tinh,o.mau,o.do,o.ten,o.long,o.than,o.ngay.c]){const[q]=L.splice(j,1);L.splice(o.so-1,0,q)}o.so--;B.con=Math.min(j,o.so-1);luu();for(const t of[0,1,2])n._napLong(t);if(!o.tat){for(let t=j;t<n.meo.length-1;t++){const A=n.meo[t].pet,B=n.meo[t+1].pet.cat;Object.assign(A.cat,{X:B.X,Y:B.Y,on:B.on,dir:B.dir,home:null,hide:false,inside:null,cut:null});A.setSize(o.co[t]);B.on?A.cat.set('sit',{dur:2}):A.cat.set('air',{vx:0,vy:0})}n._du()}break}   // trên màn hình thì đúng con đó đi, mấy con kia đứng nguyên chỗ
    case'maucon':return chon(n,`mau ${i} ${a}`);
    case'mau':{const j=+a;if(!DAU[j])break;if(b=='rieng'&&!o.long[j]){o.long[j]=kiemLong(SAN[o.mau[j]]||MAC);n._napLong(j)}if(b!='rieng'&&!MAU.includes(b))break;o.mau[j]=b;luu();n._keuLen(j);break}
    case'ten':o.ten[con(a)]=kiemTen(v);luu();break;
    case'tinh':{const j=con(b);if(!TINH[a])break;o.tinh[j]=a;luu();n._keuLen(j);break}
    case'co':{const j=con(a);v??=+b;if(!co_(v))break;o.co[j]=Math.round(v*100)/100;n.meo[j]?.pet.setSize(o.co[j]);n._hoanLuu?n._hoanLuu():luu();break}   // đang kéo thanh trượt thì gọi dồn dập, lưu một lần là đủ
    case'long':{const L=o.long[i]=o.mau[i]=='rieng'&&o.long[i]||kiemLong(SAN[o.mau[i]]||MAC);if(a=='giong'){if(!GIONG[v])break;o.long[i]=kiemLong(GIONG[v][1])}else if(a=='kieu')L.kieu=KIEU[v]?v:Object.keys(KIEU)[v]||'tron';else if(['nguc','mom','tat'].includes(a))L[a]=!L[a];else if(a=='mat2'&&v==null)L.mat2=L.mat2?'':'#6fb4e4';else if(['nen','m1','m2','mat','mat2'].includes(a))L[a]=v;o.long[i]=kiemLong(o.long[i]);n._napLong(i);o.mau[i]='rieng';luu();n._keuLen(i);break}
    case'mac':{const d=a&&a!='-'?a:'',j=con(b);if(d&&n.M&&!n.M.DO[d])break;if(n._muon?.do)traMuon(n);o.do[j]=o.do[j]==d&&b==null?'':d;luu();n._mac();n.bay?.thay(o.do[j]&&'do');n._keuLen(j);break}
    // Tiệm may: v={con,o} là con đó mặc ngay bộ o đang may dở, v trống thì thôi · vừa cất bộ v.id vào tủ (thay cho bộ v.cu) thì mặc luôn · vừa bỏ bộ v
    case'maythu':{const m=n._tu&&[0,1,2].includes(v?.con)&&n._tu.thu(v.o)?{con:v.con}:null;if(!m&&!n._thu)return true;n._thu=m;n._mac();break}
    case'maycat':{const k='toi:'+v?.id,j=con(v?.con);n._thu=null;n._tu?.nap();if(n._tu&&!n.M.DO[k])break;o.do=o.do.map(q=>q=='toi:'+v.cu?k:q);o.do[j]=k;luu();n._mac();n.bay?.thay('do');n._keuLen(j);break}
    case'maybo':n._thu=null;o.do=o.do.map(q=>q=='toi:'+v?'':q);luu();n._tu?.nap();n._mac();break;
    case'mu':{const m=a??Object.keys(TEN_MU)[v];if(m in TEN_MU)o.mu=m;luu();break}
    // nhà cửa
    case'cay':o.cay=LOAI_CAY.includes(a)?a:'';bay();if(!o.tat&&o.cay){n._cay()?.rung(1.2);n.bay?.thay('tet')}break;
    case'bay':if(!DO_BAY.includes(a))break;o.bay=o.bay.includes(a)?o.bay.filter(q=>q!=a):[...o.bay,a];bay();break;
    // thả một món xuống chỗ x của thanh tác vụ, đã bày rồi thì dời
    case'dat':{const cay=LOAI_CAY.includes(a);if(!cay&&!DO_BAY.includes(a))break;const moi=cay?o.cay!=a:!o.bay.includes(a);if(cay)o.cay=a;else if(moi)o.bay=[...o.bay,a];if(PHAN(v??=b?+b:null))o.doX[cay?'cay':a]=v;bay();if(moi){if(cay)n._cay()?.rung(1.2);if(!o.tat&&!['bat','thung'].includes(a))n.bay?.thay('tet')}break}
    case'bo':if(LOAI_CAY.includes(a)||a=='cay'){o.cay='';delete o.doX.cay}else{o.bay=o.bay.filter(q=>q!=a);delete o.doX[a]}bay();break;
    case'choDo':o.doX={};luu();if(!o.tat){for(const q of n._do)q.L.x=0;n._trong()}break;
    case'coDo':v??=+a;if(!co_(v))break;o.size=Math.round(v*100)/100;luu();if(!o.tat)n._trong(true);break;
    case'goc':o.goc=!o.goc;luu();if(!o.tat){n._cham();n.sk?.dung();if(o.goc)n.bay?.dung();n._veGoc()}break;
    // mèo hay làm gì
    case'uu':xepUu(o,v?.uu,v?.vach);luu();boDo(n);break;
    case'nhip':if(NHIP.some(q=>q[0]==a))o.nhip=a;luu();break;
    case'pha':o.pha=!o.pha;luu();boDo(n);break;
    case'nhac':if(NHAC.includes(a)){o.nhac[a]=!o.nhac[a];luu();boDo(n)}break;
    case'thu':thu(n,a);break;
    case'ngau':n._cham();n.sk.dung();traMuon(n);if(!n.bay.ngau())n.meo[0]?.pet.say('MEO?',1.8);break;
    // bốn nút đồ vật: cho ăn, chuột đồ chơi, đi ngủ, cần câu
    case'hat':n.hat();break;
    case'chuot':thu(n,'chuotdc');break;
    case'ngu':n._cham();n.meo.forEach((m,j)=>{const c=m.pet.cat;if(c.on&&!['sleep','nest','held'].includes(c.s))c.set('sit',{dur:.1+j*.7,after:()=>m.pet.nguDi(120+Math.random()*120)})});break;
    case'can':n.can();break;
    case'goi':n._cham();for(const m of n.meo)m.pet.call();break;
    case'chup':n.chup();break;
    // giờ giấc
    case'nghiSau':{const g=v??+a;if(NGHI_SAU.includes(g))o.nghiSau=g;luu();break}
    case'denTu':case'denDen':{const g=v??+a;if(g>=0&&g<24)o[k]=g|0;luu();break}
    case'denMuc':{const m=v??+a;if(MUC_DEN[m]){o.denMuc=m;luu();if(o.dh.den)n.gg.o.den.bat(true,MUC_DEN[m][1])}break}
    case'den':if(n.gg.o.den.co()){if(o.dh.den)n.gg.tatDen();else if(!n.gg.o.den.dang())n.gg.batDen()}break;   // máy đang tự bật đèn đêm của nó thì để yên
    case'tt':n.gg.tapTrung(v??+a);if(!o.tat){if(v??+a)n.sk.dung();n._veGoc();for(const m of n.meo)m.pet.ve()}break;
    case'hen':n.gg.themViec(v,null,+a);break;
    case'viec':n.gg.themViec(v?.t,v?.g);break;
    case'boviec':n.gg.boViec(+a);break;
    // máy
    case'tieng':{const m=v??+a;if([0,1,2].includes(m)){o.tieng=m;luu();n._cham();n.loa.muc=m;n.loa.phat(`thuong-${giong(o,0)}`)}break}   // kêu một tiếng cho nghe thử
    case'vien':o.rim=!o.rim;luu();break;
    case'hoi':o.hoi=!o.hoi;luu();break;   // hiện bảng mèo mỗi khi mở ứng dụng
    default:return false}
  if(!o.tat)n._wake();return true}
/* trò đang tự diễn mà vừa bị tắt công tắc thì thôi ngay */
function boDo(n){for(const d of[...n.bay?.L||[]])if(!d.tay&&!duoc(n._opt,d.ma))n.bay.thoi(d);const s=n.sk?.dien;if(s&&!s.tay&&!duoc(n._opt,s.su.ma))n.sk.dung()}
export const giong=(o,i)=>o.mau[i]=='rieng'?o.long[i]?.tinh||'den':o.mau[i],goi=(o,i)=>o.ten[i]||TEN[o.mau[i]]||'Của mình';

/* ======================== cho bảng mèo xem ======================== */
export const dangDien=(n,con)=>n.bay?.L.find(d=>d.muonDs.has(con))?.ma||(n.sk?.dien?.muonDs.has(con)?n.sk.dien.su.ma:null);
/* do, meo: mấy món đang bày, mấy con mèo và chỗ đứng (0 là mép trái màn hình chính, 1 là mép phải), n._viTri() do từng máy khai */
export const trangThai=n=>({opt:n._opt,...n._viTri?.()||{do:[],meo:[]},con:n._bang.con,dang:n.meo.map(m=>dangLam(m.pet.cat,dangDien(n,m))),muon:n._muon?.do||null,so:n.so_.L.slice(0,12),gio:n.gg.tom(),can:!!n._can,ban:!!(n.bay?.L.length||n.sk?.dien)});
