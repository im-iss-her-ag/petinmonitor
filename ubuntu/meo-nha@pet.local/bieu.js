// Biểu tượng của Mèo nhà: bốn món đồ để chơi với mèo, và mấy hình nét cho bảng mèo. Vẽ bằng bút `cr` cùng tên hàm với Cairo, tâm ở gốc toạ độ.
// Dùng chung cho bảng mèo, menu trên thanh của Ubuntu. Không biết gì về GNOME hay Windows.
import {bau,gap,hop,to,net,dan,son,chuotCot} from './do-vat.js';
const {cos,sin,PI}=Math;

/* ======================== bốn món đồ, vừa trong ô 48 x 48 ======================== */
const HAT=['#8a5530','#a56a3c','#754626','#b87d49'];
export const MON={
  // bát đầy hạt
  hat:cr=>{dan(cr,[[()=>bau(cr,0,-1,19,7),'#d9503f']]);const V=[[-12,-3],[-6,-7],[0,-10],[6,-7],[12,-3],[-3,-3],[4,-3],[-8,-1],[9,0],[0,1]];V.forEach(([x,y],i)=>{bau(cr,x,y,4.6,3.8,i);to(cr,HAT[i%4]);bau(cr,x-1.2,y-1.3,1.3,.9);to(cr,'#e2b27d',.8)});
    dan(cr,[[()=>gap(cr,[[-22,0],[-14,6,14,6,22,0],[21,11,17,17,12,18],[-12,18],[-17,17,-21,11,-22,0]]),'#ef6a57']]);gap(cr,[[8,10.5],[4,7,-4,7,-7,10.5],[-11,7.5],[-10,10.5],[-11,13.5],[-7,10.5],[-4,14,4,14,8,10.5]]);to(cr,'#ffffff')},
  // chuột dây cót
  chuot:(cr,q=.4)=>{cr.save();cr.translate(3,6);cr.scale(1.5,1.5);chuotCot(cr,q);cr.restore()},
  // zzz
  ngu:cr=>{const Z=(x,y,s,d)=>{const f=()=>gap(cr,[[x-s,y-s],[x+s,y-s],[x-s,y+s],[x+s,y+s]],false);cr.setLineCap?.(1);cr.setLineJoin?.(1);f();net(cr,'#ffffff',d+4);f();net(cr,'#6c7fd8',d)};Z(-10,9,8.5,5.4);Z(7,-3,6,4.3);Z(18,-15,4,3.2);cr.setLineCap?.(0)},
  // cần câu lông vũ
  can:cr=>{cr.setLineCap?.(1);cr.setLineJoin?.(1);const C=()=>gap(cr,[[-20,18],[-6,2,4,-12,8,-19]],false),D=()=>gap(cr,[[8,-19],[18,-14,16,-6,14,-1]],false);D();net(cr,'#ffffff',4);C();net(cr,'#ffffff',8.4);D();net(cr,'#5a5f68',1.5);C();net(cr,'#e2574c',4.4);gap(cr,[[-20,18],[-14,11]],false);net(cr,'#3b3f47',6);
    const L=[[.75,'#4aa8d8'],[-.75,'#f2b632'],[.26,'#e2574c'],[-.26,'#7cc06b']].map(([g,m])=>[()=>{cr.save();cr.translate(14,0);cr.rotate(g);gap(cr,[[0,0],[-6,5,-6,14,0,20],[6,14,6,5,0,0]]);cr.restore()},m]);dan(cr,L,2);dan(cr,[[()=>bau(cr,14,0,3.6),'#ffd257']],1.4);cr.setLineCap?.(0)}};
export const TEN_MON_CHOI={hat:'Cho ăn',chuot:'Chuột đồ chơi',ngu:'Đi ngủ',can:'Cần câu'};

