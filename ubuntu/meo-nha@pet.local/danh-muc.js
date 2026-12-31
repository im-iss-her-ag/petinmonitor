// Danh mục chung của Mèo nhà: mèo biết làm những gì, việc nào thuộc nhóm nào, hay gặp cỡ nào, cần gì mới làm được.
// Bảng mèo, menu và bộ não của mèo ở cả hai bản đều đọc từ đây. Thêm trò mới là phải thêm vào đây, bài thử `danh_muc` bắt lỗi nếu quên.
// Không biết gì về GNOME hay Windows.

/* ======================== nhóm: [mã, tên, tả]. Thứ tự này là thứ tự ưu tiên lúc đầu, người dùng kéo đổi được ======================== */
export const NHOM=[
  ['meo','Mèo bình thường','Ăn, ngủ, rình mò, chạy nhảy'],
  ['nhau','Chơi với nhau','Liếm lông, vật nhau, giành chỗ'],
  ['do','Theo trang phục','Mặc đồ nào làm nghề đó'],
  ['tet','Góc Tết','Quanh cây, nồi bánh, cây nêu đang bày'],
  ['la','Chuyện lạ','Đĩa bay, cá mập, robot, nhảy dù']];
/* chuyện nhắc giờ, mỗi thứ một công tắc ở trang Cài đặt */
export const NHAC=['nghi','den','khuya','pin'];

/* ======================== trò ========================
   ma mã · n nhóm · t tên · mt tả một câu · h hay gặp cỡ nào trong nhóm (10 là hằng ngày, 1 là hiếm) · tc tính nào làm nhiều hơn, ít hơn (nhân vào h)
   it cần ít nhất mấy con · can cần bày món gì (a|b là một trong hai) · do cần mấy con mặc đồ gì ([[bộ này hoặc bộ này], [con thứ hai]]) · cd câu nói thay cho phần cần gì
   tay chỉ có khi được gọi, không tự làm · tu chỉ tự xảy ra, không gọi được · pha đụng tới con trỏ, che chỗ làm hay làm đổ đồ: có công tắc riêng */
