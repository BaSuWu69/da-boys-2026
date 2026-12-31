/* Five nested worlds, each built from thousands of small objects. T runs 0..5; the whole number is the world. */
const World=(()=>{const cv=document.getElementById('c'),S=24,D=6;let eye=[0,0,0];
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
const small=Math.min(innerWidth,innerHeight)<600;
/* ---------- shaders ---------- */
const HEAD=`#version 300 es
precision highp float;
uniform vec3 C,R,U,F; uniform vec2 P; uniform float T,front,burst,open_,seen,fade,mir,sh,hush,dawn,veil;uniform vec3 vc;uniform float kind,flat_,leave,caz,shx;
vec4 proj(vec3 p){vec3 d=p-C;float z=dot(d,F);return vec4(dot(d,R)*P.x+shx*z,dot(d,U)*P.y+sh*z,(z*500.06-60.)/499.94,z);}
float h1(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
`;
const prog=(v,f)=>{const p=gl.createProgram();
 for(const [t,s] of [[gl.VERTEX_SHADER,HEAD+v],[gl.FRAGMENT_SHADER,HEAD+f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
  if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}
 return{p,u}};

// the field: thousands of copies of one solid object. kind 0 cubes, 1 crystals, 2 sound bars, 3 daggers
const pField=prog(`layout(location=0)in vec3 m;layout(location=1)in vec3 nr;layout(location=2)in vec3 e;layout(location=3)in vec4 a;layout(location=4)in vec4 n;layout(location=5)in vec4 k;
out vec3 col,kc;out vec2 uv;flat out float mt,on_;
void main(){float rnd=h1(a.x*7.3+a.z*3.1+a.y),d=length(a.xz),tun=step(1.5,k.w);uv=e.xy;mt=e.z;kc=k.rgb;
 float ig=mix(smoothstep(0.,2.4,front-d+rnd*1.4),1.,tun),gone=mix(smoothstep(0.,.10,burst-d*.011-rnd*.08),1.-seen,tun),h=1.,drop=0.;on_=ig;
 float wave=exp(-pow((front-d)*.7,2.))*(1.-tun);
 if(kind<.5)h=mix(.10,.35+rnd*.75+wave*.8,ig);
 else if(kind<1.5)h=mix(.16,.30+rnd*rnd*1.25,ig)+wave*.35;
 else if(kind<2.5)h=mix(.06,.16+1.25*pow(abs(sin(a.x*.42+T*1.3)*cos(a.z*.36-T*.9)),1.3)+.35*rnd*abs(sin(T*4.+rnd*40.)),ig)+wave*1.1;
 else{drop=(1.-ig)*(1.-ig)*15.;h=1.;}
 h=mix(h,kind>2.5?1.:.45,flat_*ig);if(tun>.5)h=.35+rnd*.6;
 float sc=a.w*(1.-gone)*((kind>2.5&&ig<.004)?0.:1.);if(k.w>.5&&k.w<1.5&&kind<2.5)sc*=mix(step(.72,rnd),1.,ig);
 vec3 y=normalize(n.xyz),x=normalize(cross(y,abs(y.y)<.9?vec3(0,1,0):vec3(1,0,0))),z=cross(x,y);float c=cos(n.w),s=sin(n.w);vec3 X=x*c+z*s,Z=z*c-x*s;
 vec3 q=m*vec3(1.,h,1.),w=a.xyz+(X*q.x+y*q.y+Z*q.z)*sc+vec3(0,drop,0),N=normalize(X*nr.x+y*nr.y+Z*nr.z);
 if(gone>.995)w=vec3(0,-900,0);
 gl_Position=proj(w);
 vec3 V=normalize(C-w);float f=dot(N,normalize(vec3(.45,.75,-.5)))*.5+.5,fr=pow(1.-abs(dot(N,V)),2.5),sp=pow(max(0.,dot(reflect(-V,N),normalize(vec3(.3,.7,-.6)))),12.);
 vec3 b=k.rgb;
 if(kind<.5)b*=.16+.95*f*f;
 else if(kind<1.5)b=b*(.12+.95*f*f+.35*(1.-uv.y))+b*fr*.7+vec3(1.,.96,.9)*sp*.55;
 else if(kind<2.5)b*=e.z>.5?.92:.75;
 else if(e.z<.5)b=mix(b,vec3(dot(b,vec3(.33)))*vec3(1.1,.95,.85),.45)*(.18+.8*f)+sp*vec3(1.,.8,.6)*.8+vec3(1.,.28,.05)*(1.-uv.y)*.5;
 else if(e.z<1.5)b*=.35+.95*f;else b*=.5;
 vec3 dimc=mix(k.rgb,vc,veil)*vec3(.22,.24,.36)*(.4+f)+vec3(.004,.010,.026);
 col=mix(dimc,b,ig)+k.rgb*wave*.7*(.4+f)+vec3(1,.7,.4)*wave*.1;
 float dist=length(w-C);col*=mix(exp(-max(dist-12.,0.)*.035*(1.-abs(F.y))),1.,tun);
 col+=k.rgb*dawn*.16*ig;col*=fade*mix(1.,smoothstep(-6.2,-1.,w.y)*.8,tun);}`,
`in vec3 col,kc;in vec2 uv;flat in float mt,on_;out vec4 o;
void main(){vec3 c=col;if(kind>1.5&&kind<2.5&&mt<.5){float s=smoothstep(.12,.2,fract(uv.y*9.))*smoothstep(1.,.92,fract(uv.y*9.));c*=mix(.10,1.3,s)*(.25+1.1*uv.y);}
 if(kind<.5){vec2 g=abs(uv*2.-1.);c+=kc*smoothstep(.80,.97,max(g.x,g.y))*.35*on_;}
 if(kind>.5&&kind<1.5)c+=kc*smoothstep(.44,.5,abs(uv.x-.5))*.45*on_;
 o=vec4(c,1);}`);

// the giant object that the field turns into. x: spin, tilt, part (0 core, 1 ring, 2 sound bar), phase
const pHero=prog(`layout(location=0)in vec3 m;layout(location=1)in vec3 nr;layout(location=2)in vec3 k;layout(location=3)in vec4 x;
out vec3 N,V,c,q0;out float pt;
vec3 ro(vec3 p){float a=x.z<.5?-caz+sin(T*.45)*.55:T*x.x;p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;p.yz=mat2(cos(x.y),sin(x.y),-sin(x.y),cos(x.y))*p.yz;return p;}
uniform float cy;
void main(){vec3 p=m;pt=x.z;q0=m;if(x.z>1.5){float A=.14+.95*abs(sin(x.w*6.283*3.+T*1.9)*sin(x.w*6.283*5.-T*1.3));p.y*=A;}
 if(x.z>.5){p.xz*=(1.+leave*2.6)*mix(2.2,1.,open_);}
 p=ro(p);N=ro(nr);p.y+=cy+sin(T*.7)*.10*step(.1,cy);
 if(mir<0.){p.y=-p.y;N.y=-N.y;p.x+=sin(p.y*3.+T*1.6)*.06;}
 V=C-p;c=k;gl_Position=proj(p);}`,
`in vec3 N,V,c,q0;in float pt;uniform vec3 c2,c3;out vec4 o;
void main(){float n=ns(q0.xy*2.3+q0.z*1.7+4.)*.75+ns(q0.zy*7.)*.25;float s=seen*(pt>.5?1.:1.-leave);if(n>s*1.25-.08)discard;
 vec3 v=normalize(V),nn=normalize(N);float f=dot(nn,normalize(vec3(.45,.8,.4)))*.5+.5,fr=pow(1.-abs(dot(nn,v)),2.2),sp=pow(max(0.,dot(reflect(-v,nn),normalize(vec3(.4,.8,.3)))),22.);
 float em=max(0.,max(c.r,max(c.g,c.b))-1.);
 vec3 a=c*(em>0.?1.:.20+.80*f*f)+c2*fr*.75+(pt<.5?c2*exp(-length(q0.xz)*1.3)*.35:vec3(0))+c3*sp*1.1;
 float edge=smoothstep(.0,.10,s*1.25-.08-n);a+=c3*(1.-edge)*2.2*step(s,.999);
 o=vec4(a*fade*(mir<0.?.26*smoothstep(0.,.6,seen):1.),1);}`);

// particles: from the field to the surface of the giant object
const pPt=prog(`layout(location=0)in vec3 a;layout(location=1)in vec3 k;layout(location=2)in vec3 b;layout(location=3)in float s;
uniform vec3 c2,c3;uniform float px,H;out vec3 col;
void main(){float d=length(a.xz),t0=d*.011+s*.08,t=clamp((burst-t0)/(.62-.1*s),0.,1.),m=t*t*t*(t*(6.*t-15.)+10.);
 float ra=length(a.xz),rb=length(b.xz),fa=atan(a.z,a.x),fb=atan(b.z,b.x),dt=mod(fb-fa+3.1416,6.2832)-3.1416+6.2832;
 float r=mix(ra,rb,m)*(1.-.25*sin(3.1416*m)),f=fa+dt*m;
 vec3 p=vec3(cos(f)*r,mix(a.y,b.y,m)+sin(3.1416*m)*(1.5+4.*h1(s*91.)),sin(f)*r);
 float air=sin(3.1416*m);p+=vec3(sin(s*300.+T),cos(s*200.+T*.8),sin(s*500.-T))*air*.55;
 if(mir<0.){p.y=-p.y;p.x+=sin(p.y*3.+T*1.6)*.06;}
 gl_Position=proj(p);float sz=(.028+.05*pow(h1(s*37.),6.))*(1.+air);
 float on=smoothstep(0.,.03,burst-t0)*(1.-smoothstep(.55,1.,seen));
 float real=sz*P.y*H/max(gl_Position.w,.1);gl_PointSize=clamp(real,1.,26.*px);if(on<.01)gl_Position=vec4(0,0,-9,1);
 col=mix(k*1.3,mix(c2,c3,h1(s*77.)),m)*(.75+1.1*h1(s*53.+floor(T*5.+s*9.)))*on*fade*min(real,1.)*(mir<0.?.25:1.);}`,
`in vec3 col;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;o=vec4(col*(1.-d)*1.2,1);}`);

// drifting pollen + the seed light at the centre
const pMo=prog(`layout(location=0)in vec4 a;uniform vec3 c4;uniform float px,H,seed,sep;out vec3 col;
void main(){bool sd=a.w>1.5;vec3 p=a.xyz;if(sd){float q=(a.w-2.)*2.0944,g=T*.5+sep*.7+q;p.x+=cos(g)*sep;p.z+=sin(g)*sep;p.y+=sin(T*.9+q)*.18;}if(!sd){p.y=mod(p.y+T*(kind>2.5?.8:.18)*(.5+a.w),8.);p.x+=sin(T*.4+a.w*40.);p.z+=cos(T*.3+a.w*60.);}
 gl_Position=proj(p);float real=(sd?2.3:.05)*P.y*H/max(gl_Position.w,.1);gl_PointSize=clamp(real,sd?4.*px:1.,sd?170.*px:12.*px);
 col=sd?(a.w>3.5?vec3(1.,.50,.18):a.w>2.5?vec3(.30,.66,1.):vec3(.80,.40,1.))*1.9*seed*fade:c4*(.4+.6*sin(T*2.+a.w*90.))*(1.-abs(F.y))*fade*smoothstep(1.,3.,gl_Position.w);}`,
`in vec3 col;out vec4 o;void main(){float d=length(gl_PointCoord*2.-1.);if(d>1.)discard;o=vec4(col*pow(1.-d,3.),1);}`);

const TRI=`out vec2 t;void main(){t=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(t*2.-1.,.9999,1);}`;
const pSky=prog(TRI,`in vec2 t;uniform vec3 g,c2;out vec4 o;
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(g*.30+vec3(.01,.02,.035),vec3(.004,.007,.018),smoothstep(0.,.55,y));
 float a=atan(d.z,d.x);
 if(kind>1.5&&kind<2.5){float i=floor(a*26.),q=.08+.30*pow(abs(sin(i*.7+T*1.1)*sin(i*.31-T*.7)),1.4);c+=c2*.30*step(.16,fract(a*26.))*step(y,q)*step(.2,fract(y*70.))*smoothstep(0.,.1,y)*(1.-y/q*.6);}
 if(kind>2.5&&kind<3.5){vec3 s=normalize(normalize(vec3(F.x,0.,F.z))+R*.42+vec3(0.,.175,0.));float z=acos(clamp(dot(d,s),-1.,1.));c+=vec3(1.,.30,.10)*(exp(-abs(z-.15)*34.)*1.6+exp(-max(z-.15,0.)*7.)*.34);c*=smoothstep(.142,.150,z)*.97+.03;}
 if(kind>.5&&kind<1.5)for(int i=0;i<7;i++){float n=float(i),p=fract(T*.10+n*.143),b=6.283*h1(n+floor(T*.10+n*.143)*3.7),l=.46-p*.42;vec2 e=vec2(mod(a-b-p*.55+3.1416,6.2832)-3.1416,asin(y)-l);float u=dot(e,normalize(vec2(-.55,.62))),v=dot(e,normalize(vec2(.62,.55)));vec3 k=i==0||i==4?vec3(1.,.72,.25):i==2?vec3(.75,.4,1.):vec3(.35,.6,1.);c+=k*exp(-abs(v)*260.)*smoothstep(.30,0.,u)*step(0.,u)*sin(3.1416*p)*1.5;}
 float band=ns(vec2(a*3.+T*.05,y*3.))*ns(vec2(a*22.+T*.2,y*1.5));c+=c2*band*smoothstep(.12,.28,y)*smoothstep(.75,.3,y)*.16;
 vec2 q=vec2(a*70.,asin(clamp(d.y,-1.,1.))*70.);vec2 i=floor(q);float h=h2(i);vec2 f=fract(q)-.5-(vec2(h2(i+3.),h2(i+7.))-.5)*.6;
 f.x*=max(cos(asin(clamp(d.y,-1.,1.))),.05);
 c+=step(.93,h)*exp(-dot(f,f)*90.)*(.5+.5*sin(T*2.+h*900.))*smoothstep(.0,.2,y)*smoothstep(.98,.8,y);
 c*=1.-.6*hush;vec3 dw=mix(vec3(1.,.50,.30),vec3(.62,.20,.42),smoothstep(0.,.22,y));dw=mix(dw,vec3(.16,.09,.34),smoothstep(.15,.65,y));c=mix(c,dw*.8+c*.3,dawn);float hill=.05+.05*ns(vec2(a*4.+2.,1.))+.022*ns(vec2(a*15.,4.));c=mix(vec3(.004,.007,.013)+g*.035+vec3(.10,.03,.08)*dawn,c,smoothstep(hill-.002,hill+.002,d.y));return c;}
void main(){vec2 s=t*2.-1.;s.y-=sh;s.x-=shx;vec3 d=normalize(F+R*s.x/P.x+U*s.y/P.y);
 vec3 c;if(d.y>0.)c=sky(d);else{vec3 r=vec3(d.x,-d.y,d.z);r.x+=sin(d.z/(.04-d.y)*6.+T)*.012;c=sky(normalize(r))*.45*smoothstep(-.9,-.05,d.y);}
 o=vec4(c,1);}`);
const pDown=prog(TRI,`in vec2 t;uniform sampler2D x;uniform vec2 s;uniform float first;out vec4 o;
void main(){vec3 c=texture(x,t).rgb*4.;for(int i=0;i<4;i++)c+=texture(x,t+s*(vec2(i&1,i>>1)*2.-1.)).rgb;c/=8.;
 if(first>.5){c=min(c,vec3(6));float l=max(c.r,max(c.g,c.b));c*=smoothstep(.35,1.3,l);}o=vec4(c,1);}`);
const pUp=prog(TRI,`in vec2 t;uniform sampler2D x;uniform vec2 s;out vec4 o;
void main(){vec3 c=vec3(0);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture(x,t+s*vec2(i,j)).rgb*float((2-abs(i))*(2-abs(j)));o=vec4(c/16.,1);}`);
const pOut=prog(TRI,`in vec2 t;uniform sampler2D x,b;out vec4 o;
void main(){vec3 c=texture(x,t).rgb+texture(b,t).rgb*.34;c=1.-exp(-c*1.35);c=pow(c,vec3(.80));
 vec2 v=t-.5;c*=1.-dot(v,v)*.75;c+=(h2(t*991.+fract(T))-.5)*.018;o=vec4(c,1);}`);

/* ---------- geometry ---------- */
const buf=(d,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};
const vao=(list)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);
 for(const [b,parts,div] of list){gl.bindBuffer(gl.ARRAY_BUFFER,b);const st=parts.reduce((s,p)=>s+p[1],0)*4;let o=0;
  for(const [loc,n] of parts){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,st,o);gl.vertexAttribDivisor(loc,div);o+=n*4}}
 return v};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const strip=(out,seg,cols,extra)=>{for(let i=0;i<seg;i++)for(let j=0;j<cols;j++){
 const u0=j/cols*2-1,u1=(j+1)/cols*2-1,v0=i/seg,v1=(i+1)/seg;
 for(const [u,v] of [[u0,v0],[u1,v0],[u1,v1],[u0,v0],[u1,v1],[u0,v1]])out.push(u,v,...extra)}};
/* small solid-mesh kit: every triangle gets a flat normal */
const nrm=(a,b,c)=>{const u=[0,1,2].map(i=>b[i]-a[i]),v=[0,1,2].map(i=>c[i]-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;return n.map(x=>x/l)};
const out=(a,b,c,m)=>{const n=nrm(a,b,c),g=[0,1,2].map(i=>(a[i]+b[i]+c[i])/3-(m?m[i]:0));return n[0]*g[0]+n[1]*g[1]+n[2]*g[2]<0?n.map(x=>-x):n};
/* field objects: pos3 normal3 (u,v,material) */
const FM=[];{const face=(o,p,uv,mt,c)=>{for(const t of p.length===4?[[0,1,2],[0,2,3]]:[[0,1,2]]){const n=out(...t.map(i=>p[i]),c);for(const i of t)o.push(...p[i],...n,...uv[i],mt)}},UV=[[0,0],[1,0],[1,1],[0,1]];
 const box=(o,x0,x1,y0,y1,z0,z1,mt,top=mt)=>{const c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];face(o,[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],UV,mt,c);face(o,[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],UV,mt,c);face(o,[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],UV,mt,c);face(o,[[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],UV,mt,c);face(o,[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],UV,top,c)};
 const cube=[];box(cube,-.47,.47,0,1.5,-.47,.47,0);
 const cry=[],P=(i,r,y,ox=0,oz=0)=>[Math.cos(i/6*6.2832)*r+ox,y,Math.sin(i/6*6.2832)*r+oz];for(const [r,h,ox,oz,tx]of[[.56,3.5,0,0,.12],[.26,1.7,.44,.3,.5]])for(let i=0;i<6;i++){const c=[ox,h*.4,oz];face(cry,[P(i,r*.72,0,ox,oz),P(i+1,r*.72,0,ox,oz),P(i+1,r,h*.62,ox+tx*.3,oz),P(i,r,h*.62,ox+tx*.3,oz)],UV,0,c);face(cry,[P(i,r,h*.62,ox+tx*.3,oz),P(i+1,r,h*.62,ox+tx*.3,oz),[ox+tx,h,oz]],[[0,.7],[1,.7],[.5,1]],0,c)}
 const bar=[];box(bar,-.38,.38,0,5,-.38,.38,0,1);
 const dag=[];{const B=[[.30,0],[0,.10],[-.30,0],[0,-.10]],Y0=.35,Y1=2.5;for(let i=0;i<4;i++){const a=B[i],b=B[(i+1)%4];face(dag,[[a[0]*.75,Y0,a[1]*.75],[b[0]*.75,Y0,b[1]*.75],[b[0],Y1,b[1]],[a[0],Y1,a[1]]],UV,0,[0,1.4,0]);face(dag,[[a[0]*.75,Y0,a[1]*.75],[b[0]*.75,Y0,b[1]*.75],[0,-.2,0]],[[0,0],[1,0],[.5,0]],0,[0,1.4,0])}
  box(dag,-.62,.62,2.5,2.72,-.20,.20,1);box(dag,-.10,.10,2.72,3.4,-.10,.10,1);box(dag,-.20,.20,3.4,3.72,-.20,.20,1);for(let i=0;i<6;i++)face(dag,[[0,.05,0],P(i,.62,.02),P(i+1,.62,.02)],[[.5,.5],[0,0],[1,0]],2,[0,-1,0])}
 for(const o of[cube,cry,bar,dag])FM.push({b:buf(new Float32Array(o)),n:o.length/9})}

/* giant objects: pos3 normal3 colour3 (spin,tilt,part,phase) */
const kit=()=>{const o=[],K={o,ex:[0,0,0,0],col:[1,1,1],tf:p=>p,t(a,b,c,m){a=K.tf(a);b=K.tf(b);c=K.tf(c);const n=out(a,b,c,m&&K.tf(m));for(const p of[a,b,c])o.push(...p,...n,...K.col,...K.ex)},q(a,b,c,d,m){K.t(a,b,c,m);K.t(a,c,d,m)},
 box(x0,x1,y0,y1,z0,z1){const m=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],v=(i)=>[i&1?x1:x0,i&2?y1:y0,i&4?z1:z0];for(const [a,b,c,d]of[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])K.q(v(a),v(b),v(c),v(d),m)},
 oct(c,r,h=r){const v=[[r,0,0],[0,0,r],[-r,0,0],[0,0,-r]].map(p=>p.map((x,i)=>x+c[i]));for(let i=0;i<4;i++)for(const s of[1,-1])K.t(v[i],v[(i+1)%4],[c[0],c[1]+h*s,c[2]],c)},
 ring(R,w,h,n=96){for(let i=0;i<n;i++){const A=i/n*6.2832,B=(i+1)/n*6.2832,p=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r],m=[Math.cos((A+B)/2)*R,0,Math.sin((A+B)/2)*R];for(const [r0,y0,r1,y1]of[[R-w,0,R,h],[R,h,R+w,0],[R+w,0,R,-h],[R,-h,R-w,0]])K.q(p(A,r0,y0),p(B,r0,y0),p(B,r1,y1),p(A,r1,y1),m)}},
 rod(P,r){for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d)||1,n=[-d[1]/l,d[0]/l],ra=r[i],rb=r[i+1],c=(p,q,s,z)=>[p[0]+n[0]*q*s,p[1]+n[1]*q*s,z*q],m=[(a[0]+b[0])/2,(a[1]+b[1])/2,0];const S=[[1,0],[0,.8],[-1,0],[0,-.8]];for(let j=0;j<4;j++){const u=S[j],v=S[(j+1)%4];K.q(c(a,ra,u[0],u[1]),c(a,ra,v[0],v[1]),c(b,rb,v[0],v[1]),c(b,rb,u[0],u[1]),m)}}},
 cyl(x,y,z0,z1,r,n=20){const p=(i,z,q=r)=>[x+Math.cos(i/n*6.2832)*q,y+Math.sin(i/n*6.2832)*q,z];for(let i=0;i<n;i++){K.q(p(i,z0),p(i+1,z0),p(i+1,z1),p(i,z1),[x,y,(z0+z1)/2]);K.t(p(i,z1,r*.98),p(i+1,z1,r*.98),[x,y,z1+.03],[x,y,z0])}}};return K};
