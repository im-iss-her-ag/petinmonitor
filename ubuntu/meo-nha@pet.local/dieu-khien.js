// Lõi điều khiển: một bộ lệnh dùng chung cho menu, bảng mèo và lệnh ngoài, ở cả hai bản. Không biết gì về GNOME hay Windows.
// Nhà mèo n (chinh.js bên Ubuntu, nha.js bên Windows) phải có: _opt, meo, bay, sk, gg, so_, M (hình vẽ), _cay() cây đang bày;
//   _save() _du() đủ số mèo · _mac() _trong(het) bày đồ · _veGoc() _wake() _cham() chủ vừa đụng · _napLong(i) _keuLen(i) · loa · hat() can() chup() tat(v)
import {tro,NEP,muonDo,muonMon,thieu,batTat,batNhom,doiNhip,docNep,duocLam,nhipCua,thua,dangLam} from './danh-muc.js';
import {docGio,NGHI_SAU,MUC_DEN,thuGio,dangTapTrung} from './gio-giac.js';
import {kiemLong,kiemTen,GIONG,KIEU,SAN,MAC} from './long.js';

/* ======================== lựa chọn ======================== */
export const MAU=['den','trang','tamthe','muop','xam'],DAU=['den','trang','tamthe'],CO=[.55,.78,1.15],LOAI_CAY=['dao','mai','quat'],DO_BAY=['noi','neu','doi','bat','thung'];   // màu lông, màu lúc đầu của ba con, ba cỡ, đồ bày được
export const TEN={den:'Đen',trang:'Trắng',tamthe:'Tam thể',muop:'Mướp',xam:'Xám tro'},TEN_CAY={dao:'Đào',mai:'Mai',quat:'Quất'},TEN_DO={noi:'Nồi bánh chưng',neu:'Cây nêu',doi:'Câu đối',bat:'Bát ăn',thung:'Thùng các-tông'},TEN_CO=['Nhỏ','Vừa','To'],TEN_TIENG=['Tắt','Nhỏ','Vừa'];
export const TEN_MU={mua:'Theo mùa lễ',khong:'Không đội',nonLa:'Nón lá',muLen:'Mũ len',vuongMien:'Vương miện',kinh:'Kính râm',taiNghe:'Tai nghe'},BO=[['tet','Tết'],['que','Quê mình'],['giap','Con giáp'],['dep','Đồ đẹp']];
/* mỗi màu lông một tính, tả một câu */
export const TINH_TA={den:'Thong thả, ít giật mình.',trang:'Dễ hoảng, được vuốt thì mau ra tim.',tamthe:'Hay liếm lông, hay quay lưng.',muop:'Chạy nhanh, hay bày trò.',xam:'Ngủ nhiều, đi chậm.'};
export const MOC=[6,22,42,66,100];   // độ thân (0..100) bao nhiêu thì thêm một trái tim
const chua=v=>typeof v=='number'&&v>=0&&v<=100?v:0;
export const GOC=()=>({size:.78,rim:true,tieng:1,so:1,mau:[...DAU],do:['','',''],ten:['','',''],long:[null,null,null],than:[0,0,0],ngay:{d:'',c:[0,0,0]},mu:'mua',cay:'',bay:[],doX:{},goc:false,tat:false,hoi:true,denBao:false,...docNep({}),...docGio({})});
/* đọc file lựa chọn: thứ gì lạ thì bỏ, về mặc định. coDo(k): có bộ đồ tên đó không */
export function docChon(o,coDo=()=>true){const k=GOC();if(!o||typeof o!='object')return k;const co=t=>{if(typeof o[t]=='boolean')k[t]=o[t]};for(const t of['rim','goc','tat','hoi','denBao'])co(t);
  if(CO.includes(o.size))k.size=o.size;if([1,2,3].includes(o.so))k.so=o.so;if([0,1,2].includes(o.tieng))k.tieng=o.tieng;if(o.mu in TEN_MU)k.mu=o.mu;if(LOAI_CAY.includes(o.cay))k.cay=o.cay;if(Array.isArray(o.bay))k.bay=DO_BAY.filter(t=>o.bay.includes(t));
  k.ten=DAU.map((d,i)=>kiemTen(o.ten?.[i]));k.long=DAU.map((d,i)=>kiemLong(o.long?.[i]));k.mau=DAU.map((d,i)=>MAU.includes(o.mau?.[i])||o.mau?.[i]=='rieng'&&k.long[i]?o.mau[i]:d);k.do=DAU.map((d,i)=>typeof o.do?.[i]=='string'&&coDo(o.do[i])?o.do[i]:'');
  k.than=DAU.map((d,i)=>chua(o.than?.[i]));if(typeof o.ngay?.d=='string')k.ngay={d:o.ngay.d,c:DAU.map((d,i)=>chua(o.ngay.c?.[i]))};const X=o.doX||{cay:o.cayX};for(const t of['cay',...DO_BAY])if(typeof X[t]=='number'&&X[t]>=0&&X[t]<=1)k.doX[t]=X[t];
  if(o.denCu&&typeof o.denCu=='object')k.denCu=o.denCu;return Object.assign(k,docNep(o),docGio(o))}
