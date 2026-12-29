// Vẽ mèo bằng card đồ hoạ: một khối đen liền, viền trắng, mắt hổ phách
import GObject from 'gi://GObject';
import Shell from 'gi://Shell';
const MAXP=44;
const DECL=`uniform vec4 box;
uniform float nn,cut;uniform vec4 A[${MAXP}],B[${MAXP}],I[${MAXP}],C[${MAXP}];   // hai đầu xương (x,y,sâu,bán kính) | phần, t0, t1, độ hoà | bóng dưới đất
uniform vec4 place,head,eye,misc,bell;uniform vec3 hF,hL,hU;                    // eye: mở, kiểu, cỡ con ngươi, miệng | misc: viền, thời gian, nhìn x, nhìn y
float cone(vec2 q,vec2 a,vec2 b,float ra,float rb,out float t){vec2 d=b-a;float L=max(length(d),1e-3);vec2 u=d/L,w=q-a;float y=dot(w,u),x=abs(w.x*u.y-w.y*u.x),k=clamp((ra-rb)/L,-.98,.98);t=clamp((y-x*k/sqrt(1.-k*k))/L,0.,1.);return length(q-mix(a,b,t))-mix(ra,rb,t);}
float join(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cov(float d,float a){return clamp(.5-d/a,0.,1.);}
vec4 paint(vec2 p){
  float px=1.25/place.z,D=1e3,S=1e3,zb=-1e4,nr=1e3,dH=1e3,zH=-1e4,tw=0.;int w=0;vec3 N=vec3(0,0,1);
  for(int i=0;i<int(nn);i++){float t,d=cone(p,A[i].xy,B[i].xy,A[i].w,B[i].w,t);D=join(D,d,I[i].w);
    float r=mix(A[i].w,B[i].w,t),z=mix(A[i].z,B[i].z,t);int k=int(I[i].x);
    if(d<0.){vec2 f=p-mix(A[i].xy,B[i].xy,t);float h=sqrt(max(r*r-dot(f,f),0.));if(z+h>zb){zb=z+h;w=i;tw=t;N=vec3(f,h)/r;}}else if(zb<-9e3&&d<nr){nr=d;w=i;tw=t;}
    if(k==2&&d<dH){dH=d;zH=z;}
    vec2 g=vec2(1.,2.3);float u;S=join(S,cone(p*g,C[i].xy*g,C[i].zw*g,A[i].w*.9,B[i].w*.9,u),5.);}
  int k=int(I[w].x);bool isH=k==2;vec2 hq=(p-head.xy)/head.z;float hh=1.-dot(hq,hq);vec3 hv=vec3(hq,sqrt(max(hh,0.)));float f=dot(hv,hF),l=dot(hv,hL),u=dot(hv,hU);
  vec3 c=vec3(.066,.068,.078);
  float g=isH||(k==4&&hh>0.)?smoothstep(.42,1.,dot(hv,normalize(vec3(.10,.42,.80)))):0.;if(k==4)g*=smoothstep(.45,.12,mix(I[w].y,I[w].z,tw))*smoothstep(0.,.25,hh);
  c=mix(c,vec3(.235,.237,.255),g*.85);
  vec3 lit=vec3(.40,.40,.43);
  if(!isH&&k!=4&&k!=9&&zH>zb-30.&&dH>0.){float a=dot(normalize(p-head.xy),normalize(vec2(hF.x*-.25,-1.)));c=mix(c,lit,cov(abs(dH-.9)-.42,px)*smoothstep(.80,.985,a)*.85);}
  vec2 nd=normalize(bell.xy-head.xy);if(bell.w>.5&&!isH&&(k<2||(k==5&&I[w].z<.8))&&dH>0.&&zH>zb-34.){float a=dot(normalize(p-head.xy),nd);c=mix(c,mix(vec3(.62,.10,.10),vec3(.90,.24,.18),smoothstep(3.6,1.2,dH)),cov(abs(dH-2.5)-1.75,px)*smoothstep(.25,.35,a));}
  if(k==5&&I[w].y>0.&&hF.z>.2){vec2 a=mix(A[w].xy,B[w].xy,tw);c=mix(c,vec3(.34,.34,.37),smoothstep(1.5,.5,abs(p.x-a.x+2.))*smoothstep(4.6,1.,abs(tw*(I[w].z<.8?1.:0.)*9.-5.))*step(I[w].z,.8)*.8);}
  if(k==4&&hF.z>-.2){float T=mix(I[w].y,I[w].z,tw);vec2 a=mix(A[w].xy,B[w].xy,tw);float r=mix(A[w].w,B[w].w,tw);c=mix(c,vec3(.31,.29,.33),smoothstep(r*.60,r*.10,length(p-a))*smoothstep(.10,.45,T)*smoothstep(.86,.55,T)*smoothstep(-.2,.3,hF.z)*.75);}
  vec3 c0=c;if(isH&&f>.02){float es=.275,al=abs(l);vec2 e=vec2(al-.47,u+.20)/es;float a=px/head.z/es*1.15;vec3 am=mix(vec3(.80,.45,.07),vec3(1.,.79,.30),clamp(.5-e.y*.55,0.,1.));int m=int(eye.y);
    if(m==0&&eye.x<.16)m=2;
    if(m==0){vec2 q=vec2(e.x,e.y/mix(.28,1.12,eye.x));float r=length(q);c=mix(c,vec3(.05,.045,.05),cov(r-1.13,a));c=mix(c,am,cov(r-1.,a));vec2 s=vec2(misc.z*sign(l),misc.w)*.16;
      c=mix(c,vec3(.045,.04,.05),cov(length((q-s)*vec2(1.06,1.))-eye.z,a));c=mix(c,vec3(1),cov(length(vec2(e.x*sign(l),q.y)-s*vec2(sign(l),1.)-vec2(-.20,.30))-.20,a));c=mix(c,vec3(1),.7*cov(length(vec2(e.x*sign(l),q.y)-vec2(.22,-.26))-.09,a));}
    else if(m==3){float r=length(e),t=atan(e.y,e.x)/6.2832*sign(l);c=mix(c,am,cov(r-1.05,a)*smoothstep(.40,.62,abs(fract(r*1.9-t-misc.y*1.6)-.5)*2.));}
    else{float g=m==1?1.:-1.;vec2 q=vec2(e.x,e.y*g+.40);c=mix(c,am,cov(max(abs(length(q)-.86)-.17,.10-q.y),a));}
    if(eye.w>.04){vec2 q=vec2(l,u+.56);float mo=(length(q/vec2(.17,.21*eye.w))-1.)*.15,b=px/head.z;c=mix(c,vec3(.92,.47,.53),cov(mo,b));}c=mix(c0,c,smoothstep(.02,.15,f));}
  if(bell.w>.5&&bell.z>.5&&k!=5){vec2 q=p-bell.xy;float d=length(q)-3.9;c=mix(c,vec3(.30,.17,.03),cov(d-.7,px));c=mix(c,mix(vec3(.80,.47,.06),vec3(1.,.84,.36),clamp(.55+q.y*.16-q.x*.05,0.,1.)),cov(d,px));c=mix(c,vec3(.25,.14,.03),cov(max(abs(q.x)-.45,abs(q.y+1.7)-1.5),px));c=mix(c,vec3(1.,.97,.85),cov(length(q-vec2(-1.2,1.5))-.75,px));}
  float ins=cov(D,px),rim=cov(D-misc.x,px);
  float sh=.15*place.w*cov(S,3.2)+.10*smoothstep(misc.x+4.,misc.x,D)*step(.5,misc.x);vec4 r=vec4(vec3(.08,.12,.13)*sh,sh);
  r=mix(r,vec4(1),rim*step(.5,misc.x));return mix(r,vec4(c,1.),ins);}
`;
const CODE=`vec2 p=vec2(mix(box.x,box.z,cogl_tex_coord_in[0].x),mix(box.w,box.y,cogl_tex_coord_in[0].y));
vec4 o=paint(p);vec4 e=fwidth(o);
if(max(max(e.x,e.y),max(e.z,e.w))>=.04){float h=1./place.z;o=(paint(p+h*vec2(-.125,-.375))+paint(p+h*vec2(.375,-.125))+paint(p+h*vec2(-.375,.125))+paint(p+h*vec2(.125,.375)))*.25;}
o*=smoothstep(cut-.6,cut+.6,p.y);
cogl_color_out=o;`;
export const CatEffect=GObject.registerClass({GTypeName:`MeoNhaEffect${Date.now()}`},class extends Shell.GLSLEffect{
  _init(){super._init();this._u={};for(const k of ['box','nn','cut','place','head','eye','misc','bell','A','B','I','C','hF','hL','hU'])this._u[k]=this.get_uniform_location(k)}
  vfunc_build_pipeline(){this.add_glsl_snippet(Shell.SnippetHook.FRAGMENT,DECL,CODE,true)}
  put(o){for(const k in o){const v=o[k];this.set_uniform_float(this._u[k],{nn:1,cut:1,hF:3,hL:3,hU:3}[k]??4,typeof v=='number'?[v]:v)}this.queue_repaint()}
});
