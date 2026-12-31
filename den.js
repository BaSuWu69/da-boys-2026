/* The lobby: three arcade machines on a floating island, every surface made of code characters that fly out of the editor as it types.
   Their three cables braid into one, plug into 2027, and the faces switch on. s runs 0..1 over the section. */
const Den=(()=>{const box=document.getElementById('dn'),cv=document.getElementById('dnc');if(!box)return null;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const small=Math.min(innerWidth,innerHeight)<600;

/* ---------- the editor ---------- */
const CODE=`// da_boys.js
// one lobby, three machines, zero sleep
const lobby = new Island({ floating: true });
lobby.plant('grass', { touchedBy: nobody });
lobby.light = 'monitor glow';

function machine(player) {
  const m = lobby.add(new Arcade(player));
  m.screen.show(player.face);
  m.coins = Infinity;
  return m;
}

// 15 July 2024: the first machine
const dagge3r = machine({
  name: 'DAGGE3R',
  weapon: 'dagger',
  moustache: LEGENDARY,
  daysOff: 40,
});
while (dagge3r.awake) {
  dagge3r.say('Dukh Dard Peeda');
}

// same night, second machine
const himirez = machine({
  name: 'HimiReZ',
  weapon: 'primogems',
  cat: 'Maau',
  sundays: skip(26),
});
himirez.wish({ until: 'Tsaritsa' });

// 6 October 2024: the squad is full
const enmity = machine({
  name: 'EnmityXD',
  weapon: 'echo',
  cat: 'Bulbul',
  monitor: undefined, // ask the cat
});
enmity.charge('9 days');
enmity.stream({ hours: 23.6 });

// connect the cables
const squad = [dagge3r, himirez, enmity];
const cable = braid(squad.map(m => m.cable));
for (const night of sharedNights) {
  cable.grow(night.hours);
}
console.log(sharedNights.length); // 83

async function newYear() {
  await cable.reach(2027);
  await cable.plugIn();
  for (const m of squad) {
    m.power = ON;
    m.lives += 1;
  }
  lobby.release('hearts');
}

try {
  squad.sleep();
} catch (error) {
  squad.play('one last run');
}

newYear();
// same squad. new year.`.split('\n'),LEN=CODE.map(l=>l.length+6),SUM=LEN.reduce((a,b)=>a+b,0);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;'),paint=l=>{const c=l.search(/\/\/ /),a=c<0?l:l.slice(0,c);return esc(a).replace(/('[^']*'?)|\b(const|new|function|return|while|for|of|async|await|try|catch)\b|\b(\d[\d.]*|true|undefined|Infinity|ON|LEGENDARY)\b|(\w+)(?=\()/g,(m,s,k,n,f)=>`<i class="${s?'t-s':k?'t-k':n?'t-n':'t-f'}">${m}</i>`)+(c<0?'':`<i class="t-c">${esc(l.slice(c))}</i>`)};
const ed=document.getElementById('dne'),body=ed.querySelector('div'),hd=ed.querySelectorAll('b');body.innerHTML=CODE.map((l,i)=>`<p><u>${i+1}</u><span></span></p>`).join('');const rows=[...body.children].map(p=>[p,p.lastChild]);let shown=CODE.map(()=>-1),curL=-1;
const type=k=>{let n=k*SUM,L=0;while(L<CODE.length-1&&n>=LEN[L]){n-=LEN[L];L++}CODE.forEach((l,i)=>{const c=i<L?l.length:i>L?0:Math.min(l.length,Math.floor(n));if(shown[i]!==c){shown[i]=c;rows[i][1].innerHTML=paint(l.slice(0,c))}});
 if(L!==curL){if(curL>=0)rows[curL][0].className='';rows[L][0].className='cur';curL=L;let f='da_boys.js';for(let i=L;i>=0;i--){const m=CODE[i].match(/function (\w+)|const (dagge3r|himirez|enmity|cable|lobby)\b/);if(m){f=m[1]?m[1]+'()':m[2];break}}hd[0].textContent=f;hd[1].textContent='Ln '+(L+1)}
 const h=rows[0][0].offsetHeight||20;body.style.transform=`translateY(${(ed.clientHeight*.5-40-(L+cl(n/Math.max(1,LEN[L])))*h).toFixed(1)}px)`};

/* ---------- the model ---------- */
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const V=[];
const CH='01{}<>/*+=#%&@$;:()[]?!abcdefghijkmnoprstuvwxyzABDEFGHKLMNRSXZ27';
const pt=(p,n,c,birth,cell,kind=0,u=0,v=0)=>V.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],birth,cell,Math.floor(rnd()*64),kind,u,v);
const HUE={D:[1,.52,.18],H:[.72,.44,1],E:[.30,.70,1]},mul=(c,k)=>c.map(x=>x*k),lerp=(a,b,k)=>a.map((x,i)=>mix(x,b[i],k));
const textMask=(t,w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';let s=h*.92;do{x.font=`800 ${s}px Outfit,"Segoe UI",Arial,sans-serif`;s-=.5}while(x.measureText(t).width>w*.94);x.fillText(t,w/2,h*.54);const d=x.getImageData(0,0,w,h).data;return(u,v)=>d[(Math.min(h-1,Math.floor(v*h))*w+Math.min(w-1,Math.floor(u*w)))*4+3]/255};
const CEL=small?.044:.038;
const model=()=>{const G=CEL;
 // island
 const R0=1.95,edge=a=>R0*(1+.05*Math.sin(a*3+1)+.035*Math.sin(a*7));
 for(let x=-2.2;x<2.2;x+=G)for(let z=-2.2;z<2.2;z+=G){const r=Math.hypot(x,z),a=Math.atan2(z,x),e=edge(a);if(r>e)continue;const t=(Math.floor(x*2.6+50)+Math.floor(z*2.6+50))&1,rim=r>e-.26-.08*Math.sin(a*19);const g=rim?[.18+.1*rnd(),.50+.2*rnd(),.30]:t?[.42,.27,.66]:[.17,.12,.32];pt([x,rim?.02+.05*rnd():0,z],[0,1,0],g,.01+.07*r/2.2,G)}
 for(let k=0;k<1;k+=G/1.55){const y=-1.45*Math.pow(k,1.15);for(let a=0,n=Math.floor(6.283*2*(1-k*.9)/G);a<n;a++){const A=a/n*6.283,rr=edge(A)*Math.pow(1-k,.62)*(1+.10*Math.sin(A*9+k*14)*k+.05*Math.sin(A*23+k*31));if(rr<.03)continue;const m=.5+.5*Math.sin(A*9+k*14);pt([Math.cos(A)*rr,y-.02,Math.sin(A)*rr],[Math.cos(A)*.9,-.35,Math.sin(A)*.9],lerp([.30,.20,.36],[.52,.36,.50],m*rnd()),.03+.08*(1-k),G)}}
 for(let i=0;i<46;i++){const A=rnd()*6.283,L=.2+rnd()*.65,e=edge(A)*1.0;for(let q=0;q<L;q+=G*.8)pt([Math.cos(A+Math.sin(q*9+i)*.02)*(e+.03-q*.10),-q,Math.sin(A)*(e+.03-q*.10)],[Math.cos(A),.3,Math.sin(A)],rnd()>.86?[1,.55,.75]:[.16,.46+.2*rnd(),.26],.09+q*.03,G*.95)}
 // machines: profile in (z,y), extruded in x
 const PF=[[.42,0],[.42,.82],[.60,.90],[.36,1.04],[.14,1.80],[.40,1.86],[.40,2.16],[-.42,2.16],[-.42,0]],Wd=.98;
 const inside=(z,y)=>{let c=false;for(let i=0,j=PF.length-1;i<PF.length;j=i++){const[a,b]=PF[i],[e,f]=PF[j];if((b>y)!==(f>y)&&z<(e-a)*(y-b)/(f-b)+a)c=!c}return c};
 [['D',1.13,.10,-.36,'DAGGE3R',.13],['H',-1.13,.10,.36,'HimiReZ',.29],['E',0,-.42,0,'EnmityXD',.44]].forEach(([k,X,Z,rot,name,b0],mi)=>{const C=HUE[k],co=Math.cos(rot),si=Math.sin(rot),P=(x,y,z)=>[X+x*co+z*si,y,Z-x*si+z*co],Nn=(x,y,z)=>[x*co+z*si,y,-x*si+z*co],bt=y=>b0+.115*y/2.16;
  for(let s=0;s<PF.length-1;s++){const[a,b]=PF[s],[e,f]=PF[s+1],l=Math.hypot(e-a,f-b),n=[0,(a-e)/l*-1*-1,(f-b)/l],scr=s===3,mar=s===5,g=scr?(small?.022:.018):mar?(small?.026:.019):G,nx=Math.round(Wd/g),ny=Math.max(1,Math.round(l/g)),mask=mar?textMask(name,nx,ny):null;
   for(let i=0;i<nx;i++)for(let j=0;j<=ny;j++){const u=(i+.5)/nx,v=j/ny,x=(u-.5)*Wd,y=mix(b,f,v),z=mix(a,e,v),n2=Nn(0,n[1],n[2]);let c=mul(C,.16),kd=0,U=0,Vv=0,off=0;
    if(scr){const bx=Math.abs(u-.5),in_=bx<.45&&v>.05&&v<.95;if(in_){kd=1+mi;U=(u-.05)/.90;Vv=(.95-v)/.90;c=C}else c=mul(C,.42)}
    else if(mar){const t=mask(u,1-v);kd=4;U=t>.4?1:0;c=t>.4?[1,.97,.9]:mul(C,.42)}
    else if(s===0){const w=y<.12;const cx=Math.abs(x),slot=cx>.05&&cx<.20&&y>.34&&y<.56;if(slot){c=[1,.35,.25];kd=4}else if(cx<.27&&y>.24&&y<.66)c=[.42,.42,.5];else{const st=Math.abs(((x*Math.sign(x)+y)*3.2)%1);c=w?[.1,.1,.14]:st<.28?mul(C,.95):mul(C,.30)}}
    else if(s===2||s===1)c=mul(C,.32);else if(s===4)c=[.5,.5,.55];else if(s===6)c=mul(C,.4);
    pt(P(x,y,z+off),n2,c,bt(y)+rnd()*.012,g,kd,U,Vv)}}
  for(const sd of[-1,1])for(let z=-.42;z<.62;z+=G)for(let y=0;y<2.16;y+=G){if(!inside(z,y))continue;const nr=!inside(z+G*1.2,y)||!inside(z-G*1.2,y)||!inside(z,y+G*1.2)||!inside(z,y-G*1.2);let art=0;const zz=z+.02,yy=y-1.0;if(k==='H')art=Math.abs(zz)/.24+Math.abs(yy)/.62<1?1-.5*(zz>0):0;else if(k==='E')art=Math.abs(yy)<.12+.52*Math.abs(Math.sin((z+.42)*9.5))?.9:0;else art=(Math.abs(zz)<.055*(1+Math.min(0,yy+.35)*1.4)&&yy>-.75&&yy<.35)||(Math.abs(yy-.35)<.05&&Math.abs(zz)<.24)||(Math.abs(zz)<.04&&yy>.35&&yy<.66)?1:0;
   pt(P(sd*Wd/2,y,z),Nn(sd,0,0),nr?mul(C,1.1):art?lerp(C,[1,1,1],art*.3):mul(C,.28),bt(y)+rnd()*.012,G,nr?4:0)}
  // stick and buttons
  for(let y=0;y<.13;y+=G*.7)pt(P(-.24,.97+y,.50),Nn(0,0,1),[.7,.7,.75],bt(1.1),G*.9);
  for(let i=0;i<70;i++){const t=Math.acos(1-2*(i+.5)/70),p=i*2.4,q=.058;pt(P(-.24+Math.sin(t)*Math.cos(p)*q,1.13+Math.cos(t)*q,.50+Math.sin(t)*Math.sin(p)*q),Nn(Math.sin(t)*Math.cos(p),Math.cos(t),Math.sin(t)*Math.sin(p)),C,bt(1.2),G*.8,4)}
  [[.05,.50],[.17,.52],[.29,.50],[.10,.43],[.22,.44],[.34,.43]].forEach(([x,z],i)=>{for(let q=0;q<9;q++){const A=q*2.4,r=.011*Math.sqrt(q)*1.2;pt(P(x+Math.cos(A)*r,1.0+(.52-z)*.55,z+Math.sin(A)*r),Nn(0,.9,.4),i%3===0?[1,.95,.8]:lerp(C,[1,1,1],.3),bt(1.2),G*.75,4)}});
  // cable: out of the machine, across the floor, braided over the edge, down to the plug
  const from=P(0,.10,.44),J=[0,.07,1.62],lip=[0,.06,2.04],n=small?620:860,ring=small?7:10,rr=.040;const at=u=>{const ph=u*30+mi*2.094,br=ss(.26,.40,u)*(1-ss(.95,1,u)*.6)*.082;let p;if(u<.32){const w=u/.32,q=1-w;const A=from,B=[from[0]*1.0,.05,from[2]+.75],D=[0,.05,1.15];p=[0,1,2].map(i=>q*q*q*A[i]+3*q*q*w*B[i]+3*q*w*w*D[i]+w*w*w*J[i])}else if(u<.42){const w=(u-.32)/.10;p=J.map((x,i)=>mix(x,lip[i],w))}else{const w=(u-.42)/.58;p=[Math.sin(w*4.2)*.30*(1-w),.06-w*2.36,2.04+Math.sin(Math.min(1,w*2.2)*1.57)*.16]}
   return[p[0]+Math.cos(ph)*br,p[1]+(u<.42?Math.abs(Math.sin(ph))*br:0),p[2]+Math.sin(ph)*br]};
  for(let i=0;i<n;i++){const u=i/n,p=at(u),q=at(Math.min(1,u+.003)),d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)||1,T=d.map(x=>x/l),A=Math.abs(T[1])<.9?[T[2],0,-T[0]]:[0,-T[2],T[1]],la=Math.hypot(...A)||1,a1=A.map(x=>x/la),a2=[T[1]*a1[2]-T[2]*a1[1],T[2]*a1[0]-T[0]*a1[2],T[0]*a1[1]-T[1]*a1[0]];for(let j=0;j<ring;j++){const w=(j+(i&1)*.5)/ring*6.283,N=[0,1,2].map(m=>a1[m]*Math.cos(w)+a2[m]*Math.sin(w));pt(p.map((x,m)=>x+N[m]*rr),N,C,0,small?.030:.0225,5,u,mi)}}});
 // plug and the 2027 socket
 const bx=(x,y,z,w,h,d,c,b,kd,g,m)=>{for(const[ax,s]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const S=[w,h,d],[p,q]=[0,1,2].filter(i=>i!==ax),np=Math.max(1,Math.round(S[p]/g)),nq=Math.max(1,Math.round(S[q]/g));for(let i=0;i<np;i++)for(let j=0;j<nq;j++){const o=[0,0,0],n=[0,0,0];o[ax]=s*S[ax]/2;n[ax]=s;o[p]=((i+.5)/np-.5)*S[p];o[q]=((j+.5)/nq-.5)*S[q];const t=m&&ax===2&&s>0?m((i+.5)/np,1-(j+.5)/nq):0;pt([x+o[0],y+o[1],z+o[2]],n,t>.4?[1,.9,.62]:c,b,g,kd,kd===7?(t>.4?1:0):0)}}};
 bx(0,-2.30,2.20,.30,.20,.24,[.92,.88,.8],.0,8,.026);
 const sg=small?.036:.027;bx(0,-2.66,2.20,1.36,.46,.44,[.34,.24,.10],.60,7,sg,textMask('2027',Math.round(1.36/sg),Math.round(.46/sg)));
 // hearts
 const H=['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'];for(let i=0;i<(small?20:34);i++){const c=[HUE.D,HUE.H,HUE.E,[1,.42,.5]][i%4],a=rnd(),b=rnd();H.forEach((r,y)=>[...r].forEach((q,x)=>{if(q!=='X')return;for(const z of[-.5,.5])pt([(x-3)*.036,(2.5-y)*.036,z*.036],[0,0,Math.sign(z)],y===1&&x===1?[1,1,1]:c,0,.040,6,a*.999+i,b)}))}
 return new Float32Array(V)};

