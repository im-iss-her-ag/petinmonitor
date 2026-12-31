// Danh mục chung của Mèo nhà: mèo biết làm những gì, mỗi trò tả một câu, thuộc nhóm nào, cần gì mới làm được, lúc nào thì được tự làm.
// Bảng mèo (hai bản Ubuntu, Windows), menu và bộ não của mèo đều đọc từ đây. Thêm trò mới là phải thêm vào đây, bài thử `danh_muc` bắt lỗi nếu quên.
// Không biết gì về GNOME hay Windows.

/* ======================== nhóm: [mã, tên, tả] ======================== */
export const NHOM=[
  ['bannang','Bản năng','Thói quen của một con mèo bình thường'],
  ['quanhban','Quanh tay bạn','Mèo để ý con trỏ, nhịp gõ phím, lúc bạn đi và về'],
  ['pha','Mèo phá','Đụng tới con trỏ hoặc che chỗ làm. Nếp Ngoan thì không có'],
  ['voinhau','Chơi với nhau','Cần từ hai con trở lên'],
  ['dochoi','Đồ chơi, đồ ăn','Bát ăn, thùng các-tông, cần câu và mấy món mèo tự bày ra'],
  ['tet','Góc Tết','Cần bày cây hoặc đồ Tết ở trang Nhà cửa'],
  ['nghe','Theo trang phục','Mặc đồ nào làm nghề đó'],
  ['la','Chuyện lạ','Lâu lâu mới gặp một lần'],
  ['gio','Giờ giấc','Mèo nhìn đồng hồ và nhắc bạn']];

/* ======================== trò ========================
   ma mã · n nhóm · t tên · mt tả một câu · it cần ít nhất mấy con · can cần bày món gì (a|b là một trong hai) · do cần mấy con mặc đồ gì ([[bộ này hoặc bộ này], [con thứ hai]]) · cd câu nói thay cho phần cần gì
   tay chỉ có khi được gọi, không tự làm · tu chỉ tự xảy ra, không gọi được · gan: tìm chỗ nào khi chưa có */
