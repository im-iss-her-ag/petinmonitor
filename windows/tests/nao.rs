// Thử phần dùng chung trên máy nào cũng được: da mèo bản Rust khớp bản JavaScript, và cả nhà mèo sống được lâu trên một màn hình giả.
use meo_nha::{nao::{Nao, SO_THAY, nap_hinh}, ve::ve_js};
use rquickjs::{Context, Ctx, Function, Runtime};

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
Object.assign(may,{dem:{},k:1.5,_t:0,_c:[600,300,0],_an:new Set,nghi:()=>1,chuot:()=>may._c,doc:()=>'{"so":3,"mau":["muop","sai","xam"]}',luu:s=>{may.luuLai=s},tuChay:()=>false,datTuChay(){},thoat(){may.daThoat=true},
  _w:new Map([[11,{x:300,y:400,width:700,height:420}],[12,{x:900,y:250,width:500,height:500}]]),
  cua:w=>may._w.get(w)??null,quet:()=>({prim:0,mons:[{x:0,y:0,width:1600,height:900,wx:0,wy:0,ww:1600,wh:860}],wins:[...may._w].map(([win,r])=>({win,r:{...r},phu:!!may._phu}))}),
  docBieu:()=>may._viec.push(()=>nha.bieuXong([{id:'a',dir:true,x:20,w:76,top:20,size:48},{id:'b',dir:false,x:20,w:76,top:120,size:48},{id:'c',dir:true,x:20,w:76,top:220,size:48}])),
  nhin:()=>may._viec.push(()=>nha.nhinXong([[500,1400,900],[500,900,1000],[1400,2000,700]])),dai:i=>may._viec.push(()=>nha.daiXong(i,Math.random()<.2?0:1)),_viec:[],
  bo(){},an:i=>may._an.add(i),hien:i=>may._an.delete(i),doi(i,x,y){if(!Number.isFinite(x+y))throw Error('vị trí hỏng')},tatFx(){},xep(i,k,w){may.dem['xep '+k]=(may.dem['xep '+k]||0)+1},
  ve(i,x,y,w,h,f){if(!(w>10&&w<900&&h>10&&h<900))throw Error(`khung lạ ${w}x${h}`);may.dem.ve=(may.dem.ve||0)+1;if(may.dem.ve%40==0)may.but(w,h,f)},veFx(i,x,y,w,h,f){may.dem.fx=(may.dem.fx||0)+1;if(may.dem.fx%40==0)may.but(w,h,f)}})
"#;

#[test]
fn ca_nha_song_lau() {
    let n = Nao::moi().unwrap();
    n.dung(|c, may| {
fn but<'js>(c: Ctx<'js>, w: u32, h: u32, f: Function<'js>) -> rquickjs::Result<()> { ve_js(c, w, h, None, f).map(|_| ()) }
        may.set("but", Function::new(c.clone(), but))?;
        c.globals().set("may", may.clone())?; c.eval::<(), _>(MAY_GIA)
    }).unwrap();
    let kq: String = n.ctx.with(|c| rquickjs::CatchResultExt::catch(c.eval::<String, _>(r#"(()=>{
        const thay=new Set,cho=new Set,W=may._w;for(let i=0;i<60*60*4;i++){nha.khung(1/60);for(const f of may._viec.splice(0))f();
          for(const m of nha.meo){const c=m.pet.cat;thay.add(c.s);if(c.on)cho.add(c.on.kind);if(![c.X,c.Y,c.ang].every(Number.isFinite))throw Error('toạ độ hỏng '+c.s);if(c.X<-60||c.X>1660||c.Y>960)throw Error(`lạc ra ngoài khung ${i}: ${JSON.stringify({X:c.X,Y:c.Y,s:c.s,inside:c.inside,home:c.home,tgt:c.tgt,skip:c.skip,vx:c.vx,vy:c.vy,W:[...W]})}`)}
          const k=i%1500;if(k==200){const c=nha.meo[0].pet.cat;nha.nhan(0,c.X,c.Y-20);nha.luot(0,c.X+20,c.Y-30)}if(k>200&&k<300)may._c=[600+k,500-k,1];if(k==300)nha.tha(0,...may._c);if(k==301)may._c=[60+Math.random()*1400,50+Math.random()*700,0];
          if(k==700)W.get(11).x=200+Math.random()*300;if(k==900)W.delete(12);if(k==1100)W.set(12,{x:900,y:250,width:500,height:500});if(i%4000==3999)nha.chon('goi');if(i%5000==4999)nha.chon('ngu')}
        const thieu=['walk','sit','air','land','held','sleep'].filter(s=>!thay.has(s));if(thieu.length)throw Error('chưa thấy '+thieu);for(const k of ['floor','win'])if(!cho.has(k))throw Error('chưa đứng trên '+k);
        may._phu=1;for(let i=0;i<120;i++)nha.khung(1/60);if(may._an.size!=3)throw Error('toàn màn hình mà mèo chưa trốn');
        const t=JSON.stringify(nha.menu());if(!t.includes('Mướp'))throw Error('menu thiếu');nha.chon('so 1');nha.chon('mau 0 trang');nha.chon('co 2');nha.chon('vien');
        if(may.luuLai!='{"size":1.15,"rim":false,"so":1,"mau":["trang","trang","xam"]}')throw Error(may.luuLai);if(nha.meo.length!=1)throw Error('số mèo');nha.chon('thoat');if(!may.daThoat)throw Error('không thoát');
        return[...thay].join(' ')+' | '+[...cho].join(' ')+' | '+JSON.stringify(may.dem)})()"#), &c).map_err(|e| e.to_string())).unwrap();
    println!("{kq}");
}

/// đo tốc độ: cargo test --release -- --ignored --nocapture
#[test] #[ignore]
fn toc_do() {
    let rt = Runtime::new().unwrap(); let c = Context::full(&rt).unwrap();
    c.with(|c| { nap_hinh(&c, true).unwrap(); fn but<'js>(c: Ctx<'js>, w: u32, h: u32, f: Function<'js>) -> rquickjs::Result<()> { ve_js(c, w, h, None, f).map(|_| ()) }
        c.globals().set("but", Function::new(c.clone(), but)).unwrap(); let t0 = std::time::Instant::now(); c.globals().set("gio", Function::new(c.clone(), move || t0.elapsed().as_secs_f64() * 1e3)).unwrap();
        let s: String = c.eval(r#"let o='';for(const mau of ['den','muop'])for(const k of [1,1.5,2]){const z=.29*.78*k,W=Math.ceil(560*z);let dung=0,t=gio();for(let i=0;i<60;i++){const p=MEO2D.xoayNguoi(MEO2D.dang('beo','di',i*.016),.9),q={mau,vien:k/z,net:Math.max(2.6,.85/z),h:Math.max(8.5,Math.min(11,2/z))};const a=gio();MEO2D.build('beo',p,q);dung+=gio()-a;but(W,W,cr=>{cr.translate(W/2,W*.95);cr.scale(z,z);MEO2D.cairo(cr,'beo',p,q)})}o+=`${mau} ${k*100}%: dựng hình ${(dung/60).toFixed(1)} ms, cả khung ${((gio()-t-dung)/60).toFixed(1)} ms\n`}o"#).unwrap(); println!("{s}") });
}
