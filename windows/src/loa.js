// Tiếng của mèo: lúc nào kêu, to cỡ nào. Cùng luật với loa.js của bản Ubuntu; phần phát tiếng nằm ở src/am.rs.
const {max}=Math,MUC=[0,.22,.62];   // mức người dùng chọn: tắt, nhỏ, vừa
const NGHI={bich:.25,la:.3,ru:1.8,nhun:.12,ting:.15};   // cùng một tiếng thì cách nhau ít nhất chừng này giây
const GIONG=s=>s.includes('?')?'hoi':/…/.test(s)?'nhe':/MÉO{2,}/.test(s)?'thet':/MÉO/.test(s)?'gat':/M[EÉ]O M[EÉ]O/.test(s)?'doi':/M[EÉ]O/.test(s)?'thuong':null;
export class Loa {
  constructor(nha){this.nha=nha;this.luc=new Map();this.cu=-9;this.keuAt=-99}
  /* gan: chủ vừa đụng tới mèo. Không ai đụng thì tiếng nhỏ đi một nửa, và lâu lâu mới kêu một tiếng.
     may.phat tự im khi đang họp (micro có ai dùng), đang xem toàn màn hình hay đang trình chiếu */
  phat(ten,v=1,gan=true){const n=this.nha,t=n._gio;if(!ten||!n._opt.tieng||t-(this.luc.get(ten)??-9)<(NGHI[ten]??.06)||t-this.cu<.03)return false;this.luc.set(ten,t);this.cu=t;return may.phat(ten,max(0,MUC[n._opt.tieng]*v*(gan?1:.5)))}
  keu(s,mau,gan){const g=GIONG(s),t=this.nha._gio;if(!g||!gan&&t-this.keuAt<45)return false;const ok=this.phat(`${g}-${mau}`,.8,gan);if(ok)this.keuAt=t;return ok}
}