const star=(K,sp=1)=>{K.ex=[.35*sp,0,0,0];K.col=[.98,.74,1];const P=[];for(let i=0;i<8;i++){const a=i/8*6.2832+1.5708,r=i%2?.78:(i%4?2.35:3.35);P.push([Math.cos(a)*r,Math.sin(a)*r,0])}for(let i=0;i<8;i++)for(const z of[.72,-.72])K.t(P[i],P[(i+1)%8],[0,0,z],[0,0,0]);
 K.col=[1.35,1.0,.45];K.oct([0,0,.0],.62,.95);
 if(sp){K.col=[1.0,.78,.42];for(const [R,t,s]of[[3.75,.42,.12],[4.25,-.62,-.16],[4.8,1.15,.10]]){K.ex=[s,t,1,0];K.ring(R,.07,.03);for(let i=0;i<24;i++){const a=i/24*6.2832;K.oct([Math.cos(a)*R,0,Math.sin(a)*R],i%6?.07:.15)}}
  [[.45,1.5,1.2],[1.6,1.2,.3],[1.1,.5,1.6],[.5,1.5,.3],[.25,.7,1.7],[1.7,.4,.15],[.7,1.35,1.6]].forEach((c,i)=>{K.ex=[.28,.16,1,0];K.col=c;const a=i/7*6.2832;K.oct([Math.cos(a)*4.3,0,Math.sin(a)*4.3],.26,.44)})}};
