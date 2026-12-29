// Tìm các cạnh nằm ngang trong ảnh màn hình. Chạy ở tiến trình riêng để GNOME không bị khựng.
// Ảnh vào qua ống dẫn (stdin), chỉ trả ra toạ độ các cạnh; không ghi ảnh ra đĩa.
import GdkPixbuf from 'gi://GdkPixbuf';
import GioUnix from 'gi://GioUnix';
import System from 'system';
const [ox,oy,...M]=System.programArgs.map(Number),che=[];for(let i=0;i+3<M.length;i+=4)che.push(M.slice(i,i+4));   // chỗ có mèo thì bỏ qua
const pb=GdkPixbuf.Pixbuf.new_from_stream(GioUnix.InputStream.new(0,false),null),px=pb.get_pixels(),W=pb.get_width(),H=pb.get_height(),R=pb.get_rowstride(),C=pb.get_n_channels(),out=[];
const MIN=100,GAP=8,D=4,{abs,max}=Math;
const far=(a,b)=>max(abs(px[a]-px[b]),abs(px[a+1]-px[b+1]),abs(px[a+2]-px[b+2]));
for(let y=3;y<H-3;y++){let s=-1,e=0,ru=0,rl=0,seen=0;const my=che.filter(q=>y+oy>q[1]&&y+oy<q[3]);
  for(let x=0;x<=W;x+=2){let hit=false,wild=false;
    if(x<W){if(my.length&&my.some(q=>x+ox>q[0]&&x+ox<q[2]))wild=true;else{const l=y*R+x*C,u=l-R;if(far(l,u)>=D){if(s<0){hit=true;ru=u;rl=l}else hit=far(u,ru)<=7||far(l,rl)<=7}}}
    if(hit){if(s<0){s=x;seen=0}e=x;seen+=2}else if(s>=0&&!wild&&x-e>GAP||x>=W){if(s>=0&&e-s>=MIN&&seen>=(e-s)*.9)out.push([s+ox,e+ox,y+oy]);s=-1}}}
// viền dày 1-2 điểm sinh ra hai cạnh sát nhau: giữ cạnh trên
const keep=[];for(const q of out){if(keep.some(k=>q[2]-k[2]<12&&Math.min(k[1],q[1])-max(k[0],q[0])>(q[1]-q[0])*.5))continue;keep.push(q)}
print(JSON.stringify(keep.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0])).slice(0,120)));