const tron=L=>L.map(v=>+v.toFixed(2));
export const ghiChon=o=>{const{di,...k}=o,h=o.dh;return JSON.stringify({...k,than:tron(o.than),ngay:{d:o.ngay.d,c:tron(o.ngay.c)},dh:{...h,lam:Math.round(h.lam),hom:Math.round(h.hom),dai:Math.round(h.dai)}})};

/* ======================== mèo được làm gì lúc này ======================== */
export const duoc=(o,ma)=>dangTapTrung(o)?ma=='pin':duocLam(o,ma);
export const tuBay=o=>!dangTapTrung(o)&&nhipCua(o)!='tat',nghiGiua=o=>thua(o);
export const tim=(o,i)=>MOC.filter(m=>o.than[i]>=m).length;
/* mấy trái tim, có phần lẻ */
export const timLe=(o,i)=>{const n=tim(o,i),a=MOC[n-1]||0;return n>=5?5:n+(o.than[i]-a)/(MOC[n]-a)};

/* ======================== mượn đồ để diễn thử, xong thì trả ======================== */
export const doCua=(n,i)=>n._muon?.do?.[i]||n._opt.do[i],monCua=n=>({cay:n._opt.cay,bay:n._opt.bay,...n._muon?.mon});
export function traMuon(n){const m=n._muon;if(!m)return;n._muon=null;if(m.do)n._mac();if(m.mon)n._trong()}
/* gọi mỗi khung hình */
export function ngoMuon(n,dt){const m=n._muon;if(!m)return;if(n.bay.L.length||n.bay.doi||n.sk.dien){m.cho=1.2;return}if((m.cho-=dt)<0)traMuon(n)}
/* người dùng bấm "Thử": thiếu đồ gì thì mượn tạm. Trả về false là không diễn được */
export function thu(n,ma){const q=tro(ma),o=n._opt,het=()=>{n.meo[0]?.pet.say('MEO?',1.8);return false};if(!q||q.tu||!n.meo.length||thieu(q,o)?.k=='con')return het();n._cham();n.sk.dung();n.bay.dung();traMuon(n);
  if(ma=='cancau'){if(!n._can)n.can();return true}const D=muonDo(q,o),mon=muonMon(q,o),vay=D&&D.some(k=>k)?D:null;if(vay||mon){n._muon={do:vay,mon,cho:2};if(vay)n._mac();if(mon)n._trong()}
  const ok=ma=='den'?thuDen(n):n.sk.co(ma)?n.sk.bat(ma,true):n.bay.bat(ma,true,thuGio(ma,n.gg.o.nay()));if(!ok){traMuon(n);return het()}return true}
