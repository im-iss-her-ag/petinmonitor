// Thử phần dùng chung trên máy nào cũng được: da mèo bản Rust khớp bản JavaScript, và cả nhà mèo sống được lâu trên một màn hình giả.
use meo_nha::{ghep::{Mon, Ra}, nao::{Nao, SO_THAY, nap_hinh}, ve::{Chu, ve_js, ve_lop}};
use rquickjs::{Context, Ctx, Function, Runtime};
use std::{cell::RefCell, collections::BTreeMap, rc::Rc};

#[test]
fn ve_khop_ban_javascript() {
    // dựng mọi dáng, mọi màu bằng bản gốc rồi bằng bản có thay hàm, so từng điểm
    let ve = |nhanh| { let rt = Runtime::new().unwrap(); let c = Context::full(&rt).unwrap(); c.with(|c| { let n = nap_hinh(&c, nhanh).unwrap(); if nhanh { assert_eq!(n, SO_THAY, "meo2d.js đã đổi, cần sửa bảng THAY trong src/nao.rs") }
        c.eval::<Vec<f64>, _>(r#"(()=>{const M=MEO2D,o=[];let n=0;for(const a of Object.keys(M.C.beo.dt))for(const u of [.1,.6])for(const lat of [1,-1]){const mau=Object.keys(M.MAU)[n++%5],r=M.build('beo',M.xoayNguoi(M.dang('beo',a,M.CHU_KY.beo[a]*u),n%3/2),{mau,lat,vien:4,h:[7,8.5,11][n%3]});for(const q of r.parts){o.push(q.p.length);for(const p of q.p)o.push(p[0],p[1])}}return o})()"#).unwrap() }) };
    let (goc, moi) = (ve(false), ve(true)); assert_eq!(goc.len(), moi.len()); assert!(goc.len() > 20000); let lech = goc.iter().zip(&moi).map(|(a, b)| (a - b).abs()).fold(0., f64::max); assert!(lech < 1e-6, "lệch {lech}");
}

#[test]
fn net_khop_ban_javascript() {
    let ve = |nhanh| { let rt = Runtime::new().unwrap(); let c = Context::full(&rt).unwrap(); c.with(|c| { nap_hinh(&c, nhanh).unwrap();
        let f: Function = c.eval("cr=>{cr.translate(160,280);cr.scale(-.5,.5);MEO2D.cairo(cr,'beo',MEO2D.dang('beo','ngoi',.6),{mau:'muop',vien:4,h:9})}").unwrap(); ve_js(c.clone(), 320, 300, None, f).unwrap() }) };
    let (a, b) = (ve(false), ve(true)); assert!(a.data().iter().filter(|v| **v > 0).count() > 20000);
    let lech = a.data().iter().zip(b.data()).filter(|(x, y)| x.abs_diff(**y) > 6).count(); assert!(lech < 40, "{lech} kênh màu lệch");
}

const MAY_GIA: &str = r#"
Object.assign(may,{dem:{},k:1.5,_vat:new Map,_lop:new Map,_gio:[2026,7,15,14,5,3],_tieng:0,_pin:-1,
  vatVe(id,xuyen,[x,y,w,h],f){if(![x,y,w,h].every(Number.isInteger)||w<1||h<1||w>5000||h>3000)throw Error(`đồ vật ${id} khung lạ ${[x,y,w,h]}`);may._vat.set(id,{x,y,w,h,f,ke:may._vat.get(id)?.ke});may.dem.vat=(may.dem.vat||0)+1;if(may.dem.vat%25==0)may.but(w,h,f)},vatDoi(id,x,y){const v=may._vat.get(id);if(!v)throw Error("dời đồ vật chưa có");if(!Number.isInteger(x+y))throw Error("đồ vật lạc");v.x=x;v.y=y},vatBo:id=>may._vat.delete(id),vatKe(id,i,truoc){if(!may._vat.has(id))throw Error("kê đồ vật chưa có");may._vat.get(id).ke=[i,truoc]},noi(i){const v=may._lop.get(i);if(v){may._lop.delete(i);may._lop.set(i,v)}},tieng:()=>may._tieng,gio:()=>may._gio,pin:()=>may._pin,
  _t:0,_c:[600,300,0],_an:new Set,datChuot(x,y){if(!Number.isFinite(x+y))throw Error('dời chuột hỏng');may.dem.datChuot=(may.dem.datChuot||0)+1;may._c=[Math.max(0,Math.min(1599,Math.round(x))),Math.max(0,Math.min(899,Math.round(y))),may._c[2]];return may._c.slice(0,2)},nghi:()=>1,chuot:()=>may._c,doc:()=>'{"so":3,"mau":["muop","sai","xam"]}',luu:s=>{may.luuLai=s},tuChay:()=>false,datTuChay(){},thoat(){may.daThoat=true},
  ban:'thử',moBang(){may.dem.moBang=(may.dem.moBang||0)+1},moAnh(){},phat(ten,v){if(typeof ten!='string'||!(v>=0&&v<=1))throw Error(`tiếng lạ ${ten} ${v}`);(may._phat??=[]).push(ten);return true},monXep(L){for(const id of L)if(!Number.isInteger(id))throw Error('xếp món lạ')},chupAnh(w,h,f){may.but(w,h,f);may.dem.anh=(may.dem.anh||0)+1;return'anh.png'},
  _w:new Map([[11,{x:300,y:400,width:700,height:420}],[12,{x:900,y:250,width:500,height:500}]]),
  cua:w=>may._w.get(w)??null,quet:()=>({prim:0,mons:[{x:0,y:0,width:1600,height:900,wx:0,wy:0,ww:1600,wh:860}],wins:[...may._w].map(([win,r])=>({win,r:{...r},phu:!!may._phu}))}),
  docBieu:()=>may._viec.push(()=>nha.bieuXong([{id:'a',dir:true,x:20,w:76,top:20,size:48},{id:'b',dir:false,x:20,w:76,top:120,size:48},{id:'c',dir:true,x:20,w:76,top:220,size:48}])),
  nhin:()=>may._viec.push(()=>nha.nhinXong([[500,1400,900],[500,900,1000],[1400,2000,700]])),dai:i=>may._viec.push(()=>nha.daiXong(i,Math.random()<.2?0:1)),_viec:[],
  bo(i){may._lop.delete(i);may._fx?.delete(i)},an:i=>may._an.add(i),hien:i=>may._an.delete(i),doi(i,x,y){if(!Number.isFinite(x+y))throw Error('vị trí hỏng');Object.assign(may._lop.get(i)||{},{x,y})},tatFx(i){may._fx?.delete(i)},xep(i,k,w){may.dem['xep '+k]=(may.dem['xep '+k]||0)+1},
  ve(i,x,y,w,h,f){may._lop.set(i,{x,y,w,h,f});if(!(w>10&&w<900&&h>10&&h<900))throw Error(`khung lạ ${w}x${h}`);may.dem.ve=(may.dem.ve||0)+1;if(may.dem.ve%40==0)may.but(w,h,f)},veFx(i,x,y,w,h,f){(may._fx??=new Map).set(i,{x,y,w,h,f});may.dem.fx=(may.dem.fx||0)+1;if(may.dem.fx%40==0)may.but(w,h,f)}})
"#;

fn but<'js>(c: Ctx<'js>, w: u32, h: u32, f: Function<'js>) -> rquickjs::Result<()> { ve_js(c, w, h, None, f).map(|_| ()) }
fn phong() -> Option<Rc<Chu>> { Chu::doc(&["C:/Windows/Fonts/seguisb.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"].map(Into::into), &["C:/Windows/Fonts/timesbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"].map(Into::into)) }
// mấy món đồ bày: ghép lớp bằng đúng mã của bản Windows
#[derive(Default)] struct MonThu { mon: Mon, ra: Option<Ra>, cho: (i32, i32), an: bool }
thread_local! { static MON: RefCell<BTreeMap<i32, MonThu>> = const { RefCell::new(BTreeMap::new()) }; }
fn mon_lop<'js>(c: Ctx<'js>, id: i32, i: usize, o: Vec<f64>, k: f64, f: Function<'js>) -> rquickjs::Result<()> { let l = ve_lop(c, &o, k, phong(), f)?.expect("lớp rỗng"); MON.with(|m| m.borrow_mut().entry(id).or_default().mon.dat(i, l)); Ok(()) }
fn mon_ve(id: i32, x: i32, y: i32, _xuyen: bool, mo: i32, so: Vec<f64>) { assert!((0..=255).contains(&mo) && so.len() % 8 == 0 && so.iter().all(|v| v.is_finite()), "món {id} hỏng"); MON.with(|m| { let mut m = m.borrow_mut(); let q = m.get_mut(&id).expect("vẽ món chưa có"); if let Some(r) = q.mon.ve(&so, q.ra.is_none()) { q.ra = Some(r) } q.cho = (x, y); q.an = false }) }
/// tên file, cỡ ảnh, góc màn hình được chụp; nền, rồi đồ bày, rồi mèo
fn chup_nha<'js>(c: Ctx<'js>, ten: String, w: u32, h: u32, goc: Vec<i32>, nen: Function<'js>, meo: Function<'js>) -> rquickjs::Result<()> {
    use tiny_skia::{PixmapPaint, Transform}; let mut p = ve_js(c.clone(), w, h, phong(), nen)?; let mut chong = |x, y, q: &tiny_skia::Pixmap| p.draw_pixmap(x, y, q.as_ref(), &PixmapPaint::default(), Transform::identity(), None);
    MON.with(|m| for q in m.borrow().values().filter(|q| !q.an) { if let Some(r) = &q.ra { chong(q.cho.0 + r.x - goc[0], q.cho.1 + r.y - goc[1], &r.anh) } }); chong(0, 0, &ve_js(c, w, h, phong(), meo)?);
    for q in p.data_mut().chunks_exact_mut(4) { q.swap(0, 2) } p.save_png(ten).unwrap(); Ok(())
}
/// cả cảnh thành một file ảnh thô RGBA, để người xem lại bằng mắt
fn chup<'js>(c: Ctx<'js>, ten: String, w: u32, h: u32, f: Function<'js>) -> rquickjs::Result<()> {
    let p = ve_js(c, w, h, phong(), f)?; std::fs::write(ten, p.data().chunks(4).flat_map(|q| [q[2], q[1], q[0]]).collect::<Vec<u8>>()).unwrap(); Ok(())
}
/// dựng ngôi nhà với cái máy giả, thêm vài dòng `truoc` chỉnh máy, rồi chạy một đoạn JavaScript
fn thu(truoc: &str, ma: &str) -> String {
    let n = Nao::moi().unwrap();
    n.dung(|c, may| { may.set("but", Function::new(c.clone(), but))?; may.set("chup", Function::new(c.clone(), chup))?; may.set("chupNha", Function::new(c.clone(), chup_nha))?; MON.with(|m| m.borrow_mut().clear()); may.set("monLop", Function::new(c.clone(), mon_lop))?; may.set("monVe", Function::new(c.clone(), mon_ve))?;
        may.set("monAn", Function::new(c.clone(), |id: i32| MON.with(|m| if let Some(q) = m.borrow_mut().get_mut(&id) { q.an = true })))?; may.set("monBo", Function::new(c.clone(), |id: i32| MON.with(|m| { m.borrow_mut().remove(&id); })))?; may.set("monDem", Function::new(c.clone(), || MON.with(|m| m.borrow().values().filter(|q| !q.an && q.ra.is_some()).count())))?; c.globals().set("may", may.clone())?; c.eval::<(), _>(MAY_GIA)?; c.eval::<(), _>(truoc) }).unwrap();
    let kq = n.ctx.with(|c| rquickjs::CatchResultExt::catch(c.eval::<String, _>(ma), &c).map_err(|e| e.to_string())).unwrap(); println!("{kq}"); kq
}

#[test]
fn ca_nha_song_lau() {
    thu("", r#"(()=>{
        const thay=new Set,cho=new Set,W=may._w;for(let i=0;i<60*60*4;i++){nha.khung(1/60);for(const f of may._viec.splice(0))f();
          for(const m of nha.meo){const c=m.pet.cat;thay.add(c.s);if(c.on)cho.add(c.on.kind);if(![c.X,c.Y,c.ang].every(Number.isFinite))throw Error('toạ độ hỏng '+c.s);if(c.X<-60||c.X>1660||c.Y>(c.s=='dien'?1040:960))throw Error(`lạc ra ngoài khung ${i}: ${JSON.stringify({X:c.X,Y:c.Y,s:c.s,inside:c.inside,home:c.home,tgt:c.tgt,skip:c.skip,vx:c.vx,vy:c.vy,W:[...W]})}`)}
          const k=i%1500;if(k==200){const c=nha.meo[0].pet.cat;nha.nhan(0,c.X,c.Y-20);nha.luot(0,c.X+20,c.Y-30)}if(k>200&&k<300)may._c=[600+k,500-k,1];if(k==300)nha.tha(0,...may._c);if(k==301)may._c=[60+Math.random()*1400,50+Math.random()*700,0];
          if(k==700)W.get(11).x=200+Math.random()*300;if(k==900)W.delete(12);if(k==1100)W.set(12,{x:900,y:250,width:500,height:500});if(i%4000==3999)nha.chon('goi');if(i%5000==4999)nha.chon('ngu')}
        const thieu=['walk','sit','air','land','held','sleep'].filter(s=>!thay.has(s));if(thieu.length)throw Error('chưa thấy '+thieu);for(const k of ['floor','win'])if(!cho.has(k))throw Error('chưa đứng trên '+k);
        may._phu=1;for(let i=0;i<120;i++)nha.khung(1/60);if(may._an.size!=3)throw Error('toàn màn hình mà mèo chưa trốn');
        const t=JSON.stringify(nha.menu());if(!t.includes('Mướp'))throw Error('menu thiếu');nha.chon('so 1');nha.chon('mau 0 trang');nha.chon('co 2');nha.chon('vien');
        const L=JSON.parse(may.luuLai);for(const[k,v]of Object.entries({size:1.15,rim:false,so:1,mau:['trang','trang','xam'],pha:true,chuyen:'vua',nhac:true,mu:'mua',cay:'',tat:false,goc:false,tieng:1,hoi:true}))if(JSON.stringify(L[k])!=JSON.stringify(v))throw Error(k+' '+may.luuLai);if('di'in L)throw Error('lưu thừa');if(nha.meo.length!=1)throw Error('số mèo');nha.chon('thoat');if(!may.daThoat)throw Error('không thoát');
        return[...thay].join(' ')+' | '+[...cho].join(' ')+' | '+JSON.stringify(may.dem)})()"#);
}

/// mọi sự kiện diễn trọn, mọi cỡ, ngày và đêm: không lỗi, có kết thúc, trả lại mèo, không sót đồ
fn dien_tron(co: &str) {
    thu("may.doc=()=>'{\"so\":3,\"chuyen\":\"tat\"}'", &r#"(()=>{const ra=[],chay=()=>{nha.khung(1/60);for(const f of may._viec.splice(0))f()},ma=[...JSON.stringify(nha.menu()).matchAll(/"su (\w+)"/g)].map(m=>m[1]),meoMeo=()=>{for(const q of nha.meo)for(const f of q.pet.fx())if(f.t=='b'&&!/^[MEÉO!?… ]+$/.test(f.s))throw Error('mèo nói tiếng người: '+f.s)};if(ma.length<20)throw Error('thiếu sự kiện '+ma);
        let vong=0;for(const co of [@CO])for(const so of [3,1]){nha.chon('so '+so);nha.chon('co '+co);may._gio=[2026,7,15,vong%2?21:9,5,3];vong++;for(let i=0;i<240;i++)chay();
          for(const m of ma){nha.chon('su '+m);if(!nha.sk.dien){if(so==1&&['dualon','thap'].includes(m))continue;throw Error('không bắt đầu được: '+m)}let i=0,bam=0;for(;nha.sk.dien;i++){meoMeo();may._c=[800+500*Math.sin(i/70),600+200*Math.cos(i/43),0];chay();if(nha.sk.dien?.t>70)throw Error('không dứt: '+m);
              for(const q of nha.meo){const c=q.pet.cat;if(![c.X,c.Y].every(Number.isFinite))throw Error('toạ độ hỏng '+m);if(c.X<-120||c.X>1720)throw Error(`lạc ra ngoài ${m} ${c.X}`)}if(i%200==150&&vong%2==0&&nha.sk.dien)for(const v of [...nha.sk.dien.vatDs])if(v.bam){v.bam();bam++}}
            if(may._vat.size)throw Error('còn sót đồ: '+m);if(nha.meo.some(q=>q.pet.cat.s=='dien'))throw Error('chưa trả mèo: '+m);if(vong==1)ra.push(`${m} ${(i/60).toFixed(0)}s`);
            for(let i=0;i<150;i++)chay();for(const q of nha.meo){const c=q.pet.cat;if(c.Y>870||!c.on&&!['air','climb'].includes(c.s))throw Error(`xong ${m} mà mèo lơ lửng ${c.s} ${c.Y}`)}}}
        return ra.join(', ')})()"#.replace("@CO", co));
}
#[test] fn dien_tron_co_nho() { dien_tron("0") }
#[test] fn dien_tron_co_vua() { dien_tron("1") }
#[test] fn dien_tron_co_to() { dien_tron("2") }