const reso=(K,k=1)=>{K.ex=[.5,.2,0,0];K.col=[.55,1.0,1.6];K.oct([0,0,0],.95,1.5);K.col=[.35,.62,1];K.ex=[-.4,.6,0,0];K.ring(1.35,.10,.05);
 [[1.9,30,1.75],[2.8,48,1.35],[3.7,66,1.0],[4.6,90,.72]].forEach(([R,n,h],j)=>{R*=k;K.ex=[(j%2?-1:1)*(.16-j*.02),0,1,0];K.col=[.30,.55,.95];K.ring(R,.05,.03);for(let i=0;i<n;i++){const a=i/n*6.2832,c=Math.cos(a),s=Math.sin(a),w=.055,d=.13;K.ex=[(j%2?-1:1)*(.16-j*.02),0,2,i/n];K.col=j%2?[.10,.30,.80]:[.32,.66,.98];const p=(x,y,z)=>[c*(R+x)-s*z,y,s*(R+x)+c*z],m=[c*R,0,s*R];const v=i=>p(i&1?d:-d,i&2?h:-h,i&4?w:-w);for(const [e,f,g,q]of[[0,1,3,2],[4,5,7,6],[2,3,7,6],[0,2,6,4],[1,3,7,5]])K.q(v(e),v(f),v(g),v(q),m)}})};