const T=(n,L)=>L.map(([ma,t,mt,o])=>({ma,n,t,mt,it:1,...o}));
export const TRO=[
...T('bannang',[
  ['leocua','Leo trèo','Nhảy lên nóc cửa sổ, lên dòng chữ, lên biểu tượng, chui vào trong cửa sổ đi lại.'],
  ['chuithumuc','Chui vào thư mục','Nhảy vào một thư mục trên màn hình nền, thò đầu ra ngó.',{tu:1}],
  ['chayloan','Chạy loạn','Tự dưng lên cơn, phóng từ đầu này sang đầu kia rồi thôi.'],
  ['nung','Làm nũng','Vươn vai, nhồi bột, thả tim. Mỗi con một kiểu.',{tay:1}]]),
...T('quanhban',[
  ['rinhchuot','Rình con trỏ','Con trỏ ở gần thì nhích mông lấy đà rồi vồ.',{tu:1}],
  ['quanchu','Quấn chủ','Lại nằm cạnh con trỏ. Càng thân càng hay lại.',{tu:1}],
  ['go','Gõ phím cùng bạn','Bạn gõ đều tay thì mèo gõ theo. Mèo chỉ biết có phím vừa gõ, không biết phím nào.',{tu:1}],
  ['lacchuot','Chóng mặt','Lắc con trỏ thật nhanh, mèo nhìn theo tới hoa mắt.'],
  ['don','Ra đón chủ','Bạn rời máy hơn 10 phút rồi quay lại thì cả nhà chạy ra mừng, con thân nhất tha quà về.']]),
...T('pha',[
  ['trom','Cắp con trỏ','Ngậm con trỏ chạy nhiều nhất 5 giây. Giật mạnh hoặc bấm chuột là mèo nhả.'],
  ['chan','Nằm chắn chỗ làm','Nằm ngay giữa cửa sổ bạn đang dùng. Bấm vào mèo thì mèo đi.'],
  ['gat','Gạt cốc','Gạt một cái cốc từ nóc cửa sổ xuống, vừa gạt vừa nhìn bạn. Cốc vẽ, không hỏng gì.']]),
...T('voinhau',[
  ['liem','Liếm lông cho nhau','Con này liếm cho con kia. Con chảnh thì tát nhẹ rồi quay lưng.',{it:2}],
  ['chong','Ngủ chồng đống','Con ham ngủ nằm dưới, mấy con kia leo lên trên.',{it:2}],
  ['gianh','Giành chỗ','Đòi đúng chỗ con kia đang ngồi, ủn bằng đầu ba lần.',{it:2}],
  ['vat','Vật nhau','Cuộn thành một cục bông, văng ra rồi làm hoà.',{it:2}],
  ['duoi','Rượt nhau','Đuổi quanh sàn, bắt được thì đổi vai.',{it:2}],
  ['dualon','Đua mèo','Đếm ba hai một rồi chạy tới lá cờ, con thắng có cúp.',{it:2}],
  ['thap','Tháp mèo','Leo lên đầu nhau thành cái tháp, lắc lư rồi đổ.',{it:2}],
  ['gap','Đồ hợp nhau','Cô dâu dụi đầu chú rể, bộ đội chào nhau, hổ doạ chuột, hai con mặc giống nhau thì ngó nhau.',{it:2,do:[['ho'],['chuot']],cd:'Cần 2 con mặc đồ hợp nhau'}]]),
...T('dochoi',[
  ['hat','Lắc hộp hạt','Hạt rơi rào rào vào bát, cả nhà chạy tới ăn.',{can:'bat',tay:1}],
  ['an','Tự ra ăn','Trong bát còn hạt thì đói lúc nào ăn lúc đó.',{can:'bat'}],
  ['xin','Xin ăn','Bát cạn thì ngồi cạnh khều khều, nhìn bạn. Bấm vào bát để đổ thêm.',{can:'bat',tu:1}],
  ['chuithung','Chui vào thùng','Ở luôn trong thùng, con trỏ tới gần thì vồ, chán thì ngủ.',{can:'thung'}],
  ['cancau','Cần câu lông vũ','Cần câu nằm ở con trỏ, rê cho mèo nhảy bắt. Bấm chuột để cất.',{tay:1}],
  ['laser','Chấm laser','Chấm đỏ chạy theo con trỏ, cả nhà đuổi bắt.',{tay:1}],
  ['len','Cuộn len','Đuổi cuộn len lăn, vồ được thì ôm.'],
  ['thung','Lái thùng','Nhảy vào thùng rồi lái đi một vòng.'],
  ['caroi','Mưa cá','Cá rơi từ trên xuống, con nào nhanh con đó được.'],
  ['bong','Chùm bóng bay','Bám bóng bay lên. Bấm vào bóng cho nổ.'],
  ['robot','Robot hút bụi','Bị robot húc một cái, giật mình, rồi cưỡi luôn.'],
  ['cauca','Câu cá','Ngồi câu cạnh vũng nước, câu lên được món gì thì hên xui.'],
  ['anh','Chụp ảnh lấy liền','Đếm ba hai một, tạo dáng, rồi giơ tấm ảnh lên khoe.']]),
...T('tet',[
  ['vocanh','Vỗ cành hoa','Hoa rụng, một cánh đậu lên mũi, hắt hơi.',{can:'cay'}],
  ['leocay','Trèo cây','Ngồi trên ngọn, cây oằn qua oằn lại rồi hất xuống.',{can:'cay'}],
  ['rutlixi','Rút trộm lì xì','Rút một bao trên cây, tha ra chỗ khác ngồi cười.',{can:'cay'}],
  ['ngugoc','Ngủ dưới gốc cây','Ngủ trưa, hoa rụng lên người.',{can:'cay'}],
  ['batbuom','Rình bướm','Vồ hụt mấy lần, cuối cùng bướm tự đậu lên mũi.',{can:'cay'}],
  ['anquat','Ăn vụng quất','Khều một quả ăn thử, chua nhăn mặt.',{can:'quat'}],
  ['noibanh','Sưởi bên nồi bánh','Cả nhà xúm lại hơ lửa, có con cháy xém lông đuôi.',{can:'noi'}],
  ['votbanh','Vớt trộm bánh chưng','Bánh nóng, tung qua tung lại, thổi phù phù rồi ăn.',{can:'noi'}],
  ['banneu','Trèo cây nêu','Lên gần ngọn thì tre oằn xuống, bật một cái văng cả mèo.',{can:'neu'}],
  ['docaneu','Đớp cá cây nêu','Nhảy hụt vài lần rồi ngậm được con cá, đu đưa.',{can:'neu'}],
  ['cuoncau','Đu câu đối','Tấm lụa tự cuộn lên, kéo mèo tới nóc rồi thả rớt.',{can:'doi'}],
  ['phaohoa','Ngắm pháo hoa','Cả nhà ngồi ngước nhìn, con nhát giật nảy.',{can:'cay|neu'}]]),
...T('nghe',[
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
...T('la',[
  ['diabay','Đĩa bay','Bị hút lên, thả xuống chỗ khác, đầu mọc ăng-ten.'],
  ['cong','Cổng thần kỳ','Nhảy vào cổng dưới, rơi ra từ cổng trên, rơi mãi.'],
  ['sieu','Siêu mèo','Khoác áo choàng bay quanh màn hình.'],
  ['camap','Cá mập','Cái vây lượn quanh mèo. Hoá ra là con cá vàng.'],
  ['dua','Quả dưa chuột','Dưa nhích lại sau lưng, quay ra thấy là nhảy dựng.'],
  ['mua','Đám mây khó tính','Mây đuổi theo mà mưa. Mèo che ô thì mây tức đánh sét.'],
  ['buom','Bướm, đom đóm','Ban ngày là bướm, tối là đom đóm. Đậu lên mũi thì mèo hắt hơi.'],
  ['nhac','Nhảy theo nhạc','Cả nhà nhún nhảy cạnh cái loa.'],
  ['mo','Nằm mơ','Đang ngủ thì hiện ra giấc mơ có cá, có vương miện, có cuộn len.'],
  ['du','Nhảy dù','Cả nhà bung dù rơi từ trên xuống. Lúc mới mở máy cũng vậy.'],
  ['phao','Đốt pháo hoa','Đội mũ tiệc, bắn bảy quả. Giao thừa thì tự bắn.']]),
...T('gio',[
  ['sang','Chào buổi sáng','Từ 5 đến 10 giờ, lần đầu bạn mở máy thì giơ bảng mặt trời.'],
  ['doian','Đòi ăn trưa','Tầm 11 giờ rưỡi tới 1 giờ, bưng cái tô không tới trước mặt bạn.'],
  ['nghi','Rủ nghỉ tay','Bạn ngồi liền quá lâu thì ngáp, vươn vai, giơ bảng nhắc đứng dậy.'],
  ['den','Bật đèn vàng','Tối thì kéo dây đèn cho màn hình vàng đỡ mỏi mắt, sáng thì kéo tắt.'],
  ['khuya','Nhắc đi ngủ','Sau 11 giờ đêm thì ngáp dài, giơ bảng có giờ.'],
  ['pin','Báo pin yếu','Máy đang chạy pin mà còn 20% thì giơ bảng.'],
  ['cuoituan','Hết tuần','5 giờ chiều thứ sáu, giơ bảng cuộn len rủ chơi.']])];

const THEO=new Map(TRO.map(q=>[q.ma,q])),CUA=n=>TRO.filter(q=>q.n==n);
export const tro=ma=>THEO.get(ma)||null,trongNhom=CUA;
export const tenTro=ma=>THEO.get(ma)?.t||{nhacviec:'Nhắc việc',taptrung:'Phiên tập trung'}[ma]||'Trò mới';

/* ======================== nếp sống: mèo được tự làm gì ======================== */
export const NEP=[
  ['minh','Sống là chính mình','Mèo tự quyết hết: làm gì, lúc nào, tuỳ tính từng con.'],
  ['ngoan','Ngoan','Không phá, lâu lâu mới bày trò. Hợp lúc làm việc.'],
  ['tuy','Theo ý bạn','Chỉ tự làm những trò bạn bật ở trang Trò của mèo.']];
export const NHIP=[['nhieu','Luôn tay'],['vua','Vừa vừa'],['it','Lâu lâu'],['tat','Chỉ khi gọi']];
const HE={nhieu:.6,vua:1,it:4.5,tat:1};   // nhân vào quãng nghỉ giữa hai trò
/* trò có công tắc: loại chỉ làm khi được gọi thì không cần */
export const coNut=q=>!q.tay,NUT=TRO.filter(coNut).map(q=>q.ma);
const KHOA_PHA=TRO.filter(q=>q.n=='pha').map(q=>q.ma);
/* lựa chọn đang có hiệu lực, tính theo nếp sống */
export const hieuLuc=o=>o.nep=='ngoan'?{khoa:KHOA_PHA,nhip:'it'}:o.nep=='tuy'?{khoa:o.khoa,nhip:o.nhip}:{khoa:[],nhip:'vua'};
/* mèo có được tự làm trò này không. Người dùng gọi thì lúc nào cũng được */
export const duocLam=(o,ma)=>!(o.goc&&KHOA_PHA.includes(ma))&&!hieuLuc(o).khoa.includes(ma);
export const nhipCua=o=>hieuLuc(o).nhip,thua=o=>HE[nhipCua(o)];
/* đổi một công tắc là chuyển sang "Theo ý bạn", bắt đầu từ đúng những gì đang thấy trên bảng */
const sangTuy=o=>{if(o.nep=='tuy')return;const h=hieuLuc(o);o.khoa=[...h.khoa];o.nhip=h.nhip;o.nep='tuy'};
export function batTat(o,ma){if(!NUT.includes(ma))return;sangTuy(o);o.khoa=o.khoa.includes(ma)?o.khoa.filter(k=>k!=ma):[...o.khoa,ma]}
export function batNhom(o,n){const L=CUA(n).filter(coNut).map(q=>q.ma);if(!L.length)return;sangTuy(o);const con=L.some(k=>!o.khoa.includes(k));o.khoa=o.khoa.filter(k=>!L.includes(k));if(con)o.khoa.push(...L)}   // còn trò nào bật thì tắt hết, tắt hết rồi thì bật lại hết
export function doiNhip(o,v){if(!HE[v])return;sangTuy(o);o.nhip=v}
/* nhóm này đang bật mấy trên mấy */
export const demNhom=(o,n)=>{const k=hieuLuc(o).khoa,L=CUA(n).filter(coNut);return[L.filter(q=>!k.includes(q.ma)).length,L.length]};

/* ======================== đọc lựa chọn đã lưu, kể cả của bản cũ ======================== */
const THE=(L,v,m)=>L.some(q=>(Array.isArray(q)?q[0]:q)===v)?v:m;
export function docNep(o){
  if(NEP.some(q=>q[0]==o.nep))return{nep:o.nep,nhip:THE(NHIP,o.nhip,'vua'),khoa:Array.isArray(o.khoa)?NUT.filter(k=>o.khoa.includes(k)):[]};
  // bản trước ngày có danh mục: "Cho mèo phá", "Tự có chuyện vui", "Nhắc nghỉ, nhắc ngủ, pin yếu"
  const k={nep:'minh',nhip:'vua',khoa:[]};if(o.pha===false)k.khoa.push(...KHOA_PHA);if(o.nhac===false)k.khoa.push('sang','nghi','khuya','pin','cuoituan');if(['nhieu','it','tat'].includes(o.chuyen))k.nhip=o.chuyen;if(k.khoa.length||k.nhip!='vua')k.nep='tuy';return k}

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
const DANG={idle:'Đứng ngó',sit:'Ngồi chơi',lie:'Nằm dài',sleep:'Đang ngủ',wake:'Vừa ngủ dậy',stretch:'Vươn vai',walk:'Đi dạo',run:'Đang chạy',stalk:'Rình con trỏ',pounce:'Vồ',lick:'Liếm lông',itch:'Gãi tai',knead:'Nhồi bột',shake:'Lắc mình',meow:'Đang kêu',purr:'Gừ gừ',pet:'Được vuốt ve',peek:'Ngó xuống dưới',aim:'Lấy đà nhảy',air:'Đang nhảy',climb:'Đang leo',land:'Vừa đáp xuống',held:'Đang bị nhấc',scare:'Giật mình',nest:'Ngồi trong thư mục',fall:'Té',roll:'Lăn',flip:'Nhào lộn'},
  CHO={floor:'dưới sàn',win:'trên nóc cửa sổ',mat:'trên dòng chữ',icon:'trên biểu tượng',in:'trong cửa sổ'};
/* tro: mã trò con này đang diễn, nếu có */
export function dangLam(c,ma){if(ma)return tenTro(ma);const t=DANG[c.s]||'Đi loanh quanh',o=['air','held','nest','climb'].includes(c.s)?null:c.home?'in':c.on?.kind;return CHO[o]?`${t}, ${CHO[o]}`:t}

/* ======================== sổ: mấy trò vừa diễn ======================== */
export class So{
  constructor(){this.L=[]}
  ghi(ma,con,goi,luc=Date.now()){const d=this.L[0];if(d&&d.ma==ma&&luc-d.luc<4e3)return;this.L.unshift({ma,con,goi:!!goi,luc});this.L.length=Math.min(this.L.length,40)}}
export const cachDay=(luc,nay=Date.now())=>{const p=Math.floor((nay-luc)/6e4);return p<1?'vừa xong':p<60?`${p} phút trước`:p<1440?`${Math.floor(p/60)} giờ trước`:'hôm qua'};