/// đang diễn mà nhấc mèo lên, mở phim, đổi cỡ, bớt mèo: dừng ngay, dọn sạch
fn cat_ngang(kieu: &str) {
    thu("may.doc=()=>'{\"so\":3,\"chuyen\":\"tat\"}'", &r#"(()=>{const chay=n=>{for(let i=0;i<n;i++){nha.khung(1/60);for(const f of may._viec.splice(0))f()}},ma=[...JSON.stringify(nha.menu()).matchAll(/"su (\w+)"/g)].map(m=>m[1]);let n=0;chay(200);
        for(const m of ma)for(const kieu of ['@KIEU'])for(const luc of (m=='cong'?[40,260,310,340,365,390,620]:[40,260,620])){nha.chon('so 3');chay(90);nha.chon('su '+m);chay(luc);const d=nha.sk.dien;if(!d)continue;n++;const q=[...d.muonDs][0]||d.con;
          if(kieu=='nhấc'){const c=q.pet.cat;nha.nhan(q.i,c.X,c.Y-30);nha.luot(q.i,c.X+30,c.Y-60);if(c.s!='held')throw Error('không nhấc được '+m);chay(3);if(d.muonDs.size||nha.sk.dien==d&&d.t>9.5)throw Error('nhấc mèo mà chưa dừng '+m+' '+luc)}
          else if(kieu=='phim'){may._phu=1;nha._winAt=0;chay(3)}else if(kieu=='cỡ')nha.chon('co 0');else if(kieu=='bớt')nha.chon('so 1');else{const cu=nha.sk.dien;nha.chon('su len');if(nha.sk.dien==cu)throw Error('chưa đổi')}
          if(kieu!='nhấc'&&kieu!='chồng'){if(nha.sk.dien)throw Error(`${kieu} mà chưa dừng ${m} ${luc}`);if(may._vat.size)throw Error(`sót đồ ${m} ${kieu}`)}
          nha.sk.dung();may._phu=0;nha._winAt=0;if(kieu=='nhấc')nha.tha(q.i,700,500);nha.chon('co 1');chay(120);if(may._vat.size||nha.meo.some(q=>q.pet.cat.phu2||q.pet.cat.s=='dien'))throw Error('chưa sạch '+m);for(const q of nha.meo){const c=q.pet.cat;if(c.s!='held'&&c.Y>870)throw Error(`kẹt dưới sàn ${m} ${kieu} ${luc} ${c.s} ${c.Y}`)}}
        return n+' lần cắt ngang'})()"#.replace("@KIEU", kieu));
}
#[test] fn cat_ngang_nhac_meo() { cat_ngang("nhấc") }
#[test] fn cat_ngang_mo_phim() { cat_ngang("phim") }
#[test] fn cat_ngang_doi_co() { cat_ngang("cỡ") }
#[test] fn cat_ngang_bot_meo() { cat_ngang("bớt") }
#[test] fn cat_ngang_chong_chuyen() { cat_ngang("chồng") }