const sword=(K,sp=1)=>{K.ex=[.22*sp,0,0,0];K.col=[.66,.50,.44];const W=[[0,.02],[.5,.34],[1.2,.50],[3.6,.56],[5,.66]];for(let i=0;i<W.length-1;i++){const [y0,a]=W[i],[y1,b]=W[i+1],D=[[1,0],[.28,.30],[-.28,.30],[-1,0],[-.28,-.30],[.28,-.30]];for(let j=0;j<6;j++){const u=D[j],v=D[(j+1)%6];K.col=j%3===1?[1.9,.55,.14]:[.66,.50,.44];K.q([u[0]*a,y0,u[1]*a],[v[0]*a,y0,v[1]*a],[v[0]*b,y1,v[1]*b],[u[0]*b,y1,u[1]*b],[0,(y0+y1)/2,0])}}
 K.col=[1,.60,.26];for(const s of[1,-1])K.rod([[0,5.12],[.6*s,4.98],[1.25*s,4.90],[1.9*s,5.02],[2.4*s,5.42],[2.52*s,5.88],[2.28*s,6.16],[2.02*s,6.02]],[.34,.38,.36,.29,.21,.15,.10,.03]);
 K.col=[.34,.16,.15];K.cyl(0,0,0,0,0);const g=K.tf;K.tf=p=>g([p[0],p[2],p[1]]);K.col=[.36,.15,.13];K.cyl(0,0,5.3,6.9,.17,10);K.tf=g;K.col=[1.5,.62,.20];K.oct([0,7.15,0],.34,.40);
 if(sp)for(let i=0;i<20;i++){const a=i/20*6.2832,c=Math.cos(a),s=Math.sin(a),q=i%2?3.7:4.5,Y=i%2?3.6:2.4,f=K.tf;K.ex=[i%2?-.20:.26,i%2?.10:-.08,1,0];K.tf=p=>{const x=p[0]*c-p[2]*s+c*q,z=p[0]*s+p[2]*c+s*q;return f([x,p[1]+Y-1,z])};K.col=[.75,.42,.30];K.oct([0,0,0],.13,.95);K.col=[1,.62,.28];K.box(-.06,.06,.78,.88,-.30,.30);K.box(-.04,.04,.88,1.25,-.04,.04);K.tf=f}};