const T=(n,L)=>L.map(([ma,t,mt,o])=>({ma,n,t,mt,it:1,h:4,...o}));
export const TRO=[
...T('meo',[
  ['leocua','Leo trèo','Nhảy lên nóc cửa sổ, lên dòng chữ, lên biểu tượng.',{h:4,tc:{luoi:.3,nghich:1.6}}],
  ['chuithumuc','Chui vào thư mục','Nhảy vào một thư mục trên màn hình nền, thò đầu ra ngó.',{tu:1}],
  ['rinhchuot','Rình con trỏ','Con trỏ ở gần thì nhích mông lấy đà rồi vồ.',{tu:1}],
  ['quanchu','Quấn chủ','Lại nằm cạnh con trỏ.',{tu:1}],
  ['go','Gõ phím cùng bạn','Bạn gõ đều tay thì mèo gõ theo. Mèo chỉ biết có phím vừa gõ, không biết phím nào.',{tu:1}],
  ['nung','Làm nũng','Vươn vai, nhồi bột, thả tim.',{h:5,tc:{quan:2.2,lon:.5}}],
  ['lacchuot','Chóng mặt','Lắc con trỏ thật nhanh, mèo nhìn theo tới hoa mắt.',{tay:1}],
  ['don','Ra đón chủ','Bạn rời máy lâu rồi quay lại thì cả nhà chạy ra mừng.',{tay:1}],
  ['hat','Cho ăn','Hạt rơi rào rào vào bát, cả nhà chạy tới ăn.',{can:'bat',tay:1}],
  ['chuotdc','Chuột đồ chơi','Con chuột dây cót chạy dọc thanh tác vụ cho cả nhà đuổi.',{tay:1}],
  ['cancau','Cần câu lông vũ','Cần câu nằm ở con trỏ, rê cho mèo nhảy bắt.',{tay:1}],
  ['chayloan','Chạy loạn','Tự dưng lên cơn, phóng từ đầu này sang đầu kia rồi thôi.',{h:3,tc:{luoi:.1,nghich:2.2,lon:.3}}],
  ['an','Ăn hạt','Trong bát còn hạt thì đói lúc nào ăn lúc đó.',{can:'bat',h:7,tc:{luoi:1.6}}],
  ['xin','Xin ăn','Bát cạn thì ngồi cạnh khều khều, nhìn bạn.',{can:'bat',h:4,tu:1,tc:{quan:2,lon:.5}}],
  ['chuithung','Chui vào thùng','Ở luôn trong thùng, con trỏ tới gần thì vồ, chán thì ngủ.',{can:'thung',h:6}],
  ['len','Cuộn len','Đuổi cuộn len lăn, vồ được thì ôm.',{h:4,tc:{luoi:.3,nghich:1.6,lon:.4}}],
  ['buom','Rình bướm','Ban ngày là bướm, tối là đom đóm. Đậu lên mũi thì mèo hắt hơi.',{h:4,tc:{luoi:.5}}],
  ['doian','Đòi ăn trưa','Tầm trưa, bưng cái tô không tới trước mặt bạn.',{tay:1}],
  ['gat','Gạt cốc','Gạt một cái cốc xuống, vừa gạt vừa nhìn bạn. Cốc vẽ, không hỏng gì.',{pha:1,h:3,tc:{luoi:.1,nghich:2,lon:.3,quan:.4}}],
  ['chan','Nằm chắn chỗ làm','Nằm ngay giữa cửa sổ bạn đang dùng. Bấm vào mèo thì mèo đi.',{pha:1,h:2,tc:{luoi:.8,nghich:1,lon:.1,quan:2}}],
  ['trom','Cắp con trỏ','Ngậm con trỏ chạy vài giây. Giật mạnh hoặc bấm chuột là mèo nhả.',{pha:1,h:1.5,tc:{luoi:0,nghich:2,lon:0,quan:.3}}]]),
...T('nhau',[
  ['liem','Liếm lông cho nhau','Con này liếm cho con kia.',{it:2,h:9}],
  ['chong','Ngủ chồng đống','Con lười nằm dưới, mấy con kia leo lên trên.',{it:2,h:4,tc:{luoi:2}}],
  ['gianh','Giành chỗ','Đòi đúng chỗ con kia đang ngồi, ủn bằng đầu ba lần.',{it:2,h:4}],
  ['duoi','Rượt nhau','Đuổi quanh sàn, bắt được thì đổi vai.',{it:2,h:5,tc:{nghich:1.8}}],
  ['vat','Vật nhau','Cuộn thành một cục bông, văng ra rồi làm hoà.',{it:2,h:3,tc:{nghich:1.8}}]]),
...T('do',[
  ['gap','Đồ hợp nhau','Cô dâu dụi đầu chú rể, bộ đội chào nhau, hổ doạ chuột, hai con mặc giống nhau thì ngó nhau.',{it:2,tay:1,do:[['ho'],['chuot']],cd:'Cần 2 con mặc đồ hợp nhau'}],
  ['boi','Gieo quẻ','Xóc ống que, một que nhảy ra, lật lá quẻ.',{do:[['thayboi']]}],
  ['mualan','Múa lân','Mấy con sau chui dưới tấm vải nối đuôi, cuối bài nhảy lên đớp lì xì.',{do:[['lan']]}],
  ['cuoi','Đám cưới','Cô dâu chú rể chạm mũi, tim to, giấy màu.',{it:2,do:[['dautrang','daudo'],['retrang','redo']],cd:'Cần một cô dâu và một chú rể'}],
  ['kygiay','Đóng dấu giấy tờ','Tổng tài đóng dấu chân mèo lên từng tờ, càng lúc càng nhanh.',{do:[['tongtai']]}],
  ['racvang','Rắc vàng','Thần tài tung vàng, mấy con kia ùa ra nhặt.',{do:[['thantai']]}],
  ['nhau','Lai rai miền Tây','Bày mồi ra chiếu, cụng ly, con yếu thì say lăn ra ngủ.',{do:[['bamien']]}],
  ['cung','Thầy cúng bày mâm','Gõ mõ, vái ba vái. Có con rón rén cắp con gà.',{do:[['thaycung']]}],
  ['vietchu','Ông đồ viết chữ','Viết lên giấy đỏ rồi giơ lên khoe.',{do:[['ongdo']]}],
  ['cachep','Cưỡi cá chép','Táo quân cưỡi cá bay lên trời, lượn một vòng rồi được trả về.',{do:[['taoquan']]}],
  ['dibao','Đi bão','Vác cờ chạy, mấy con sau gõ nồi hò reo.',{do:[['cosao']]}],
  ['xeom','Chạy xe ôm','Đón một con lên sau, xóc một cái khách văng.',{do:[['xeom']]}],
  ['banpho','Bán phở','Nấu một tô bốc khói rồi mời khách.',{do:[['banpho']]}],
  ['hatquanho','Hát đối đáp','Một bên hát, một bên đáp.',{do:[['quanho','aodai']]}],
  ['didieu','Đi đều bước','Tập hợp, đi đều, chào.',{do:[['bodoi']]}],
  ['hocbai','Học bài','Chữ chưa vào thì đã gục, nghe trống trường giật mình chạy.',{do:[['hocsinh']]}],
  ['cutdua','Chẻ dưa hấu','Chẻ quả dưa rồi chia nhau ăn.',{do:[['duahau']]}],
  ['dungiao','Vua đi dạo','Vua đi trước, có con cầm lọng che.',{do:[['cungdinh']]}],
  ['gaygay','Gà gáy','Gáy một tiếng, cả nhà giật mình. Sáng sớm thì tự gáy.',{do:[['dau']]}]]),
...T('tet',[
  ['vocanh','Vỗ cành hoa','Hoa rụng, một cánh đậu lên mũi, hắt hơi.',{can:'cay',h:6}],
  ['ngugoc','Ngủ dưới gốc cây','Ngủ trưa, hoa rụng lên người.',{can:'cay',h:5,tc:{luoi:2.5}}],
  ['batbuom','Rình bướm bên cây','Vồ hụt mấy lần, cuối cùng bướm tự đậu lên mũi.',{can:'cay',h:4}],
  ['leocay','Trèo cây','Ngồi trên ngọn, cây oằn qua oằn lại rồi hất xuống.',{can:'cay',h:3,tc:{nghich:2,luoi:.2}}],
  ['rutlixi','Rút trộm lì xì','Rút một bao trên cây, tha ra chỗ khác ngồi cười.',{can:'cay',h:3}],
  ['anquat','Ăn vụng quất','Khều một quả ăn thử, chua nhăn mặt.',{can:'quat',h:4}],
  ['noibanh','Sưởi bên nồi bánh','Cả nhà xúm lại hơ lửa, có con cháy xém lông đuôi.',{can:'noi',h:6}],
  ['votbanh','Vớt trộm bánh chưng','Bánh nóng, tung qua tung lại, thổi phù phù rồi ăn.',{can:'noi',h:3}],
  ['banneu','Trèo cây nêu','Lên gần ngọn thì tre oằn xuống, bật một cái văng cả mèo.',{can:'neu',h:2}],
  ['docaneu','Đớp cá cây nêu','Nhảy hụt vài lần rồi ngậm được con cá, đu đưa.',{can:'neu',h:3}],
  ['cuoncau','Đu câu đối','Tấm lụa tự cuộn lên, kéo mèo tới nóc rồi thả rớt.',{can:'doi',h:3}],
  ['phaohoa','Ngắm pháo hoa','Cả nhà ngồi ngước nhìn, con nhát giật nảy.',{can:'cay|neu',h:1}],
  ['phao','Đốt pháo giao thừa','Đội mũ tiệc, bắn bảy quả. Chỉ có đúng đêm giao thừa.',{tay:1}]]),
...T('la',[
  ['laser','Chấm laser','Chấm đỏ chạy theo con trỏ, cả nhà đuổi bắt.',{tay:1}],
  ['thung','Lái thùng','Nhảy vào thùng rồi lái đi một vòng.'],
  ['caroi','Mưa cá','Cá rơi từ trên xuống, con nào nhanh con đó được.'],
  ['bong','Chùm bóng bay','Bám bóng bay lên. Bấm vào bóng cho nổ.'],
  ['robot','Robot hút bụi','Bị robot húc một cái, giật mình, rồi cưỡi luôn.'],
  ['cauca','Câu cá','Ngồi câu cạnh vũng nước, câu lên được món gì thì hên xui.'],
  ['anh','Chụp ảnh lấy liền','Đếm ba hai một, tạo dáng, rồi giơ tấm ảnh lên khoe.'],
  ['dualon','Đua mèo','Đếm ba hai một rồi chạy tới lá cờ, con thắng có cúp.',{it:2}],
  ['thap','Tháp mèo','Leo lên đầu nhau thành cái tháp, lắc lư rồi đổ.',{it:2}],
  ['diabay','Đĩa bay','Bị hút lên, thả xuống chỗ khác, đầu mọc ăng-ten.',{h:2}],
  ['cong','Cổng thần kỳ','Nhảy vào cổng dưới, rơi ra từ cổng trên, rơi mãi.',{h:2}],
  ['sieu','Siêu mèo','Khoác áo choàng bay quanh màn hình.',{h:2}],
  ['camap','Cá mập','Cái vây lượn quanh mèo. Hoá ra là con cá vàng.',{h:2}],
  ['dua','Quả dưa chuột','Dưa nhích lại sau lưng, quay ra thấy là nhảy dựng.'],
  ['mua','Đám mây khó tính','Mây đuổi theo mà mưa. Mèo che ô thì mây tức đánh sét.'],
  ['nhac','Nhảy theo nhạc','Cả nhà nhún nhảy cạnh cái loa.'],
  ['mo','Nằm mơ','Đang ngủ thì hiện ra giấc mơ có cá, có vương miện, có cuộn len.'],
  ['du','Nhảy dù','Cả nhà bung dù rơi từ trên xuống.',{h:1}],
  ['sang','Chào buổi sáng','Sáng sớm, lần đầu bạn mở máy thì giơ bảng mặt trời.',{tay:1}],
  ['cuoituan','Hết tuần','Chiều thứ sáu, giơ bảng cuộn len rủ chơi.',{tay:1}]]),
...T('gio',[
  ['nghi','Rủ nghỉ tay','Bạn ngồi liền quá lâu thì ngáp, vươn vai, giơ bảng nhắc đứng dậy.',{tay:1}],
  ['den','Bật đèn vàng','Tối thì kéo dây đèn cho màn hình vàng đỡ mỏi mắt, sáng thì kéo tắt.',{tay:1}],
  ['khuya','Nhắc đi ngủ','Sau 11 giờ đêm thì ngáp dài, giơ bảng có giờ.',{tay:1}],
  ['pin','Báo pin yếu','Máy đang chạy pin mà còn 20% thì giơ bảng.',{tay:1}]])];