/// chơi với nhau và phá: diễn trọn mọi cỡ, rồi bị cắt ngang đủ kiểu; chỉ kêu meo, không sót đồ, không giữ chuột quá lâu, tự rơi về sàn
#[test]
fn choi_va_pha() {
    thu("may.doc=()=>'{\"so\":3,\"chuyen\":\"tat\"}'", r#"(()=>{const kiem=()=>{for(const q of nha.meo){const c=q.pet.cat;if(![c.X,c.Y].every(Number.isFinite))throw Error('toạ độ hỏng '+c.s);if(c.Y>870)throw Error('lọt sàn '+c.s);for(const f of q.pet.fx())if(f.t=='b'&&!/^[MEÉO!?… ]+$/.test(f.s))throw Error('mèo nói tiếng người: '+f.s)}};
        const chay=n=>{for(let i=0;i<n;i++){nha.khung(1/60);for(const f of may._viec.splice(0))f();kiem()}},ma=[...JSON.stringify(nha.menu()).matchAll(/"choi (\w+)"/g)].map(m=>m[1]),ra=[];if(ma.length!=8)throw Error('thiếu trò '+ma);chay(200);
        const sach=t=>{if(may._vat.size)throw Error('sót đồ '+t);for(const q of nha.meo)if(q.pet.cat.s=='dien'||q.pet.cat.mon)throw Error('chưa trả mèo '+t)};
        for(const co of [0,1,2]){nha.chon('co '+co);chay(60);for(const m of ma){may._c=[600,560,0];nha.chon('choi '+m);let n=0,co=0;const d0=may.dem.datChuot||0;for(;n<9000&&(nha.bay.L.length||!co&&n<900);n++){chay(1);if(nha.bay.L.length)co=1}if(!co&&m!='gat')throw Error('không bắt đầu '+m);if(nha.bay.L.length)throw Error('không dứt '+m);if((may.dem.datChuot||0)-d0>330)throw Error('giữ chuột lâu quá');ra.push(m+' '+(n/60|0)+'s');sach(m);chay(100)}}
        nha.chon('co 1');for(const m of ma)for(const kieu of ['nhấc','phim','cỡ','bớt','chuyện','bấm']){nha.chon('so 3');may._c=[600,560,0];chay(120);nha.chon('choi '+m);chay(60+Math.random()*500|0);const d=nha.bay.L[0],q=d&&[...d.muonDs][0]||nha.meo[0],c=q.pet.cat;
          if(kieu=='nhấc'){nha.nhan(q.i,c.X,c.Y-30);nha.luot(q.i,c.X+30,c.Y-60);chay(3);nha.tha(q.i,700,500)}else if(kieu=='phim'){may._phu=1;nha._winAt=0;chay(3);if(nha.bay.L.some(d=>d.muonDs.size))throw Error('mở phim mà còn chơi '+m);may._phu=0;nha._winAt=0}else if(kieu=='cỡ')nha.chon('co 1');else if(kieu=='bớt')nha.chon('so 1');else if(kieu=='chuyện')nha.chon('su len');else q.pet.poke();
          if(['cỡ','bớt','chuyện'].includes(kieu)&&nha.bay.L.length)throw Error(kieu+' mà còn chơi '+m);nha.sk.dung();nha.bay.dung();sach(m+' '+kieu);chay(150)}
        nha.chon('so 1');if(JSON.stringify(nha.menu()).includes('choi liem'))throw Error('một con mà vẫn mời chơi với nhau');return ra.join(', ')})()"#);
}

