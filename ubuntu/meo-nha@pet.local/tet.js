// Đồ Tết bày thêm quanh cây: nồi bánh chưng, cây nêu, đôi câu đối. Cùng một khuôn `Do` với cây (xem cay.js): vẽ từng lớp một lần rồi chỉ xoay, dời, làm mờ.
// Không biết gì về GNOME. Toạ độ tính theo cỡ mèo, gốc là chỗ chạm đất.
import {Do,lac,CO} from './cay.js';
const {duong,bau,to,net,ghep,xucXac,canh,la,rnd,mix,VIEN,DAY}=CO,{sin,cos,abs,min,max,PI}=Math,TAU=2*PI,pick=a=>a[Math.random()*a.length|0];
const hop=(x,y,w,h,r)=>cr=>{cr.newPath();cr.arc(x+w-r,y+r,r,-PI/2,0);cr.arc(x+w-r,y+h-r,r,0,PI/2);cr.arc(x+r,y+h-r,r,PI/2,PI);cr.arc(x+r,y+r,r,PI,PI*1.5);cr.closePath()},tron=(x,y,rx,ry,g)=>cr=>bau(cr,x,y,rx,ry,g);
const ve=(cr,d,m,a)=>{d(cr);to(cr,m,a)},vach=(cr,L,m,d)=>{duong(cr,L,false);net(cr,m,d)};
/* chữ căn giữa; phông có đủ dấu tiếng Việt */
const chu=(cr,s,x,y,co,mau,rong=99,bold=1,phong='Noto Serif')=>{cr.selectFontFace(phong,0,bold);cr.setFontSize(co);let e=cr.textExtents(s);if(e.width>rong){cr.setFontSize(co*rong/e.width);e=cr.textExtents(s)}cr.newPath();CO.son(cr,mau);cr.moveTo(x-(e.xBearing||0)-e.width/2,y);cr.showText(s);cr.newPath()};

/* ======================== nồi bánh chưng ======================== */
/* cái bánh chưng vuông buộc lạt, tâm ở (x, y), cạnh 2r */
export const banhChung=(cr,x,y,r,g=0,vien=true)=>{cr.save();cr.translate(x,y);cr.rotate(g);const B=hop(-r,-r,2*r,2*r,r*.22);if(vien){B(cr);net(cr,VIEN,DAY*2)}ve(cr,B,'#4f8f45');ve(cr,hop(-r*.86,-r*.86,r*.8,r*1.72,r*.12),'#5fa352');for(const k of[-.36,.36]){vach(cr,[[k*r,-r],[k*r,r]],'#e9d9a0',max(1,r*.12));vach(cr,[[-r,k*r],[r,k*r]],'#e9d9a0',max(1,r*.12))}cr.restore()};
const banhNam=(cr,x,y,w,h)=>{const B=hop(x-w/2,y-h,w,h,3);ve(cr,B,'#4f8f45');ve(cr,hop(x-w/2,y-h,w,h*.42,3),'#66aa58');for(const k of[-.2,.2])vach(cr,[[x+k*w,y-h],[x+k*w,y]],'#e9d9a0',1.6)};
const gach=(cr,x,y,w,h,m)=>{ve(cr,hop(x,y,w,h,2.4),m);ve(cr,hop(x+1.5,y+1.5,w-3,h*.32,1.4),'#e08a63',.7)};
const lua=(cr,k)=>{const R=xucXac(40+k*7),L=[[-30,20,30],[-17,17,42],[-2,20,50],[14,17,40],[29,20,31]].map(([x,w,h])=>[x+(R()-.5)*7,w*(.8+R()*.4),h*(.72+R()*.5),(R()-.5)*18]);
  const T=(x,w,h,l,k)=>c=>duong(c,[[x,0],[x-w*.75*k,-2,x-w*.6*k,-h*.42*k,x-w*.1*k+l*.4,-h*.62*k],[x-w*.02*k+l*.6,-h*.8*k,x+l*.9,-h*.9*k,x+l,-h*k],[x+l*.9+w*.3*k,-h*.7*k,x+w*.8*k,-h*.4*k,x,0]]);
  for(const[m,k]of[['#ff7a1f',1],['#ffb02e',.72],['#ffe88a',.42]])for(const[x,w,h,l]of L)ve(cr,T(x,w,h,l,k),m,.95)};