const THEO=new Map(TRO.map(q=>[q.ma,q]));
export const tro=ma=>THEO.get(ma)||null,trongNhom=n=>TRO.filter(q=>q.n==n);
export const tenTro=ma=>THEO.get(ma)?.t||{nhacviec:'Nhắc việc',taptrung:'Phiên tập trung'}[ma]||'Trò mới';

/* ======================== mèo được tự làm gì, hay làm gì ========================
   uu: mã năm nhóm, trên hay dưới là hay gặp hay hiếm. vach: mấy nhóm đầu là được tự làm, từ vạch trở xuống thì thôi. pha: có cho mèo phá không. nhac: công tắc từng chuyện nhắc giờ */
export const NHIP=[['it','Ít'],['vua','Vừa'],['nhieu','Nhiều']];
const HE={it:2.6,vua:1,nhieu:.45};   // nhân vào quãng nghỉ giữa hai trò
export const thua=o=>HE[o.nhip]||1;
const NANG=[10,4.5,2.2,1,.5];   // nhóm đứng thứ mấy thì nặng chừng này
export const dangBat=(o,n)=>o.uu.indexOf(n)>=0&&o.uu.indexOf(n)<o.vach;
/* mèo có được tự làm trò này không. Người dùng gọi thì lúc nào cũng được */
export function duocLam(o,ma){const q=THEO.get(ma);if(!q)return true;if(q.n=='gio')return o.nhac[ma]!==false;if(q.pha&&(!o.pha||o.goc))return false;return dangBat(o,q.n)}
/* mỗi nhóm đang bật chiếm bao nhiêu phần trăm */
export const tyLe=o=>{const t=NANG.slice(0,o.vach).reduce((a,b)=>a+b,0);return o.uu.map((n,i)=>i<o.vach?Math.round(NANG[i]/t*100):0)};
/* trò này hợp với tính này tới đâu */
export const hop=(ma,tinh)=>THEO.get(ma)?.tc?.[tinh]??1;
/* bốc một trò trong danh sách L (thứ gì có `ma`): bốc nhóm theo thứ tự ưu tiên trước, rồi mới bốc trò trong nhóm theo độ hay gặp. tinh: tính của mấy con đang rảnh. Việc thường ngày vì vậy luôn nhiều hơn việc hiếm.
   gan: mấy trò vừa làm, mới nhất đứng đầu. Trong mỗi nhóm thì nghỉ những trò vừa làm, nhiều nhất là nửa nhóm, để nhóm ít trò không bị nhóm khác lấn chỗ */
