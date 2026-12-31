// Bài thử bảng mèo (bang.js, dùng chung cho Ubuntu và Windows): trang nào, cỡ nào, mấy con cũng vẽ được; ô nào bấm cũng chạy, không ô nào mất tác dụng; chữ không tràn; kéo thả, gõ chữ, phím đều ăn.
// Chia phần cho chạy song song, PHAN: ve (vẽ mọi trang, mọi cỡ) · bam (bấm hết mọi ô) · keo (kéo thả) · go (gõ chữ, phím, menu)
(()=>{const loi=s=>{throw Error(s)},P=globalThis.PHAN||'keo',o=nha._opt,M=nha.mb,B=M.B;
  const buoc=(n=1)=>{for(let i=0;i<n;i++){nha.khung(1/60);for(const f of may._viec.splice(0))f()}};
  // cây bút giả: đo chữ như Segoe UI (tính dôi ra một chút), ghi lại chữ đã viết ở đâu
  const rong=(s,co,dam)=>[...s].reduce((a,c)=>a+(/[ .,:;!'|ilíìịĩỉIjftr()1]/.test(c)?.3:/[mwMWOÔƠQGĐ%&]/.test(c)?.82:c!=c.toLowerCase()?.66:.55),0)*co*(dam?1.06:1);
  let W=920,H=690,chu=[],co=13,dam=0,ox=0,oy=0,xep=[],P0=[0,0];
  const BUT={textExtents:s=>{const w=rong(s,co,dam);return{width:w,xAdvance:w}},setFontSize:v=>{co=v},selectFontFace:(a,b,c)=>{dam=c},moveTo:(x,y)=>{P0=[x,y]},save:()=>{xep.push([ox,oy])},restore:()=>{if(!xep.length)loi('restore thừa');[ox,oy]=xep.pop()},translate:(x,y)=>{if(!Number.isFinite(x+y))loi('dời bút hỏng');ox+=x;oy+=y},
    showText:s=>{if(typeof s!='string'||/undefined|null|NaN|\[object/.test(s))loi('chữ hỏng: '+s);if(![...P0,co].every(Number.isFinite))loi('chữ lạc '+s);chu.push({s,x:P0[0]+ox,y:P0[1]+oy,w:rong(s,co,dam),co})},hinh:(k,x,y,w,h)=>{if(![x,y,w,h].every(Number.isFinite))loi('hình lạc '+k);return may._hinh.has(k)}};
  const but=new Proxy(BUT,{get:(q,k)=>q[k]||(k=='duong'?undefined:(...L)=>{for(const v of L)if(typeof v=='number'&&!Number.isFinite(v))loi(`bút hỏng ${String(k)} ${L}`)})});
  const ve=(n=1,toi=false)=>{let r;for(let i=0;i<n;i++){chu=[];r=M.ve(but,W,H,1,.05,toi);if(xep.length)loi('quên restore');buoc()}return r},yen=toi=>{B.ban=true;for(let i=0;i<60;i++){ve(1,toi);if(!B.chay&&!B.ban)break}B.ban=true;ve(1,toi)};
  const tim=id=>B.ds.find(q=>q.id==id)||loi(`không thấy ô ${id} ở trang ${B.trang}: ${B.ds.map(q=>q.id)}`),giua=q=>[q.x+q.w/2,q.y+q.h/2],trang=t=>{B.mo(t);yen()};
  // kéo trang tới khi ô này nằm trong màn hình
  const toi=id=>{let q=tim(id);if(q.y0<4||q.y0+q.h0>H-4){M.chuot(5,0,q.y0+q.h0/2-H/2);yen();q=tim(id)}if(q.w<=0||q.h<=0)loi('cuộn mà không thấy '+id);return q};
  const bam=id=>{const[x,y]=giua(toi(id));M.chuot(0,x,y);if(B._tim(x,y)?.id!=id)loi(`ô ${id} bị ô ${B._tim(x,y)?.id} đè`);M.chuot(1,x,y);ve();M.chuot(2,x,y);ve(2)};
  const keoTu=(x,y,a,b,giuaDuong)=>{M.chuot(0,x,y);M.chuot(1,x,y);for(let i=1;i<=8;i++){M.chuot(0,x+(a-x)*i/8,y+(b-y)*i/8);ve()}giuaDuong?.();M.chuot(2,a,b);ve(3)},keo=(id,a,b,f)=>keoTu(...giua(toi(id)),a,b,f);
  // chữ phải nằm gọn trong cửa sổ, không chữ nào đè chữ nào
  const kiem=t=>{const L=chu.filter(q=>q.y>0&&q.y<H);for(const q of L)if(q.x<2||q.x+q.w>W-2)loi(`${t}: chữ tràn ra ngoài "${q.s}" ${q.x|0}..${q.x+q.w|0}`);
    for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const a=L[i],b=L[j];if(Math.abs(a.y-b.y)<Math.min(a.co,b.co)*.75&&a.x<b.x+b.w-3&&b.x<a.x+a.w-3)loi(`${t}: chữ đè nhau "${a.s}" và "${b.s}"`)}
    for(const q of B.ds)if(![q.x,q.y,q.w,q.h].every(Number.isFinite))loi(`${t}: ô hỏng ${q.id}`);const ds=B.ds.map(q=>q.id),trung=ds.filter((q,i)=>ds.indexOf(q)!=i);if(trung.length)loi(`${t}: trùng ô ${trung}`)};
  const T=['tong','meo','nha','chinh'],ra=[];buoc(60);im();M.mo('tong');if(!may._mo)loi('không mở được cửa sổ');ve();if(!B.s)loi('mở ra mà chưa có tình hình');yen();
  // đủ thứ đang diễn ra: tên dài, bày hết đồ, tám lời nhắc dài, đang tập trung, đèn đang bật, ngồi máy gần mười hai tiếng
  const day=()=>{nha.chon('so 3');for(let i=0;i<3;i++)nha.chon('ten '+i,'Bánh Mì Bơ Tỏi');['bat','thung','noi','neu','doi'].forEach((k,i)=>nha.chon('dat '+k,.1+.17*i));nha.chon('cay quat');nha.chon('mu nonLa');for(let i=0;i<8;i++)nha.chon(i%2?'viec':'hen 90',i%2?{t:'Gọi điện cho mẹ rồi mua sữa cho em bé nhé',g:'7:30'}:'Uống thuốc');nha.chon('den');nha.chon('tt 50');Object.assign(o.dh,{hom:43140,lam:43140,dai:43140,cu:[[new Date(Date.now()-864e5).toISOString().slice(0,10),30000]]})};

  if(P=='ve'){
    // mọi trang, một tới ba con, ba cỡ cửa sổ, nền sáng và tối, cuộn từ trên xuống dưới
    const xem=nhan=>{for(const[w,h,nen]of[[920,690,false],[800,480,true],[1500,980,false]]){W=w;H=h;for(const t of T){trang(t);let v=0;for(;v<12;v++){yen(nen);kiem(`${t} ${w}x${h} ${nhan}`);const q=B.cuon[t];if(q.d>=q.h-H-1)break;M.chuot(5,0,H*.7)}if(v==12)loi('cuộn hoài không hết '+t);if(B.cuon[t])B.cuon[t].d=0}}};
    day();xem('ba con, đủ đồ');nha.chon('tt 0');nha.chon('den');while(o.viec.length)nha.chon('boviec 0');nha.chon('so 1');nha.chon('mau 0 rieng');nha.chon('long kieu','khoang');nha.chon('long mat2');xem('một con, lông tự pha');nha.chon('so 2');nha.chon('tat');xem('tắt mèo');ra.push(may._hinh.size+' hình')}

  if(P=='bam'){
    // bấm mọi ô của mọi trang: chạy được, và ô nào cũng phải làm gì đó đổi
    day();nha.chon('mau 1 rieng');nha.chon('tt 0');buoc(200);let so=0;may.datTuChay=v=>{may._tuChay=v};may.tuChay=()=>!!may._tuChay;may.moAnh=()=>{so++};const thay=new Set,bo=/^(thoat|san|guong|manhinh|thanh|tat|do-)/;
    const anh=()=>JSON.stringify([o,nha._bang.con,B.bo,B.trang,B.khi,B.oGo,may._mau,so,!!nha._can,B.bao_?.t,nha.bay.L.map(d=>d.ma),nha.bay.doi,nha._muon,nha.sk.dien?.su.ma,nha.meo.map(m=>m.pet.cat.s),may.dem.anh,may._tuChay]);
    for(const t of T)for(let v=0;v<3;v++){trang(t);nha.chon('con 1');yen();for(const id of B.ds.map(q=>q.id)){if(thay.has(id)||bo.test(id))continue;if(B.trang!=t)B.mo(t);if(o.so<3)nha.chon('so 3');nha.chon('con 1');if(o.mau[1]!='rieng')nha.chon('mau 1 rieng');M.moi();yen();const q=B.ds.find(q=>q.id==id);if(!q||q.tat)continue;thay.add(id);if(!q.bam&&!q.nam)continue;
      const a=anh(),dangChon=q.nam||/^(con1|long-rieng|bo-|mu-|giong|tinh-|muc-)/.test(id);bam(id);buoc(3);const doi=anh()!=a;if(may._go!=null)M.goXong(false);if(!dangChon&&!doi)loi(`bấm ${id} ở trang ${t} mà không có gì đổi`);if(nha._can)nha.chon('can');nha.bay.dung();nha.sk.dung();if(nha._muon)buoc(150);B.bao_=null}}
    // tủ đồ: bộ nào cũng có mặt
    trang('meo');const co_=new Set;for(const b of['tet','que','giap','dep']){bam('bo-'+b);yen();for(const q of B.ds)if(/^ao-/.test(q.id))co_.add(q.id.slice(3))}const sot=Object.keys(MEO2D.DO).filter(k=>!co_.has(k));if(sot.length)loi('đồ không có trong tủ: '+sot);ra.push(`${thay.size} ô, ${co_.size} bộ đồ`)}

  if(P=='keo'){
    nha.chon('so 2');buoc(300);nha.chon('con 1');trang('meo');
    // tủ đồ: kéo vào mèo là mặc, thả hụt thì thôi, kéo từ mèo ra ngoài là cởi
    H=900;B.bo='tet';yen();const g=()=>giua(tim('guong')),ao=n=>B.ds.filter(q=>/^ao-/.test(q.id)&&q.y>0&&q.y+q.h<H)[n].id,id=ao(1);keo(id,...g(),()=>{if(B.dich!='guong')loi('cầm áo trên mèo mà không sáng');if(may._tro!='cam')loi('con trỏ chưa đổi '+may._tro)});if(o.do[1]!=id.slice(3)||o.do[0])loi('kéo đồ vào mà không mặc '+o.do);
    yen();keo(ao(2),40,H-10);if(o.do[1]!=id.slice(3))loi('thả hụt mà vẫn đổi đồ '+o.do);yen();if(B.veCho)loi('món thả hụt chưa về chỗ');B.cuon.meo.d=0;yen();const[gx,gy]=g();keoTu(gx,gy,W-8,gy);if(o.do[1])loi('kéo ra mà chưa cởi '+o.do);
    B.cuon.meo.d=0;yen();keo('long-muop',...g());if(o.mau[1]!='muop')loi('kéo màu lông '+o.mau);const keoCo=v=>{const c=toi('co');keoTu(...giua(c),v?c.x+c.w+90:c.x-90,c.y+4);buoc(60)};keoCo(1);if(o.co[1]!=1.3||o.co[0]==1.3)loi('kéo cỡ '+o.co);if(JSON.parse(may.luuLai).co[1]!=1.3)loi('kéo cỡ mà chưa lưu');keoCo(0);if(o.co[1]!=.4)loi('kéo nhỏ hết cỡ '+o.co);nha.chon('co 1',.78);
    // nhà cửa: kéo từ kệ lên màn hình, dời chỗ, kéo ra ngoài là cất
    trang('nha');const cho=u=>{const q=tim('manhinh');return[q.x+q.w*u,q.y+q.h*.7]};keo('ke-bat',...cho(.6));yen();if(!o.bay.includes('bat')||Math.abs(o.doX.bat-.6)>.02)loi('thả bát '+JSON.stringify([o.bay,o.doX]));keo('ke-dao',...cho(.85));keo('ke-mai',...cho(.8));yen();if(o.cay!='mai'||B.ds.some(q=>q.id=='do-dao'))loi('đổi cây '+o.cay);
    keo('do-bat',...cho(.25));yen();if(Math.abs(o.doX.bat-.25)>.03)loi('dời bát '+o.doX.bat);keo('do-bat',cho(.25)[0],H-4);yen();if(o.bay.includes('bat'))loi('kéo xuống mà chưa cất');keo('ke-noi',30,300);if(o.bay.includes('noi'))loi('thả ngoài màn hình mà vẫn bày');yen();bam('ke-thung');yen();bam('ke-mai');if(o.cay||!o.bay.includes('thung'))loi('bấm trên kệ '+o.cay+o.bay);keo('ke-neu',...cho(.5));yen();bam('choDo');if(Object.keys(o.doX).length)loi('chưa xếp lại '+JSON.stringify(o.doX));
    // cài đặt: kéo nhóm trò lên xuống, qua vạch
    trang('chinh');if(o.uu.join()!='meo,nhau,do,tet,la'||o.vach!=4)loi('thứ tự lúc đầu '+o.uu);const d=n=>giua(toi('nhom-'+n)),keoNhom=(n,y)=>{const[a,b]=d(n);keoTu(a,b,a,y);yen()};keoNhom('tet',d('nhau')[1]-20);if(o.uu.join()!='meo,tet,nhau,do,la'||o.vach!=4)loi('kéo Tết lên '+o.uu+o.vach);keoNhom('la',d('do')[1]-10);if(o.vach!=5)loi('kéo Chuyện lạ lên trên vạch '+o.uu+o.vach);keoNhom('do',d('tet')[1]+400);if(o.uu.at(-1)!='do'||o.vach!=4)loi('kéo Trang phục xuống dưới vạch '+o.uu+o.vach);
    keoNhom('meo',d('do')[1]+60);if(o.uu.indexOf('meo')>=o.vach)loi('mèo bình thường mà bị tắt '+o.uu+o.vach);if(JSON.parse(may.luuLai).uu.join()!=o.uu.join())loi('thứ tự chưa lưu');const t0=o.denTu,q=toi('denTu');keoTu(...giua(q),q.x+q.w/2+60,q.y+q.h/2);if(o.denTu==t0||o.denTu>23)loi('kéo giờ bật đèn '+o.denTu);
    // tổng quan: thả đồ chơi vào phòng
    trang('tong');const san=()=>giua(tim('san'));keo('mon-chuot',...san());let co=0;for(let i=0;i<400&&!co;i++){buoc();co=nha.bay.L.some(d=>d.ma=='chuotdc')}if(!co)loi('thả chuột đồ chơi mà không chạy');nha.bay.dung();buoc(60);yen();keo('mon-hat',40,H-8);buoc(5);if(nha.bay.L.length||nha.bay.doi)loi('thả ngoài phòng mà vẫn cho ăn');yen();keo('mon-can',...san());if(!nha._can)loi('thả cần câu vào mà chưa cầm');nha.chon('can');nha.bay.dung();buoc(120);yen();keo('mon-ngu',...san());let ngu=0;for(let i=0;i<1500&&!ngu;i++){buoc();ngu=nha.meo.every(m=>['ngap','lie','sleep','nest'].includes(m.pet.cat.s))}if(!ngu)loi('bảo ngủ mà chưa ngủ '+nha.meo.map(m=>m.pet.cat.s));
    // đang kéo mà mất chuột thì buông, không kẹt
    trang('meo');const[x,y]=giua(tim('long-xam'));M.chuot(0,x,y);M.chuot(1,x,y);M.chuot(0,x-60,y-40);ve();M.chuot(4,0,0);ve(3);if(B.giu)loi('mất chuột mà còn cầm');M.chuot(3,0,0);ve();ra.push('kéo thả ổn')}

  if(P=='go'){
    nha.chon('so 1');trang('meo');const go=(id,t,nhan=true)=>{bam(id);if(may._go==null)loi(`bấm ${id} mà không mở ô gõ`);may._go=t;M.goXong(nhan);ve(2)};go('ten','  Bánh Bao Rất Là Dài Ơi Là Dài ');if(o.ten[0].length>14||!o.ten[0].startsWith('Bánh Bao'))loi('tên '+o.ten[0]);go('ten','bỏ',false);if(o.ten[0]=='bỏ')loi('bấm Esc mà vẫn nhận');bam('ten');may._go='Mỡ';bam('long-xam');if(o.ten[0]!='Mỡ'||o.mau[0]!='xam')loi('bấm chỗ khác lúc đang gõ '+o.ten[0]+o.mau[0]);
    bam('long-rieng');yen();bam('mau-nen');M.mauXong('#aabbcc');if(o.long[0].nen!='#aabbcc')loi('chọn màu '+JSON.stringify(o.long[0]));ve();bam('mau-mat');M.mauXong(null);
    trang('chinh');const khi=v=>{const q=toi('khi'),x=v?q.x+20:q.x+q.w-20,y=q.y+q.h/2;M.chuot(1,x,y);M.chuot(2,x,y);yen()};go('loi','Uống nước');bam('themviec');if(o.viec.length!=1||o.viec[0].t!='Uống nước'||o.viec[0].g)loi('thêm lời nhắc '+JSON.stringify(o.viec));yen();khi(0);go('loi','Dậy');go('gio','99h');bam('themviec');if(o.viec.length!=1)loi('giờ sai mà vẫn nhận');go('gio','7h');bam('themviec');if(o.viec[1]?.g!='07:00')loi('nhắc mỗi ngày '+JSON.stringify(o.viec));yen();bam('boviec0');if(o.viec.length!=1||o.viec[0].t!='Dậy')loi('bỏ lời nhắc '+JSON.stringify(o.viec));
    // chỉ dùng phím: Tab đi hết mọi ô rồi quay vòng, Enter bấm, mũi tên kéo
    for(const t of T){trang(t);B.tieu=null;const thay=new Set;for(let i=0;i<150;i++){M.phim('Tab');yen();if(thay.has(B.tieu))break;thay.add(B.tieu);const q=tim(B.tieu);if(q.h<=0)loi('Tab tới ô khuất '+B.tieu)}const can=B.ds.filter(q=>!q.tat&&!q.ngoaiTab&&(q.bam||q.phim)).map(q=>q.id).filter(q=>!thay.has(q));if(can.length)loi(`${t}: Tab không tới được ${can}`)}
    trang('chinh');B.tieu='nhom-nhau';M.phim('Down');yen();if(o.uu.indexOf('nhau')!=2)loi('phím xuống '+o.uu);trang('meo');B.tieu='co';const c0=o.co[0];M.phim('Right');ve(2);if(!(o.co[0]>c0))loi('phím phải '+o.co);B.tieu='muc-nha';M.phim('Enter');if(B.trang!='nha')loi('Enter');yen();B.tieu=null;M.phim('Escape');if(may._mo)loi('Esc mà chưa đóng');M.mo();
    // để yên thì vẽ thưa, không vẽ lại khi không có gì đổi
    trang('chinh');nha.meo.forEach(m=>m.pet.cat.set('sleep',{dur:9e3}));yen();ve(3);let r=ve();if(!(r>.05))loi('trang Cài đặt đứng yên mà vẫn vẽ dồn '+r);trang('tong');yen();ve(3);may._dung=false;r=ve();may._dung=true;if(!(r>.1))loi('ở cửa sổ khác mà vẫn vẽ dày '+r);
    // menu ở khay: gọn, đủ bốn món đồ chơi, tắt được
    const ds=()=>nha.menu().filter(q=>q).map(q=>q.ma);if(ds().join()!='bang,hat,chuot,ngu,can,tat,thoat')loi('menu '+ds());nha.chon('tt 25');nha.chon('den');if(!ds().includes('tt 0')||!ds().includes('den'))loi('menu lúc đang tập trung '+ds());nha.chon('tt 0');nha.chon('den');nha.chon('tat');if(ds().join()!='bang,tat,thoat'||!nha.menu().some(q=>q?.t=='Bật mèo'))loi('menu lúc tắt '+ds());ra.push('gõ, phím, menu ổn')}
  return P+' '+ra.join(', ')})()