/// chủ gõ phím thì mèo ra gõ cùng, ngừng gõ thì cất; cuộn trang, rê chuột thì không
#[test]
fn go_phim_cung_chu() {
    thu("may._ng=5;may.nghi=()=>may._ng;may.doc=()=>'{\"so\":3,\"chuyen\":\"tat\"}'", r#"(()=>{const chay=(giay,phim,re)=>{let co=0;for(let i=0;i<giay*60;i++){if(phim(i))may._ng=0;else may._ng+=1/60;if(re)may._c=[600+i%200,300,0];nha.khung(1/60);for(const f of may._viec.splice(0))f();if(nha.meo.some(q=>q.pet.cat.mon))co=1}return co};
        chay(6,()=>false);if(chay(12,()=>true))throw Error('cuộn trang mà mèo gõ phím');chay(3,()=>false);if(chay(12,i=>i%5==0,true))throw Error('rê chuột mà mèo gõ phím');chay(3,()=>false);if(!chay(12,i=>i%7==0||i%11==0))throw Error('gõ phím mà mèo không gõ cùng');chay(6,()=>false);if(nha.meo.some(q=>q.pet.cat.mon||q.pet.cat.s=='dien'))throw Error('ngừng gõ mà chưa cất bàn phím');return 'ổn'})()"#);
}