const pad=(K,sp=1)=>{K.ex=[.30*sp,0,0,0];const top=[[0,1.12],[1.1,1.18],[1.9,1.34],[2.6,1.20],[3.1,.62],[3.4,-.25],[3.62,-1.2],[3.6,-1.6]],bot=[[0,-.55],[1.15,-.62],[1.75,-.85],[2.2,-1.45],[2.6,-1.95],[3.0,-2.15],[3.4,-2.0],[3.6,-1.62]],at=(L,x)=>{let i=0;while(i<L.length-2&&x>L[i+1][0])i++;const f=(x-L[i][0])/(L[i+1][0]-L[i][0]);return L[i][1]+(L[i+1][1]-L[i][1])*f};
 const N=34,M=10,V=(i,j,s)=>{const x=(i/N*2-1)*3.59,a=Math.abs(x),v=j/M,y=at(bot,a)+(at(top,a)-at(bot,a))*v,e=Math.pow(Math.max(0,1-Math.pow(Math.abs(v*2-1),2.6)),.5)*Math.pow(Math.min(1,(3.62-a)/.7),.45);return[x,y,s*(.10+.62*e)]};K.col=[.30,.17,.44];for(const s of[1,-1])for(let i=0;i<N;i++)for(let j=0;j<M;j++)K.q(V(i,j,s),V(i+1,j,s),V(i+1,j+1,s),V(i,j+1,s),[(i/N*2-1)*3.3,0,0]);
 for(const x of[-1.05,1.05]){K.col=[.10,.06,.16];K.cyl(x,-.18,.5,.78,.50,24);K.col=[.9,.55,1.2];const g=K.tf;K.tf=p=>g([p[0]+x,p[2]-.18,p[1]+.74]);K.ring(.50,.05,.04,32);K.tf=g;K.col=[.24,.14,.34];K.cyl(x,-.18,.78,1.02,.40,24)}
 K.col=[.95,.90,1.1];K.box(-2.62,-1.98,.36,.56,.6,.84);K.box(-2.40,-2.20,.14,.78,.6,.84);[[2.3,.80,[1.1,.55,1.7]],[2.64,.46,[1.7,.62,.18]],[2.3,.12,[1.5,1.4,1.35]],[1.96,.46,[.35,.95,1.8]]].forEach(b=>{K.col=b[2];K.cyl(b[0],b[1],.6,.88,.155,16)});K.col=[1.5,.5,1.2];K.box(-.36,.36,.56,.64,.62,.74)};
const shift=(K,x,y,z,s,f)=>{const g=K.tf;K.tf=p=>g([p[0]*s+x,p[1]*s+y,p[2]*s+z]);f();K.tf=g};
const HERO=[[3.5,pad],[3.9,star],[2.9,reso],[0,sword],[3.3,K=>{shift(K,0,.2,0,.82,()=>pad(K,.0));shift(K,-4.3,.3,-.6,.62,()=>star(K,0));shift(K,4.5,-2.9,-.6,.66,()=>sword(K,0));const n=120,R=6.4;for(let i=0;i<n;i++){const a=i/n*6.2832,c=Math.cos(a),s=Math.sin(a);K.ex=[.06,0,2,i/n];K.col=[[.62,.34,.95],[.22,.55,.98],[.98,.42,.14]][Math.floor(i/n*3)];const p=(x,y,z)=>[c*(R+x)-s*z,y,s*(R+x)+c*z],v=i=>p(i&1?.1:-.1,i&2?.7:-.7,i&4?.07:-.07),m=[c*R,0,s*R];for(const [e,f,g,q]of[[0,1,3,2],[4,5,7,6],[0,2,6,4],[1,3,7,5]])K.q(v(e),v(f),v(g),v(q),m)}}]].map(([cy,f])=>{const K=kit();f(K);const d=new Float32Array(K.o);return{cy,d,n:d.length/13,v:vao([[buf(d),[[0,3],[1,3],[2,3],[3,4]],0]])}});
const mo=[0,1.1,0,2,0,1.1,0,3,0,1.1,0,4];for(let i=0;i<260;i++){const r=3+rnd()*18,a=rnd()*6.28;mo.push(Math.cos(a)*r,rnd()*8,Math.sin(a)*r,rnd())}
const vMo=vao([[buf(new Float32Array(mo)),[[0,4]],0]]);