const can=(L,f)=>{let t=Math.random()*L.reduce((a,q)=>a+f(q),0);for(const q of L)if((t-=f(q))<0)return q;return L.at(-1)};
export function boc(o,L,tinh=[],gan=[]){const G=o.uu.slice(0,o.vach).map((n,i)=>{let D=L.filter(q=>THEO.get(q.ma)?.n==n);const vua=gan.filter(m=>D.some(q=>q.ma==m)).slice(0,D.length>>1);D=D.filter(q=>q.ma!=gan[0]&&!vua.includes(q.ma));return{w:NANG[i],D}}).filter(g=>g.D.length);if(!G.length)return null;
  const nang=q=>(THEO.get(q.ma).h||1)*(tinh.length?Math.max(...tinh.map(t=>hop(q.ma,t))):1),g=can(G,g=>g.w);return g.D.some(q=>nang(q)>0)?can(g.D,nang):null}
/* người dùng kéo đổi thứ tự. Nhóm "Mèo bình thường" thì luôn được bật: mèo nào mà chẳng là mèo */
export function xepUu(o,uu,vach){const M=NHOM.map(q=>q[0]);let L=[...new Set((Array.isArray(uu)?uu:[]).filter(n=>M.includes(n)))];L.push(...M.filter(n=>!L.includes(n)));let v=Math.max(1,Math.min(M.length,Number.isInteger(vach)?vach:4));const i=L.indexOf('meo');if(i>=v){L.splice(i,1);L.splice(v-1,0,'meo')}o.uu=L;o.vach=v}