/// kéo mèo từ nóc cửa sổ thẳng xuống lòng cửa sổ: vào trong, không bám lại nóc
#[test]
fn keo_tu_noc_xuong_long_cua_so() {
    thu("may.doc=()=>'{\"chuyen\":\"tat\"}'", r#"(()=>{const chay=n=>{for(let i=0;i<n;i++){nha.khung(1/60);for(const f of may._viec.splice(0))f()}};chay(200);const c=nha.meo[0].pet.cat;c.on={kind:'win',win:11};c.home=c.inside=null;c.X=600;c.set('sit',{dur:99});chay(10);if(Math.abs(c.Y-404)>1)throw Error('chưa ở nóc '+c.Y);
        may._c=[600,350,1];nha.nhan(0,600,350);nha.luot(0,602,358);for(let y=358;y<610;y+=6){may._c=[602,y,1];chay(1)}chay(30);if(!c.hold?.up)throw Error('còn bám nóc');nha.tha(0,602,606);may._c=[602,606,0];chay(100);if(c.on?.kind=='win'||c.on?.win!=11)throw Error('không vào trong '+JSON.stringify(c.on));
        may._c=[600,350,0];c.home=null;c.on={kind:'win',win:11};c.set('sit',{dur:99});chay(5);nha.nhan(0,600,350);nha.luot(0,602,358);may._c=[602,362,1];chay(20);nha.tha(0,602,362);chay(30);if(c.on?.kind!='win')throw Error('nhích nhẹ mà rời nóc');return 'ổn'})()"#);
}

/// mèo ngồi trên cửa sổ sát mép trên màn hình: trò cần chỗ trống phía trên thì phải xuống sàn mới diễn
#[test]
fn tro_can_cho_trong_tren_dau() {
    thu("may.doc=()=>'{\"chuyen\":\"tat\"}';may._w.get(11).y=110", r#"(()=>{const chay=n=>{for(let i=0;i<n;i++){nha.khung(1/60);for(const f of may._viec.splice(0))f()}};chay(200);const c=nha.meo[0].pet.cat;for(const m of ['mua','buom','anh','mo']){nha.sk.dung();c.inside=c.home=null;c.on={kind:'win',win:11};c.X=600;c.set('sit',{dur:99});chay(10);if(c.on?.kind!='win')throw Error('chưa ở nóc');nha.chon('su '+m);chay(180);if(c.s!='dien'||c.on?.kind!='floor')throw Error(m+' diễn ở '+JSON.stringify(c.on)+c.s);
          for(const v of may._vat.values())if(v.y+v.h<0)throw Error(m+' bày đồ ngoài màn hình')}return 'ổn'})()"#);
}