/* What each field spells out: a controller, three portraits, and the year. */
const css=c=>'rgb('+c.map(v=>Math.round(Math.max(0,Math.min(1,v))*255)).join()+')';
const WORLDS=[
 {k:'pad',kind:0,a:[.62,.22,.86],b:[.30,.06,.52],s:[1,.95,.98],g:[.16,.08,.36],h1:[.42,.05,.40],h2:[.80,.34,.95],rim:[1,.86,1],st:[1,.70,.40]},
 {k:'img/h1.jpg',kind:1,a:[.76,.36,1],b:[.36,.09,.80],s:[1,.94,.95],g:[.17,.09,.48],h1:[.30,.05,.62],h2:[.74,.36,1],rim:[.95,.82,1],st:[1,.76,.42]},
 {k:'img/e1.jpg',kind:2,a:[.26,.60,1],b:[.05,.18,.74],s:[.66,.84,.96],g:[.08,.13,.46],h1:[.05,.12,.56],h2:[.24,.60,1],rim:[.78,.93,1],st:[1,.84,.52]},
 {k:'img/d1.jpg',kind:3,a:[1,.36,.13],b:[.62,.04,.10],s:[1,.94,.82],g:[.30,.07,.30],h1:[.46,.03,.08],h2:[1,.32,.13],rim:[1,.84,.62],st:[1,.80,.36]},
 {k:'2027',kind:0,a:[1,.42,.36],b:[.88,.12,.34],s:[1,.97,.88],g:[.32,.12,.44],h1:[.50,.05,.26],h2:[1,.46,.30],rim:[1,.90,.72],st:[1,.86,.45]}];
const PIC=512,mk=()=>{const c=document.createElement('canvas');c.width=c.height=PIC;return[c,c.getContext('2d',{willReadFrequently:true})]};
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function picture(w){const [c,x]=mk();
 if(w.k==='pad'){x.translate(256,232);const T=[[0,-84],[82,-88],[142,-100],[196,-88],[232,-44],[246,24],[252,104],[232,152],[200,158],[166,138],[132,74],[92,46],[0,42]];x.beginPath();T.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));T.slice().reverse().forEach(p=>x.lineTo(-p[0],p[1]));x.closePath();x.lineJoin='round';const g=x.createLinearGradient(0,-100,0,160);g.addColorStop(0,css(w.a));g.addColorStop(1,css(w.b));x.fillStyle=g;x.fill();x.strokeStyle=css(w.s);x.lineWidth=11;x.stroke();
  x.fillStyle=css(w.s);x.fillRect(-190,-48,64,22);x.fillRect(-169,-69,22,64);for(const s of[-1,1]){x.beginPath();x.arc(s*76,8,35,0,7);x.fillStyle=css(w.b.map(v=>v*.35));x.fill();x.lineWidth=8;x.stroke()}for(const [a,b,c]of[[158,-66,WORLDS[1].a],[189,-37,WORLDS[3].a],[158,-8,w.s],[127,-37,WORLDS[2].a]]){x.beginPath();x.arc(a,b,17,0,7);x.fillStyle=css(c.map(v=>v*1.1));x.fill()}}
 else if(w.k==='2027'){const g=x.createRadialGradient(256,256,20,256,256,250);g.addColorStop(0,css(w.b));g.addColorStop(.6,css(w.a));g.addColorStop(1,css(w.b));x.fillStyle=g;x.beginPath();x.arc(256,256,250,0,7);x.fill();
  x.fillStyle=x.strokeStyle=css(w.s);x.textAlign='center';x.textBaseline='middle';x.font='800 170px Oxanium,system-ui,sans-serif';const m=x.measureText('2027').width;x.save();x.translate(256,266);x.scale(400/m,1.35);x.lineWidth=5;x.strokeText('2027',0,0);x.fillText('2027',0,0);x.restore()}
 else{x.beginPath();x.arc(256,256,250,0,7);x.clip();if(!w.im){x.fillStyle=css(w.a);x.fillRect(0,0,512,512)}else{x.filter='blur(1.5px)';x.drawImage(w.im,0,0,512,512);x.filter='none';
   /* photo -> four inks of this world, light to dark */
   const im=x.getImageData(0,0,512,512),d=im.data,L=[];for(let i=0;i<d.length;i+=4)if(d[i+3]>128&&i%28===0)L.push(d[i]*.35+d[i+1]*.5+d[i+2]*.15);L.sort((p,q)=>p-q);const lo=L[Math.floor(L.length*.04)],hi=L[Math.floor(L.length*.97)];
   const R=[[0,w.b.map(v=>v*.10+.02)],[.26,w.b.map(v=>v*.72)],[.60,w.a],[1,w.s]];
   for(let i=0;i<d.length;i+=4){const l=Math.min(1,Math.max(0,((d[i]*.35+d[i+1]*.5+d[i+2]*.15)-lo)/(hi-lo)));let j=0;while(j<2&&l>R[j+1][0])j++;const q=mixc(R[j][1],R[j+1][1],(l-R[j][0])/(R[j+1][0]-R[j][0]));for(let n=0;n<3;n++)d[i+n]=q[n]*255}
   x.putImageData(im,0,0)}}
 return x.getImageData(0,0,512,512).data}

