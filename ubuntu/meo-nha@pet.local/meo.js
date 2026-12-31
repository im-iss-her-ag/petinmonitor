// Con mèo: tư thế, động tác, cách nghĩ. Không biết gì về GNOME; mọi thứ về màn hình đi qua `env`.
// Toạ độ là điểm ảnh màn hình, cat.Y là chỗ chân đứng (y tăng xuống dưới).
const {sin,cos,abs,min,max,PI,hypot,random,exp,sign,floor,round,sqrt}=Math;
const clamp=(x,a,b)=>min(b,max(a,x)),rnd=(a,b)=>a+random()*(b-a),pick=a=>a[random()*a.length|0],mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},wrap=a=>a-2*PI*round(a/(2*PI)),chance=p=>random()<p;
const STAND={hx:-13,hy:0,hz:26,hr:13,cx:8,cy:0,cz:27,cr:12.2,ex:16,ey:0,ez:51,yaw:0,pit:.10,rol:0,ear:0,
 flx:11,fly:6.6,flz:5,frx:11,fry:-6.6,frz:5,blx:-15,bly:7,blz:5,brx:-15,bry:-7,brz:5,
 tu:1.05,tc:.55,ts:0,tl:1,eye:1,pu:.60,mo:0,sq:0,ar:0,st:0,tp:0,up:0,rx:0,ry:0,lx:0,ly:0};
const SIT={...STAND,hx:-9,hz:15.5,hr:15.5,cx:1,cz:31,cr:12.4,ex:8,ez:56,pit:.14,flx:10,fly:5.6,frx:10,fry:-5.6,blx:5,bly:12.5,blz:4.6,brx:5,bry:-12.5,brz:4.6,tu:-.62,tc:.0,ts:.95};
const LIE={...STAND,hx:-15,hz:13.5,hr:14.5,cx:3,cz:14.5,cr:13.5,ex:14,ez:25,pit:.02,flx:13,fly:7,flz:5,frx:13,fry:-7,frz:5,blx:-4,bly:12,brx:-4,bry:-12,tu:-.50,tc:.0,ts:1.0,ear:.22,eye:.45};
const STRETCH={...STAND,hx:-15,hz:31,cx:9,cz:15,cr:12,ex:21,ez:27,pit:.25,flx:31,frx:31,flz:4.6,frz:4.6,tu:1.35,tc:.7,ear:.35};
const STALK={...STAND,hx:-16,hz:19,cx:9,cz:16.5,ex:22,ez:30,pit:.05,flx:19,frx:13,tu:.10,tc:.25,pu:.80,ear:.0};
const BALL={...STAND,hx:-6,hz:19,hr:16,cx:5,cz:19,cr:15.5,ex:10,ez:25,pit:-.5,flx:12,flz:12,frx:12,frz:12,blx:2,blz:9,brx:2,brz:9,bly:9,bry:-9,tl:.30,tu:-.2,ear:1,eye:1};
const HELD={...STAND,hx:-5,hz:14,hr:13,cx:2,cz:33,cr:11.6,ex:7,ez:56,pit:.12,flx:12,fly:18,flz:31,frx:12,fry:-18,frz:31,blx:8,bly:8,blz:-3,brx:8,bry:-8,brz:-3,tu:-.95,tc:.25,ts:.3,ear:.55,pu:.78};
const AIR={...HELD,flx:12,fly:20,flz:42,frx:12,fry:-20,frz:42,blx:7,bly:15,blz:0,brx:7,bry:-15,brz:0,tu:1.1,tc:.5,ear:.8,pu:.85};
// rơi: lưng cong vồng, bốn chân duỗi thẳng xuống, đuôi dựng
const FALL={...STAND,hx:-20,hz:29,hr:11.2,cx:12,cz:28,cr:10.6,ar:17,st:1,ex:28,ez:35,pit:-.30,flx:30,fly:7,flz:-13,frx:22,fry:-7,frz:-15,blx:-35,bly:7,blz:-13,brx:-27,bry:-7,brz:-15,tu:1.25,tc:.25,ear:.55,pu:.85};
const UP={...STAND,hx:-20,hz:23,hr:11.8,cx:12,cz:29,cr:11.2,ar:-2,st:1,ex:26,ez:43,pit:.10,flx:41,flz:29,frx:35,frz:24,blx:-44,blz:9,brx:-38,brz:5,tu:.05,tc:.15,ear:.3,pu:.7};
const DOWN={...FALL,ar:11,flx:33,frx:28,flz:-6,frz:-4,blx:-26,brx:-22,blz:1,brz:3,tu:.95,tc:.4,ear:.3};
const CROUCH={...STAND,hx:-14,hz:17,cx:8,cz:12.5,ar:2,ex:19,ez:27,pit:-.05,flx:17,fly:9,frx:16,fry:-9,blx:-13,bly:10,brx:-13,bry:-10,tu:.9,tc:.3,ear:.5};
const SCARE={...STAND,hx:-15,hz:30,hr:11.4,cx:10,cz:28,cr:10.8,ar:18,st:1,tp:1,ex:25,ez:34,pit:.02,flx:14,frx:9,blx:-19,brx:-14,tu:1.5,tc:-.1,ear:1.1,pu:.92};
const KEY=Object.keys(STAND),WW_={},ZZ={};for(const k of KEY){WW_[k]=17;ZZ[k]=.62}
for(const k of ['flx','fly','flz','frx','fry','frz','blx','bly','blz','brx','bry','brz']){WW_[k]=44;ZZ[k]=.85}
for(const k of ['tu','tc','ts']){WW_[k]=8.5;ZZ[k]=.42}for(const k of ['yaw','pit','rol'])WW_[k]=13;Object.assign(WW_,{ear:24,eye:60,mo:40,sq:23,lx:18,ly:18,rx:60,ry:60,up:70,pu:9,tl:14});Object.assign(ZZ,{ear:.35,eye:1,mo:.9,sq:.27,rx:1,ry:1,up:1,lx:1,ly:1});
const TILT=.43,sT=sin(TILT),cT=cos(TILT),FRONT=-PI/2;
const DUR={wake:1.0,both:.62,fall:2.9,purr:2.3,stretch:1.7,meow:1.05,pounce:.72,hop:.46,roll:1.0,climb:1.75,lick:5,knead:3.8,ngap:1.7,flip:.86,eat:1.7,enter:.5};
const NAMES={idle:'Đứng',walk:'Đi',run:'Chạy',sit:'Ngồi',lie:'Nằm',sleep:'Ngủ',wake:'Dậy',stretch:'Vươn vai',meow:'Kêu',purr:'Rừ rừ, xoay vòng',stalk:'Rình',pounce:'Vồ',roll:'Lăn tròn',fall:'Chóng mặt, ngã',hop:'Nhảy',flip:'Lộn nhào',lick:'Rửa mặt',knead:'Nhồi bột',ngap:'Ngáp'};