/// bày cây, bày đồ, mặc đồ, góc cây, cần câu, hộp hạt, tắt bật: chạy lâu không lỗi, không sót món nào
#[test]
fn nha_cua_ngay_tet() {
    thu("may.doc=()=>'{\"so\":3,\"chuyen\":\"tat\"}'", r#"(()=>{const chay=n=>{for(let i=0;i<n;i++){nha.khung(1/60);for(const f of may._viec.splice(0))f();for(const q of nha.meo){const c=q.pet.cat;if(![c.X,c.Y].every(Number.isFinite)||c.Y>880)throw Error('lạc '+c.s+' '+c.Y)}}},DO=Object.keys(MEO2D.DO);if(DO.length<30)throw Error('thiếu trang phục '+DO.length);chay(200);
        if(may.monDem())throw Error('chưa chọn mà đã bày');for(const cay of ['dao','mai','quat']){nha.chon('cay '+cay);chay(200);if(may.monDem()<1)throw Error('không thấy cây '+cay);const q=nha._do[0],y=q.L.y-150*q.s;for(let i=0;i<40;i++){may._c=[q.L.x-200+i*10,y,0];chay(1)}may._c=[q.L.x-5,y,0];chay(9);may._c[2]=1;nha.bam(q.id);chay(4);may._c[2]=0;chay(90)}
        for(const t of ['noi','neu','doi','bat','thung'])nha.chon('bay '+t);chay(300);if(nha._do.length!=6||may.monDem()<6)throw Error('thiếu món '+nha._do.map(q=>q.L.ten)+' '+may.monDem());
        {const q=nha._do.find(q=>q.L.ten=='bat'),x=q.L.x;may._c=[x,q.L.y-8,0];chay(2);may._c[2]=1;nha.bam(q.id);for(let i=0;i<30;i++){may._c=[x+i*8,q.L.y-8,1];chay(1)}may._c[2]=0;chay(5);if(!(q.L.x>x+150)||!(nha._opt.doX.bat>0))throw Error('kéo bát không đi '+x+' '+q.L.x)}
        nha.chon('goc');chay(1500);const g=nha._goc(0);for(const q of nha.meo){const c=q.pet.cat;if(c.on?.kind=='floor'&&(c.X<g.x0-60||c.X>g.x1+60))throw Error('quây quần mà đi xa '+c.X+' '+JSON.stringify(g))}chay(4000);nha.chon('goc');
        for(const k of DO){nha.chon('con '+(DO.indexOf(k)%3));nha.chon('mac '+k);chay(20)}nha.chon('ngau');chay(500);for(let i=0;i<14;i++){nha.chon('ngau');chay(200)}nha.chon('hat');chay(700);nha.chon('can');if(!nha._can)throw Error('chưa cầm cần');for(let i=0;i<500;i++){may._c=[800+300*Math.sin(i/40),500+200*Math.cos(i/31),0];chay(1)}may._c[2]=1;chay(3);if(nha._can)throw Error('bấm mà chưa cất cần');may._c[2]=0;chay(60);
        may._phu=1;nha._winAt=0;chay(60);if(may.monDem())throw Error('xem phim mà đồ còn bày');may._phu=0;nha._winAt=0;chay(90);if(may.monDem()<6)throw Error('hết phim chưa bày lại');nha.chon('chup');if(may.dem.anh!=1)throw Error('chưa chụp');
        nha.chon('tat');chay(30);if(nha.meo.length||may.monDem()||may._vat.size)throw Error('tắt mà còn sót');const m=JSON.stringify(nha.menu());if(!m.includes('Bật mèo'))throw Error(m);nha.chon('so 2');if(nha.meo.length)throw Error('đang tắt mà mèo ra');nha.chon('tat');chay(200);if(nha.meo.length!=3||may.monDem()<6)throw Error('bật lại thiếu');
        for(const t of ['noi','neu','doi','bat','thung'])nha.chon('bay '+t);nha.chon('cay ');chay(10);if(may.monDem())throw Error('cất rồi mà còn');return new Set(may._phat).size+' tiếng khác nhau'})()"#);
}

/// bảng cài đặt: mọi trang đều dựng được, không ô nào đè nhau hay lọt ra ngoài, mọi mã đều có tác dụng, hình nhỏ nào cũng vẽ được
#[test]
fn bang_cai_dat() {
    thu("may.doc=()=>'{\"so\":3,\"chuyen\":\"tat\"}'", r#"(()=>{const chay=n=>{for(let i=0;i<n;i++){nha.khung(1/60);for(const f of may._viec.splice(0))f()}},co=new Set,khoa=new Set;chay(100);
        const kiem=t=>{const b=nha.bang(),L=b.o.filter(q=>q.l!='nhom');for(const q of b.o){if(![q.x,q.y,q.w,q.h].every(Number.isFinite)||q.x<0||q.y<0||q.x+q.w>b.rong||q.y+q.h>b.cao)throw Error(t+' lọt ra ngoài '+JSON.stringify(q));if(q.khoa)khoa.add(q.khoa+'|'+q.w+'x'+q.h);if(q.ma&&!q.tat&&!q.mo)co.add(q.ma);if(q.l=='hop'&&!(q.so>=-1&&q.so<q.ds.length))throw Error('danh sách '+q.ma)}
          for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const a=L[i],c=L[j];if(a.x<c.x+c.w-1&&c.x<a.x+a.w-1&&a.y<c.y+c.h-1&&c.y<a.y+a.h-1)throw Error(`${t} đè nhau ${JSON.stringify(a)} ${JSON.stringify(c)}`)}
          for(const n of b.o.filter(q=>q.l=='nhom'))for(const q of L)if(q.y+q.h>n.y&&q.y<n.y+n.h&&q.x<n.x+n.w&&q.x+q.w>n.x&&!(q.x>=n.x&&q.x+q.w<=n.x+n.w&&q.y>=n.y+16&&q.y+q.h<=n.y+n.h-4))throw Error(`${t} cấn khung ${n.t}: ${JSON.stringify(q)}`);return b};
        for(const so of [1,2,3]){nha.chon('so '+so);for(const[k]of kiem('đầu').trang){nha.chon('trang '+k);kiem(k+so);for(const b of ['tet','que','giap','dep']){nha.chon('bo '+b);kiem(k+b)}}}
        nha.chon('long giong',2);nha.chon('trang meo');kiem('lông');const vao={mu:2,ten:'Mỡ','long giong':1,'long kieu':2,'long tinh':3,'long nen':'#aabbcc','long m1':'#112233','long m2':'#445566','long mat':'#55aa33','long mat2':'#3355aa'};
        for(const ma of co){if(ma=='thoat'||ma=='dong')continue;const truoc=may.luuLai;nha.chon(ma,vao[ma]);if(ma=='tat')nha.chon('tat');if(['nen','mat'].some(k=>ma=='long '+k)&&may.luuLai==truoc)throw Error('không có tác dụng '+ma);kiem(ma);chay(3)}
        if(nha.menu().find(q=>q?.t=='Mũ').con.findIndex(q=>q.chon)!=2)throw Error('chọn mũ '+nha._opt.mu);nha.chon('con 0');nha.chon('ten','Bánh Bao Rất Là Dài Ơi Là Dài');if(!nha.bang||nha._opt.ten[0].length>14||!nha._opt.ten[0].startsWith('Bánh Bao'))throw Error('tên '+nha._opt.ten[0]);
        for(const k of khoa){const[,a,w,h]=k.match(/^(.*)\|(\d+)x(\d+)$/);may.but(+w,+h,nha.butHinh(a,+w,+h))}nha.chon('tat');kiem('tắt');return co.size+' ô, '+khoa.size+' hình'})()"#);
}