export class Noi extends Do {
  constructor(x,y,s){super(x,y,s*.88);Object.assign(this,{ten:'noi',rong:104,cao:170,khung:[[-66,-132,66,0]],o_re:[-104,-150,72,4],hoi:[],tan:[],henVung:rnd(3,7),vung:{g:0,v:0,y:0,vy:0},bung:0,het:0,mo_an:false});
    this.iQuang=this.them({o:[-92,-60,92,16],ve:cr=>{for(const[r,a]of[[84,.10],[62,.16],[44,.26]]){bau(cr,0,-12,r,r*.42);to(cr,'#ff9a3c',a)}}});
    // than, củi, hai hòn gạch phía sau, chồng bánh vừa vớt bên cạnh
    this.them({o:[-112,-66,74,10],ve:cr=>{bau(cr,0,0,58,6.5);to(cr,'#4b4541',.55);const cui=[[[-58,-2],[-6,-12]],[[60,-3],[4,-13]],[[-30,3],[34,-9]]];const C=q=>c=>duong(c,canh([q[0],[(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2],q[1]],11,9));
      const N=[-107,-91,-75].map((x,i)=>[x,0]);const M=hop(-118+10,-7,54,8,3);ghep(cr,[...cui.map(q=>[C(q),'#7b5236']),[hop(-105,-25,24,18,3),'#4f8f45'],[hop(-80,-25,24,18,3),'#4f8f45'],[hop(-93,-43,24,18,3),'#4f8f45'],[M,'#c79a5b']]);
      for(const[a,b]of cui){bau(cr,a[0],a[1],3.6,5.2);to(cr,'#e3bd8a')}banhNam(cr,-93,-7,24,18);banhNam(cr,-68,-7,24,18);banhNam(cr,-81,-25,24,18);for(let i=0;i<6;i++)vach(cr,[[-105+i*9,-6.5],[-101+i*9,0]],'#a77c43',1.4);bau(cr,-20,-3,9,3.4);to(cr,'#ff7a2b');bau(cr,16,-4,11,3.6);to(cr,'#ff8d33')}});
    // vung nằm dưới nồi trong thứ tự vẽ để lúc bật lên thấy mép nồi
    this.iVung=this.them({o:[-64,-136,64,-92],goc:[-52,-104],ve:cr=>{const V=c=>duong(c,[[-55,-104],[-54,-116,-30,-121,0,-121],[30,-121,54,-116,55,-104]]),K=hop(-9,-131,18,12,5);ghep(cr,[[K,'#5b6068'],[V,'#aeb6c0']]);ve(cr,hop(-56,-108,112,6,3),'#8d96a2');vach(cr,[[-40,-112],[-20,-117,6,-118,14,-118]],'#e3e8ee',3)}});
    this.them({o:[-76,-112,76,4],ve:cr=>{const B=c=>duong(c,[[-52,-106],[52,-106],[50,-38],[50,-26,42,-22,34,-22],[-34,-22],[-42,-22,-50,-26,-50,-38]]),Q=k=>c=>{c.newPath();c.arc(k*54,-84,10,0,TAU)},G=[hop(-64,-24,28,25,3),hop(36,-24,28,25,3)];
      cr.setLineJoin?.(1);for(const k of[1,-1]){Q(k)(cr);net(cr,VIEN,11);Q(k)(cr);net(cr,'#6d757f',5)}ghep(cr,[[B,'#9aa4b0'],[G[0],'#b75a3c'],[G[1],'#c4653f']]);cr.save();B(cr);cr.clip();
      ve(cr,c=>duong(c,[[-56,-58],[-40,-66,-34,-50,-20,-56],[-6,-62,4,-48,18,-55],[30,-61,40,-50,56,-60],[56,-10],[-56,-10]]),'#4a4d55');ve(cr,c=>duong(c,[[-56,-40],[-30,-46,-16,-36,0,-41],[20,-46,36,-36,56,-42],[56,-10],[-56,-10]]),'#33353b');ve(cr,hop(-42,-100,11,30,5),'#dfe6ee',.8);ve(cr,hop(-26,-100,5,22,2.4),'#dfe6ee',.6);cr.restore();ve(cr,hop(-55,-110,110,8,4),'#c5ced8');gach(cr,-64,-24,28,12,'#b75a3c');gach(cr,-64,-12,28,13,'#c4653f');gach(cr,36,-24,28,12,'#c4653f');gach(cr,36,-12,28,13,'#b75a3c')}});
    this.iLua=[0,1,2,3].map(k=>this.them({o:[-56,-74,56,2],goc:[0,0],ve:cr=>lua(cr,k)}));
    this.iHoi=Array.from({length:7},()=>this.them({o:[-17,-17,17,17],ve:cr=>{for(const[x,y,r]of[[-5,2,8.5],[5,3,7.5],[0,-4,9]]){bau(cr,x,y,r);to(cr,'#ffffff')}}}));this.iTan=Array.from({length:7},()=>this.them({o:[-5,-5,5,5],ve:cr=>{bau(cr,0,0,4);to(cr,'#ff9a3c',.45);bau(cr,0,0,2);to(cr,'#ffe08a')}}));for(const i of[...this.iHoi,...this.iTan])this.tt[i].an=true;this.buoc(.01)}
  bam(){this.phut(1)}
  /* hơi phụt lên, nắp nhảy, tàn lửa bay */
  phut(f=1){this.vung.v-=2.6*f;this.vung.vy-=130*f;this.bung=min(1.4,this.bung+f);for(let i=0;i<4*f;i++)this.them1Hoi(1.3);for(let i=0;i<5*f;i++)this.tan.push({x:rnd(-30,30),y:-rnd(16,34),vx:rnd(-46,46),vy:-rnd(70,150),t:0,lau:rnd(.7,1.3)});this.tan=this.tan.slice(-7)}
  them1Hoi(k=1){if(this.hoi.length<7)this.hoi.push({x:pick([-46,-20,18,44])+rnd(-6,6),y:-114,vx:rnd(-9,9),t:0,lau:rnd(1.7,2.6),k:k*rnd(.8,1.1)})}
  get dong(){return abs(this.vung.v)>.4||this.vung.y<-1||this.tan.length>0}get vua(){return this.em>.05}
  buoc(dt,nghi){this.gio+=dt;const T=this.gio,t=this.tt,v=this.vung;this.em=min(1,max(0,this.em+(nghi?-dt:dt)));this.bung=max(0,this.bung-dt*.5);
    const k=floor8(T*9);this.iLua.forEach((i,j)=>{t[i].an=j!=k;t[i].ky=.86+.34*this.bung+.06*sin(T*13);t[i].kx=1+.08*this.bung});t[this.iQuang].mo=.72+.2*sin(T*7.3)*sin(T*3.1)+.1*this.bung;
    if((this.henVung-=dt)<0){this.henVung=rnd(3,8);v.v-=.9;this.them1Hoi()}lac(v,dt,420,9,this.mo_an?-.9:0);if(v.g>0){v.g=0;v.v*=-.35}v.vy+=900*dt;v.y+=v.vy*dt;if(v.y>0){v.y=0;v.vy*=-.3}t[this.iVung].g=v.g+sin(T*31)*.006;t[this.iVung].y=v.y;
    if(Math.random()<dt*(1.1+this.bung*2))this.them1Hoi();if(Math.random()<dt*.35)this.tan.push({x:rnd(-30,30),y:-rnd(10,26),vx:rnd(-16,16),vy:-rnd(40,80),t:0,lau:rnd(.6,1.1)});
    for(const q of this.hoi)q.t+=dt;this.hoi=this.hoi.filter(q=>q.t<q.lau);for(const q of this.tan){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=60*dt}this.tan=this.tan.filter(q=>q.t<q.lau).slice(-7);
    this.iHoi.forEach((i,j)=>{const q=this.hoi[j];t[i].an=!q;if(!q)return;const u=q.t/q.lau;Object.assign(t[i],{x:q.x+q.vx*q.t+sin(q.t*2.4+j)*5,y:q.y-52*q.t-6*q.t*q.t,kx:(.35+u*.95)*q.k,ky:(.35+u*.95)*q.k,mo:.6*min(1,u*6)*(1-u)})});
    this.iTan.forEach((i,j)=>{const q=this.tan[j];t[i].an=!q;if(q)Object.assign(t[i],{x:q.x+sin(q.t*9+j)*3,y:q.y,mo:1-q.t/q.lau})})}
}
const floor8=x=>Math.floor(x)%4;

/* ======================== cây nêu ======================== */
const TRE=[[0,0],[2,-110],[0,-230],[10,-330],[40,-392],[84,-398]];
const caChep=cr=>{const B=c=>duong(c,[[-34,0],[-28,-13,-6,-17,12,-9],[18,-6,24,-3,28,0],[24,3,18,6,12,9],[-6,17,-28,13,-34,0]]),D=c=>duong(c,[[24,0],[32,-6,40,-15,48,-15],[43,-6,43,6,48,15],[40,15,32,6,24,0]]),V=k=>c=>duong(c,[[-8,-12*k],[-4,-23*k,8,-22*k,12,-20*k],[8,-14*k,8,-10*k,6,-8*k]]);
  ghep(cr,[[D,'#ff8a3d'],[V(1),'#ff8a3d'],[V(-1),'#ff8a3d'],[B,'#e8372c']]);cr.save();B(cr);cr.clip();for(let i=0;i<4;i++)for(let j=-1;j<2;j++){cr.newPath();cr.arc(-10+i*9,j*9+(i%2)*4,6,-PI/2,PI/2);net(cr,'#ffb53e',1.5)}cr.restore();bau(cr,-25,-3,4.2);to(cr,'#ffffff');bau(cr,-26,-3,2.1);to(cr,'#2a2c31');duong(cr,[[-17,-10],[-13,-4,-13,4,-17,10]],false);net(cr,'#ffd257',2)};
const denLong=cr=>{vach(cr,[[0,0],[0,14]],VIEN,4);vach(cr,[[0,0],[0,14]],'#8a5a3a',1.6);const B=tron(0,35,21,19),N=hop(-9,12,18,7,2),D=hop(-9,51,18,7,2);for(const x of[-5,0,5]){vach(cr,[[x,57],[x,78]],VIEN,5)}ghep(cr,[[B,'#e8283c'],[N,'#ffc83d'],[D,'#ffc83d']]);for(const r of[7,14.5]){bau(cr,0,35,r,19);net(cr,'#b5172b',1.5)}bau(cr,-8,28,4,7,.3);to(cr,'#ff8a8f',.7);for(const x of[-5,0,5])vach(cr,[[x,57],[x,77]],'#ffb52e',2)};
/* vòng tre treo khánh đất và chuông nhỏ, gió thổi là leng keng */
const vongKhanh=cr=>{vach(cr,[[0,0],[-23,24]],'#8a5a3a',1.3);vach(cr,[[0,0],[23,24]],'#8a5a3a',1.3);bau(cr,0,27,26,7);net(cr,VIEN,8);bau(cr,0,27,26,7);net(cr,'#c79a5b',4);for(const[x,y,k]of[[-22,30,0],[-8,34,1],[8,34,0],[22,30,1]]){vach(cr,[[x,y],[x,y+13]],'#8a5a3a',1.2);const D=k?c=>duong(c,[[x-6,y+27],[x-6,y+16,x-4,y+13,x,y+13],[x+4,y+13,x+6,y+16,x+6,y+27]]):c=>duong(c,[[x,y+12],[x+7,y+16],[x+8,y+25],[x+4,y+22,x-4,y+22,x-8,y+25],[x-7,y+16]]);ghep(cr,[[D,k?'#ffc83d':'#b5653a']]);if(k){bau(cr,x,y+28,2);to(cr,'#9a6a10')}}};
export class Neu extends Do {
  constructor(x,y,s){super(x,y,s);Object.assign(this,{ten:'neu',rong:70,cao:440,khung:[[-24,-340,40,0],[30,-400,112,-290]],o_re:[-50,-420,130,4],g:0,v:0,de:0,henGiat:rnd(5,12),giat:0});this.lacs=[];const T=c=>duong(c,canh(TRE,9,2.6));
    // mô đất, rồi thân tre (lớp mẹ của mọi thứ treo trên đó)
    this.iTre=this.them({goc:[0,-4]});this.them({o:[-20,-406,96,4],cha:this.iTre,ve:cr=>{ghep(cr,[[T,'#7fae4a']]);const G=canh(TRE.map(([x,y])=>[x-1.6,y]),2.4,.8);duong(cr,G);to(cr,'#b5d77e');for(let i=1;i<10;i++){const p=CO.diem(TRE,i/10.5),w=(9-i*.6)/2;vach(cr,[[p[0]-w,p[1]],[p[0]+w,p[1]]],'#517a2b',1.8)}}});
    const R=xucXac(9),L=[];for(let i=0;i<17;i++){const p=CO.diem(TRE,mix(.80,1,R()));L.push([la(p[0],p[1],20+R()*12,3.6,mix(-2.6,.9,R())),pick2(R,['#4f9440','#67ad4f','#86c261'])])}this.iLa=this.them({o:[-10,-440,130,-340],goc:[46,-392],cha:this.iTre,ve:cr=>{ghep(cr,L)}});
    const treo=(o,ve,x,y,w,manh)=>{const i=this.them({o:[x+o[0],y+o[1],x+o[2],y+o[3]],goc:[x,y],cha:this.iTre,ve:cr=>{cr.translate(x,y);ve(cr)}});this.lacs.push({i,g:0,v:0,w,manh,p:i*1.7});return i};
    // dải phướn đỏ, mèo viết nên chỉ có meo: ba khúc nối nhau, khúc dưới bay theo khúc trên
    const KH=46,X=-17,Y=-300;let me=this.iTre;for(const[k,t]of['Meo','Meo','Meo'].entries()){const y=Y+k*KH,i=this.them({o:[X-19,y-6,X+19,y+KH+(k==2?16:3)],goc:[k?X:0,y],cha:me,ve:cr=>{if(!k){vach(cr,[[2,y],[-36,y]],VIEN,8);vach(cr,[[2,y],[-36,y]],'#8a5a3a',3.6)}const B=k==2?c=>duong(c,[[X-15,y-1],[X+15,y-1],[X+15,y+KH+10],[X,y+KH-4],[X-15,y+KH+10]]):hop(X-15,y-1,30,KH+2,.5);cr.save();cr.rectangle(X-30,k?y:y-8,60,90);cr.clip();B(cr);net(cr,VIEN,DAY*2);cr.restore();ve(cr,B,'#d8202f');for(const x of[X-11.5,X+11.5])vach(cr,[[x,y],[x,y+KH+(k==2?4:1)]],'#ffc83d',1.4);chu(cr,t,X,y+KH*.62,13.5,'#ffd95e',21)}});this.lacs.push({i,g:0,v:0,w:46+k*14,manh:.10+.05*k,p:k*.8,phuon:1});me=i}
    this.iCa=treo([-6,-2,54,74],cr=>{vach(cr,[[0,0],[0,34]],'#8a5a3a',1.3);cr.translate(28,46);cr.scale(.9,.9);caChep(cr)},8,-318,34,.22);this.iVong=treo([-34,-2,34,66],vongKhanh,46,-391,60,.10);this.iDen=treo([-26,-3,26,82],denLong,84,-396,40,.14);
    this.them({o:[-36,-20,36,6],ve:cr=>{ghep(cr,[[c=>duong(c,[[-28,2],[-24,-12,-8,-14,0,-14],[10,-14,24,-11,28,2]]),'#8a6a4a'],[tron(-14,-1,8,5),'#a7a9ad'],[tron(3,0,9,5),'#c2c4c8'],[tron(17,-1,7,4.5),'#97999d']]);bau(cr,-16,-3,3,1.4);to(cr,'#ffffff',.5);bau(cr,0,-2,3.4,1.5);to(cr,'#ffffff',.5)}})}
  get dong(){return abs(this.v)>.12||abs(this.g-this.de)>.05||this.lacs.some(q=>abs(q.v)>1.4)}get vua(){return this.em>.05||this.giat>.02}
  bam(h){this.rung(1.2,h)}keo(dx){this.v-=dx*.02;for(const q of this.lacs)q.v+=dx*.05}
  rung(f=1,h=Math.random()<.5?-1:1){this.v+=h*f*.5;for(const q of this.lacs)q.v+=rnd(1,3)*h*f}
  buoc(dt,nghi){this.gio+=dt;const T=this.gio;this.em=min(1,max(0,this.em+(nghi?-dt*.5:dt)));if((this.henGiat-=dt)<0&&!nghi){this.dotGio={t:0,lau:rnd(3,6)};this.henGiat=rnd(9,20)}const G=this.dotGio;if(G){G.t+=dt;this.giat=sin(min(1,G.t/G.lau)*PI);if(G.t>=G.lau){this.dotGio=null;this.giat=0}}
    const luc=p=>this.em*(.5+.55*sin(T*1.2+p)+.25*sin(T*2.3+p*2))+this.giat*(1.3+.7*sin(T*3.7+p));const v0=this.v;lac(this,dt,34,1.6,this.de+.018*luc(0));this.g=max(-.6,min(.6,this.g));const a=(this.v-v0)/max(dt,.001);
    for(const q of this.lacs){lac(q,dt,q.w,q.phuon?3.4:1.5,-q.manh*luc(q.p)*(q.phuon?1:.6),-a*.6);q.g=max(-1.3,min(1.3,q.g))}
    const t=this.tt;t[this.iTre].g=this.g;t[this.iLa].g=.05*luc(2);for(const q of this.lacs)t[q.i].g=q.g;t[this.iCa].ky=1+.05*sin(T*9)*(this.em+this.giat);t[this.iCa].kx=1-.06*abs(sin(T*4))}
  /* ngọn tre, để mèo bám */
  get ngon(){return this.o(this.iTre,62,-396)}
  get than_(){return this.o(this.iTre,1,-200)}
}
const pick2=(R,a)=>a[R()*a.length|0];

/* ======================== đôi câu đối đỏ ======================== */
/* mèo viết nên chữ nào cũng là meo, chỗ nào bí thì in dấu chân (*) */
export const CAU=[['Meo meo meo meo meo meo meo','Meo meo meo meo meo meo *'],['Meo meo * meo meo * meo','Meo * meo meo * meo meo'],['* meo meo meo meo meo *','* meo meo * meo meo *']].map(q=>q.map(s=>s.split(' ')));
const dauChan=(cr,x,y,s,m)=>{bau(cr,x,y,s,s*.8);to(cr,m);for(const[u,v]of[[-1.05,-.75],[-.4,-1.35],[.4,-1.35],[1.05,-.75]]){bau(cr,x+u*s,y+v*s,s*.36,s*.46);to(cr,m)}};
export class Doi extends Do {
  constructor(x,y,s){super(x,y,s);Object.assign(this,{ten:'doi',rong:170,cao:250,cach:62,cau:Math.random()*CAU.length|0,henGiat:rnd(5,12),giat:0,cuon:[0,0]});
    // mỗi bên: giá gỗ, tấm lụa treo trên thanh ngang, trục gỗ ở đáy. Tấm lụa chia hai khúc cho mềm
    this.ben=[-1,1].map((h,j)=>{const G=this.them({}),W=hop(-3.5,-234,7,232,3),C=hop(-26,-7,52,8,3.5),N=hop(-25,-240,50,8,4);this.them({cha:G,o:[-34,-248,34,6],ve:cr=>{ghep(cr,[[W,'#7b4a2c'],[C,'#8a5636'],[N,'#8a5636']]);ve(cr,hop(-24,-6,48,2.4,1),'#b5794f');ve(cr,hop(-23,-239,46,2.4,1),'#b5794f')}});
      const D=(y0,y1,k)=>({cha:0,o:[-30,y0-4,30,y1+(k?16:2)],ve:cr=>{const c=CAU[this.cau][j],B=hop(-20,y0,40,y1-y0+(k?0:3),.5);cr.save();cr.rectangle(-40,k?y0:y0-8,80,300);cr.clip();B(cr);net(cr,VIEN,DAY*2);cr.restore();if(k){const T=hop(-25,y1-3,50,8,4);ghep(cr,[[T,'#8a5636']]);vach(cr,[[0,y1+4],[0,y1+14]],'#ffb52e',3)}ve(cr,B,'#d8202f');for(const x of[-16.5,16.5])vach(cr,[[x,y0+(k?0:5)],[x,y1-(k?8:0)]],'#ffc83d',1.5);if(!k)vach(cr,[[-16.5,y0+5],[16.5,y0+5]],'#ffc83d',1.5);else vach(cr,[[-16.5,y1-8],[16.5,y1-8]],'#ffc83d',1.5);const n=c.length,cao=(-66- -226)/n;c.forEach((w,i)=>{const y=-226+cao*(i+.5);if(y>=y0&&y<y1)w=='*'?dauChan(cr,0,y+2.5,5.6,'#ffe07a'):chu(cr,w,0,y+4.6,13.5,'#ffe07a',29)});if(k){vach(cr,[[-25,y1+1],[25,y1+1]],'#c98a5a',1.6)}}});
      const giua=-226+160/7*4,a=this.them({...D(-232,giua,0),goc:[0,-232],cha:G}),b=this.them({...D(giua,-58,1),goc:[0,giua],cha:a});return{h,G,a:{i:a,g:0,v:0,w:40},b:{i:b,g:0,v:0,w:66}}});this.dat()}
  /* cach: mỗi tấm cách giữa bao xa; có cây đứng giữa thì giãn ra hai bên cây */
  dat(){for(const q of this.ben)this.tt[q.G].x=q.h*this.cach;this.khung=[-1,1].map(h=>[h*this.cach-26,-244,h*this.cach+26,0]);this.rong=this.cach+34;this.o_re=null}
  get dong(){return this.ben.some(q=>abs(q.a.v)>.35||abs(q.b.v)>.6||q.ky!=null&&q.ky<1)}get vua(){return this.em>.05||this.giat>.02}
  bam(h){this.doi_cau();for(const q of this.ben)q.a.v+=h*1.2}keo(dx){for(const q of this.ben)q.a.v+=dx*.03}
  /* cuộn lên rồi thả xuống một đôi câu khác */
  doi_cau(cham=1){if(!this.doi)this.doi={t:0,cham}}
  buoc(dt,nghi){this.gio+=dt;const T=this.gio,t=this.tt;this.em=min(1,max(0,this.em+(nghi?-dt*.5:dt)));if((this.henGiat-=dt)<0&&!nghi){this.dotGio={t:0,lau:rnd(3,5)};this.henGiat=rnd(10,22)}const G=this.dotGio;if(G){G.t+=dt;this.giat=sin(min(1,G.t/G.lau)*PI);if(G.t>=G.lau){this.dotGio=null;this.giat=0}}
    const d=this.doi;let ky=1;if(d){d.t+=dt*d.cham;if(d.t>=.38&&!d.xong){d.xong=1;this.cau=(this.cau+1)%CAU.length;for(const q of this.ben)t[q.a.i].ban=t[q.b.i].ban=true}ky=d.t<.38?1-d.t/.38:d.t<.5?0:min(1.06,(d.t-.5)/.34);if(d.t>.92){this.doi=null;ky=1;for(const q of this.ben)q.a.v+=rnd(-.5,.5)}}
    for(const q of this.ben){const luc=p=>this.em*(.6*sin(T*1.15+p+q.h)+.3*sin(T*2.1+p))+this.giat*(.8+.8*sin(T*3.3+p+q.h));lac(q.a,dt,q.a.w,1.6,.035*luc(0)+(q.keo||0));lac(q.b,dt,q.b.w,2.2,.05*luc(-1),-q.a.v*2);t[q.a.i].g=max(-.7,min(.7,q.a.g));t[q.b.i].g=max(-.5,min(.5,q.b.g));q.ky=ky;t[q.a.i].ky=max(.03,ky)}}
  /* mép dưới tấm bên j, để mèo bám */
  mep(j){return this.o(this.ben[j].b.i,0,-62)}
}
export const BAY={noi:{ten:'Nồi bánh',L:Noi},neu:{ten:'Cây nêu',L:Neu},doi:{ten:'Câu đối',L:Doi}};