/* ======================== đọc lựa chọn đã lưu, kể cả của bản cũ ======================== */
export function docNep(o){const k={nhip:HE[o.nhip]?o.nhip:'vua',pha:o.pha!==false,nhac:{}};for(const n of NHAC)k.nhac[n]=o.nhac?.[n]!==false;
  if(Array.isArray(o.uu)){xepUu(k,o.uu,o.vach);return k}
  // bản có "nếp sống": ngoan là không phá và ít bày trò; trò nào đã tắt tay thì giữ ý đó
  xepUu(k,null,4);if(o.nep=='ngoan'){k.pha=false;k.nhip='it'}else if(o.nep=='tuy'&&Array.isArray(o.khoa)){for(const n of NHAC)if(o.khoa.includes(n))k.nhac[n]=false;if(['trom','chan','gat'].every(m=>o.khoa.includes(m)))k.pha=false}
  // bản cũ hơn nữa: "Tự có chuyện vui", "Nhắc nghỉ, nhắc ngủ, pin yếu"
  else if(!o.nep){if(o.nhac===false)for(const n of['nghi','khuya','pin'])k.nhac[n]=false;if(o.chuyen=='nhieu')k.nhip='nhieu';else if(['it','tat'].includes(o.chuyen))k.nhip='it'}if(o.nhip=='tat')k.nhip='it';return k}