/// để tự chơi nhiều giờ: có chuyện tự xảy ra, không lặp ngay, có nhắc giờ, đi vắng thì thôi
#[test]
fn su_kien_tu_den() {
    thu("may._ng=1;may.nghi=()=>may._ng;may.doc=()=>'{\"so\":2,\"chuyen\":\"nhieu\"}'", r#"(()=>{const thay=[];let cu=null;const chay=(giay)=>{for(let i=0;i<giay*30;i++){nha.khung(1/30);for(const f of may._viec.splice(0))f();const m=nha.sk.dien?.su;if(m&&m!=cu)thay.push(m.ma);cu=m}};
        if(nha.sk.dien?.su.ma!='du')throw Error('mở máy mà không nhảy dù');chay(3600);const mot=thay.length;if(new Set(thay).size<10)throw Error('ít chuyện quá: '+thay);for(let i=2;i<thay.length;i++)if(thay[i]==thay[i-1]&&!['bang','mo'].includes(thay[i]))throw Error('lặp '+thay);if(!thay.includes('bang'))throw Error('làm một tiếng mà chưa nhắc nghỉ');
return mot+' chuyện trong một giờ: '+thay.join(' ')})()"#);
}
#[test]
fn su_kien_theo_may() {
    thu("may._ng=1;may.nghi=()=>may._ng;may.doc=()=>'{\"so\":2,\"chuyen\":\"nhieu\"}'", r#"(()=>{const thay=[];let cu=null;const chay=(giay)=>{for(let i=0;i<giay*30;i++){nha.khung(1/30);for(const f of may._viec.splice(0))f();const m=nha.sk.dien?.su;if(m&&m!=cu)thay.push(m.ma);cu=m}};
        chay(60);
        may._ng=9999;chay(300);const k=thay.length;chay(1200);if(thay.slice(k).some(m=>m!='mo'))throw Error('chủ đi vắng mà vẫn diễn '+thay.slice(k));
        may._ng=1;may._tieng=.3;let n0=thay.length;chay(120);if(!thay.slice(n0).includes('nhac'))throw Error('có nhạc mà không nhảy '+thay.slice(n0));may._tieng=0;
        may._pin=12;n0=thay.length;chay(150);if(!thay.slice(n0).includes('bang'))throw Error('pin yếu mà không nhắc');
return ''})()"#);
}
#[test]
fn su_kien_giao_thua() {
    thu("may._ng=1;may.nghi=()=>may._ng;may.doc=()=>'{\"so\":2,\"chuyen\":\"nhieu\"}'", r#"(()=>{const thay=[];let cu=null;const chay=(giay)=>{for(let i=0;i<giay*30;i++){nha.khung(1/30);for(const f of may._viec.splice(0))f();const m=nha.sk.dien?.su;if(m&&m!=cu)thay.push(m.ma);cu=m}};
        chay(60);let n0;
        may._gio=[2027,1,1,0,0,5];nha.chon('nhac');nha.chon('nhac');chay(400);if(!thay.includes('phao'))throw Error('giao thừa không có pháo hoa');if(!nha.meo.every(q=>q.pet.cat.phu))throw Error('Tết tây không đội mũ');
        nha.chon('chuyen tat');nha.chon('nhac');chay(100);n0=thay.length;chay(600);if(thay.length!=n0)throw Error('đã tắt mà vẫn diễn');return ''})()"#);
}