const nPt=small?14000:30000;
function plant(w){(w.old||[]).forEach(o=>gl.deleteBuffer(o));seed=11;const face=w.k.startsWith('img'),im=picture(w),f=[],bright=[],st=small?(face?.31:.34):(face?.222:.27),big=st;w.on=0;
 for(let z=-20,row=0;z<20;z+=st*.87,row++)for(let x=-20+(row%2)*st/2;x<20;x+=st){
  const j=w.kind===1?.3:.06,X=x+(rnd()-.5)*st*j,Z=z+(rnd()-.5)*st*j,r=Math.hypot(X,Z);if(r>19.5)continue;
  const i=(Math.min(511,Math.max(0,Math.floor((256)+Z*20)))*512+Math.min(511,Math.max(0,Math.floor(256+X*20))))*4,on=r<12.7&&im[i+3]>128;
  if(!on&&rnd()<(w.kind===3?.95:.88))continue;if(on)w.on++;
  let c=on?[im[i],im[i+1],im[i+2]].map(v=>Math.pow(v/255,1.5)):w.g.map(v=>v*(.22+rnd()*.3));
  const s=(on?big:big*1.25)*(w.kind===1?.86+rnd()*.3:1),q=w.kind===1?.22:w.kind===3?.10:0,jt=on?1:3;
  f.push(X,0,Z,s,(rnd()-.5)*q*jt,1,(rnd()-.5)*q*jt,w.kind===1?rnd()*6.28:w.kind===3?(rnd()-.5)*.5*jt:0,...c,on?1:0);if(on&&c[0]+c[1]+c[2]>.25)bright.push([X,.5,Z,...c])}
 for(let i=0;i<620;i++){const y=.6-rnd()*6.2,a=rnd()*6.283,R=1.12+Math.max(0,.6-y)*.13;
  const c=(rnd()<.14?w.s:rnd()<.5?w.a:w.g).map(v=>v*.95);f.push(Math.cos(a)*R,y,Math.sin(a)*R,.15+rnd()*.16,-Math.cos(a),.25,-Math.sin(a),rnd()*6,...c,2)}
 w.n=f.length/12;const b1=buf(new Float32Array(f));w.vF=vao([[FM[w.kind].b,[[0,3],[1,3],[2,3]],0],[b1,[[3,4],[4,4],[5,4]],1]]);
 const p=new Float32Array(nPt*10),H=w.hero,nt=H.n/3;
 for(let i=0;i<nPt;i++){const b=bright[Math.floor(rnd()*bright.length)],a=rnd()*6.28,r=rnd()*.25,t=Math.floor(rnd()*nt)*39,u=Math.sqrt(rnd()),v=rnd(),q=[1-u,u*(1-v),u*v],tl=H.d[t+10],e=[0,1,2].map(j=>q[0]*H.d[t+j]+q[1]*H.d[t+13+j]+q[2]*H.d[t+26+j]);
  p.set([b[0]+Math.cos(a)*r,b[1]+rnd()*.5,b[2]+Math.sin(a)*r,b[3],b[4],b[5],e[0],e[1]*Math.cos(tl)-e[2]*Math.sin(tl)+H.cy,e[1]*Math.sin(tl)+e[2]*Math.cos(tl),rnd()],i*10)}
 const b2=buf(p);w.vP=vao([[b2,[[0,3],[1,3],[2,3],[3,1]],0]]);w.old=[b1,b2]}
WORLDS.forEach((w,i)=>w.hero=HERO[i]);

/* ---------- camera path: keyframes, smooth and seamless at the ends ---------- */
const PI=Math.PI,K=[ // t, log distance, elevation, spin, target height
 [0,Math.log(34),PI/2,0,0],[.15,Math.log(10),.36,2.0,.9],[.24,Math.log(7.5),.17,3.1,1.1],[.33,Math.log(13),.34,4.2,.8],
 [.46,Math.log(33),PI/2,2*PI,0],[.54,Math.log(34),PI/2,2*PI,0],[.67,Math.log(18),.30,2.9*PI,3.0],[.79,Math.log(13.5),.13,3.45*PI,3.3],
 [.875,Math.log(15),PI/2,3.85*PI,1.6],[1,Math.log(34/S),PI/2,4*PI,-D]];
const SL=K.map((k,i)=>k.map((_,c)=>{if(!c)return 0;if(i===0||i===K.length-1)return c===1?-7:c===3?6:0;
 const a=(K[i][c]-K[i-1][c])/(K[i][0]-K[i-1][0]),b=(K[i+1][c]-K[i][c])/(K[i+1][0]-K[i][0]);return a*b<=0?0:2*a*b/(a+b)}));
function cam(t){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],x=(t-K[i][0])/h,x2=x*x,x3=x2*x;
 return[1,2,3,4].map(c=>(2*x3-3*x2+1)*K[i][c]+(x3-2*x2+x)*h*SL[i][c]+(3*x2-2*x3)*K[i+1][c]+(x3-x2)*h*SL[i+1][c])}
const sm01=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},lin=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a)));

/* ---------- render targets ---------- */
let hf=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'),IF=hf?gl.RGBA16F:gl.RGBA8,TY=hf?gl.HALF_FLOAT:gl.UNSIGNED_BYTE;
let W=0,Hh=0,q=Math.min(devicePixelRatio||1,small?1.75:1.5),ms,mc,md,full,mips=[];
const tex=(w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,IF,w,h,0,gl.RGBA,TY,null);
 for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
function size(){const w=Math.max(2,Math.round(cv.clientWidth*q)),h=Math.max(2,Math.round(cv.clientHeight*q));if(w===W&&h===Hh)return;
 for(const m of [full,...mips])if(m){gl.deleteTexture(m.t);gl.deleteFramebuffer(m.f)}
 if(ms){gl.deleteFramebuffer(ms);gl.deleteRenderbuffer(mc);gl.deleteRenderbuffer(md)}
 W=cv.width=w;Hh=cv.height=h;full=tex(w,h);mips=[];for(let i=1;i<7;i++)mips.push(tex(Math.max(2,w>>i),Math.max(2,h>>i)));
 const n=Math.min(4,...(gl.getInternalformatParameter(gl.RENDERBUFFER,IF,gl.SAMPLES)||[0]).slice(0,1));
 ms=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,ms);
 mc=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,mc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,IF,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,mc);
 md=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,md);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,md);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE&&IF!==gl.RGBA8){IF=gl.RGBA8;TY=gl.UNSIGNED_BYTE;W=0;size()}}
const empty=gl.createVertexArray();

/* ---------- drawing one world at loop position t from a camera ---------- */
let view={},clock=0;
const use=(p,o)=>{gl.useProgram(p.p);for(const k in o){const u=p.u[k];if(u===undefined)continue;const v=o[k];
 if(typeof v==='number')gl.uniform1f(u,v);else if(v.length===2)gl.uniform2fv(u,v);else gl.uniform3fv(u,v)}};
