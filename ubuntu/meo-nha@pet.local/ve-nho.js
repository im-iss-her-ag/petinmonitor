// Hình nhỏ cho bảng mèo ở cả hai bản: con mèo, cái đầu, trái tim, món đồ bày, cột thời gian. Chỉ vẽ, không biết gì về GNOME hay Windows.
import * as CAY from './cay.js';
import {BAY as TET} from './tet.js';
import {DOI} from './nhacua.js';
import {son} from './choi.js';
const {min,max,PI}=Math;

/* một món đồ bày, cỡ s */
export const lamDo=(t,s)=>['dao','mai','quat'].includes(t)?new CAY.Dua(t,0,0,s):DOI[t]?new DOI[t](0,0,s):new TET[t].L(0,0,s);
/* vẽ cả món, chân món đứng ở gốc toạ độ */
export function veCaMon(cr,L){const T=i=>{const{cha,goc:[x,y]}=L.lop[i],t=L.tt[i];if(cha>=0)T(cha);cr.translate(t.x+x,t.y+y);cr.rotate(t.g);cr.scale(t.kx,t.ky);cr.translate(-x,-y)};L.lop.forEach((q,i)=>{if(!q.ve||L.tt[i].an)return;cr.save();T(i);q.ve(cr,L.tt[i]);cr.restore()})}
export function veMon(cr,W,H,t){const L=lamDo(t,1),rong={neu:150,noi:190,bat:120,thung:180}[t]||L.rong*2,cao={bat:92,thung:120}[t]||L.cao,z=min(H/cao,W/rong)*.96;
  cr.save();cr.translate(W/2-({neu:36,noi:-18}[t]||0)*z,H-(H-cao*z)/2-4*z);cr.scale(z,z);veCaMon(cr,L);cr.restore()}
/* con mèo đang ngồi (hay dáng khác); mat: chỉ lấy cái đầu */
export function veMeoNho(M,cr,W,H,mau,ao,{mat=false,a='ngoi',t=.6}={}){if(!M.MAU[mau])return;const p=M.dang('beo',a,t),thap=!mat&&['ngu','bep','di','rinh','vuon'].includes(a);const dai=!mat&&['ngu','bep'].includes(a);let z=min(H/(mat?372:ao?540:500),W/(mat?330:dai?760:thap?640:480));if(mat){p.mat.nx=p.dau.x=p.dau.r=0;p.duoi=p.duoi.map(()=>[0,-90,10])}
  cr.save();cr.translate(W/2-(mat?0:dai?-62*z:thap?20*z:40*z),mat?(H+372*z)/2+110*z:H-10*z);cr.scale(z,z);M.cairo(cr,'beo',p,{mau,do:ao||'',lat:1,vien:max(3,1.6/z),net:max(2.6,.85/z),h:z>.4?6:9});cr.restore()}
const TIM=(cr,x,y,s)=>{cr.newPath();cr.moveTo(x,y+s);cr.curveTo(x-s*1.9,y-s*.3,x-s*.8,y-s*1.4,x,y-s*.4);cr.curveTo(x+s*.8,y-s*1.4,x+s*1.9,y-s*.3,x,y+s)};
/* năm trái tim, tô tới n (có phần lẻ); h: bề cao một hàng */
export function veTim(cr,x0,y,h,n){for(let i=0;i<5;i++){const x=x0+(i-2)*h*1.25,s=h*.42,u=max(0,min(1,n-i));TIM(cr,x,y,s);son(cr,'#8a8a8a',.35);cr.fill();if(u>.02){cr.save();cr.newPath();cr.rectangle(x-s*1.2,y-s*1.6,s*2.4*u,s*3);cr.clip();TIM(cr,x,y,s);son(cr,'#f06b8c');cr.fill();cr.restore()}}}
/* bảy ngày gần đây: L = [[thứ mấy, giây, hôm nay?], ...]; chu(cr, chữ, x giữa, y, cỡ, mờ) do từng bản lo, vì mỗi nơi có phông riêng */
export function veTuan(cr,W,H,L,mau,chu){const cao=H-38,dinh=max(3600*4,...L.map(q=>q[1])),b=W/L.length,w=min(34,b*.56);L.forEach(([t,s,nay],i)=>{const x=b*(i+.5),h=s?max(3,s/dinh*cao):0,y=20+cao;if(h){const r=min(4,h/2);cr.newPath();cr.arc(x-w/2+r,y-h+r,r,PI,PI*1.5);cr.arc(x+w/2-r,y-h+r,r,PI*1.5,PI*2);cr.lineTo(x+w/2,y);cr.lineTo(x-w/2,y);cr.closePath();son(cr,nay?'#f0b429':mau,nay?1:.55);cr.fill()}else{cr.newPath();cr.rectangle(x-w/2,y-1,w,1);son(cr,mau,.4);cr.fill()}
    if(s>=60)chu(cr,s>=3600?`${Math.floor(s/3600)}g${s%3600>=60?String(Math.floor(s%3600/60)).padStart(2,'0'):''}`:`${Math.floor(s/60)}p`,x,y-h-6,11,!nay);chu(cr,t,x,y+14,11,!nay)})}
/* bảy ngày gần đây từ sổ đo */
const THU=['CN','T2','T3','T4','T5','T6','T7'];
export function bayNgay(g){const[a,b,c]=(g.ngay||'2026-01-01').split('-').map(Number),M=new Map(g.cu),R=[];for(let i=6;i>=0;i--){const d=new Date(Date.UTC(a,b-1,c-i)),k=d.toISOString().slice(0,10);R.push([i?THU[d.getUTCDay()]:'Nay',i?M.get(k)||0:g.hom,!i])}return R}