/// chụp từng sự kiện ra ảnh để xem bằng mắt: ANH=thư_mục cargo test --release -- --ignored chup_su_kien
#[test] #[ignore]
fn chup_su_kien() {
    let bien = |k: &str, m: &str| std::env::var(k).unwrap_or(m.into());
    let cho = std::env::var("ANH").unwrap().replace('\\', "/"); let ma = std::env::var("SU").unwrap_or_default();
    thu("may.k=1;may.but=()=>{};may.doc=()=>'{\"so\":3,\"chuyen\":\"tat\",\"mau\":[\"den\",\"trang\",\"tamthe\"]}'", &r#"(()=>{const W=@W,H=@H,TI=@TI;may._w.clear();const chay=()=>{nha.khung(1/60);for(const f of may._viec.splice(0))f()},ma=[...JSON.stringify(nha.menu()).matchAll(/"su (\w+)"/g)].map(m=>m[1]).filter(m=>!'@SU'||'@SU'.split(',').includes(m));for(let i=0;i<300;i++)chay();
        const anh=(ten,cx,cy)=>{const x0=Math.max(0,Math.min(1600-W,cx-W/2)),y0=Math.max(0,Math.min(900-H,cy-H*.62)),L=[],ve=v=>L.push(v),V=[...may._vat.values()];for(const v of V)if(v.ke&&!v.ke[1])ve(v);for(const[i,v]of may._lop)if(!may._an.has(i))ve(v);for(const v of V)if(!v.ke||v.ke[1])ve(v);for(const v of may._fx?.values()||[])ve(v);
          may.chup(ten,W*TI,H*TI,cr=>{cr.scale(TI,TI);cr.setSourceRGB(.36,.55,.68);cr.rectangle(0,0,W,H);cr.fill();cr.setSourceRGB(.13,.15,.19);cr.rectangle(0,860-y0,W,40);cr.fill();for(const v of L){cr.save();cr.translate(v.x-x0,v.y-y0);cr.rectangle(0,0,v.w,v.h);cr.clip();cr.newPath();v.f(cr);cr.restore();cr.newPath()}})};
        for(const m of ma){nha.meo.forEach((q,i)=>{const c=q.pet.cat;c.on={kind:'floor',m:0};c.X=500+i*230;c.set('sit',{dur:99})});for(let i=0;i<20;i++)chay();may._gio=[2026,12,m=='buom'?30:31,m=='buom'?20:9,5,3];nha.chon('su '+m);for(let i=0,n=0;nha.sk.dien&&n<30;i++){may._c=[800+400*Math.sin(i/70),760,0];chay();if(i%(@BUOC)==20&&nha.sk.dien){const d=nha.sk.dien;anh(`@CHO/${m}-${String(n++).padStart(2,'0')}.rgb`,d.con.pet.cat.X,d.con.pet.cat.Y)}}}return 'xong'})()"#.replace("@CHO", &cho).replace("@W", &bien("W", "760")).replace("@H", &bien("H", "460")).replace("@TI", &bien("TI", ".5")).replace("@SU", &ma).replace("@BUOC", &bien("BUOC", "70")));
}

/// cảnh nhà ngày Tết, ghép bằng đúng mã của bản Windows: ANH=thư_mục cargo test --release -- --ignored chup_nha_tet
#[test] #[ignore]
fn chup_nha_tet() {
    thu("may.k=1.25;may.but=()=>{};may.doc=()=>'{\"so\":3,\"chuyen\":\"tat\",\"mau\":[\"den\",\"trang\",\"tamthe\"],\"do\":[\"thayboi\",\"aodai\",\"\"],\"ten\":[\"Than\",\"\",\"Mỡ\"],\"bay\":[\"noi\",\"neu\",\"doi\",\"bat\",\"thung\"]}'", &r#"(()=>{may._w.clear();const K=may.k,W=1600*K,H=520*K,Y=380*K,chay=n=>{for(let i=0;i<n;i++){nha.khung(1/60);for(const f of may._viec.splice(0))f()}};
        nha.chon('goc');for(const c of ['dao','mai','quat']){nha.chon('cay '+c);chay(c=='dao'?1500:400);const L=[...may._vat.values(),...may._lop.values(),...may._fx?.values()||[]];may.chupNha(`@CHO/tet-${c}.png`,W,H,[0,Y],cr=>{cr.setSourceRGB(.36,.55,.68);cr.rectangle(0,0,W,H);cr.fill();cr.setSourceRGB(.13,.15,.19);cr.rectangle(0,860*K-Y,W,99);cr.fill()},cr=>{for(const v of L){cr.save();cr.translate(v.x,v.y-Y);cr.rectangle(0,0,v.w,v.h);cr.clip();cr.newPath();v.f(cr);cr.restore();cr.newPath()}})}
        may.chupAnh=(w,h,f)=>may.chupNha('@CHO/khoe.png',w,h,[0,0],cr=>{cr.setSourceRGB(.8,.86,.9);cr.rectangle(0,0,w,h);cr.fill()},f);nha.chon('cay ');for(const t of ['noi','neu','doi','bat','thung'])nha.chon('bay '+t);nha.chon('chup');return 'xong'})()"#.replace("@CHO", &std::env::var("ANH").unwrap()));
}

/// đo tốc độ: cargo test --release -- --ignored --nocapture
#[test] #[ignore]
fn toc_do() {
    let rt = Runtime::new().unwrap(); let c = Context::full(&rt).unwrap();
    c.with(|c| { nap_hinh(&c, true).unwrap(); fn but<'js>(c: Ctx<'js>, w: u32, h: u32, f: Function<'js>) -> rquickjs::Result<()> { ve_js(c, w, h, None, f).map(|_| ()) }
        c.globals().set("but", Function::new(c.clone(), but)).unwrap(); let t0 = std::time::Instant::now(); c.globals().set("gio", Function::new(c.clone(), move || t0.elapsed().as_secs_f64() * 1e3)).unwrap();
        let s: String = c.eval(r#"let o='';for(const mau of ['den','muop'])for(const k of [1,1.5,2]){const z=.29*.78*k,W=Math.ceil(560*z);let dung=0,t=gio();for(let i=0;i<60;i++){const p=MEO2D.xoayNguoi(MEO2D.dang('beo','di',i*.016),.9),q={mau,vien:k/z,net:Math.max(2.6,.85/z),h:Math.max(8.5,Math.min(11,2/z))};const a=gio();MEO2D.build('beo',p,q);dung+=gio()-a;but(W,W,cr=>{cr.translate(W/2,W*.95);cr.scale(z,z);MEO2D.cairo(cr,'beo',p,q)})}o+=`${mau} ${k*100}%: dựng hình ${(dung/60).toFixed(1)} ms, cả khung ${((gio()-t-dung)/60).toFixed(1)} ms\n`}o"#).unwrap(); println!("{s}") });
}
