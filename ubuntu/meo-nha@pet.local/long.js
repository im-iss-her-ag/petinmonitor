// Bộ lông tự pha: kiểm lựa chọn của người dùng rồi biến nó thành một bộ màu cho meo2d.js (xem MAU trong đó).
// Dùng chung cho tiện ích GNOME (chinh.js) và cửa sổ "Mèo của mình" (meo-minh.js). Không biết gì về GNOME.
export const KIEU={tron:'Trơn',van:'Vằn',khoang:'Khoang',xiem:'Xiêm'},TINH5=['den','trang','tamthe','muop','xam'];
const TRANG='#fffdf8',mau=(v,m)=>/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():m;
/* nen: màu lông · kieu · m1, m2: màu vằn, màu mảng · mat, mat2: hai mắt (mat2 rỗng là giống nhau) · nguc, mom, tat: ngực, mõm, chân trắng · tinh: tính nết, giọng kêu của màu nào */
export const MAC={nen:'#e59a4c',kieu:'van',m1:'#b9652a',m2:'#2b2728',mat:'#e8b92f',mat2:'',nguc:true,mom:true,tat:true,tinh:'muop'};
/* năm màu có sẵn viết theo kiểu lông tự pha, để bắt đầu chỉnh từ đó */
export const SAN={den:{...MAC,nen:'#1d1d21',kieu:'tron',mat:'#f5d53b',nguc:false,mom:false,tat:false,tinh:'den'},trang:{...MAC,nen:'#fffefb',kieu:'tron',mat:'#6fb4e4',nguc:false,mom:false,tat:false,tinh:'trang'},tamthe:{...MAC,nen:'#fffdf8',kieu:'khoang',m1:'#ee9440',m2:'#2b2728',mat:'#f2b632',nguc:false,mom:false,tat:false,tinh:'tamthe'},muop:{...MAC,nen:'#b19878',kieu:'van',m1:'#4a3b2f',mat:'#d9e05a',nguc:false,mom:true,tat:false,tinh:'muop'},xam:{...MAC,nen:'#868d97',kieu:'tron',mat:'#f3b03c',nguc:false,mom:false,tat:false,tinh:'xam'}};
export function kiemLong(o){if(!o||typeof o!='object')return null;return{nen:mau(o.nen,MAC.nen),kieu:KIEU[o.kieu]?o.kieu:'tron',m1:mau(o.m1,MAC.m1),m2:mau(o.m2,MAC.m2),mat:mau(o.mat,MAC.mat),mat2:mau(o.mat2,''),nguc:!!o.nguc,mom:!!o.mom,tat:!!o.tat,tinh:TINH5.includes(o.tinh)?o.tinh:'den'}}
export const kiemTen=v=>typeof v=='string'?[...v.replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim()].slice(0,14).join(''):'';
/* mấy con mèo hay gặp, bấm một cái là được */
export const GIONG=[
  ['Mướp vàng',{nen:'#e59a4c',kieu:'van',m1:'#b9652a',mat:'#e8b92f',nguc:true,mom:true,tat:true,tinh:'muop'}],
  ['Mướp vàng mắt xanh',{nen:'#eaa75c',kieu:'van',m1:'#c97a35',mat:'#8dbb52',tinh:'muop'}],
  ['Bò sữa',{nen:'#fffdf8',kieu:'khoang',m1:'#26262b',m2:'#26262b',mat:'#d9c545',tinh:'muop'}],
  ['Đen trắng',{nen:'#1d1d21',kieu:'tron',mat:'#f0c93a',nguc:true,mom:true,tat:true,tinh:'den'}],
  ['Mướp xám',{nen:'#9aa0a6',kieu:'van',m1:'#4b5057',mat:'#b9cf56',nguc:true,mom:true,tat:true,tinh:'muop'}],
  ['Xiêm',{nen:'#f0e2cb',kieu:'xiem',m1:'#5b4337',mat:'#5aa7e0',tinh:'tamthe'}],
  ['Xiêm lửa',{nen:'#f8ecd9',kieu:'xiem',m1:'#dd9a5f',mat:'#6cb6ea',tinh:'tamthe'}],
  ['Tam thể nhạt',{nen:'#fffdf8',kieu:'khoang',m1:'#eec08a',m2:'#8f949c',mat:'#8dbb52',tinh:'tamthe'}],
  ['Đồi mồi',{nen:'#3a2c27',kieu:'khoang',m1:'#d0823c',m2:'#8a5230',mat:'#e8b92f',tinh:'tamthe'}],
  ['Anh lông ngắn',{nen:'#7d8898',kieu:'tron',mat:'#ee9a2e',tinh:'xam'}],
  ['Kem',{nen:'#f1d9b5',kieu:'tron',mat:'#d79a3c',mom:true,tinh:'xam'}],
  ['Trắng, mắt hai màu',{nen:'#fffefb',kieu:'tron',mat:'#6fb4e4',mat2:'#e8b92f',tinh:'trang'}]];
const sang=m=>{const[r,g,b]=[1,3,5].map(i=>parseInt(m.slice(i,i+2),16));return(r*.299+g*.587+b*.114)/255};
export function lamLong(o){
  const L=sang(o.nen),nhat=L>.72,net=nhat?'#37302e':L>.36?'#2f2822':'#ffffff',A={ten:'Của mình',than:o.nen,net,vien:nhat?'#37302e':'#ffffff',mat:o.mat,hong:L>.36?'#e29aa2':'#bf6f86',lung:[]};
  if(L>.36)A.nham=net;if(o.mat2)A.mat2=o.mat2;
  if(o.kieu=='van')Object.assign(A,{vanMau:o.m1,soc:[[[[0,-112],[2,-84],[1,-56]],15],[[[-30,-108],[-27,-84],[-30,-62]],13],[[[33,-108],[31,-84],[33,-62]],13],[[[-116,2],[-92,6],[-74,16]],11],[[[-112,32],[-90,32],[-72,38]],11],[[[116,2],[92,6],[76,16]],11],[[[108,34],[90,33],[74,39]],11]],van:{than:[.13,.27,.41,.55,.69,.83,.95],duoi:[.30,.44,.58,.72],ngon:.86}});
  if(o.kieu=='khoang')Object.assign(A,{tai2:{l:o.m1,r:o.m2},dau:[[o.m1,[[-150,-140],[-30,-130],[-22,-92],[-34,-56],[-46,-22],[-74,-6],[-100,2],[-150,10]]],[o.m2,[[28,-130],[150,-130],[150,6],[112,2],[84,-14],[62,-34],[46,-64],[34,-94]]]],lung:[[o.m1,.20,.46,.62,-1],[o.m2,.66,.60,.66,1]],duoi:[[o.m2,.36],[o.m1,.76]]});
  if(o.kieu=='xiem')Object.assign(A,{tai2:{l:o.m1,r:o.m1},dau:[[o.m1,[[0,-46],[34,-34],[60,-6],[70,34],[52,78],[0,96],[-52,78],[-70,34],[-60,-6],[-34,-34]]]],duoi:[[o.m1,.12]],tat:o.m1,...sang(o.m1)<.5?{nham:'#f3e6d2'}:{}});
  // vệt trắng giữa trán xoè xuống mõm
  if(o.mom)A.dau=[...A.dau||[],[TRANG,[[0,-58],[9,-30],[17,6],[50,36],[56,70],[34,104],[0,116],[-34,104],[-56,70],[-50,36],[-17,6],[-9,-30]]]];
  if(o.nguc)A.nguc=TRANG;if(o.tat)A.tat=TRANG;return A}
