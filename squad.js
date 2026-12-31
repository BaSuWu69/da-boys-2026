/* The squad scene: DAGGE3R emerges, HimiReZ joins, Enmity arrives, the three faces melt into one, and their streams come out of it.
   s runs 0..1 over the section. Its own small WebGL2 canvas; order follows the stream titles. */
const Squad=(()=>{const box=document.getElementById('sq'),cv=document.getElementById('sqc');if(!box)return null;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(x*6-15)+10)},mix=(a,b,k)=>a+(b-a)*k;

/* ---------- words and streams ---------- */
const CAP=[[.035,.176,'15 July 2024','DAGGE3R opens the lobby','Traveller Talk, episode 4. His podcast, his moustache, one empty seat.'],
[.225,.348,'15 July 2024','HimiReZ takes the seat','The first time any of the three shows up in another’s stream title.'],
[.405,.494,'6 October 2024','Then Enmity walks in','One Among Us lobby. For the first time, all three names are in it.'],
[.548,.635,'January to April 2025','And something starts to click','Elden Ring for two of them, R.E.P.O. for another two. Now every pair has played together.'],
[.665,.755,'29 May 2025','Three channels. One squad.','“LATE NIGHT WITH BOYS.” Eight hours of Nightreign, and it never really stopped.']];
const ST=[['z4SzVcbg93M','2024-07-15','The podcast'],['wYi2S2DkU3g','2024-10-06','Among Us'],['XoRbqSl4cgg','2025-01-31','Shadow of the Erdtree'],['OiaTiy1Egec','2025-04-14','R.E.P.O.'],['OS6gqFeNCgY','2025-05-29','Nightreign, night one'],['ZycVH3vWj8s','2025-07-09','PEAK'],['zwRyqMBsVAM','2025-10-10','Little Nightmares 3'],['1weUL4hLHe4','2025-10-27','RV There Yet'],['Y-QyLWq5ZmI','2026-01-06','Elden Ring Randomizer'],['yu37RiOwGYY','2026-02-17','Resident Evil'],['rvOu9kEYusg','2026-02-20','Reanimal'],['_O9rbHUGhdw','2026-06-21','Nightreign, Deep 5'],['nEOwjY0Wr6U','2026-07-04','Fears to Fathom'],['4kJnw8NzYc4','2026-07-19','Paddle Paddle Paddle'],['woptrf4wblQ','2026-08-02','Among Us, again'],['-XZksFaOgIo','2026-08-03','Palworld'],['eRJwuWJpjEQ','2026-09-14','The randomizer race'],['geSLnTA-y3o','2026-09-27','Soul-linked Elden Ring'],['FBRfUKfZq6M','2026-10-24','Apex Legends'],['QVy2hEMBD94','2026-12-08','Elden Ring in first person'],['ZWNRZWYUUgA','2026-12-30','Nightreign, Daybreak']].map(a=>{const n=NIGHTS.find(x=>x.d===a[1]&&Object.values(x.v).includes(a[0]))||NIGHTS.find(x=>x.d===a[1]);return{id:a[0],g:a[2],w:n.w,h:n.h,d:new Date(a[1]+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}});
const NM={H:'HimiReZ',E:'EnmityXD',D:'DAGGE3R'},who=w=>w.length===3?'All three of them':[...w].map(k=>NM[k]).join(' and ');
const caps=document.getElementById('sqt'),ring=document.getElementById('sqr');
caps.innerHTML=CAP.map(c=>`<div><time>${c[2]}</time><h2>${c[3]}</h2><p>${c[4]}</p></div>`).join('')+'<div id="sqn"></div>';
ring.innerHTML=ST.map((x,i)=>`<button data-v="${x.id}" data-n="${x.g}, ${x.d}" aria-label="${x.g}, ${x.d}" tabindex="-1"><img src="img/t${x.id}.jpg" alt="" loading="lazy"></button>`).join('');
const cd=[...caps.children],now=cd.pop(),cards=[...ring.children];let nowI=-1;

/* ---------- GL ---------- */
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});let lost=!gl;
if(!gl){box.classList.add('nogl')}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;box.classList.add('nogl')});
const small=Math.min(innerWidth,innerHeight)<600,N=small?2600:6000;
const COL=[[1,.50,.17],[.70,.42,1],[.30,.70,1]]; // D, H, E
let P1,P2,tex=[],ok=false;
const HEAD=`#version 300 es
precision highp float;precision highp int;
uniform vec2 uR;uniform float uT,uS,uK,uSec,uFl,uB,uA,uHalo;uniform vec3 uC[3];uniform float uF[3],uG[3];uniform vec3 uCol[3];uniform vec2 uM;uniform vec3 uL;uniform sampler2D t0,t1,t2;
`;
const FS=HEAD+`out vec4 o;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float body(vec2 p,out vec3 d){for(int i=0;i<3;i++)d[i]=length(p-uC[i].xy)-uC[i].z+(1.-uF[i])*3.;return smin(smin(d.x,d.y,uK),d.z,uK);}
vec3 bolt(vec2 p,vec2 a,vec2 b,float L,vec3 ca,vec3 cb){if(L<.01)return vec3(0);vec2 e=b-a;float l=length(e);e/=l;float t=dot(p-a,e),v=dot(p-a,vec2(-e.y,e.x)),u=clamp(t/l,0.,1.),en=u*(1.-u)*4.;float g=0.;
 for(int k=0;k<3;k++){float f=float(k);float w=(ns(vec2(t*5.+f*9.,uT*2.3+f*4.))-.5)*.30*en;g+=.0036/(abs(v-w)+.0025);}return mix(ca,cb,u)*g*L*step(0.,t)*step(t,l);}
void main(){vec2 p=(gl_FragCoord.xy*2.-uR)/uR.y;vec3 c=vec3(.018,.010,.042);
 vec2 q=p;float r=length(p-uL.xy);
 for(int i=0;i<3;i++){float d=length(p-uC[i].xy);c+=uCol[i]*uG[i]*(.20*exp(-d*d*1.5)+.05*exp(-d*.9));}
 c*=.75+.5*ns(p*1.7+uT*.05);
 // rays from the fused heart
 vec2 z=p-uL.xy;float an=atan(z.y,z.x),ray=pow(ns(vec2(an*5.,uT*.35))*ns(vec2(an*11.+7.,-uT*.25)),1.5);c+=mix(uCol[0],mix(uCol[1],uCol[2],.5+.5*sin(an*2.+uT*.3)),.5+.5*cos(an*1.5))*ray*uB*1.5*exp(-r*.9);
 // stars
 for(int k=0;k<2;k++){float s=k==0?26.:47.;vec2 g=p*s+uM*float(k+1)*.6+vec2(0,uS*s*.5),i=floor(g),f=fract(g)-.5;float h=h1(i);vec2 j=vec2(h1(i+3.),h1(i+9.))*.7-.35;c+=step(.90,h)*vec3(.9,.85,1.)*smoothstep(.10,.0,length(f-j))*(.35+.35*sin(uT*1.6+h*60.));}
 // the joining lines
 c+=bolt(p,uC[0].xy,uC[1].xy,uA,uCol[0],uCol[1]);c+=bolt(p,uC[1].xy,uC[2].xy,uHalo,uCol[1],uCol[2]);c+=bolt(p,uC[0].xy,uC[2].xy,uHalo,uCol[0],uCol[2]);
 // shock ring
 if(uFl>0.&&uFl<1.){float R=uFl*2.6,w=.05+uFl*.2;c+=vec3(1.,.86,.62)*exp(-pow((r-R)/w,2.))*(1.-uFl)*1.3;}
 vec3 d,e;float D=body(p,d);
 vec3 w=exp(-(d-min(d.x,min(d.y,d.z)))*26.);
 if(uSec>0.){vec3 a;for(int i=0;i<3;i++){float th=1.5708+float(i==0?2:i==1?1:0)*2.0944+uT*.0;vec2 v=uC[i].xy-uL.xy;a[i]=dot(z,vec2(cos(th),sin(th)))/max(r,.02);}w*=exp(uSec*(a-max(a.x,max(a.y,a.z))));}
 w/=w.x+w.y+w.z;vec3 rim=uCol[0]*w.x+uCol[1]*w.y+uCol[2]*w.z;
 c+=rim*(.013/(abs(D)+.012)+.22*exp(-max(D,0.)*7.))*max(uF[0],max(uF[1],uF[2]));
 float px=2./uR.y,ins=smoothstep(px,-px,D);
 if(ins>0.){vec2 E=vec2(.004,0);vec2 n=vec2(body(p+E.xy,e)-body(p-E.xy,e),body(p+E.yx,e)-body(p-E.yx,e))/.008;
  float ed=clamp(1.+D/(.34*uL.z),0.,1.);vec2 bend=n*pow(ed,5.)*.10;
  float wv=length(p-uM);bend+=(p-uM)/max(wv,.02)*sin(wv*34.-uT*5.)*.012*exp(-wv*wv*9.);
  vec3 a[3];vec2 u;float sf=uSec/9.*.49;
  u=(p-uC[0].xy)/uC[0].z*.49-bend-vec2(.36,-.40)*sf;a[0]=texture(t0,vec2(.5+u.x,.5-u.y)).rgb;u=(p-uC[1].xy)/uC[1].z*.49-bend-vec2(-.36,-.44)*sf;a[1]=texture(t1,vec2(.5+u.x,.5-u.y)).rgb;u=(p-uC[2].xy)/uC[2].z*.49-bend-vec2(0.,.10)*sf;a[2]=texture(t2,vec2(.5+u.x,.5-u.y)).rgb;
  vec3 im=a[0]*w.x+a[1]*w.y+a[2]*w.z;float seam=1.-max(w.x,max(w.y,w.z));
  im+=rim*pow(ed,7.)*1.1+vec3(1.,.9,.75)*smoothstep(.15,.5,seam)*(.35+uB*.35);
  im+=pow(max(0.,dot(n,normalize(vec2(-.5,.8)))),3.)*pow(ed,9.)*.7;
  float al=uF[0]*w.x+uF[1]*w.y+uF[2]*w.z;c=mix(c,im,ins*al);}
 if(uFl>0.&&uFl<1.)c+=vec3(1.,.93,.82)*pow(1.-uFl,9.)*1.4*exp(-r*.7);
 c*=1.-.32*smoothstep(.7,2.1,length(p*vec2(.8,1.)));c=c/(1.+max(vec3(0),c-.8)*.55);c+=(h1(gl_FragCoord.xy+uT)-.5)*.012;o=vec4(c,1);}`;
