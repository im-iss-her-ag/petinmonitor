// Vẽ mèo bằng card đồ hoạ: lông đen có khối sáng tối, mắt hổ phách, mũi hồng, ria, viền trắng mỏng
import GObject from 'gi://GObject';
import Shell from 'gi://Shell';
const MAXP=56;
// phần: 0 thân, 1 cổ, 2 đầu, 3 mõm, 4 tai, 5 chân trước, 6 bàn chân trước, 7 chân sau, 8 bàn chân sau, 9 đuôi
const DECL=`uniform vec4 box;
uniform float nn,cut;uniform vec4 A[${MAXP}],B[${MAXP}],I[${MAXP}],C[${MAXP}];   // hai đầu xương (x,y,sâu,bán kính) | phần, t0, t1, độ hoà | bóng dưới đất
uniform vec4 place,head,eye,misc,bell;uniform vec3 hF,hL,hU,bF,bL,bU;           // eye: mở, kiểu, cỡ con ngươi, miệng | misc: viền, thời gian, nhìn x, nhìn y | b*: hướng của thân
float cone(vec2 q,vec2 a,vec2 b,float ra,float rb,out float t){vec2 d=b-a;float L=max(length(d),1e-3);vec2 u=d/L,w=q-a;float y=dot(w,u),x=abs(w.x*u.y-w.y*u.x),k=clamp((ra-rb)/L,-.98,.98);t=clamp((y-x*k/sqrt(1.-k*k))/L,0.,1.);return length(q-mix(a,b,t))-mix(ra,rb,t);}
float join(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cov(float d,float a){return clamp(.5-d/a,0.,1.);}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a,w=p-a;return length(w-d*clamp(dot(w,d)/dot(d,d),0.,1.));}
vec4 paint(vec2 p){
  float px=1.25/place.z,D=1e3,S=1e3,zb=-1e4,nr=1e3,dH=1e3,zH=-1e4,tw=0.,zz=-1e4,W1=0.,W2=0.;int w=0;vec3 N1=vec3(0),N2=vec3(0);
  for(int i=0;i<int(nn);i++){float t,d=cone(p,A[i].xy,B[i].xy,A[i].w,B[i].w,t);D=join(D,d,I[i].w);int k=int(I[i].x);bool hd=k==2||k==3||k==4;
    float r=mix(A[i].w,B[i].w,t),z=mix(A[i].z,B[i].z,t);
    if(d<2.5){vec2 f=p-mix(A[i].xy,B[i].xy,t);float h2=r*r-dot(f,f),h=sqrt(max(h2,0.));vec3 n=normalize(vec3(f,max(h,.12*r)));float g=exp(clamp((z+h)*.42,-60.,60.))*smoothstep(2.5,-1.5,d);if(hd){N2+=n*g;W2+=g;}else{N1+=n*g;W1+=g;}if(d<0.&&z+h>zb){zb=z+h;w=i;tw=t;}}
    if(zb<-9e3&&d<nr){nr=d;w=i;tw=t;}
    if(k==2&&d<dH){dH=d;zH=z;}
    vec2 g=vec2(1.,2.3);float u;S=join(S,cone(p*g,C[i].xy*g,C[i].zw*g,A[i].w*.9,B[i].w*.9,u),5.);}
  float rim=cov(D-misc.x,px),sh=.17*place.w*cov(S,3.2)+.13*smoothstep(misc.x+3.5,misc.x,D);vec4 o=vec4(vec3(.05,.07,.09)*sh,sh);o=mix(o,vec4(1),rim*step(.1,misc.x));
  vec2 hq=(p-head.xy)/head.z;float hr2=dot(hq,hq);
  if(D<px){
  int k=int(I[w].x);bool isH=k==2||k==3||k==4;vec3 N=isH?(W2>0.?normalize(N2):vec3(0,0,1)):(W1>0.?normalize(N1):vec3(0,0,1));
  float hh=1.-hr2;vec3 hv=vec3(hq,sqrt(max(hh,0.)));if(hh<0.)hv=normalize(hv);float f=dot(hv,hF),l=dot(hv,hL),u=dot(hv,hU);
  // lông đen: khối tối, sáng dịu từ trên trái, bóng mượt trên lưng, viền xanh lạnh ở mép
  vec3 Li=normalize(vec3(-.30,.72,.62));float di=clamp(dot(N,Li)*.62+.38,0.,1.),sp=pow(clamp(dot(N,normalize(vec3(-.22,.62,.75))),0.,1.),isH?9.:7.),fr=pow(1.-clamp(N.z,0.,1.),2.5);
  vec3 c=mix(vec3(.030,.030,.040),vec3(.125,.128,.150),di*di)+vec3(.150,.155,.180)*sp+vec3(.075,.085,.115)*fr*(.45+.55*clamp(N.y+.4,0.,1.));
  if(!isH)c*=mix(.62,1.,smoothstep(-16.,6.,mix(A[w].z,B[w].z,tw)));
  if(!isH&&zH>zb-30.&&dH>0.)c*=mix(.50,1.,smoothstep(0.,9.,dH));   // bóng của đầu đổ xuống thân
  if(k==4&&hF.z>-.25){float T=mix(I[w].y,I[w].z,tw);vec2 a=mix(A[w].xy,B[w].xy,tw);float r=mix(A[w].w,B[w].w,tw);   // lòng tai hồng
    float e=smoothstep(r*.74,r*.42,length(p-a-hF.xy*r*.18))*smoothstep(.06,.30,T)*smoothstep(.97,.72,T)*smoothstep(-.1,.35,hF.z);c=mix(c,mix(vec3(.33,.20,.23),vec3(.62,.40,.43),smoothstep(.2,.8,T)),e*.9);}
  if(k==6||k==8){vec2 a=mix(A[w].xy,B[w].xy,tw);float r=mix(A[w].w,B[w].w,tw);vec3 n=vec3((p-a)/r,0.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));float s=dot(n,bL),up=dot(n,bU),fw=dot(n,bF);
    c+=vec3(.05,.052,.06)*smoothstep(-.2,.9,up);
    c=mix(c,vec3(.020,.020,.028),cov((abs(abs(s)-.30)-.055)*r,px)*smoothstep(.30,.62,fw)*smoothstep(.95,.5,up)*.95);            // kẽ ngón
    float un=smoothstep(.10,.34,-up);if(un>0.){vec2 b=vec2(s,fw);float pd=min(length((b-vec2(0.,-.22))*vec2(.85,1.1))-.40,min(length(b-vec2(0.,.52))-.17,length(vec2(abs(b.x)-.42,b.y-.30))-.16));c=mix(c,vec3(.80,.49,.53),cov(pd*r,px)*un);}}   // đệm thịt
  vec2 nd=normalize(bell.xy-head.xy);if(bell.w>.5&&!isH&&(k<2||(k==5&&I[w].z<.8))&&dH>0.&&zH>zb-34.){float a=dot(normalize(p-head.xy),nd),y=dH-2.1;
    c=mix(c,mix(vec3(.50,.06,.08),vec3(.93,.25,.20),smoothstep(1.5,-1.,y))+vec3(.22,.14,.12)*smoothstep(.45,0.,abs(y+.55)),cov(abs(y)-1.35,px)*smoothstep(.25,.35,a));}
  if(isH&&k!=4&&f>.0){vec3 c0=c;float al=abs(l),b=px/head.z;
    vec2 mz=vec2(al-.115,u+.535);float mu=smoothstep(.27,.05,length(mz*vec2(1.,1.25)));c+=vec3(.055,.056,.064)*mu;                            // hai má mõm
    c+=vec3(.05,.05,.056)*smoothstep(.46,.30,length(vec2(al-.44,u+.17)));                                                                  // quầng sáng quanh mắt
    float es=.262;vec2 e=vec2(al-.455,u+.185)/es;e=mat2(.978,-.208,.208,.978)*e;float a=b/es*1.1;int m=int(eye.y);if(m==0&&eye.x<.16)m=2;
    if(m==0){vec2 q=vec2(e.x*1.02,e.y/mix(.24,1.06,eye.x));float r=length(q);c=mix(c,vec3(.012,.010,.014),cov(r-1.15,a));
      vec3 am=mix(vec3(.98,.80,.26),vec3(.72,.34,.05),smoothstep(-.75,.75,q.y));am=mix(am,vec3(.50,.20,.03),smoothstep(.66,1.,r));am+=vec3(.16,.13,.03)*smoothstep(.55,.1,abs(r-.62))*smoothstep(.2,-.8,q.y);c=mix(c,am,cov(r-1.,a));
      vec2 s=vec2(misc.z*sign(l),misc.w)*.17,qp=(q-s)/vec2(eye.z*mix(.42,1.,smoothstep(.45,.80,eye.z)),max(eye.z,.62));c=mix(c,vec3(.012,.010,.016),cov((length(qp)-1.)*eye.z,a));
      c=mix(c,vec3(.30,.10,.02),.55*smoothstep(.35,.95,q.y)*cov(r-1.,a));                                                                   // mí trên đổ bóng
      vec2 g=vec2(e.x*sign(l),q.y);c=mix(c,vec3(1),cov(length(g-s*vec2(sign(l),1.)*.6-vec2(-.30,.36))-.235,a));c=mix(c,vec3(1.,.95,.8),.75*cov(length(g-vec2(.30,-.36))-.11,a));}
    else if(m==3){float r=length(e),t=atan(e.y,e.x)/6.2832*sign(l);c=mix(c,vec3(.95,.66,.18),cov(r-1.05,a)*smoothstep(.40,.62,abs(fract(r*1.9-t-misc.y*1.6)-.5)*2.));}
    else{float g=m==1?1.:-1.;vec2 q=vec2(e.x,e.y*g+.42);c=mix(c,vec3(.96,.70,.24),cov(max(abs(length(q)-.84)-.135,.12-q.y),a));}
    if(eye.w>.04){vec2 q=vec2(l,u+.66);float o=eye.w,mo=(length(q/vec2(.125,.17*o))-1.)*.13;c=mix(c,vec3(.23,.05,.08),cov(mo,b));c=mix(c,vec3(.94,.48,.54),cov(max((length((q+vec2(0.,.10*o))/vec2(.10,.10*o))-1.)*.1,mo),b));c=mix(c,vec3(1),cov(max(abs(abs(l)-.066)-.018-(u+.55)*.12,mo),b)*step(-.60,u)*step(.3,o));}
    else{float y=u+.555,mw=min(max(abs(l)-.011,abs(u+.505)-.05),abs(length(vec2(al-.075,y))-.075)+step(0.,y)*.5);c=mix(c,vec3(.36,.30,.33),cov(mw-.010,b)*.85);}
    {vec2 q=vec2(al,u+.435);float n=max(q.y-.045,dot(q,vec2(.72,-.69))-.052);n=max(n,length(q)-.092);c=mix(c,vec3(.80,.45,.48),cov(n,b));c=mix(c,vec3(1.,.80,.80),.7*cov(length(q-vec2(.0,.018))-.022,b));}    // mũi
    c=mix(c0,c,smoothstep(.0,.12,f));}
  if(bell.w>.5&&bell.z>.5&&k<5){vec2 q=p-bell.xy;float d=length(q)-3.5;c=mix(c,vec3(.24,.13,.02),cov(d-.55,px));c=mix(c,mix(vec3(.70,.37,.04),vec3(1.,.86,.40),clamp(.55+q.y*.18-q.x*.06,0.,1.)),cov(d,px));c=mix(c,vec3(.50,.26,.03),cov(abs(q.y+.1+q.x*q.x*.03)-.28,px)*cov(d,px));c=mix(c,vec3(.20,.10,.02),cov(min(length(q+vec2(0.,1.5))-.62,max(abs(q.x)-.28,abs(q.y+2.3)-.9)),px));c=mix(c,vec3(1.,.98,.88),cov(length(q-vec2(-1.1,1.4))-.70,px));}
  o=mix(o,vec4(c,1.),cov(D,px));}
  // ria: ba sợi mỗi bên, mềm, trễ theo đầu
  if(hr2<4.6&&hF.z>-.35){float e=0.;for(int i=0;i<6;i++){float s=i<3?1.:-1.,j=float(i%3)-1.;vec3 a=hF*.80+hL*s*.20-hU*(.53+j*.035),d=hL*s*.92+hF*.10+hU*(-j*.20-.02);if(a.z<-.12)continue;
      vec2 A0=a.xy,M0=A0+d.xy*.55,E0=A0+d.xy*1.08-vec2(0.,.10+head.w);vec2 q=hq;float g=min(seg(q,A0,M0),seg(q,M0,E0)),t=clamp(length(q-A0)/1.05,0.,1.);e=max(e,cov(g-mix(.016,.004,t),1.1*px/head.z)*mix(.80,.45,t)*smoothstep(-.12,.15,a.z));}
    o=mix(o,vec4(.93,.93,.95,1.),e*mix(1.,.72,step(D,0.)));}
  return o;}
`;
const CODE=`vec2 p=vec2(mix(box.x,box.z,cogl_tex_coord_in[0].x),mix(box.w,box.y,cogl_tex_coord_in[0].y));
vec4 o=paint(p);vec4 e=fwidth(o);
if(max(max(e.x,e.y),max(e.z,e.w))>=.04){float h=1./place.z;o=(paint(p+h*vec2(-.125,-.375))+paint(p+h*vec2(.375,-.125))+paint(p+h*vec2(-.375,.125))+paint(p+h*vec2(.125,.375)))*.25;}
o*=smoothstep(cut-.6,cut+.6,p.y);
cogl_color_out=o;`;
export const CatEffect=GObject.registerClass({GTypeName:`MeoNhaEffect${Date.now()}`},class extends Shell.GLSLEffect{
  _init(){super._init();this._u={};for(const k of ['box','nn','cut','place','head','eye','misc','bell','A','B','I','C','hF','hL','hU','bF','bL','bU'])this._u[k]=this.get_uniform_location(k)}
  vfunc_build_pipeline(){this.add_glsl_snippet(Shell.SnippetHook.FRAGMENT,DECL,CODE,true)}
  put(o){for(const k in o){const v=o[k];this.set_uniform_float(this._u[k],{nn:1,cut:1,hF:3,hL:3,hU:3,bF:3,bL:3,bU:3}[k]??4,typeof v=='number'?[v]:v)}this.queue_repaint()}
});
