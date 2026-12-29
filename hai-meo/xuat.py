#!/usr/bin/env python3
# Xuất asset từ meo2d.js: png/<con>[_<màu>]-<động tác>.png (24 khung, lưới 6x4, mỗi ô 320, nền trong suốt) + svg/ + khung.json
import subprocess,json,os,sys,tempfile,shutil
from concurrent.futures import ThreadPoolExecutor
R=os.path.dirname(os.path.abspath(__file__));os.makedirs(R+'/png',exist_ok=True);os.makedirs(R+'/svg',exist_ok=True);BOX=[-400,-610,720,720]
js=open(R+'/meo2d.js').read()
open(R+'/../ubuntu/meo-nha@pet.local/meo2d.js','w').write('// TỰ SINH từ hai-meo/meo2d.js bằng xuat.py, đừng sửa ở đây\n'+js+'\nexport default MEO2D;\n')
info=json.loads(subprocess.run(['node','-e',js+''';const fs=require('fs'),o={o_khung:320,cot:6,hang:4,so_khung:24,goc_chan:[%f,%f],ti_le:320/720,dong_tac:{}};for(const c in MEO2D.C)for(const a in MEO2D.C[c].dt){const T=MEO2D.CHU_KY[c][a],L=[];for(let i=0;i<24;i++)L.push(Math.round((MEO2D.dang(c,a,T*i/24).dy||0)*10)/10);o.dong_tac[c+'-'+a]={ten:MEO2D.C[c].ten+': '+MEO2D.TEN[a],giay:T,...(L.some(x=>x)?{cao:L}:{})};const p=MEO2D.dang(c,a,T*({roi:.1,nhay:.45,ngap:.5}[a]??0));p.dy=0;fs.writeFileSync(%s+'/svg/'+c+'-'+a+'.svg',MEO2D.svg(c,p,%s))}console.log(JSON.stringify(o))'''%(-BOX[0]/720,-BOX[1]/720,json.dumps(R),json.dumps(BOX))],capture_output=True,text=True,check=True).stdout)
json.dump(info,open(R+'/khung.json','w'),ensure_ascii=False,indent=1)
def one(k):
    c,a=k.split('-');c,_,mau=c.partition('_');d=tempfile.mkdtemp();f=d+'/a.html'
    open(f,'w').write('<body style="margin:0;background:transparent"><canvas id=c width=1920 height=1280></canvas><script>'+js+'</script><script>const x=document.getElementById("c").getContext("2d"),T=MEO2D.CHU_KY.%s.%s;for(let i=0;i<24;i++){const p=MEO2D.dang("%s","%s",T*i/24);p.dy=0;x.save();x.translate(i%%6*320,(i/6|0)*320);x.beginPath();x.rect(0,0,320,320);x.clip();x.scale(320/720,320/720);x.translate(400,610);MEO2D.paint(x,"%s",p,{vien:4,mau:"%s"});x.restore()}</script>'%(c,a,c,a,c,mau or 'den'))
    o=R+'/png/'+k+'.png';subprocess.run(['google-chrome','--headless=new','--user-data-dir='+d+'/u','--no-first-run','--password-store=basic','--hide-scrollbars','--default-background-color=00000000','--window-size=1920,1420','--screenshot='+o,'file://'+f],capture_output=True,timeout=60)
    from PIL import Image;Image.open(o).crop((0,0,1920,1280)).save(o,optimize=True);shutil.rmtree(d,ignore_errors=True);return k
# cái đầu từng màu, dùng làm nút chọn màu trong menu của tiện ích
def dau(m):
    d=tempfile.mkdtemp();o=R+'/../ubuntu/meo-nha@pet.local/mau-'+m+'.png'
    open(d+'/a.html','w').write('<body style="margin:0;background:transparent"><canvas id=c width=500 height=500></canvas><script>'+js+'</script><script>const x=document.getElementById("c").getContext("2d");x.scale(.42,.42);x.translate(143,410);const p=MEO2D.dang("beo","ngoi",.6);p.mat.nx=p.dau.x=p.dau.r=0;p.tai.l=p.tai.r=0;p.than=p.than.map(q=>[0,-262,10]);p.duoi=p.duoi.map(q=>[0,-262,4]);for(const k of ["tt","tp","st","sp"])p[k]={n:p[k].n.map(q=>[0,-262,4]),s:0};MEO2D.paint(x,"beo",p,{mau:"%s",vien:7,net:5})</script>'%m)
    subprocess.run(['google-chrome','--headless=new','--user-data-dir='+d+'/u','--no-first-run','--password-store=basic','--hide-scrollbars','--default-background-color=00000000','--window-size=500,640','--screenshot='+o,'file://'+d+'/a.html'],capture_output=True,timeout=60)
    from PIL import Image;Image.open(o).crop((0,0,120,120)).save(o,optimize=True);shutil.rmtree(d,ignore_errors=True)
MAU=json.loads(subprocess.run(['node','-e',js+';console.log(JSON.stringify(Object.keys(MEO2D.MAU)))'],capture_output=True,text=True,check=True).stdout)
viec=list(info['dong_tac'])+['beo_%s-%s'%(m,k.split('-')[1]) for m in MAU if m!='den' for k in info['dong_tac'] if k.startswith('beo-')]
with ThreadPoolExecutor(4) as e:
    list(e.map(dau,MAU));print('đầu mèo:',len(MAU))
    if '--nhanh' not in sys.argv:print(len(list(e.map(one,viec))),'tấm hình động tác')