/* every face first exists as its own game's debris: daggers, crystals, sound bars */
const VS=HEAD+`uniform int uI;uniform float uAs;uniform float uD;out vec4 vC;out vec2 vA;flat out int vK;
vec3 h3(float n){uvec3 x=uvec3(uint(n)*1597334677u,uint(n)*3812015801u,uint(n)*2798796415u+77u);uint q=x.x^x.y^x.z;q^=q>>15;x=q*uvec3(1597334673u,3812015801u,2798796415u);x^=x>>13;x*=1274126177u;x^=x>>16;return vec3(x)/4294967295.;}
void main(){float id=float(gl_VertexID+uI*20000)+1.;vec3 h=h3(id),g=h3(id+7e5);vec3 C=uC[uI];
 float a=h.x*6.2832,rr=sqrt(h.y)*.97;vec2 home=vec2(cos(a),sin(a))*rr,uv=vec2(.5+home.x*.49,.5-home.y*.49);
 vec3 ph=uI==0?textureLod(t0,uv,2.).rgb:uI==1?textureLod(t1,uv,2.).rgb:textureLod(t2,uv,2.).rgb;
 float e=clamp(uAs*1.75-g.x*.75,0.,1.);float k=1.-pow(1.-e,3.);vec2 asp=vec2(uR.x/uR.y,1.);vec2 st;
 if(uI==0)st=vec2((h.x*2.-1.)*asp.x*1.1,1.25+g.y*1.8);else if(uI==1){float q=g.y*9.;st=vec2(-asp.x*(1.1+g.z*.7),-.2)+vec2(cos(q),sin(q))*g.y*.9;}else st=vec2((h.x*2.-1.)*asp.x*1.3,-1.2-g.y*1.2);
 vec2 dl=st-C.xy;float sw=(1.-k)*(uI==0?.5:uI==1?3.4:1.6)*(uI==2?-1.:1.);dl=mat2(cos(sw),sin(sw),-sin(sw),cos(sw))*dl;
 vec2 pos=mix(C.xy+dl,C.xy+home*C.z,k);vec2 dir=normalize(mix(-dl,vec2(.2,-1.),k*k));
 float vis=smoothstep(0.,.12,e)*(1.-.94*uF[uI]),sz=mix(.040,.017,k)*(.6+g.z*.8);vec3 col=mix(uCol[uI]*1.15,ph*1.05+.03,smoothstep(.45,1.,k));
 // after the merge: a turning ring around all three
 if(uB>0.){float y=(g.x-.5)*.10+(g.y-.5)*.05,t=a+uT*(.10+.12*g.z),R=(1.30+.85*g.y*g.y+g.x*.12)*uL.z*2.2*uB;vec3 w=vec3(cos(t)*R,y*R,sin(t)*R);float ti=.42;w.yz=mat2(cos(ti),-sin(ti),sin(ti),cos(ti))*w.yz;w.xy=mat2(cos(.22),-sin(.22),sin(.22),cos(.22))*w.xy;
  float pr=1./(1.+w.z*.22);vec2 q=uL.xy+w.xy*pr;pos=q;dir=normalize(vec2(-sin(t),cos(t)*.42));sz=.016*pr*(.5+g.z);col=uCol[uI]*(1.15+.5*h.z);vis=uB*smoothstep(1.4,-1.6,w.z)*(.45+.55*g.x);if(w.z>0.&&length(q-uL.xy)<uL.z*1.25)vis=0.;}
 vec2 mv=pos-uM;pos+=mv/max(length(mv),.05)*.05*exp(-dot(mv,mv)*16.)*(1.-uF[uI]*(1.-uB));
 gl_Position=vec4(pos.x/asp.x,pos.y,0,1);gl_PointSize=max(2.,sz*uR.y);vC=vec4(col,vis);vA=dir;vK=uI;
 if(vis<.02)gl_Position=vec4(9,9,9,1);}`;