const mixPose=(a,b,k)=>{const o={};for(const q in a)o[q]=a[q]+(b[q]-a[q])*k;return o};
Object.assign(DUR,{nest:60,pet:1e9,shake:.75,peek:1.9,scare:1.5,itch:2.1});
const G=1750,same=(a,b)=>a&&b&&a.kind==b.kind&&a.win==b.win&&a.id==b.id&&a.m==b.m;
export {NAMES};
// tính nết, xem bảng TINH trong choi.js. toc: nhanh chậm; ly: ngồi lì; thuc: thức được bao nhiêu giây thì buồn ngủ; nhay, doc: hay nhảy, hay lên cơn chạy; ren: mê rình chuột; lung: hay quay lưng
// so: chọc mấy cái thì giật mình; xoa: dễ chiều; goi: gọi là tới; cho: giữ chỗ dai; mi: mắt mở to hay lim dim; quan: hay lại nằm cạnh con trỏ; hay: việc thường ngày nào làm nhiều hơn, ít hơn (nhân vào NGAY)
const THUONG={toc:1,ly:1,thuc:540,nhay:1,doc:.04,ren:.6,lung:.2,so:5,xoa:1,goi:1,cho:0,mi:1,quan:.1,hay:{}};
/* một ngày của mèo: việc gì hay gặp cỡ nào. Ngồi ngó, đi dạo, liếm lông là chính, mấy việc khác thỉnh thoảng */
const NGAY={sit:27,walk:21,lick:15,lie:11,stretch:6,ngap:5,knead:5,itch:4,meow:4,shake:2};
export function makeCat(env,opt){
let S=env.co?.()||opt.size;const mouse=env.mouse,caps=[],tinhNet=()=>env.tinh?.()||THUONG,than=()=>env.than?.()??0;   // than: thân với chủ tới đâu, 0..1; máy không khai thì là 0
let fx=[],typing=0;const khuya=()=>{const h=new Date().getHours();return h>=23||h<6};
const cat={id:env.id||0,p:{...STAND},v:Object.fromEntries(KEY.map(k=>[k,0])),X:0,h:FRONT-.45,face:FRONT-.45,s:'idle',t:0,dur:3,goal:null,ph:0,spin:0,l:9,r:9,happy:0,sorry:0,blink:2,twitch:3,bored:0,zz:0,dir:-1,Y:0,on:null,top:60,vx:0,vy:0,ang:0,av:0,pv:13,shade:1,play:0,combo:0,q:null,
 set(s,o={}){const v=this.v;if(s!=this.s){v.sq+={run:-1.4,sit:-1.3,lie:-1.2,meow:1.7,purr:1.6,both:2.2,wake:1.2,hop:-2}[s]??-.5}if(this.s=='roll'||this.s=='fall'||this.s=='purr'){this.p.ry=this.p.rx=0;v.ry=v.rx=0;this.h=wrap(this.h+this.spin);this.spin=0}
  if(s=='land'&&o.pw>240)env.tieng?.('bich',min(1,o.pw/1100));
  this.s=s;this.t=0;this.goal=this.next=this.then=this.track=this.x0=this.to=null;this.land=0;this.noWin=this.leap=this.sau=0;this.apex=this.below=this.amp=null;this.dur=DUR[s]??{idle:rnd(2,4.5),sit:rnd(4,9),lie:rnd(2.5,5),box:rnd(9,17),held:1e9,air:1e9,sleep:rnd(25,60),stalk:rnd(.8,1.5),walk:12,run:9}[s];if(['idle','sit','lie','sleep'].includes(s))this.dur*=tinhNet().ly;if(s=='sit')this.gon=chance(.5);if(s=='sleep')this.cuon=chance(.65);Object.assign(this,o)},
 joy:0,suc:rnd(.55,1),get co(){return S},get tinh(){return tinhNet()},get cho(){return tinhNet().cho},get calm(){return ['idle','sit','lie','walk','stalk'].includes(this.s)}};


const gY=()=>cat.Y,sf=()=>{const f=cat.on&&env.surf(cat.on);return f&&!f.hidden&&!f.gone?f:null},lo=()=>{const f=sf();return f?min(f.x0+34*S,(f.x0+f.x1)/2):cat.X},hi=()=>{const f=sf();return f?max(f.x1-34*S,(f.x0+f.x1)/2):cat.X};
const over=()=>mouse.on&&abs(mouse.x-cat.X)<36*S&&mouse.y<gY()+6&&mouse.y>gY()-(cat.top||60)-6;   // con trỏ đang đặt trên người mèo
const near=()=>mouse.on&&mouse.y>gY()-165&&mouse.y<gY()+55;
const HARD=['dien','roll','fall','held','air','climb','flip','land','scare'];
const ledge=()=>cat.on&&['win','mat','icon'].includes(cat.on.kind)&&['sit','lie','lick','itch','idle','meow','pet'].includes(cat.s);
/* ---- hiệu ứng nhỏ ---- */
const heart=()=>fx.push({t:'h',x:cat.X+rnd(-26,26)*S,y:gY()-88*S,vx:rnd(-10,10),vy:-rnd(28,46),life:0,max:1.2,s:rnd(5,8)*max(S,.7),a:rnd(-.3,.3)});
const star=()=>fx.push({t:'s',x:cat.X+rnd(-40,40)*S,y:gY()-rnd(20,90)*S,vx:rnd(-60,60),vy:-rnd(10,60),life:0,max:.8,s:rnd(4,8)*max(S,.7),a:rnd(0,1)});
const dash=x=>{for(const a of [-.9,-.3,.3,.9])fx.push({t:'d',x:x+sin(a)*13*S,y:gY()+4-cos(a)*2*S,a,life:0,max:.24})};
const say=(s,max=1.1,x=0)=>{env.keu?.(s);s=s.replace(/É/g,'E');fx=fx.filter(f=>f.t!='b');fx.push({t:'b',s,x,y:0,life:0,max})};
const zzz=()=>fx.push({t:'z',x:cat.X+16*S,y:gY()-(cat.top||60)*.8,vx:9,vy:-22,life:0,max:2.1,s:rnd(11,16)*max(.8,S)});
/* ---- có thể đáp xuống đâu; chỗ gần nhất bên dưới ---- */
function cands(){return cat.inside?[...env.mats(cat.inside.win),cat.inside]:cat.tgt?[cat.tgt,cat.home?{kind:'in',win:cat.home}:env.floorAt(cat.X)]:[...env.plats(),env.floorAt(cat.X)]}
function landing(){let y=null;const T=.25,x=cat.X+cat.vx*T;for(const o of cands()){if(cat.skip&&same(o,cat.skip))continue;const f=env.surf(o);if(!f||f.hidden||f.gone||f.y<cat.Y-3||x<f.x0-6||x>f.x1+6)continue;if(y==null||f.y<y)y=f.y}return y}
/* ---- mấy con mèo khác: tìm chỗ trống, không ngồi đè lên nhau ---- */
const CACH=108,ban=on=>env.ban?env.ban().filter(o=>same(o.on||o.tgt,on)):[],cho=o=>['walk','run'].includes(o.s)?o.goal??o.X:o.X;
function trong(x,a,b,on){const L=ban(on).map(o=>[cho(o),CACH*(S+(o.co||S))/2]),ok=q=>q>=a-1&&q<=b+1&&L.every(([o,d])=>abs(o-q)>=d-1);if(!L.length||ok(x))return x;const C=L.flatMap(([o,d])=>[o-d-4*S,o+d+4*S]).filter(ok);return C.length?C.reduce((m,q)=>abs(q-x)<abs(m-x)?q:m):null}
const toi=x=>trong(clamp(x,lo(),hi()),lo(),hi(),cat.on)??x;
function nhuong(){const g=env.goc?.();if(g){if(cat.t>1.4&&(!same(cat.on,{kind:'floor',m:g.m})||abs(cat.X-g.cho)>24*S)&&!cat.after)quanh(g);return}   // đang xếp hàng: lệch chỗ thì về hàng
  const L=ban(cat.on).filter(o=>!['walk','run','held','air','climb'].includes(o.s)&&abs(o.X-cat.X)<CACH*S*.8&&(['sleep','nest','pet','dien'].includes(o.s)||(o.cho==cat.cho?o.id<cat.id:o.cho>cat.cho)));if(!L.length)return;const x=trong(cat.X,lo(),hi(),cat.on),s=cat.s;
  if(x!=null)cat.set('walk',{goal:x,next:()=>cat.set(s=='lie'?'lie':'sit')});else if(!cat.home&&cat.on.kind!='floor')go(env.floorAt(cat.X))}
/* ---- đi từ chỗ này sang chỗ khác ---- */
function leap(o,then){const f=env.surf(o);if(!f||f.hidden)return cat.set('sit');const le=min(40*S,(f.x1-f.x0)/2),x0=clamp(cat.X,f.x0+le,f.x1-le),x=trong(x0,f.x0+le,f.x1-le,o)??x0,up=max(0,cat.Y-f.y)+(cat.Y>f.y?46:34),vy=sqrt(2*G*up),fall=max(4,f.y-(cat.Y-up)),T=vy/G+sqrt(2*fall/G);
  const go2=()=>{const f=env.surf(o);if(!f||f.hidden)return cat.set('sit');const skip=cat.on;cat.on=null;cat.v.sq+=2.5;cat.set('air',{vx:(x-cat.X)/T,vy,tgt:o,skip,then,leap:1,amp:clamp(max(up,fall,abs(x-cat.X))/S/190,.3,1)})};if(abs(x-cat.X)>6)cat.dir=sign(x-cat.X);cat.set('aim',{dur:cat.zoom>0?.3:rnd(.75,1.35),up:f.y<cat.Y,after2:go2})}
function go(o,then){const f=env.surf(o);if(!f||f.hidden||!cat.on)return cat.set('sit');
  if(same(o,cat.on))return then?then(cat.on):cat.set('sit');
  const reach=o.kind=='win'&&f.y<cat.Y-150*S?60:330,x=clamp(cat.X,f.x0-reach,f.x1+reach),nx=clamp(x,lo(),hi()),jump=()=>o.kind=='win'&&f.y<cat.Y-150*S&&abs(cat.X-clamp(cat.X,f.x0,f.x1))<420?cat.set('climb',{tgt:o,then}):leap(o,then);
  if(abs(nx-cat.X)>12)cat.set(abs(nx-cat.X)>200*S?'run':'walk',{goal:nx,next:jump});else jump()}
function popOut(word){cat.on=null;cat.home=null;cat.inside=null;cat.cut=null;cat.set('air',{vx:pick([-1,1])*rnd(120,260),vy:640});if(word)say(word)}
function dive(win){const o={kind:'in',win};if(!env.surf(o))return cat.set('sit');cat.on=null;cat.set('air',{vx:rnd(-120,120),vy:260,inside:o,leap:1})}
function nest(ic){const f=env.surf(ic);if(!f)return cat.set('sit');cat.on={...ic};cat.X=(f.x0+f.x1)/2;cat.set('nest',{dur:rnd(45,120)});cat.v.sq-=4;dash(cat.X-20*S);dash(cat.X+20*S)}
function intoFolder(ic){go(ic,()=>{cat.set('sit',{dur:1.2,after:()=>same(cat.on,ic)?nest(ic):think()})})}
function leaveNest(){const f=sf();cat.cut=null;if(f)cat.Y=f.y;const skip=cat.on;cat.on=null;cat.set('air',{vx:pick([-1,1])*rnd(160,320),vy:430,skip,leap:1})}
/* những chỗ nhảy tới được từ đây; đang được nuôi trong một cửa sổ thì chỉ đi trong cửa sổ đó */
function around(){const h=cat.home;let L=h?[...env.mats(h),{kind:'in',win:h}]:env.plats();return L.filter(o=>{if(same(o,cat.on))return false;const f=env.surf(o);if(!f||f.hidden||f.covered||f.gone)return false;const le=min(40*S,(f.x1-f.x0)/2);if(trong(clamp(cat.X,f.x0+le,f.x1-le),f.x0+le,f.x1-le,o)==null)return false;const dy=cat.Y-f.y,dx=max(0,f.x0-cat.X,cat.X-f.x1);return o.kind=='win'||o.kind=='icon'||o.kind=='in'||dy<380&&dx<560&&abs(dy)>16})}
/* chủ muốn cả nhà quây quần ở một góc: env.goc() trả về {m sàn của màn hình nào, x0, x1 khoảng được chơi, cho chỗ của con này trong hàng, huong mặt quay về đâu}.
   Về đúng chỗ rồi ngồi, nằm, liếm lông tại đó, lâu lâu dạo vài bước trong góc. Trò chơi chung thì choi.js lo */
function quanh(g){const o={kind:'floor',m:g.m},n=tinhNet();if(cat.home)return popOut();if(!same(cat.on,o))return go(o);
  if(cat.zoom>0){cat.zoom--;return cat.set('run',{goal:cat.X<(g.x0+g.x1)/2?g.x1-40*S:g.x0+40*S})}   // lên cơn thì cũng chỉ chạy loạn trong góc
  const x=g.cho,d=x-cat.X;if(abs(d)>10*S)return cat.set(abs(d)>420*S?'run':'walk',{goal:x,next:()=>{cat.dir=g.huong;cat.set('sit')}});
  if(g.yen){cat.dir=g.huong;return cat.set(chance(.8)?'sleep':'lie',{dur:rnd(40,90)})}   // chủ đang tập trung: nằm yên
  if(near()&&abs(mouse.x-cat.X)<=70*S&&chance(n.ren*.5)&&lam('rinhchuot'))return cat.set('stalk');
  cat.dir=g.huong;if(env.idle()>150&&chance(.7)||buonNgu())return nguDi();const v=viec({walk:.35,sit:1.2});cat.set(v,v=='walk'?{goal:toi(clamp(cat.X+pick([-1,1])*rnd(80,200)*S,g.x0,g.x1))}:{})}
/* vừa bật "quây quần" hay cây vừa dời chỗ: đang ngủ, đang ở trong cửa sổ cũng đứng dậy đi về */
const lam=ma=>env.lam?.(ma)!==false;   // có được tự làm trò này không, xem danh-muc.js
function ve(){if(!cat.on||HARD.includes(cat.s)||cat.s=='aim')return;cat.q=cat.after=null;cat.zoom=0;if(cat.s=='nest')return leaveNest();if(cat.home)return popOut();cat.set('idle',{dur:.1+.3*cat.id})}
const buonNgu=()=>cat.suc<=0;
/* buồn ngủ thì ngáp một cái, nằm xuống rồi mới ngủ */
function nguDi(dai=rnd(70,170)){const n=tinhNet();cat.set('ngap',{next:()=>cat.set('lie',{dur:rnd(1.6,3),next:()=>cat.set('sleep',{dur:dai*(n.ly>1?1.3:1)})})})}
/* bốc một việc thường ngày theo tỷ lệ; việc vừa làm thì ít lặp lại. bo: nhân thêm cho lúc này */
function viec(bo={}){const h=tinhNet().hay||{},v=cat.vua||[],L=Object.keys(NGAY).map(k=>[k,NGAY[k]*(h[k]??1)*(bo[k]??1)*(v[0]==k?.12:v[1]==k?.5:1)]);let t=random()*L.reduce((a,q)=>a+q[1],0),k='sit';for(const q of L)if((t-=q[1])<0){k=q[0];break}cat.vua=[k,v[0]];return k}
function think(){
  if(cat.after){const f=cat.after;cat.after=null;return f()}
  if(over()&&chance(.85))return cat.set('sit',{dur:1.6});   // có tay đặt lên người thì ngồi yên chờ được xoa
  const goc=env.goc?.();if(goc)return quanh(goc);
  if(cat.on&&env.idle()>150&&chance(.7))return nguDi();   // chủ đi vắng thì ngủ
  cat.bored+=1;const n=tinhNet(),k=cat.on&&cat.on.kind,zoom=cat.zoom>0;
  if(!zoom&&buonNgu())return nguDi();
  if(!zoom&&near()&&chance(n.ren)&&cat.bored<14&&lam('rinhchuot')&&mouse.x>lo()-60&&mouse.x<hi()+60){const d=mouse.x-cat.X;if(abs(d)>70*S&&abs(d)<900)return cat.set(abs(d)>260?'run':'walk',{goal:toi(mouse.x-sign(d)*52*S),next:()=>cat.set('stalk')});if(abs(d)<=70*S&&chance(.5))return cat.set('stalk')}
  // con quấn người, hay con đã thân: lại nằm cạnh con trỏ
  if(!zoom&&mouse.on&&k!='icon'&&env.idle()<90&&mouse.x>lo()-40&&mouse.x<hi()+40&&chance(max(than()*.2,n.quan))&&lam('quanchu')){const d=mouse.x-cat.X,x=toi(mouse.x-(sign(d)||1)*66*S);if(abs(d)<1100)return cat.set(abs(d)>420*S?'run':'walk',{goal:x,next:()=>{cat.dir=sign(mouse.x-cat.X)||cat.dir;cat.set(chance(.45)?'lie':'sit',{dur:rnd(6,12)})}})}
  if(zoom)cat.zoom--;else if(chance(n.doc)&&lam('chayloan'))cat.zoom=5;           // cơn chạy loạn của mèo
  if(chance(zoom?.75:.52*n.nhay)){const leo=lam('leocua'),L=around(),mats=leo?L.filter(o=>o.kind=='mat'):[],fold=lam('chuithumuc')?L.filter(o=>o.dir):[],oth=leo?L.filter(o=>o.kind!='mat'):[],w=[];
    if(mats.length)w.push(()=>go(pick(mats)),()=>go(pick(mats)),()=>go(pick(mats)));if(oth.length)w.push(()=>go(pick(oth)));if(fold.length&&!zoom)w.push(()=>intoFolder(pick(fold)));
    if(k=='win'&&leo)w.push(()=>dive(cat.on.win));if(k!='floor'&&!cat.home)w.push(()=>go(env.floorAt(cat.X)));if(w.length)return pick(w)()}
  if(zoom)return cat.set('run',{goal:cat.X<(lo()+hi())/2?hi():lo()});
  if(k!='floor'&&k!='in'&&chance(.16)){const e=chance(.5)?lo():hi();return cat.set('walk',{goal:e,next:()=>cat.set('peek')})}
  const v=viec();if(v=='walk')return cat.set('walk',{goal:toi(cat.X+pick([-1,1])*rnd(90,380))});
  if(v=='sit')return cat.set('sit',chance(n.lung)?{dur:rnd(4,8)*n.ly,sau:1}:{dur:rnd(3,7)*n.ly});cat.set(v)}
function step(dt,now){
  if(cat.on&&cat.t>.6&&['idle','sit','lie'].includes(cat.s)&&(cat.nh=(cat.nh??.3)-dt)<0){cat.nh=.5;if(!over())nhuong()}
  const mv=hypot(mouse.x-(cat.mx??mouse.x),mouse.y-(cat.my??mouse.y))/max(dt,.004);cat.mx=mouse.x;cat.my=mouse.y;cat.mv=mix(cat.mv||0,min(mv,9000),1-exp(-14*dt));
  // sức: thức thì cạn dần, ngủ thì đầy lại; đêm khuya cạn nhanh gấp đôi
  cat.suc=clamp(cat.suc+(['sleep','nest'].includes(cat.s)?dt/60:-dt/tinhNet().thuc*(khuya()?2:1)),0,1);
  const v=cat.v,p=cat.p,s=cat.s;cat.t+=dt;const t=cat.t,T=now;let g={...STAND},face=cat.face,mode=0;
  const side=d=>d>0?-.38:-PI+.38,moveTo=(x,sp)=>{const d=clamp(x,lo(),hi())-cat.X;if(abs(d)>1)cat.dir=sign(d);const m=min(abs(d),sp*dt);cat.X+=sign(d)*m;face=side(cat.dir);return abs(d)<=sp*dt+.5};
  const gait=(A,H,off,z0=5)=>{const w=cat.ph*2*PI;for(const[k,o]of Object.entries(off)){g[k+'x']+=cos(w+o)*A;g[k+'z']=z0+max(0,-sin(w+o))*H}};
  if(s=='walk'){cat.ph+=dt*1.75;gait(8,8,{fl:0,br:.35,fr:PI,bl:PI+.35});g.hz+=sin(cat.ph*4*PI)*.9;g.cz-=sin(cat.ph*4*PI)*.9;g.ez+=sin(cat.ph*4*PI+.6)*1.1;g.rol=sin(cat.ph*2*PI)*.05;g.ar=sin(cat.ph*4*PI+1)*1.1;g.ts=sin(cat.ph*2*PI)*.28;
    if(moveTo(cat.goal??cat.X,62*S*(opt.di??1)*tinhNet().toc)||t>cat.dur){const n=cat.next;cat.next=null;n&&t<=cat.dur?n():cat.set(pick(['idle','sit']))}}
  else if(s=='run'){cat.ph+=dt*2.7;const w=cat.ph*2*PI;gait(17,11,{fl:0,fr:.55,bl:PI-.3,br:PI+.25});g.up=max(0,sin(w+.9))*7;g.hz+=sin(w+2)*3.4;g.cz-=sin(w+2)*3.4;g.hx-=2+cos(w)*2.5;g.cx+=2+cos(w)*2.5;g.ex+=5+cos(w)*2;g.ez-=5-sin(w+.4)*1.5;g.ear=.45;g.ar=cos(w)*6;if(chance(dt*9))fx.push({t:'p',x:cat.X-cat.dir*20*S,y:gY()+rnd(0,5),vx:-cat.dir*30,vy:-12,life:0,max:.4,s:rnd(2,4)*max(S,.7)});g.tu=.55+sin(w)*.18;g.tc=.25;
    if(moveTo(cat.track?cat.track():cat.goal??cat.X,(cat.track?330:265)*S*(opt.di??1))||t>cat.dur){const n=cat.next;cat.next=null;v.sq-=1.6;n&&t<=cat.dur?n():cat.set('idle')}}
  else if(s=='sit'){g={...SIT};g.sq=sin(T*2.1)*.012;g.ts=.95+sin(T*1.5)*.14;g.tu=-.62+max(0,sin(T*1.1)-.6)*.5;if(cat.sau&&(over()||near()&&abs(mouse.x-cat.X)<170*S))cat.sau=0;if(t>cat.dur)think()}
  else if(s=='lie'){g={...LIE};g.sq=sin(T*1.8)*.018;if(t>cat.dur){const n=cat.next;cat.next=null;n?n():think()}}
  else if(s=='sleep'){g={...LIE};g.eye=0;g.ez=20;g.pit=-.12;g.rol=.10;g.ear=.35;g.sq=sin(T*1.5)*.035;cat.zz-=dt;if(cat.zz<0){cat.zz=rnd(1.2,1.7);zzz()}if(t>cat.dur)cat.set('wake')}
  else if(s=='ngap'){g={...SIT};mode=1;if(t>cat.dur){const n=cat.next;cat.next=null;n?n():cat.set('sit')}}
  else if(s=='wake'||s=='stretch'){const u=t/cat.dur;g=u<.72?{...STRETCH}:{...STAND};mode=u<.70?1:0;if(u<.72){g.hz+=sin(t*20)*.35;g.mo=s=='wake'&&u>.15&&u<.55?1:0;g.tc=.7+sin(t*5)*.2}if(t>cat.dur){if(s=='wake'&&chance(.75))cat.set('stretch',{next:()=>cat.set(pick(['lick','shake','sit']))});else{const n=cat.next;cat.next=null;n?n():cat.set('idle')}}}
  else if(s=='meow'){const u=t/cat.dur;g.mo=u>.12&&u<.72?1:0;g.pit=.34;g.ez+=2;if(u>.08&&u<.8)mode=1;if(t-dt<.08&&t>=.08)say('MEO!');if(t>cat.dur)cat.set('idle')}
  else if(s=='purr'){const u=t/cat.dur;g={...SIT};mode=1;cat.spin=ease(u/.8)*2*PI;g.ey=sin(T*46)*.5;g.hy=sin(T*46+1)*.4;g.rol=sin(T*7)*.08;if(chance(dt*5))heart();if(t>cat.dur)cat.set('sit')}
  else if(s=='stalk'){g={...STALK};const w=sin(T*13)*min(1,t*1.5);g.hy=w*2.3;g.ts=sin(T*7)*.35;const m=cat.to??(near()?mouse.x:cat.X+cat.dir*70*S);if(abs(m-cat.X)>12*S)cat.dir=sign(m-cat.X);face=side(cat.dir)+cat.dir*-.25;if(t>cat.dur)cat.set('pounce',{to:cat.X+clamp(m-cat.X,-110*S,110*S)})}
  else if(s=='pounce'){const u=clamp((t-.12)/.36,0,1);if(cat.x0==null)cat.x0=cat.X;const to=cat.to??cat.x0+cat.dir*60*S;if(abs(to-cat.x0)>4)cat.dir=sign(to-cat.x0);face=side(cat.dir);cat.X=mix(cat.x0,to-cat.dir*min(24*S,abs(to-cat.x0)),u);
    if(t<.12){g={...STALK};g.hz=15;g.cz=13}else if(u<1){g.up=4*u*(1-u)*27;p.up=g.up;v.up=0;g.flx=29;g.frx=26;g.flz=22-u*14;g.frz=20-u*14;g.blx=g.brx=-27;g.blz=g.brz=10;g.ex=22;g.ez=46;g.tu=.7;g.pu=.8}else{g={...STALK};g.flx=g.frx=27;if(!cat.land){cat.land=1;v.sq-=3.6;dash(cat.X+cat.dir*30*S);for(const c of caps)if(abs(c.x-to)<34*S&&c.hit){c.vx=cat.dir*rnd(120,300);c.vy=-rnd(200,380);c.va=cat.dir*8}}}
    if(t>cat.dur){cat.set(pick(['idle','sit']))}}
  else if(s=='both'){g={...SIT};const up=t<.16;for(const k of ['fl','fr']){const y=k=='fl'?1:-1;g[k+'x']=up?18:25;g[k+'y']=y*(up?10:12);g[k+'z']=up?48:9}g.ez+=up?4:-6;g.cz+=up?3:-4;if(!up&&!cat.land){cat.land=1;v.sq-=3;dash(cat.X-13*S);dash(cat.X+13*S)}if(t>cat.dur){cat.land=0;cat.set('sit')}}
  else if(s=='hop'){const u=clamp((t-.07)/.34,0,1);g=t<.07?{...SIT}:{...STAND};g.up=4*u*(1-u)*30;p.up=g.up;v.up=0;g.flz=g.frz=12+g.up*.05;g.flx=g.frx=17;g.ear=.4;if(u>=1&&!cat.land){cat.land=1;v.sq-=3.8}if(t>cat.dur){cat.land=0;cat.set('sit')}}
  else if(s=='roll'){g={...BALL};const u=t/cat.dur;p.ry=ease(u)*2*PI*2*1;v.ry=0;if(cat.x0==null){cat.x0=cat.X;const L=caps.filter(c=>c.x<cat.X).length*2>=caps.length?-1:1;cat.dir=cat.X<lo()+230*S?1:cat.X>hi()-230*S?-1:L}face=side(cat.dir);cat.X=clamp(cat.x0+cat.dir*ease(u)*250*S,lo(),hi());
    for(const c of caps)if(c.hit&&abs(c.x-cat.X)<30*S&&!c.kick&&c.y>gY()-50){c.kick=1;setTimeout(()=>c.kick=0,500);c.vx=cat.dir*rnd(180,460);c.vy=-rnd(180,460);c.va=cat.dir*rnd(6,14)}if(t>cat.dur){cat.x0=null;v.sq+=2;cat.set('idle')}}
  else if(s=='fall'){if(t<.85){cat.spin=ease(t/.85)*4*PI;g.rol=sin(t*20)*.2;mode=3}else{mode=3;const u=clamp((t-.85)/.22,0,1);p.rx=ease(u)*1.75;v.rx=0;if(t<2.55){g.flx=16;g.frx=18;g.flz=9+sin(T*9)*2;g.frz=12+cos(T*8)*2;g.blx=-20;g.brx=-19;g.blz=8;g.brz=11+sin(T*7)*2;g.ez=49;g.ex=20;g.tu=.3}else{p.rx=1.75*(1-ease((t-2.55)/.3))}if(!cat.land){cat.land=1;v.sq-=2.5}if(t<cat.dur-.5&&chance(dt*7))fx.push({t:'s',x:cat.X+rnd(-34,34)*S,y:gY()-rnd(108,126)*S,vx:rnd(-10,10),vy:-14,life:0,max:.8,s:rnd(4,7)*S,a:rnd(0,1)})}if(t>cat.dur){cat.land=0;cat.set('shake')}}
  else if(s=='lick'){g={...SIT};const w=sin(T*9),on=t>.25&&t<cat.dur-.35;if(on){g.flx=19;g.fly=2;g.flz=38+w*2.5;g.pit=-.12+w*.10;g.yaw=.12;g.rol=.12;g.mo=w>0?.5:.15;mode=1}if(t>cat.dur)cat.set('sit')}
  else if(s=='knead'){g={...STRETCH,hz:24,cz:19,ez:37,ex:19,pit:.12,flx:22,frx:22};const w=sin(T*7.5);g.flz=5+max(0,w)*9;g.frz=5+max(0,-w)*9;g.rol=w*.07;g.hy=w*1.2;mode=1;if(t>cat.dur)cat.set('lie')}
  else if(s=='flip'){const u=clamp((t-.13)/.56,0,1);g=t<.13||u>=1?{...SIT,hz:12,cz:22,ez:44}:{...BALL,tl:.8,ear:.3};g.up=4*u*(1-u)*88;p.up=g.up;v.up=0;p.ry=-ease(u)*2*PI;v.ry=0;if(u>=1){p.ry=0;if(!cat.land){cat.land=1;v.sq-=4.5;dash(cat.X-15*S);dash(cat.X+15*S);for(let i=0;i<5;i++)star();cat.happy=1.4}}if(t>cat.dur)cat.set('sit')}
  else if(s=='land'){const u=t/cat.dur,d=ease((cat.pw-140)/760);g=u<.55?mixPose(STAND,CROUCH,d):{...STAND};if(cat.pw>1000&&u<.55){g.hz-=3;g.cz-=1.5;g.ez-=3}face=d>.12?side(cat.dir):FRONT+cat.dir*.48;if(t>cat.dur){const n=cat.then;n?n(cat.on):cat.set(cat.pw>1250?'shake':cat.back||pick(['idle','sit']));cat.back=null}}
  else if(s=='aim'){g={...CROUCH,...{tu:.25,tc:.3,pu:.85,ear:0}};const w=sin(T*15)*min(1,t*4);g.hy=w*2.2;g.hz=20;g.pit=cat.up?.55:-.45;g.ez=cat.up?32:24;g.ly=cat.up?.8:-.8;g.ts=sin(T*8)*.35;face=side(cat.dir);if(t>cat.dur){const f=cat.after2;f?f():cat.set('sit')}}
  else if(s=='peek'){g={...CROUCH,hz:25,cx:12,ex:26,ez:21+sin(T*3),pit:-.62+sin(T*2.2)*.12,ly:-1,tu:1.15,tc:.45,ear:0};g.ts=sin(T*4)*.35;face=side(cat.dir);if(t>cat.dur){const L=around().filter(o=>env.surf(o).y>cat.Y+30);L.length&&chance(.7)&&lam('leocua')?go(pick(L)):cat.set('walk',{goal:(lo()+hi())/2})}}
  else if(s=='shake'){g={...STAND};const a=1-t/cat.dur;g.rol=sin(t*46)*.42*a;g.hy=sin(t*46+1)*2*a;g.cy=-g.hy;g.ear=.5+sin(t*46)*.6*a;g.ts=sin(t*40)*.5*a;mode=1;if(t>cat.dur)cat.set('idle')}
  else if(s=='itch'){g={...SIT,rol:.34,ez:53,ey:3};if(t>.25&&t<cat.dur-.25){g.blx=10;g.bly=19;g.blz=41+sin(t*34)*5;g.ey+=sin(t*34)*.7;mode=1}if(t>cat.dur)cat.set(chance(.4)?'shake':'sit')}
  else if(s=='scare'){g={...SCARE};const u=clamp(t/.3,0,1);g.up=4*u*(1-u)*26;p.up=g.up;v.up=0;g.hy=sin(T*50)*.8;g.ts=sin(T*30)*.06;g.mo=t>.25&&t<.95?1:0;face=cat.dir>0?-.22:-PI+.22;if(t-dt<.25&&t>=.25)say('MÉOOO!');if(t>cat.dur){cat.zoom=2;cat.set('run',{goal:cat.dir>0?lo():hi()})}}
  else if(s=='pet'){const J=cat.joy,low=cat.base!='sit',e=ease((J-.2)/.5),dx=clamp((mouse.x-cat.X)/(30*S),-1,1),hand=over()&&now-(cat.rubAt??-9)<.7,head=mouse.y<cat.Y-(cat.top||60)*.45;cat.lean=mix(cat.lean||0,hand?dx:0,1-exp(-7*dt));g=low?{...LIE}:{...SIT};
    g.ey+=cat.lean*(low?3:5)*e;g.rol=-cat.lean*.24*e+sin(T*1.9)*.05*e;g.pit+=(hand&&head?.26:.06)*e;g.ez+=(hand&&head?2.5:0)*e;if(hand&&!head){g.hz+=3*e;g.ar=3*e;g.tu=low?g.tu:mix(g.tu,.5,e)}g.ear=mix(0,.38,e);g.tc=.2;g.ts+=sin(T*1.7)*.25;
    g.eye=cat.base=='sleep'?0:mix(1,.35,e);if(J>.6){if(hand)env.duoc?.(dt);if(!(cat.ruAt>now)){cat.ruAt=now+2.1;env.tieng?.('ru',1)}mode=1;const a=min(1,(J-.6)*4);g.ey+=sin(T*44)*.35*a;g.hy=sin(T*44+1)*.3*a;g.sq=sin(T*2.6)*.02}
    if(J>=1){cat.loved=1;cat.hz-=dt;if(cat.hz<=0&&hand){cat.hz=rnd(1.1,1.9);heart()}}if(J<.12){const b=cat.base;cat.set(cat.loved&&b=='sit'&&chance(.6)?tinhNet().ly>1.5?'sleep':pick(['knead','lie']):b)}}
  else if(s=='held'){const H=cat.hold,q=1+p.sq,X0=cat.X,Y0=cat.Y,k=1-exp(-24*dt);
    if(!H.up){H.l=clamp(max((H.y-cat.Y)/(62*S),(abs(cat.X-H.x)-40*S)/(60*S),H.on&&H.on.kind!='floor'?(mouse.y+H.oy-H.y-24*S)/(60*S):0),0,1);if(H.l>=1)H.up=true}   // kéo lên, kéo ngang, hoặc đang ở trên cao mà kéo tuột xuống
    const l=ease(H.l),ty=mouse.y+mix(H.oy,47*S*q,l);cat.X+=(mouse.x+H.ox*(1-l)-cat.X)*k;cat.Y+=((H.up?ty:min(ty,H.y))-cat.Y)*k;
    const f=1-exp(-14*dt);cat.vx+=((cat.X-X0)/dt-cat.vx)*f;cat.vy+=((Y0-cat.Y)/dt-cat.vy)*f;
    cat.av+=((clamp(-cat.vx/700,-1.25,1.25)*l-cat.ang)*75-cat.av*4.5)*dt;cat.ang+=cat.av*dt;p.rx=cat.ang;v.rx=0;
    g=mixPose(STAND,HELD,l);g.sq=(.09+clamp(cat.vy/5200,-.12,.30))*l;g.ear=mix(.12,.35+min(.7,abs(cat.vx)/1500),l);face=FRONT+cat.dir*.48*(1-l);
    const kick=l>.95&&t>2.6&&t%4<1.1,w=(kick?1:.25)*l;for(const[k,o]of[['fl',0],['fr',2.6],['bl',1.4],['br',4]]){g[k+'x']+=sin(T*(kick?17:4)+o)*5*w;g[k+'z']+=cos(T*(kick?17:4)+o)*4*w}g.ts=sin(T*2.6)*.7*l;if(l>.95){if(t>1.2&&t%4>1.6&&abs(cat.vx)<60)mode=1;if(t%4<dt&&t>1)say(pick(['MEO?','MEO MEO!','MEO…']))}}
  else if(s=='air'){const Y0=cat.Y;cat.vy-=G*dt;cat.X+=cat.vx*dt;cat.Y-=cat.vy*dt;cat.ang+=cat.av*dt;
    if(cat.apex==null||cat.Y<cat.apex)cat.apex=cat.Y;if(cat.vy<=60&&cat.below==null)cat.below=landing();
    // drop: từ điểm cao nhất tới chỗ sẽ chạm. Dưới nửa thân: chỉ hạ chân. Khoảng hai thân: bắt đầu duỗi. Từ bốn thân: cong lưng hẳn
    const drop=((cat.below??cat.Y)-cat.apex)/S,k=ease((drop-45)/235)*ease((cat.Y-cat.apex)/S/70);cat.fk=k;
    if(cat.leap){const a=cat.amp??1;g=cat.vy>0?mixPose(STAND,UP,a):mixPose(STAND,DOWN,max(a*.75,k));g.ar=cat.vy>0?UP.ar*a:13*k;cat.av=0;cat.ang+=wrap(clamp(cat.vy/1150,-.55,.62)*(cat.amp??1)*cat.dir-cat.ang)*(1-exp(-16*dt))}   // nhảy có chủ ý: vươn người theo hướng bay
    else if(cat.vy>-90&&(abs(cat.av)>1.5||abs(wrap(cat.ang))>.5)){g={...AIR};cat.av*=exp(-1.2*dt);for(const[k,o]of[['fl',0],['fr',2.6],['bl',1.4],['br',4]]){g[k+'x']+=sin(T*19+o)*5;g[k+'z']+=cos(T*19+o)*5}}   // bị ném lên: lộn, quẫy chân
    else{g=mixPose(STAND,FALL,k);g.flz-=3*(1-k);g.frz-=3*(1-k);g.blz-=3*(1-k);g.brz-=3*(1-k);g.ear=mix(.15,FALL.ear,k);cat.av*=exp(-9*dt);cat.ang+=wrap(-cat.ang)*(1-exp(-10*dt));const w=sin(T*15)*1.2*k;g.flx+=w;g.brx-=w;g.ts=sin(T*11)*.3*k}   // phản xạ lật mình: chân luôn xuống trước
    p.rx=-sin(cat.h)*cat.ang;p.ry=-cos(cat.h)*cat.ang;v.rx=v.ry=0;g.sq=clamp(abs(cat.vy)/9000,0,.12);if(abs(cat.vx)>90)cat.dir=sign(cat.vx);
    face=cat.leap||drop>45||abs(cat.vx)>90?(cat.dir>0?-.2:-PI+.2):FRONT+cat.dir*.48;const lim=(cat.inside&&env.surf(cat.inside))||env.bounds();if(cat.X<lim.x0+30*S||cat.X>lim.x1-30*S){cat.X=clamp(cat.X,lim.x0+30*S,max(lim.x0+30*S,lim.x1-30*S));if(abs(cat.vx)>120){v.sq+=2;dash(cat.X);cat.hard=max(cat.hard||0,abs(cat.vx))}cat.vx*=-.55;cat.av*=-1}
    const top=(cat.inside?lim.top:env.bounds().y0)+(cat.inside?92*S:30);if(cat.Y<top&&cat.vy>0){cat.vy*=.6;cat.Y=cat.inside?top:cat.Y}
    // đang rơi thì sàn luôn đỡ được, kể cả vừa nhảy từ sàn lên mà trượt; cửa sổ đang rơi vào bị đóng thì thôi không nhắm nữa. Thiếu dòng này mèo rơi mãi không về
    if(cat.vy<=0){if(cat.skip?.kind=='floor')cat.skip=null;if(cat.inside&&!env.surf(cat.inside))cat.inside=cat.home=null;if(cat.home&&!env.surf({kind:'in',win:cat.home}))cat.home=null}
    if(cat.vy<=0){let hit=null;const list=cands();
      for(const o of list){if(cat.skip&&same(o,cat.skip))continue;const f=env.surf(o);if(!f||f.hidden||f.gone||f.covered&&o.kind=='mat')continue;const across=Y0<=f.y+2&&cat.Y>=f.y||(o.kind=='floor'||o.kind=='in')&&cat.Y>=f.y;if(across&&cat.X>f.x0-6&&cat.X<f.x1+6&&(!hit||f.y<hit.f.y))hit={o,f}}
      if(hit){const pw=-cat.vy,n=cat.then,h=cat.hard||0;cat.on={...hit.o};cat.Y=hit.f.y;cat.hard=0;cat.inside=cat.tgt=cat.skip=null;cat.ang=wrap(cat.ang);cat.av=0;v.sq-=clamp(pw/420,.1,3.2);cat.v.up=0;if(pw>520){dash(cat.X-16*S);dash(cat.X+16*S)}if(h>1100)cat.set('fall',{dur:1.5+min(1.4,(h-1100)/600)});else cat.set('land',{pw,then:n,dur:.07+min(.5,pw/2700)})}}}
  else if(s=='climb'){const f=cat.tgt&&env.surf(cat.tgt);if(!f||f.hidden){cat.on=null;cat.tgt=null;cat.set('air',{vx:0,vy:0})}else{const we=f.y,yh=we+54*S;if(cat.x0==null){cat.x0=cat.X;cat.y0=cat.Y;cat.on=null;cat.dx=clamp(cat.X,f.x0+42*S,max(f.x0+42*S,f.x1-42*S))-f.ox}const tx=cat.dx+f.ox;
    if(t<.2){g={...SIT};g.cz=24;g.ez=44;g.pit=.5;g.ly=1}
    else if(t<.55){const u=(t-.2)/.35;cat.Y=mix(cat.y0,yh,1-(1-u)*(1-u));cat.X=mix(cat.x0,tx,u);g={...HELD};g.flz=g.frz=66;g.fly=23;g.fry=-23;g.flx=g.frx=8;g.sq=.22;g.pit=.4}
    else if(t<1.32){cat.X=tx;cat.Y=yh+sin(t*9)*1.5*S;g={...HELD};g.flx=g.frx=8;g.fly=25;g.fry=-25;g.flz=g.frz=65;g.blz=8+sin(t*22)*8;g.brz=8-sin(t*22)*8;g.blx=g.brx=12;g.rx=sin(t*8)*.10;g.tu=-.6+sin(t*9)*.5;g.pit=.25;if(!cat.land){cat.land=1;v.sq+=2;dash(cat.X)}}
    else{const u=clamp((t-1.32)/.3,0,1);cat.X=tx;cat.Y=mix(yh,we,ease(u))-sin(u*PI)*13*S;g=u<.6?{...HELD}:{...SIT};if(u>=1&&cat.land<2){cat.land=2;v.sq-=3}}
    if(t>cat.dur){cat.on={...cat.tgt};cat.tgt=null;cat.Y=we;const n=cat.then;n?n(cat.on):cat.set('sit')}}}
  else if(s=='nest'){const w=t<3.2;g=w?{...SIT,hz:16,cz:28,ez:54,flz:12,frz:12,tl:.5,tu:.4}:{...LIE,hz:12,hx:-7,cz:20,cx:-1,ez:40,ex:6,eye:0,pit:-.10,rol:.13+sin(T*.7)*.02,ear:.3,tl:.5,tu:.4,sq:sin(T*1.5)*.04};if(!w){cat.zz-=dt;if(cat.zz<0){cat.zz=rnd(1.4,2);zzz()}}if(t>cat.dur){v.sq+=3;leaveNest()}}
  else if(s=='dien');   // đang diễn: choi.js hoặc su-kien.js cầm tay chỉ việc, xem `dien` trong hinh2d.js
  else{g.sq=sin(T*2.2)*.014;g.ts=sin(T*1.7)*.30;g.tc=.55+sin(T*1.3)*.14;g.rol=sin(T*.8)*.03;if(t>cat.dur)think()}
  if(s=='held');else if(['climb','nest'].includes(s))face=FRONT;else if(!['air','land','aim','peek','scare','walk','run','stalk','pounce','roll','eat'].includes(s))face=typing>0?FRONT:FRONT+cat.dir*.48;
  // mắt và đầu nhìn theo phím vừa gõ, hoặc theo chuột
  if(['idle','sit','lie','both','hop','walk','held','nest','pet'].includes(s)){let fxx,fy;if(mouse.on){fxx=mouse.x;fy=mouse.y}
    if(fxx!==undefined){const dx=(fxx-cat.X)/(260*max(S,.6)),dy=(gY()-52*S-fy)/(300*max(S,.6)),lim=s=='walk'?.5:.95;g.yaw=clamp(wrap(FRONT+clamp(dx,-1,1)*1.15-cat.h),-lim,lim);g.pit+=clamp(dy,-.7,.9)*.34;g.lx=clamp(dx*1.7,-1,1);g.ly=clamp(dy*1.4,-1,1)}}
  if(s=='sit'&&near()&&!over()&&cat.joy<.05&&abs(mouse.x-cat.X)<80*S&&mouse.y>gY()-110*S&&chance(dt*2))cat[mouse.x>cat.X?'l':'r']=0;   // khều con trỏ
  if(ledge()&&s!='idle'&&s!='meow'){g.tu=-1.3;g.ts=.25+sin(T*1.6)*.4;g.tc=.12}   // ngồi mép cao thì buông đuôi
  for(const k of ['l','r']){const a=cat[k]+=dt,y=k=='l'?1:-1,f='f'+k;if(a<.30&&(s=='sit'||s=='box')){if(a<.075){g[f+'x']=19;g[f+'y']=y*14;g[f+'z']=45;g.rol-=y*.07}else{g[f+'x']=24;g[f+'y']=y*(a<.17?25:20);g[f+'z']=a<.17?22:10;g.rol+=y*.13;g.ey=y*3;g.cy=y*2}}}
  cat.happy-=dt;cat.sorry-=dt;if(cat.happy>0&&mode==0)mode=1;if(cat.sorry>0){g.ear=1.1;g.pit-=.2;g.ly=-.6}
  // chớp mắt chậm: mèo thân ai thì nhìn người đó rồi từ từ nhắm mắt
  if(cat.chopT>0){const u=1-(cat.chopT-=dt)/2.6;cat.chop=ease(u/.35)*(1-ease((u-.62)/.38));if(cat.chopT<=0){cat.chop=0;if(than()>.6&&s!='sleep')heart()}}else if(than()>.3&&(s=='sit'||s=='lie')&&t>1.2&&mouse.on&&!cat.sau&&hypot(mouse.x-cat.X,mouse.y-gY()+50*S)<260*S&&cat.mv<60&&!(cat.chopAt>now)&&chance(dt*.5)){cat.chopT=2.6;cat.chopAt=now+rnd(14,40)}
  if(cat.chopT>0&&s!='sit'&&s!='lie')cat.chopT=cat.chop=0;
  cat.blink-=dt;if(cat.blink<0){if(cat.blink<-.11)cat.blink=chance(.2)?.12:rnd(1.8,5.5);g.eye=0}cat.twitch-=dt;if(cat.twitch<0){v.ear+=rnd(5,10);cat.twitch=rnd(2,7)}
  cat.h+=clamp(wrap(face-cat.h)*(1-exp(-11*dt)),-13*dt,13*dt);cat.mode=mode;
  const N=max(1,Math.ceil(dt*220)),h=dt/N;for(const k of KEY){const w=WW_[k],z=ZZ[k];for(let i=0;i<N;i++){v[k]=(v[k]+w*w*h*(g[k]-p[k]))/(1+2*z*w*h);p[k]+=v[k]*h}}
  stand(dt)}

/* ---- bám theo chỗ đang đứng: cửa sổ bị kéo, thu nhỏ, đóng, bị che ---- */
function stand(dt){const p=cat.p,s=cat.s;cat.hide=false;
  if(cat.on){const f=env.surf(cat.on);
    if(!f){popOut(cat.on.kind=='in'||cat.on.kind=='mat'?'MÉO?':'MÉO!')}
    else if(f.gone){const h=cat.home;cat.on=null;cat.set('air',{vx:cat.dir*40,vy:120,inside:h?{kind:'in',win:h}:null});say('MÉO!')}
    else if(f.hidden&&(cat.on.kind=='in'||cat.home))cat.hide=true;
    else if(f.hidden)popOut();
    else{const o=cat.on;if(o.px!=null){const d=f.ox-o.px,V=d/max(dt,.004);if(d||o.py!=null&&o.py!=f.y)cat.shift=now;cat.X+=d;if(cat.goal!=null)cat.goal+=d;o.sv=mix(o.sv||0,V,.3);p.rx+=clamp(-o.sv/2600,-.5,.5)*min(1,dt*30)*(s=='roll'?0:1);
        if((o.kind=='win'||o.kind=='mat')&&abs(o.sv)>2100){const V=o.sv;cat.home=null;cat.on=null;cat.set('air',{vx:clamp(-V*.12,-300,300),vy:380,skip:o});cat.av=-sign(V)*7;say('MÉO!')}
        else if(o.kind=='in'&&abs(o.sv)>2600&&!HARD.includes(s)){o.sv=0;cat.set('fall')}}
      o.px=f.ox;o.py=f.y;if(cat.on){if(s=='nest'){cat.X=(f.x0+f.x1)/2;const c=mix(6,17,ease(cat.t/.3));cat.cut=c;cat.Y=f.rim+c*S}else{cat.cut=null;cat.Y=f.y}cat.X=clamp(cat.X,lo(),hi());
        if(f.covered){o.cv=(o.cv||0)+dt;if(o.cv>2.5&&!HARD.includes(cat.s)&&(o.kind=='win'||o.kind=='mat'&&!cat.home)){popOut()}}else o.cv=0}}}
  else{cat.cut=null;if(!['dien','held','air','climb'].includes(s))cat.set('air',{vx:0,vy:0})}
  const pv={held:50,air:30,roll:20,flip:26}[cat.s]??13;cat.pv=abs(p.rx)+abs(p.ry)<.05?pv:mix(cat.pv,pv,1-exp(-12*dt));cat.shade=mix(cat.shade,cat.on&&cat.s!='nest'?1:0,1-exp(-20*dt));
  if(cat.calm&&cat.t>.12&&cat.q){const f=cat.q;cat.q=null;f()}}
function draw(now){
  const p=cat.p,H=cat.h+cat.spin,ch=cos(H),sh=sin(H),a=[],b=[],inf=[],c=[],q=1+p.sq,qi=1-p.sq*.55,cx=cos(p.rx),sx=sin(p.rx),cy=cos(p.ry),sy=sin(p.ry),PV=cat.pv,air=cat.on==null||cat.s=='nest';
  const led=ledge();const loc=(x,y,z,d)=>{x*=qi;y*=qi;z*=q;if(d)z-=PV;let X=x*cy+z*sy,Z=-x*sy+z*cy,Y=y*cx-Z*sx;Z=y*sx+Z*cx;if(d)Z+=PV+p.up;return[X*ch-Y*sh,X*sh+Y*ch,Z]};
  let low=99;const world=v=>{const w=loc(v[0],v[1],v[2],1);return w},view=w=>[w[0],w[2]*cT+w[1]*sT,-w[1]*cT+w[2]*sT],dir=v=>view(loc(v[0]/qi,v[1]/qi,v[2]/q,0));
  const raw=[],bone=(A,ra,B,rb,part,k,t0=0,t1=1)=>raw.push([world(A),ra,world(B),rb,part,k,t0,t1]);
  const P=[p.hx,p.hy,p.hz],Q=[p.cx,p.cy,p.cz],E=[p.ex,p.ey,p.ez],lerp=(A,B,t)=>A.map((x,i)=>mix(x,B[i],t));
  const yc=cos(p.yaw),ys=sin(p.yaw),pc=cos(p.pit),ps=sin(p.pit),rc=cos(p.rol),rs=sin(p.rol),F=[yc*pc,ys*pc,ps],L0=[-ys,yc,0],U0=[-yc*ps,-ys*ps,pc],L=L0.map((x,i)=>x*rc+U0[i]*rs),Up=U0.map((x,i)=>x*rc-L0[i]*rs),hd=(f,l,u)=>E.map((x,i)=>x+F[i]*f+L[i]*l+Up[i]*u);
  const Mi=lerp(P,Q,.5);Mi[2]+=p.ar;bone(P,p.hr,Mi,(p.hr+p.cr)/2-abs(p.ar)*.12,0,1);bone(Mi,(p.hr+p.cr)/2-abs(p.ar)*.12,Q,p.cr,0,4);bone(Q,p.cr*.95,lerp(Q,E,.6),13.2,1,12);
  bone(hd(-1.5,0,3),19.2,hd(2,0,-3),18.2,2,12);bone(hd(3,-4.5,-5),15.5,hd(3,4.5,-5),15.5,2,8);
  for(const y of [1,-1]){const e=p.ear,m=hd(-3-3*e,y*(14+4*e),21-2*e),t=hd(-4.5-9*e,y*(17.5+9*e),33-9*e);bone(hd(-2,y*9.5,9),11.2,m,6.9,4,9,0,.5);bone(m,6.9,t,2.6,4,5,.5,1)}
  for(const[s,y]of[['l',1],['r',-1]]){const f=[p['f'+s+'x'],p['f'+s+'y'],p['f'+s+'z']],R=[Q[0]+2,Q[1]+6*y,Q[2]-3],m=lerp(R,f,.52);m[0]-=1.6*(1-p.st);if(f[2]>22)m[1]+=3*y;bone(R,8.6,m,6.9,5,8,y,.5);bone(m,6.9,f,5.7,5,5,y,1);bone(f,5.9,[f[0]+2.8,f[1],f[2]-.2],5.7,5,3,y)}
  for(const[s,y]of[['l',1],['r',-1]]){const f=[p['b'+s+'x'],p['b'+s+'y'],p['b'+s+'z']],R=[P[0]-1,P[1]+7*y,P[2]-3],m=lerp(R,f,.5);m[0]+=3*(1-p.st);bone(R,10,m,7.8,7,8,y,.5);bone(m,7.8,f,5.8,7,5,y,1);bone(f,5.9,[f[0]+3,f[1],f[2]-.2],5.7,7,3,y)}
  let Tp=[P[0]-p.hr*.72,P[1],P[2]+3],e=p.tu,s=p.ts*(cat.dir>0?1:-1);const n=10,len=56*p.tl/n;for(let i=0;i<n;i++){const N=[Tp[0]-cos(e)*cos(s)*len,Tp[1]-cos(e)*sin(s)*len,max(air||led?-60:5,Tp[2]+sin(e)*len)];const pf=i=>p.tp*5*sin(PI*min(1,.12+i/n*.88));bone(Tp,5.9-i*.09+pf(i),N,5.8-i*.09+pf(i+1),9,i?2:9,i/n,(i+1)/n);Tp=N;const u=(i+1)/n;e+=p.tc*.19*(.5+u);s+=(sin(now*2.3-u*3)*.05+(led?.02:clamp((-p.tu-.05)/.4,0,1)*.2)*(cat.dir>0?1:-1))*(p.tl>.5?1:0)}
  for(const r of raw)low=min(low,r[0][2]-r[1],r[2][2]-r[3]);const fix=low<-1.2&&!air&&!led?-low-1.2:0;const bb=[1e3,1e3,-1e3,-1e3];
  for(const[A,ra,B,rb,part,k,t0,t1]of raw){A[2]+=fix;B[2]+=fix;const u=view(A),w=view(B),sA=[A[0]+A[2]*.38,(A[1]+A[2]*.20)*sT],sB=[B[0]+B[2]*.38,(B[1]+B[2]*.20)*sT];a.push(...u,ra);b.push(...w,rb);inf.push(part,t0,t1,k);c.push(...sA,...sB);
    for(const[x,y,r]of[[u[0],u[1],ra+13],[w[0],w[1],rb+13],[...sA,ra+4],[...sB,rb+4]]){bb[0]=min(bb[0],x-r);bb[1]=min(bb[1],y-r);bb[2]=max(bb[2],x+r);bb[3]=max(bb[3],y+r)}}
  const m=raw.length,hw=world(hd(1,0,-.6));hw[2]+=fix;const hc=view(hw);
  const nk=view(world([Q[0]+3,Q[1],Q[2]+2+fix])),nx=nk[0]-hc[0],ny=nk[1]-hc[1],nl=hypot(nx,ny)||1;cat.bx=mix(cat.bx||0,clamp(cat.v.rol*1.5+cat.v.sq*.5-cat.vx*(cat.s=='held'?.006:0),-3,3),.25);
  cat.top=(hc[1]+50)*S;cat.mid=[hc[0]*S,hc[1]*S];
  const pad=q=>q;   // chỉ gửi số xương thật có
  return{nn:m,A:pad(a),B:pad(b),I:pad(inf),C:pad(c),place:[0,0,S,cat.shade],head:[hc[0],hc[1],20.6,0],hF:dir(F),hL:dir(L),hU:dir(Up),eye:[clamp(p.eye,0,1),cat.mode||0,p.pu,clamp(p.mo,0,1)],misc:[opt.rim?1/S:0,now,p.lx,p.ly],bell:[hc[0]+nx/nl*25.2+cat.bx,hc[1]+ny/nl*25.2,dir(F)[2]>.12?1:0,opt.collar?1:0],cut:cat.cut??-999}}

/* ---- người dùng chạm vào ---- */
function grab(){const o=cat.on,b=['lie','sleep'].includes(cat.s)?'lie':'sit';cat.hold={x:cat.X,y:cat.Y,ox:cat.X-mouse.x,oy:cat.Y-mouse.y,l:0,up:!o||cat.s=='nest',on:cat.s=='nest'?null:o,home:cat.home,back:b};if(cat.hold.up)cat.hold.l=1;
  cat.on=null;cat.home=null;cat.zoom=0;cat.joy=0;cat.cut=null;cat.ang=wrap(cat.p.rx);cat.av=cat.vx=cat.vy=cat.hard=0;cat.q=cat.after=cat.inside=null;cat.set('held')}
function release(){if(cat.s!='held')return;const H=cat.hold,vx=clamp(cat.vx,-1900,1900),vy=clamp(cat.vy,-1500,1700),v=hypot(vx,vy);
  if(!H.up&&H.on&&v<420){const f=env.surf(H.on);if(f&&!f.hidden&&!f.gone&&cat.X>f.x0&&cat.X<f.x1){cat.home=H.home;cat.back=H.back;   // mới nhấc nhẹ: đặt lại đúng chỗ cũ
      if(f.y-cat.Y<9*S){cat.on={...H.on,px:null};cat.Y=f.y;cat.set('land',{pw:0,dur:.08})}else cat.set('air',{vx:0,vy:0,tgt:H.on});return null}}
  const d=v<700?env.dropAt(mouse.x,mouse.y,cat.X,cat.Y):null;
  if(d&&d.kind=='in'){cat.set('air',{vx:vx*.4,vy:0,inside:d});cat.home=d.win;return d}
  if(d&&d.dir){cat.on={...d};nest(d);return d}
  cat.set('air',{vx,vy});cat.hard=v;cat.av=v>500?clamp(-vx/110,-13,13):0;if(v>900)say('MÉO!');return d}
function poke(){if(cat.s=='nest'){say('MEO!');return leaveNest()}if(cat.s=='sleep')return cat.set('wake');const n=now;cat.pokes=(cat.pokes||[]).filter(t=>n-t<1.6);cat.pokes.push(n);cat.cham=(cat.cham||0)+1;if(cat.pokes.length>=tinhNet().so&&cat.on&&!HARD.includes(cat.s)){cat.pokes=[];return cat.set('scare')}
  if(cat.calm)tinhNet().cho>2&&chance(.3)?(say('MEO…'),cat.set('sit',{dur:4,sau:1})):cat.set('meow')}
/* joy: 0 chưa để ý · .25 nghiêng đầu dụi · .6 nhắm mắt gừ gừ · 1 ra tim. Lướt chuột ngang qua người chỉ được khoảng .1 */
function rub(d){const gap=now-(cat.rubAt??-9);cat.rubAt=now;if(gap>.3)return;cat.rubbed=(cat.rubbed||0)+d/(430*S)}
function petting(dt){const got=min(cat.rubbed||0,.34*dt)*tinhNet().xoa*(1+.5*than());cat.rubbed=min(.05,(cat.rubbed||0)-got);const idle=now-(cat.rubAt??-9);cat.joy=clamp(cat.joy+got-(idle>.7?.30*dt:0),0,1.35);
  if(cat.joy>.25&&cat.on&&['idle','sit','lie','sleep','lick','stalk','knead','itch','ngap'].includes(cat.s)){cat.base=['lie','sleep'].includes(cat.s)?cat.s:'sit';cat.set('pet');cat.loved=0;cat.hz=0}}
// con lười: gọi tiếng đầu có khi mặc kệ, gọi tiếng nữa mới ra
function call(){if(cat.on&&!cat.hide&&!cat.home&&cat.s!='nest'&&!(cat.goiAt>now-15)&&!chance(mix(tinhNet().goi,1,than()*.8))){cat.goiAt=now;say('MEO…');if(cat.calm)cat.set('sit',{dur:5,sau:1});return}
  cat.goiAt=-99;cat.bored=0;cat.q=null;cat.after=null;if(cat.on)popOut('MEO!')}
let now=0;
function tick(dt){now+=dt;petting(dt);const N=Math.ceil(dt/.034);for(let i=0;i<N;i++)step(dt/N,now-dt+dt*(i+1)/N);for(const f of fx){f.life+=dt;f.x+=(f.vx||0)*dt;f.y+=(f.vy||0)*dt}fx=fx.filter(f=>f.life<f.max)}
return{cat,tick,frame:()=>draw(now),fx:()=>fx,heart,star,grab,release,poke,rub,call,ve,nguDi,go,dive,nest,intoFolder,popOut,setSize:v=>{S=v},say,get S(){return S},
  /* 0 vẽ hết cỡ · 1 ngồi yên, 30 hình/giây · 2 ngủ, 12 hình/giây */
  get pace(){if(this.quiet)return 2;if(cat.s=='dien')return cat.dien.nhip??0;const still=['idle','sit','lie','lick','itch','knead','ngap','sleep','nest'].includes(cat.s)&&cat.t>.8&&cat.l>.5&&cat.r>.5&&now-(cat.shift??-9)>.6&&abs(cat.v.up)<1;return still?1:0},
  get quiet(){return ['sleep','nest'].includes(cat.s)&&cat.t>4||cat.hide}}}