/* ======================== hình nét, vừa trong ô 20 x 20, ăn theo một màu ======================== */
const N={
  tong:cr=>{gap(cr,[[-8,-1],[0,-8],[8,-1]],false);cr.stroke();gap(cr,[[-6,-2],[-6,7],[6,7],[6,-2]],false);cr.stroke();gap(cr,[[-2,7],[-2,2],[2,2],[2,7]],false);cr.stroke()},
  meo:cr=>{gap(cr,[[-7,1],[-7,-8],[-3.2,-5],[-1.4,-5.5,1.4,-5.5,3.2,-5],[7,-8],[7,1],[7,5.5,4,7.5,0,7.5],[-4,7.5,-7,5.5,-7,1]]);cr.stroke();for(const x of[-2.8,2.8]){gap(cr,[[x,.4],[x,1.4]],false);cr.stroke()}},
  nha:cr=>{gap(cr,[[-5,8],[-4,2],[4,2],[5,8]]);cr.stroke();gap(cr,[[0,2],[0,-4]],false);cr.stroke();gap(cr,[[0,-2],[-6,-1,-7,-5,-6.5,-7.5],[-3,-7.5,0,-6,0,-2]]);cr.stroke();gap(cr,[[0,-3],[5,-3,6.5,-6,6,-8.5],[3,-8.5,0,-7,0,-3]]);cr.stroke()},
  chinh:cr=>{for(const[y,x]of[[-5,3],[0,-3],[5,2]]){gap(cr,[[-8,y],[x-2.3,y]],false);cr.stroke();gap(cr,[[x+2.3,y],[8,y]],false);cr.stroke();bau(cr,x,y,2.3);cr.stroke()}},
  them:cr=>{gap(cr,[[-6,0],[6,0]],false);cr.stroke();gap(cr,[[0,-6],[0,6]],false);cr.stroke()},
  bo:cr=>{gap(cr,[[-4.5,-4.5],[4.5,4.5]],false);cr.stroke();gap(cr,[[4.5,-4.5],[-4.5,4.5]],false);cr.stroke()},
  xong:cr=>{gap(cr,[[-5,0],[-1.6,3.6],[5,-4]],false);cr.stroke()},
  but:cr=>{gap(cr,[[-6,6],[-5,2],[3,-6],[6,-3],[-2,5]]);cr.stroke()},
  lui:cr=>{gap(cr,[[2.5,-5],[-2.5,0],[2.5,5]],false);cr.stroke()},
  keo:cr=>{for(const i of[-1,1]){bau(cr,i*4.2,5.4,2.5);cr.stroke();gap(cr,[[i*2.6,3.4],[-i*4.4,-7.5]],false);cr.stroke()}},
  phai:cr=>{gap(cr,[[-2.5,-5],[2.5,0],[-2.5,5]],false);cr.stroke()},
  chup:cr=>{hop(cr,-8,-4,16,11,3);cr.stroke();gap(cr,[[-3,-4],[-2,-7],[2,-7],[3,-4]],false);cr.stroke();bau(cr,0,1.4,3);cr.stroke()}};
export function net_(cr,k,x,y,mau,{s=1,d=1.7,a=1}={}){cr.save();cr.translate(x,y);cr.scale(s,s);son(cr,mau,a);cr.setLineWidth(d);cr.setLineCap(1);cr.setLineJoin(1);N[k](cr);cr.setLineCap(0);cr.restore()}
/* sáu chấm: chỗ nắm để kéo */
export function chamKeo(cr,x,y,mau,a=1){for(const i of[-1,1])for(const j of[-1,0,1]){bau(cr,x+i*3,y+j*5.4,1.5);to(cr,mau,a)}}
/* mặt trời, mặt trăng nhỏ cho thanh giờ */
export function matTroi(cr,x,y,r,mau){for(let i=0;i<8;i++){const a=i*PI/4;gap(cr,[[x+cos(a)*r*1.35,y+sin(a)*r*1.35],[x+cos(a)*r*1.75,y+sin(a)*r*1.75]],false);cr.setLineCap(1);net(cr,mau,r*.32);cr.setLineCap(0)}bau(cr,x,y,r);to(cr,mau)}
export function matTrang(cr,x,y,r,mau){gap(cr,[[x+r*.35,y-r],[x-r*1.5,y-r*.9,x-r*1.5,y+r*.9,x+r*.35,y+r],[x-r*.45,y+r*.45,x-r*.45,y-r*.45,x+r*.35,y-r]]);to(cr,mau)}