const PS=`#version 300 es
precision highp float;in vec4 vC;in vec2 vA;flat in int vK;out vec4 o;void main(){vec2 p=vec2(gl_PointCoord.x*2.-1.,1.-gl_PointCoord.y*2.);vec2 q=vec2(dot(p,vA),dot(p,vec2(-vA.y,vA.x)));float a,l;
 if(vK==0){float w=.20*(1.-smoothstep(.1,1.,q.x))*step(-.55,q.x);w=max(w,.42*step(abs(q.x+.55),.09));w=max(w,.10*step(-1.,q.x)*step(q.x,-.55));a=smoothstep(w+.08,w-.02,abs(q.y))*step(.001,w);l=q.y>0.?1.35:.75;}
 else if(vK==1){float d=abs(q.x)*.8+abs(q.y)*1.7;a=smoothstep(.95,.80,d);l=q.y>0.?(q.x>0.?1.5:1.05):(q.x>0.?.85:.6);}
 else{a=step(abs(p.x),.26)*step(abs(p.y),.92);l=.8+.6*p.y;}
 a*=vC.a;if(a<.02)discard;o=vec4(vC.rgb*l*a,a*.9);}`;
const mk=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error('squad '+gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('squad '+gl.getProgramInfoLog(p));const u={};return{p,u:n=>n in u?u[n]:u[n]=gl.getUniformLocation(p,n)}};
const load=async()=>{if(ok||lost)return;ok=1;try{P1=mk('#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}',FS);P2=mk(VS,PS);gl.bindVertexArray(gl.createVertexArray());
 tex=await Promise.all(['d1','h1','e1'].map(async f=>{const im=new Image();im.src=`img/${f}.jpg`;await im.decode();const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}));ok=2}catch(e){console.error(e);lost=true;box.classList.add('nogl')}};