/* ---------- GL ---------- */
let gl,lost=false,ok=0,PP,PB,PC,vao,count=0,atlas,tex=[],F0,F1,F2,W=0,Hh=0;
const QV='#version 300 es\nout vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0,1);}';
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec4 aA;layout(location=4)in vec2 aB;
uniform mat4 uV;uniform vec3 uE;uniform vec2 uR,uSh,uFrom;uniform float uT,uBd,uGr,uOn,uPx,uFz;uniform sampler2D t0,t1,t2;out vec3 vC;out float vB;flat out vec2 vG;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){vec3 p=aP,n=aN,c=aC;float cell=aA.y,g=aA.z,k=1.,fill=.24;int K=int(aA.w+.5);float id=float(gl_VertexID),r=h1(id);
 float bob=sin(uT*.7)*.045;
 k=clamp((uBd-aA.x)/.035,0.,1.);
 if(K==5){float u=aB.x,hg=smoothstep(.42,.75,u)*(1.-smoothstep(.86,1.,u));p.x+=sin(uT*1.1+u*9.)*.07*hg;p.z+=cos(uT*.9+u*7.)*.04*hg;k=clamp((uGr-u)*26.,0.,1.);k=u>=uGr?0.:max(k,.5);}
 if(K==8){k=step(.02,uGr);vec3 q=vec3(0,0,0);k*=smoothstep(.93,.97,uGr);}
 if(K==6){float i=floor(aB.x),f=fract(aB.x),y=fract(f+uT*.021),A=aB.y*6.2832+uT*.05,R=2.6+2.2*h1(i*3.1);float s=(.6+1.0*h1(i+5.))*smoothstep(0.,.12,y)*(1.-smoothstep(.85,1.,y));float w=uT*(.4+h1(i))+i;p.xz=mat2(cos(w),-sin(w),sin(w),cos(w))*p.xz;n.xz=mat2(cos(w),-sin(w),sin(w),cos(w))*n.xz;p=p*s+vec3(cos(A)*R,y*6.6-3.3,-abs(sin(A))*R*.5-1.0);cell*=s;k=uOn;fill=.45;}
 else p.y+=bob;
 vec3 L=normalize(uE-p);float fc=dot(n,L);
 float lit=.62+1.05*max(0.,dot(n,normalize(vec3(-.35,.8,.55))));
 if(K>=1&&K<=3){vec2 uv=vec2(aB.x,aB.y*.80+.06);vec3 ph=K==1?textureLod(t0,uv,2.5).rgb:K==2?textureLod(t1,uv,2.5).rgb:textureLod(t2,uv,2.5).rgb;float ns=h1(id+floor(uT*9.));float od=K==1?0.:K==2?.18:.36;float on=smoothstep(od,od+.5,uOn*1.0);
  vec3 off=c*(.10+.30*ns*ns);if(fract(aB.y*3.-uT*.35)<.06)off+=c*.3;c=mix(off,ph*1.25+.02,on)+c*1.5*on*(1.-on)*4.*ns;fill=mix(.2,.72,on);lit=1.;}
 else if(K==4){lit=.95+.45*uOn+.12*sin(uT*3.+r*6.);fill=mix(.34,.9,aB.x);}
 else if(K==5){float pl=pow(.5+.5*sin(aB.x*46.-uT*5.),6.);lit=.55+.35*max(0.,fc)+pl*(.9+.5*uOn);c=mix(c,vec3(1.,.95,.85),smoothstep(.03,0.,uGr-aB.x)*step(uGr,.995)+pl*.35);fill=.3;}
 else if(K==6){lit=1.25;}
 else if(K==7){lit=aB.x>.5?.45+1.1*uOn:.6+.7*uOn;fill=aB.x>.5?.9:.3;}
 else{lit+=uOn*.22*max(0.,n.z+n.y*.5);}
 c*=lit;
 // born white-hot
 c=mix(vec3(1.,.96,.88),c,smoothstep(.35,1.,k));
 if(r>.985)c*=1.+.9*pow(.5+.5*sin(uT*2.2+r*900.),8.);
 vec4 q=uV*vec4(p,1);q.xy+=uSh*q.w;float e=1.-pow(1.-k,3.);
 vec2 st=uFrom+vec2(h1(id+3.)-.5,h1(id+8.)-.5)*vec2(.34,.22);
 if(K!=5&&K!=6)q.xy=mix(st*q.w+vec2(0,sin(e*3.14)*.25*q.w*(r-.3)),q.xy,e);
 gl_Position=q;gl_PointSize=clamp(cell*1.28*uPx/q.w*mix(1.7,1.,e),1.5,120.);
 if(k<=0.||(fc<-.05&&K!=6&&K!=8)||(uOn<=0.&&K==6))gl_Position=vec4(9,9,9,1);
 if(h1(id+floor(uT*1.5+r*7.)*1.3)>.93)g=floor(h1(id+floor(uT*1.5+r*7.))*63.);
 vC=c;vB=fill;vG=vec2(mod(g,8.),floor(g/8.));}`;
const FS=`#version 300 es
precision highp float;in vec3 vC;in float vB;flat in vec2 vG;uniform sampler2D uA;out vec4 o;void main(){vec2 p=gl_PointCoord;float a=texture(uA,(vG+p)/8.).r;o=vec4(vC*mix(vB,1.3,a),1);}`;
const BS=`#version 300 es
precision highp float;in vec2 v;uniform sampler2D uA;uniform vec2 uD;uniform float uTh;out vec4 o;void main(){vec3 c=vec3(0);float w[5]=float[](.227,.194,.121,.054,.016);for(int i=-4;i<=4;i++){vec3 q=texture(uA,v+uD*float(i)*1.6).rgb;c+=(uTh>0.?max(q-.30,0.)*1.5:q)*w[abs(i)];}o=vec4(c,1);}`;
const CS=`#version 300 es
precision highp float;in vec2 v;uniform sampler2D uA,uB;uniform vec2 uR,uC;uniform float uOn,uT,uI;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){vec4 s=texture(uA,v);vec2 p=(v*2.-1.)*vec2(uR.x/uR.y,1.)-uC*vec2(uR.x/uR.y,1.);float r=length(p*vec2(.9,1.));vec3 bg=vec3(.012,.008,.028)+uI*(vec3(.17,.09,.36)*exp(-r*r*1.7)+uOn*vec3(.20,.09,.05)*exp(-pow(length(p-vec2(0,-.75)),2.)*5.));vec2 g=floor(v*uR/3.);bg+=step(.9983,h(g))*.42*(.5+.5*sin(uT+h(g+3.)*60.));
 vec3 c=mix(bg,s.rgb,s.a)+texture(uB,v).rgb*1.15;c=c/(1.+max(vec3(0),c-.85)*.5);o=vec4(c+(h(v*uR+uT)-.5)*.012,1);}`;
const mk=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error('den '+gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('den '+gl.getProgramInfoLog(p));const u={};return{p,u:n=>n in u?u[n]:u[n]=gl.getUniformLocation(p,n)}};
const load=async()=>{if(ok||lost)return;ok=1;try{gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)throw Error('no webgl2');cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;box.classList.add('nogl')});
 PP=mk(VS,FS);PB=mk(QV,BS);PC=mk(QV,CS);if(document.fonts)await Promise.race([document.fonts.load('700 40px Outfit'),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
 const d=model();count=d.length/15;V.length=0;vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);[3,3,3,4,2].reduce((o,n,i)=>(gl.enableVertexAttribArray(i),gl.vertexAttribPointer(i,n,gl.FLOAT,false,60,o),o+n*4),0);
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,512,512);x.fillStyle='#fff';x.font='700 58px "SFMono-Regular",Consolas,"DejaVu Sans Mono",monospace';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<64;i++)x.fillText(CH[i%CH.length],i%8*64+32,(i>>3)*64+34);
 const up=(im)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};atlas=up(c);
 tex=await Promise.all(['d1','h1','e1'].map(async f=>{const i=new Image();i.src=`img/${f}.jpg`;await i.decode();return up(i)}));ok=2}catch(e){console.error(e);lost=true;box.classList.add('nogl')}};
const fbo=(w,h,z)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let r=null;if(z){r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r)}return{t,f,r,w,h}};
const kill=f=>{if(f){gl.deleteTexture(f.t);gl.deleteFramebuffer(f.f);if(f.r)gl.deleteRenderbuffer(f.r)}};
let q=Math.min(devicePixelRatio||1,small?2:1.6),slow=0,clock=2,yaw=0;const FOV=3.2;
function draw(s,dt,mx,my){const w=Math.round(cv.clientWidth*q),h=Math.round(cv.clientHeight*q);if(w!==W||h!==Hh){W=cv.width=w;Hh=cv.height=h;[F0,F1,F2].forEach(kill);F0=fbo(w,h,1);F1=fbo(w>>2,h>>2);F2=fbo(w>>2,h>>2)}
 const as=w/h,wide=as>1.15,on=ss(.755,.83,s),zo=1-Math.pow(1-ss(.0,.17,s),2.2),full=wide?12.2:Math.max(17,9/as),dist=mix(1.3,full*mix(wide?.64:.66,1,ss(.52,.70,s)),zo)*mix(1,.97,on),ty=mix(mix(.05,.86,ss(.02,.18,s)),-.42,ss(.52,.70,s)),a=mix(-.62,.0,ss(0,.55,s))+Math.sin(clock*.16)*.26*ss(.1,.3,s)+(mx-.5)*.5,e=mix(.62,.20,ss(.05,.55,s))+(.5-my)*.16;yaw+=(a-yaw)*(1-Math.exp(-dt*4));
 const E=[Math.sin(yaw)*Math.cos(e)*dist,ty+Math.sin(e)*dist,Math.cos(yaw)*Math.cos(e)*dist+.3],T=[0,ty,.3],z=E.map((v,i)=>v-T[i]),lz=Math.hypot(...z),Z=z.map(v=>v/lz),X=[Z[2],0,-Z[0]],lx=Math.hypot(...X);X.forEach((v,i)=>X[i]=v/lx);const Y=[Z[1]*X[2]-Z[2]*X[1],Z[2]*X[0]-Z[0]*X[2],Z[0]*X[1]-Z[1]*X[0]],D=(p,r)=>p[0]*r[0]+p[1]*r[1]+p[2]*r[2],n=.05,f=60,A=(f+n)/(n-f),B=2*f*n/(n-f),fx=FOV/as;
 const M=[X[0]*fx,Y[0]*FOV,Z[0]*A,-Z[0],X[1]*fx,Y[1]*FOV,Z[1]*A,-Z[1],X[2]*fx,Y[2]*FOV,Z[2]*A,-Z[2],-D(X,E)*fx,-D(Y,E)*FOV,-D(Z,E)*A+B,D(Z,E)];
 const sh=wide?[.30,0]:[0,.24],fr=wide?[-.45,-.05]:[0,-.62],L=(P,m)=>{gl.useProgram(P.p);for(const k in m){const v=m[k],u=P.u(k);typeof v==='number'?gl.uniform1f(u,v):gl.uniform2f(u,v[0],v[1])}},tx=(P,n,i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(P.u(n),i)};
 gl.bindVertexArray(vao);gl.bindFramebuffer(gl.FRAMEBUFFER,F0.f);gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 L(PP,{uR:[w,h],uSh:sh,uFrom:fr,uT:clock,uBd:mix(0,.66,cl((s-.035)/.575)),uGr:ss(.585,.755,s),uOn:on,uPx:FOV*h*.5});gl.uniformMatrix4fv(PP.u('uV'),false,M);gl.uniform3f(PP.u('uE'),...E);tx(PP,'t0',0,tex[0]);tx(PP,'t1',1,tex[1]);tx(PP,'t2',2,tex[2]);tx(PP,'uA',3,atlas);gl.drawArrays(gl.POINTS,0,count);
 gl.disable(gl.DEPTH_TEST);gl.viewport(0,0,F1.w,F1.h);gl.bindFramebuffer(gl.FRAMEBUFFER,F1.f);L(PB,{uD:[1/F1.w,0],uTh:1});tx(PB,'uA',0,F0.t);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,F2.f);L(PB,{uD:[0,1/F1.h],uTh:0});tx(PB,'uA',0,F1.t);gl.drawArrays(gl.TRIANGLES,0,3);
 for(const[S,O,d]of[[F2,F1,[2.4/F1.w,0]],[F1,F2,[0,2.4/F1.h]]]){gl.bindFramebuffer(gl.FRAMEBUFFER,O.f);L(PB,{uD:d,uTh:0});tx(PB,'uA',0,S.t);gl.drawArrays(gl.TRIANGLES,0,3)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);L(PC,{uR:[w,h],uC:sh,uOn:on,uT:clock,uI:ss(.06,.2,s)});tx(PC,'uA',0,F0.t);tx(PC,'uB',1,F2.t);gl.drawArrays(gl.TRIANGLES,0,3);
 if(dt>.024){if(++slow>14&&q>.75){q*=.84;slow=0}}else slow=Math.max(0,slow-.5)}

const big=document.getElementById('dnb'),ti=document.getElementById('dnt');let sm=null,vis=false,hit=0;const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)load()},{rootMargin:'200% 0px'});io.observe(box);
return{frame(dt,mx,my,chime){if(!vis){sm=null;return false}const b=box.getBoundingClientRect(),vh=innerHeight;if(b.top>vh||b.bottom<0){sm=null;return false}
 const s=cl(-b.top/(b.height-vh));if(sm===null||Math.abs(s-sm)>.12)sm=s;else sm+=(s-sm)*(1-Math.exp(-dt*(calm?40:6)));if(!calm)clock+=dt;
 const f=ss(.001,.022,sm)*(1-ss(.975,1,sm));cv.style.opacity=lost?0:f;ed.style.opacity=f*ss(.02,.05,sm)*(innerWidth<innerHeight*1.15?1-ss(.88,.90,sm):1);type(cl((sm-.03)/.80));
 const z=ss(.012,.13,sm);big.style.opacity=f*(1-ss(.09,.135,sm));big.style.transform=`translate(-50%,-50%) scale(${Math.pow(.012,z).toFixed(4)})`;ti.style.opacity=ss(.89,.92,sm)*(1-ss(.965,.99,sm));
 const n=sm>.79;if(n&&!hit&&chime)chime(1);hit=n;if(ok===2&&!lost&&f>0)draw(sm,dt,mx,my);return ok===2&&!lost&&f>.995},get n(){return count}}})();