/* thử đèn vàng: bật cho xem mấy giây rồi trả lại như cũ */
function thuDen(n){const g=n.gg,dang=g.o.den.dang(),K=g._K();if(!g.o.den.co())return false;if(dang&&!n._opt.dh.den)return n.bay.bat('den',true,{bat:true});return n.bay.bat('den',true,{bat:!dang,thu:1,f:()=>g.o.den.bat(!dang,K),g:()=>g.o.den.bat(dang,K)})}

/* ======================== bộ lệnh: "tên lệnh tham số…", v là chữ hay số kèm theo. Trả về false là không phải lệnh ở đây ======================== */
const CAN_MEO=['goi','ngu','ngau','thu','hat','can','chup'];
export function chon(n,ma,v){const[k,a,b]=ma.split(' '),o=n._opt,B=n._bang,i=B.con=Math.min(B.con,o.so-1),luu=()=>n._save();
  if(k=='tat'){const v=a=='1'?true:a=='0'?false:!o.tat;if(v!=o.tat){n._muon=null;n.tat(v)}return true}if(o.tat&&CAN_MEO.includes(k))return true;
  if(['so','co','goi','ngu','cay','bay'].includes(k)){n.sk?.dung();n.bay?.dung();if(n._muon)traMuon(n)}   // đang diễn dở thì thôi
  switch(k){
    // con mèo
    case'con':if(+a<o.so)B.con=+a;else return chon(n,`so ${o.so+1}`);break;
    case'so':if(![1,2,3].includes(+a))break;if(+a>o.so)B.con=+a-1;o.so=+a;luu();if(!o.tat)n._du();break;
    case'maucon':return chon(n,`mau ${i} ${a}`);
    case'mau':{const j=+a;if(!DAU[j])break;if(b=='rieng'&&!o.long[j]){o.long[j]=kiemLong(SAN[o.mau[j]]||MAC);n._napLong(j)}if(b!='rieng'&&!MAU.includes(b))break;o.mau[j]=b;luu();n._keuLen(j);break}
    case'ten':o.ten[i]=kiemTen(v);luu();break;
    case'long':{const L=o.long[i]=o.mau[i]=='rieng'&&o.long[i]||kiemLong(SAN[o.mau[i]]||MAC);if(a=='giong'){if(!GIONG[v])break;o.long[i]=kiemLong(GIONG[v][1])}else if(a=='kieu')L.kieu=Object.keys(KIEU)[v]||'tron';else if(a=='tinh')L.tinh=MAU[v]||'den';else if(['nguc','mom','tat'].includes(a))L[a]=!L[a];else if(a=='mat2'&&v==null)L.mat2=L.mat2?'':'#6fb4e4';else if(['nen','m1','m2','mat','mat2'].includes(a))L[a]=v;o.long[i]=kiemLong(o.long[i]);n._napLong(i);o.mau[i]='rieng';luu();n._keuLen(i);break}
    case'mac':{const d=a||'';if(d&&n.M&&!n.M.DO[d])break;if(n._muon?.do)traMuon(n);o.do[i]=o.do[i]==d?'':d;luu();n._mac();n.bay?.thay();n._keuLen(i);break}
    case'mu':{const m=a??Object.keys(TEN_MU)[v];if(m in TEN_MU)o.mu=m;luu();break}
    // nhà cửa
    case'cay':o.cay=LOAI_CAY.includes(a)?a:'';luu();if(!o.tat){n._trong();if(o.cay)n._cay()?.rung(1.2);n.bay?.thay();n._veGoc()}break;
    case'bay':if(!DO_BAY.includes(a))break;o.bay=o.bay.includes(a)?o.bay.filter(q=>q!=a):[...o.bay,a];luu();if(!o.tat){n._trong();n.bay?.thay();n._veGoc()}break;
    case'choDo':o.doX={};luu();if(!o.tat){for(const q of n._do)q.L.x=0;n._trong()}break;
    case'goc':o.goc=!o.goc;luu();if(!o.tat){n._cham();n.sk?.dung();if(o.goc)n.bay?.dung();n._veGoc()}break;
    // nếp sống, từng trò
    case'nep':if(NEP.some(q=>q[0]==a)){o.nep=a;luu();boDo(n)}break;
    case'nhip':doiNhip(o,a);luu();boDo(n);break;
    case'bt':batTat(o,a);luu();boDo(n);break;
    case'btnhom':batNhom(o,a);luu();boDo(n);break;
    case'thu':thu(n,a);break;
    case'ngau':n._cham();n.sk.dung();traMuon(n);if(!n.bay.ngau())n.meo[0]?.pet.say('MEO?',1.8);break;
    case'goi':n._cham();for(const m of n.meo)m.pet.call();break;
    case'ngu':n._cham();for(const m of n.meo)if(m.pet.cat.on)m.pet.cat.set('sleep');break;
    case'hat':n.hat();break;case'can':n.can();break;case'chup':n.chup();break;
    // giờ giấc
    case'nghiSau':if(NGHI_SAU.includes(+a))o.nghiSau=+a;luu();break;
    case'denTu':case'denDen':{const g=v??+a;if(g>=0&&g<24)o[k]=g|0;luu();break}
    case'denMuc':{const m=+a;if(MUC_DEN[m]){o.denMuc=m;luu();if(o.dh.den)n.gg.o.den.bat(true,MUC_DEN[m][1])}break}
    case'den':if(n.gg.o.den.co()){if(o.dh.den)n.gg.tatDen();else if(!n.gg.o.den.dang())n.gg.batDen()}break;   // máy đang tự bật đèn đêm của nó thì để yên
    case'tt':n.gg.tapTrung(+a);if(!o.tat){if(+a){n.sk.dung()}n._veGoc();for(const m of n.meo)m.pet.ve()}break;
    case'hen':n.gg.themViec(v,null,+a);break;
    case'viec':n.gg.themViec(v?.t,v?.g);break;
    case'boviec':n.gg.boViec(+a);break;
    // máy
    case'co':if(CO[+a]){o.size=CO[+a];for(const m of n.meo)m.pet.setSize(o.size);if(!o.tat)n._trong(true);luu()}break;
    case'tieng':if([0,1,2].includes(+a)){o.tieng=+a;luu();n._cham();n.loa.muc=o.tieng;n.loa.phat(`thuong-${giong(o,0)}`)}break;   // kêu một tiếng cho nghe thử
    case'vien':o.rim=!o.rim;luu();break;
    default:return false}
  if(!o.tat)n._wake();return true}
/* trò đang tự diễn mà vừa bị tắt công tắc thì thôi ngay */
function boDo(n){for(const d of[...n.bay?.L||[]])if(!d.tay&&!duoc(n._opt,d.ma))n.bay.thoi(d);const s=n.sk?.dien;if(s&&!s.tay&&!duoc(n._opt,s.su.ma))n.sk.dung();n.bay?.thay()}
export const giong=(o,i)=>o.mau[i]=='rieng'?o.long[i]?.tinh||'den':o.mau[i],goi=(o,i)=>o.ten[i]||TEN[o.mau[i]]||'Của mình';

/* ======================== cho bảng mèo xem ======================== */
export const dangDien=(n,con)=>n.bay?.L.find(d=>d.muonDs.has(con))?.ma||(n.sk?.dien?.muonDs.has(con)?n.sk.dien.su.ma:null);
export const trangThai=n=>({opt:n._opt,con:n._bang.con,dang:n.meo.map(m=>dangLam(m.pet.cat,dangDien(n,m))),muon:n._muon?.do||null,so:n.so_.L.slice(0,12),gio:n.gg.tom(),can:!!n._can,ban:!!(n.bay?.L.length||n.sk?.dien)});