/* ---------- where everybody is at time s ---------- */
const TH=[Math.PI*7/6,Math.PI*11/6,Math.PI/2]; // resting corners: H lower left, D lower right, E on top
function pose(s,as){const u=Math.min(1,as*1.12),R0=.44*u+.02,X=.47*u,cy=as<.8?.30:.20;
 const a=[ss(.045,.155,s),ss(.205,.315,s),ss(.385,.49,s)];
 const p1=ss(.20,.30,s),hit=Math.exp(-(((s-.325)/.012)**2))*.03*u,tri=ss(.38,.47,s),spin=ss(.52,.645,s),cl_=ss(.53,.64,s),op=ss(.695,.755,s),far=ss(.755,.80,s);
 const r=mix(mix(mix(R0,.36*u,p1),.272*u,tri),.45*u,cl_),r2=mix(r,.30*u,op)*mix(1,as<.8?.76:.66,far),cen=[0,mix(mix(cy,cy-.09,tri),as<.8?.42:.42,far)];
 const dist=mix(mix(.352*u,0,cl_),.255*u,op)*mix(1,as<.8?.76:.66,far),rot=spin*Math.PI*2*2;
 const d0=[mix(0,X-hit,p1),cen[1]],h0=[-X+hit,cen[1]],tr=k=>[cen[0]+Math.cos(TH[k]-rot)*dist*(tri?1:1),cen[1]+Math.sin(TH[k]-rot)*dist];
 const D=tr(1),H=tr(0),E=tr(2),m2=(p,q,k)=>[mix(p[0],q[0],k),mix(p[1],q[1],k)],d=m2(d0,D,tri),h=m2(h0,H,tri);
 return{C:[[...d,r2],[...h,r2],[...E,r2]],a,F:a.map(x=>ss(.80,1,x)),G:[a[0],a[1],a[2]],K:mix(mix(.10,.42,ss(.52,.60,s)),.16,op)*u+.001,sec:cl_*(1-op)*9*ss(.60,.64,s),fl:cl((s-.640)/.075),B:ss(.66,.76,s),A:ss(.31,.345,s)*(1-ss(.60,.635,s)),Hl:ss(.485,.52,s)*(1-ss(.60,.635,s)),L:[cen[0],cen[1],mix(.45*u,.50*u,op)*mix(1,as<.8?.76:.66,far)]}}