/* ======================== trò này đang thiếu gì ======================== */
export const TEN_MON={cay:'cây Tết',quat:'cây quất',noi:'nồi bánh chưng',neu:'cây nêu',doi:'câu đối',bat:'bát ăn',thung:'thùng các-tông'};
const coMon=(o,m)=>m=='cay'?!!o.cay:m=='quat'?o.cay=='quat':o.bay.includes(m);
/* con nào phải mượn đồ gì mới đủ vai: mảng theo thứ tự con, null là giữ đồ đang mặc; false là không đủ con */
export function muonDo(q,o){const R=[null,null,null],ban=new Set();if(!q.do)return R;if(o.so<q.do.length)return false;const thieu=[];
  for(const L of q.do){const i=[0,1,2].slice(0,o.so).find(i=>!ban.has(i)&&L.includes(o.do[i]));if(i==null)thieu.push(L);else ban.add(i)}
  for(const L of thieu){const i=[0,1,2].slice(0,o.so).find(i=>!ban.has(i));ban.add(i);R[i]=L[0]}return R}
/* món phải bày tạm: {cay} hay {bay}, null là đã đủ */
export function muonMon(q,o){if(!q.can)return null;const L=q.can.split('|');if(L.some(m=>coMon(o,m)))return null;const m=L[0];return m=='cay'?{cay:'dao'}:m=='quat'?{cay:'quat'}:{bay:[...o.bay,m]}}
/* null là làm được ngay; con: thiếu mèo, phải nuôi thêm mới được; mon, do: thử thì mèo tự mượn tạm */
export function thieu(q,o,tenDo=k=>k){if(q.it>o.so)return{k:'con',t:`Cần nuôi ${q.it} con`};if(muonMon(q,o))return{k:'mon',t:'Cần bày '+q.can.split('|').map(m=>TEN_MON[m]).join(' hoặc ')};
  if(q.do){const R=muonDo(q,o);if(R===false||R.some(v=>v))return{k:'do',t:q.cd||'Cần mặc đồ '+q.do.map(L=>L.map(tenDo).join(' hoặc ')).join(' và ')}}return null}

/* ======================== mèo đang làm gì ======================== */
const DANG={idle:'Đứng ngó',sit:'Ngồi chơi',lie:'Nằm dài',sleep:'Đang ngủ',wake:'Vừa ngủ dậy',stretch:'Vươn vai',walk:'Đi dạo',run:'Đang chạy',stalk:'Rình con trỏ',pounce:'Vồ',lick:'Rửa mặt',ngap:'Ngáp',itch:'Gãi tai',knead:'Nhồi bột',shake:'Lắc mình',meow:'Đang kêu',purr:'Gừ gừ',pet:'Được vuốt ve',peek:'Ngó xuống dưới',aim:'Lấy đà nhảy',air:'Đang nhảy',climb:'Đang leo',land:'Vừa đáp xuống',held:'Đang bị nhấc',scare:'Giật mình',nest:'Ngồi trong thư mục',fall:'Té',roll:'Lăn',flip:'Nhào lộn'},
  CHO={floor:'dưới sàn',win:'trên nóc cửa sổ',mat:'trên dòng chữ',icon:'trên biểu tượng',in:'trong cửa sổ'};
/* tro: mã trò con này đang diễn, nếu có */
export function dangLam(c,ma){if(ma)return tenTro(ma);const t=DANG[c.s]||'Đi loanh quanh',o=['air','held','nest','climb'].includes(c.s)?null:c.home?'in':c.on?.kind;return CHO[o]?`${t}, ${CHO[o]}`:t}

/* ======================== sổ: mấy trò vừa diễn ======================== */
export class So{
  constructor(){this.L=[]}
  ghi(ma,con,goi,luc=Date.now()){const d=this.L[0];if(d&&d.ma==ma&&luc-d.luc<4e3)return;this.L.unshift({ma,con,goi:!!goi,luc});this.L.length=Math.min(this.L.length,40)}}
export const cachDay=(luc,nay=Date.now())=>{const p=Math.floor((nay-luc)/6e4);return p<1?'vừa xong':p<60?`${p} phút trước`:p<1440?`${Math.floor(p/60)} giờ trước`:'hôm qua'};