function world(t,C,fade,pal,last){
 const u={...view,C,T:clock,fade,mir:1,px:q,H:Hh*.5,front:sm01(.11,.40,t)*27-1.5,burst:lin(.525,.70,t)*1.0,
  seen:sm01(.655,.715,t),open_:.35+.65*sm01(.66,.80,t),seed:1-sm01(.17,.27,t),sep:.55+(1-sm01(0,.15,t))*4.5,hush:0,dawn:last?dawn:0,veil:1,vc:pal.g.map(v=>v*.55),g:pal.g,c1:pal.h1,c2:pal.h2,c3:pal.rim,c4:pal.st,kind:pal.kind,flat_:sm01(.41,.465,t),leave:last?0:sm01(.825,.885,t),cy:pal.hero.cy};
 const low=1-sm01(.80,.86,t);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
 const tunnel=sm01(.845,.875,t);
 if(t<.68||tunnel>0){use(pField,{...u,seen:tunnel});gl.bindVertexArray(pal.vF);gl.drawArraysInstanced(gl.TRIANGLES,0,FM[pal.kind].n,pal.n)}
 const add=()=>{gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)};
 if(u.seen>0){for(const m of low>0?[-1,1]:[1]){const h={...u,mir:m,fade:m<0?fade*low:fade};
   use(pHero,h);gl.bindVertexArray(pal.hero.v);gl.drawArrays(gl.TRIANGLES,0,pal.hero.n)}}
 add();
 if(u.burst>0&&u.seen<1){gl.bindVertexArray(pal.vP);for(const m of [-1,1]){use(pPt,{...u,mir:m,fade:m<0?fade*sm01(.60,.66,t):fade});gl.drawArrays(gl.POINTS,0,nPt)}}
 use(pMo,u);gl.bindVertexArray(vMo);gl.drawArrays(gl.POINTS,0,mo.length/4);
 gl.depthMask(true);gl.disable(gl.BLEND)}

let shx_=0,dawn=0,px_=0,py_=0;
function draw(all){size();const k=Math.min(4,Math.floor(all)),t=all-k,w=WORLDS[k],nx=WORLDS[Math.min(4,k+1)],mz=sm01(.93,1,t);dawn=k===4?sm01(.60,.80,t):0;
 let [lr,el,az,ty]=cam(t);const r=Math.exp(lr);const flat=Math.min(1,(PI/2-el)*2);
 az+=px_*.12*flat;el=Math.min(PI/2,el+py_*.06*flat);
 const ce=Math.cos(el),se=Math.sin(el),ca=Math.sin(az),sa=Math.cos(az);
 const out=[ce*ca,se,ce*sa],C=[out[0]*r,out[1]*r+ty,out[2]*r],F=out.map(v=>-v),R=[sa,0,-ca],U=[-se*ca,ce,-se*sa];
 const as=W/Hh,th=.47*Math.max(1,.78/as),sh=.16; // aim slightly low so the caption has room
 for(let i=0;i<3;i++)C[i]-=0;
 view={shx:shx_,caz:Math.atan2(out[0],out[2]),R,U,F,P:[1/(th*as),1/th],sh:as<1?.17:.05};eye=C;
 gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.viewport(0,0,W,Hh);gl.depthMask(true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(empty);use(pSky,{...view,kind:k===4?5:w.kind,C,T:clock,hush:0,dawn,g:mixc(w.g,nx.g,mz),c2:mixc(w.h2,nx.h2,mz)});gl.drawArrays(gl.TRIANGLES,0,3);
 if(t>.86&&k<4){const c=[C[0]*S,(C[1]+D)*S,C[2]*S];world(0,c,sm01(420,90,c[1]),nx,false);gl.clear(gl.DEPTH_BUFFER_BIT)} // the next, smaller world
 world(t,C,k<4?1-sm01(.985,1,t):1,w,k===4);
 // resolve, glow, output
 gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,full.f);gl.blitFramebuffer(0,0,W,Hh,0,0,W,Hh,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 gl.bindVertexArray(empty);gl.activeTexture(gl.TEXTURE0);
 let src=full;mips.forEach((m,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,m.f);gl.viewport(0,0,m.w,m.h);gl.bindTexture(gl.TEXTURE_2D,src.t);use(pDown,{s:[.5/m.w,.5/m.h],first:i?0:1});gl.drawArrays(gl.TRIANGLES,0,3);src=m});
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 for(let i=mips.length-1;i>0;i--){const m=mips[i-1];gl.bindFramebuffer(gl.FRAMEBUFFER,m.f);gl.viewport(0,0,m.w,m.h);gl.bindTexture(gl.TEXTURE_2D,mips[i].t);use(pUp,{s:[1/mips[i].w,1/mips[i].h]});gl.drawArrays(gl.TRIANGLES,0,3)}
 gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,Hh);use(pOut,{T:clock});
 gl.uniform1i(pOut.u.x,0);gl.uniform1i(pOut.u.b,1);gl.bindTexture(gl.TEXTURE_2D,full.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mips[0].t);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0)}
/* plant what is needed first, the rest a moment later */
const load=w=>w.k.startsWith('img')?new Promise(r=>{const i=new Image();i.onload=()=>{w.im=i;r()};i.onerror=r;i.src=w.k}):Promise.resolve();
WORLDS.forEach(w=>{w.n=0});const font=document.fonts?document.fonts.load('800 170px Oxanium','2027').catch(()=>{}):Promise.resolve();
const ready=(async()=>{for(const w of WORLDS){if(w.k==='2027')await Promise.race([font,new Promise(r=>setTimeout(r,1500))]);await load(w);plant(w);w.up=1;await new Promise(r=>setTimeout(r,0))}})();
let lost=false,sum=0,fr=0;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;cv.style.display='none';document.body.classList.add('flat')});
return{ready,WORLDS,small,kinds:FM,dead:()=>lost,
 frame(T,dt,mx,my,still,sx=0){shx_=sx;if(lost)return;if(!still)clock+=dt;px_=mx;py_=my;const k=Math.min(4,Math.floor(T));if(!WORLDS[k].up||(T-k>.86&&k<4&&!WORLDS[k+1].up))return;
  if(dt<.2){sum+=dt;if(++fr===40){if(sum/40>.028&&q>.65)q=Math.max(.65,q*.82);fr=sum=0}}draw(T)},
 /* where a point of the ground lands on screen, for lining the photo up with the flowers */
 at(x,y,z){const d=[x-eye[0],y-eye[1],z-eye[2]],o=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],w=o(d,view.F);return[((o(d,view.R)*view.P[0]/w+view.shx)*.5+.5)*cv.clientWidth,(.5-(o(d,view.U)*view.P[1]/w+view.sh)*.5)*cv.clientHeight]}}})();