let q=Math.min(devicePixelRatio||1,small?1.5:1.35),slow=0,clock=3,hitN=0;
function draw(s,dt,mx,my,sh=[0,0]){const w=Math.round(cv.clientWidth*q),h=Math.round(cv.clientHeight*q);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const as=w/h,o=pose(s,as);if(!calm){const p=sh[0]+sh[1];o.C[0][2]*=1+p*(.05+.035*Math.sin(clock*38));o.C[1][2]*=1+sh[1]*(.05+.035*Math.sin(clock*41+1));o.C[0][0]+=p*Math.sin(clock*61)*.006}gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);
 const set=P=>{gl.useProgram(P.p);const f=(n,v)=>gl.uniform1f(P.u(n),v);gl.uniform2f(P.u('uR'),w,h);f('uT',clock);f('uS',s);f('uK',o.K);f('uSec',o.sec);f('uFl',o.fl);f('uB',o.B);f('uA',o.A);f('uHalo',o.Hl);gl.uniform3fv(P.u('uC'),o.C.flat());gl.uniform1fv(P.u('uF'),o.F);gl.uniform1fv(P.u('uG'),o.G);gl.uniform3fv(P.u('uCol'),COL.flat());gl.uniform2f(P.u('uM'),(mx*2-1)*as,1-my*2);gl.uniform3fv(P.u('uL'),o.L);['t0','t1','t2'].forEach((n,i)=>gl.uniform1i(P.u(n),i))};
 tex.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});
 set(P1);gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,0,3);
 set(P2);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);for(let i=0;i<3;i++)if(o.a[i]>0&&(o.F[i]<1||o.B>0)){gl.uniform1i(P2.u('uI'),i);gl.uniform1f(P2.u('uAs'),o.a[i]);gl.drawArrays(gl.POINTS,0,o.B>0?N*.45|0:N)}
 if(dt>.045){if(++slow>25&&q>.6){q*=.8;slow=0}}else slow=Math.max(0,slow-.5)}

/* ---------- captions and the ring of streams ---------- */
function dom(s){CAP.forEach((c,i)=>{const v=ss(c[0],c[0]+.02,s)*(1-ss(c[1]-.02,c[1],s)),e=cd[i];e.style.opacity=v;e.style.visibility=v>.01?'visible':'hidden';e.style.transform=`translateY(${((1-ss(c[0],c[0]+.025,s))*30-ss(c[1]-.025,c[1],s)*30).toFixed(1)}px)`});
 const on=ss(.765,.81,s),out=ss(.965,.995,s),n=cards.length,k=cl((s-.80)/.155)*(n-1),W=ring.clientWidth,H=ring.clientHeight,ph=W<720,R=ph?W*.80:Math.min(W*.42,640),stp=ph?.62:.46,cw=ph?Math.min(230,W*.6):Math.min(330,W*.225,H*.40);
 ring.style.visibility=on>0?'visible':'hidden';if(on>0){const fi=Math.round(k);cards.forEach((e,i)=>{const r=i-k,an=r*stp,z=Math.cos(an),b=ss(0,1,cl(on*1.6-Math.min(.6,Math.abs(r)*.08)));const v=Math.abs(an)<2.6?ss(-1,.35,z)*b*(1-out):0;e.style.opacity=v;e.style.visibility=v>.02?'visible':'hidden';e.classList.toggle('f',i===fi);e.tabIndex=i===fi?0:-1;
   const x=Math.sin(an)*R*b,y=mix(-H*.13,(z-1)*H*.11,b),sc=mix(.15,mix(.42,1,(z+1)/2),b)*(cw/330);e.style.zIndex=Math.round(z*50)+60;e.style.transform=`translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotateY(${(-an*24).toFixed(1)}deg) scale(${sc.toFixed(3)})`});
  if(fi!==nowI){nowI=fi;const x=ST[fi];now.innerHTML=`<time>${x.d}</time><h2>${x.g}</h2><p>${who(x.w)}, ${x.h} hours</p>`}}
 const v=ss(.785,.81,s)*(1-out);now.style.opacity=v;now.style.visibility=v>.01?'visible':'hidden'}

let sm=null,raw=null,vis=false;const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)load()},{rootMargin:'150% 0px'});io.observe(box);
const MK=[.15,.33,.485,.64];

/* ---------- the talking part ---------- */
/* v counts screens scrolled (x100). WARP slows the merge down while somebody is speaking. */
const VT=1750,WARP=[[0,0],[184,.175],[324,.205],[471,.345],[990,.383],[1102,.49],[1222,.496],[1750,1]];
const warp=v=>{for(let i=1;i<WARP.length;i++)if(v<=WARP[i][0]){const[a,p]=WARP[i-1],[b,q]=WARP[i];return p+(q-p)*(v-a)/(b-a)}return 1};
const SAY=[['H',452,540,'Coming, coming! Why are you shouting?'],['D',530,625,'Where is Enmity?'],['H',610,700,'Late. Again.'],['D',690,785,'We start at 7. He starts at 10.'],['H',770,858,'Maybe the cat ate his alarm.'],['D',845,893,'Okay, together. Three, two, one…'],['E',1108,1225,'Sorry, sorry! I was charging.']];
const YELL=[{a:192,b:318,c:392,w:['HIMES','H',9],col:['#ff9a52'],by:[0],to:1,f:'himesh.mp3',hi:'हिमेश!',en:'Himesh!'},{a:895,b:992,c:1062,w:['ENMIT','Y',8],col:['#ff9a52','#c893ff'],by:[0,1],to:2,f:'enmity.mp3',hi:'एनमिटी!',en:'Enmity!'}];
const talk=document.getElementById('sqk');talk.innerHTML=YELL.map(y=>`<div class="yl" aria-hidden="true">${[...y.w[0]+y.w[1].repeat(y.w[2])].map((c,i,A)=>`<span style="color:${y.col[Math.floor(i/A.length*y.col.length)]};font-size:${(.72+.62*i/A.length).toFixed(2)}em">${c}</span>`).join('')}</div>`).join('')+'<i class="rg"></i>'.repeat(6)+SAY.map(l=>`<p class="bb${l[0]} bu">${l[3]}</p>`).join('');
const yl=[...talk.querySelectorAll('.yl')],rg=[...talk.querySelectorAll('.rg')],bu=[...talk.querySelectorAll('.bu')],show=(e,o)=>{e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden'};
const loudAt=v=>YELL.map(y=>ss(y.a,y.a+14,v)*(1-ss(y.b-6,y.b+8,v)));
function chat(v,s,shout){const W=talk.clientWidth,H=talk.clientHeight,as=W/H,o=pose(s,as),px=c=>[(c[0]/as+1)/2*W,(1-c[1])/2*H,c[2]*H/2],P=o.C.map(px),ph=as<.8;
 YELL.forEach((y,i)=>{const L=[...yl[i].children],on=ss(y.a,y.a+10,v),fly=ss(y.b,y.c,v),n=y.w[0].length+y.w[2]*cl((v-y.a-22)/(y.b-y.a-50)),to=P[y.to],bx=W/2,by=H*(ph?.66:.74);show(yl[i],v<y.a||v>y.c?0:1-ss(.8,1,fly));if(v<y.a||v>y.c)return;
  const j=calm?0:shout[i]*W*.004;L.forEach((e,k)=>{const q=cl(n-k)*on;e.style.display=q>0?'':'none';e.style.transform=`translate(${(Math.sin(clock*47+k*2.1)*j).toFixed(1)}px,${(Math.cos(clock*53+k*1.7)*j).toFixed(1)}px) scale(${(.4+.6*q).toFixed(2)})`});
  yl[i].style.transform=`translate(${mix(bx,to[0],fly*fly).toFixed(1)}px,${mix(by,to[1],fly).toFixed(1)}px) translate(-50%,-50%) rotate(${(-4-fly*20).toFixed(1)}deg) scale(${((1-fly*.94)*Math.min(1,W*.93/Math.max(1,yl[i].offsetWidth))).toFixed(3)})`});
 rg.forEach((e,i)=>{const y=shout[1]>0?1:0,w=YELL[y].by[i<3?0:1],lv=shout[y];if(w===undefined||!lv||calm){show(e,0);return}const t=(clock*1.5+i/3)%1,c=P[w],R=c[2]*(1+t*.9);show(e,lv*(1-t)*.8);e.style.borderColor=YELL[y].col[i<3?0:1];e.style.transform=`translate(${(c[0]-R).toFixed(1)}px,${(c[1]-R).toFixed(1)}px)`;e.style.width=e.style.height=(R*2).toFixed(1)+'px'});
 SAY.forEach((l,i)=>{const e=bu[i],k=ss(l[1],l[1]+14,v)*(1-ss(l[2]-10,l[2],v));show(e,k);if(k<=.01)return;const c=P[{D:0,H:1,E:2}[l[0]]],sc=.7+.3*k;
  if(l[0]==='E')e.style.transform=`translate(${Math.min(c[0]+c[2]*1.02+14,W-e.offsetWidth-10).toFixed(1)}px,${(c[1]-e.offsetHeight/2).toFixed(1)}px) scale(${sc})`;
  else{const w=e.offsetWidth;e.style.setProperty('--tx',(cl((c[0]-cl(c[0]-w/2,12,Math.max(12,W-w-12)))/w,.12,.88)*100).toFixed(1)+'%');e.style.transform=`translate(${cl(c[0]-w/2,12,Math.max(12,W-w-12)).toFixed(1)}px,${(c[1]+c[2]+(ph?18:22)).toFixed(1)}px) scale(${sc})`}})}
let heard=[0,0];
return{get lost(){return lost},
 /* returns true while the scene hides the world behind it */
 frame(dt,mx,my,chime,say){if(!vis){sm=raw=null;return false}const b=box.getBoundingClientRect(),vh=innerHeight;if(b.top>vh||b.bottom<0){sm=raw=null;return false}
  const s=cl(-b.top/(b.height-vh));if(raw===null||Math.abs(s-raw)>.12)raw=s;else raw+=(s-raw)*(1-Math.exp(-dt*(calm?40:7)));if(!calm)clock+=dt;
  const v=raw*VT,sh=loudAt(v);sm=warp(v);YELL.forEach((y,i)=>{const h=v>y.a+8;if(h&&!heard[i]&&v<y.b&&say)say(y);heard[i]=h});
  const n=MK.filter(x=>sm>x).length;if(n>hitN&&chime)chime(n===4);hitN=n;
  const f=ss(.002,.04,sm)*(1-ss(.972,1,sm));cv.style.opacity=lost?0:f;box.style.setProperty('--sh',f);dom(sm);chat(v,sm,sh);if(ok===2&&!lost&&f>0)draw(sm,dt,mx,my,sh);return ok===2&&!lost&&f>.995},
 pose}})();
