// 10.000 kuruş. Her sahne aynı noktalara yeni bir yer söyler; noktalar oraya kendi hızıyla gider.
{
const N=10000,EK=1600,T=N+EK,ALAN=5,tuval=$('#kurus'),gl=tuval.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});
if(gl){
const F=n=>new Float32Array(n),x=F(T),y=F(T),b=F(T),o=F(T),k=F(T),tx=F(T),ty=F(T),tb=F(T),to=F(T),tk=F(T),hiz=F(T),r1=F(T),r2=F(T),veri=F(T*ALAN);
let tohum=7;const rast=()=>{tohum=(tohum*16807)%2147483647;return tohum/2147483647;};
for(let i=0;i<T;i++){r1[i]=rast();r2[i]=rast();hiz[i]=2.6+rast()*5;}
const karisik=Array.from({length:N},(_,i)=>i);for(let i=N-1;i>0;i--){const j=Math.floor(rast()*(i+1));[karisik[i],karisik[j]]=[karisik[j],karisik[i]];}
let W=0,H=0,dpr=1,aktif=null,zaman=0,sonIs=0,kare=0,fx=-999,fy=-999,fg=0,bakX=0,bakY=0,donus=-2.9,isi=0,ilk=true;

/* WebGL: tek çizim, yuvarlak noktalar */
const gölge=(t,s)=>{const g=gl.createShader(t);gl.shaderSource(g,s);gl.compileShader(g);return g;},prog=gl.createProgram();
gl.attachShader(prog,gölge(gl.VERTEX_SHADER,'attribute vec2 p;attribute vec3 q;uniform vec2 e;uniform float d;varying vec2 v;varying float c;void main(){gl_Position=vec4(p.x/e.x*2.-1.,1.-p.y/e.y*2.,0.,1.);c=q.x*d+1.;gl_PointSize=c;v=q.yz;}'));
gl.attachShader(prog,gölge(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;varying float c;uniform vec3 m;uniform vec3 s;void main(){float u=length(gl_PointCoord-.5)*c;float a=clamp(c*.5-u,0.,1.)*v.x;gl_FragColor=vec4(mix(m,s,v.y)*a,a);}'));
gl.linkProgram(prog);gl.useProgram(prog);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,veri.byteLength,gl.DYNAMIC_DRAW);
[['p',2,0],['q',3,8]].forEach(([ad,n,u])=>{const l=gl.getAttribLocation(prog,ad);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,ALAN*4,u);});
const U=ad=>gl.getUniformLocation(prog,ad),renk=ad=>getComputedStyle(document.documentElement).getPropertyValue(ad).trim().match(/\w\w/g).map(h=>parseInt(h,16)/255);
gl.uniform3fv(U('m'),renk('--color-murekkep'));gl.uniform3fv(U('s'),renk('--color-kirmizi'));gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);

/* Şekil maskesi: bir çizimi örnekleyip içini noktayla doldurmak için */
function maske(ciz){const c=document.createElement('canvas');c.width=c.height=400;const z=c.getContext('2d',{willReadFrequently:true});ciz(z);const d=z.getImageData(0,0,400,400).data;return (u,v)=>u>=0&&v>=0&&u<1&&v<1&&d[(Math.floor(v*400)*400+Math.floor(u*400))*4+3]>90;}
const lira=maske(z=>{z.lineWidth=40;z.lineCap='butt';z.beginPath();z.moveTo(165,70);z.lineTo(165,325);z.bezierCurveTo(250,330,315,275,315,195);z.stroke();z.lineWidth=30;z.beginPath();z.moveTo(95,192);z.lineTo(262,122);z.moveTo(95,252);z.lineTo(262,182);z.stroke();});
const soruM=maske(z=>{z.lineWidth=62;z.beginPath();z.arc(200,135,82,Math.PI*1.02,Math.PI*2.42);z.quadraticCurveTo(200,235,200,285);z.stroke();z.beginPath();z.arc(200,350,36,0,7);z.fill();});
const soruN=[];while(soruN.length<N){const u=rast(),v=rast();if(soruM(u,v))soruN.push([u-.5,v-.5]);}

/* Para: iki yüz ayçiçeği dizilişinde, kenar tırtıklı. [x,y,z, normal, boy] */
const YUZ=4100,para3=[];
for(let i=0;i<N;i++){
  if(i<YUZ*2){const on=i<YUZ?1:-1,j=i%YUZ,q=Math.sqrt((j+.5)/YUZ),a=j*2.39996323,px=Math.cos(a)*q,py=Math.sin(a)*q,ic=lira(px*.62*on+.5,py*.62+.5),halka=q>.87,oluk=q>.815&&q<=.87;
    para3.push([px,py,on*(ic||halka?.075:.06),0,0,on,ic?2.35:halka?1.7:oluk?.35:.82]);}
  else{const j=i-YUZ*2,s=j%9,t=Math.floor(j/9)/(N-YUZ*2)*9*Math.PI*2;para3.push([Math.cos(t),Math.sin(t),(s/8-.5)*.13,Math.cos(t),Math.sin(t),0,1.25]);}
}
const yer=(i,X,Y,B,O,K)=>{tx[i]=X;ty[i]=Y;tb[i]=B;to[i]=O;tk[i]=K;};
const sakla=(i,X,Y)=>yer(i,X,Y,0,0,1);
const ekSayi=()=>D.orta===null?0:Math.min(EK,Math.round(Math.abs(D.orta)*100));

/* Standart normalin tersi (Acklam); ihtimal sahnesi bantları noktayla doldurur. */
function ters(p){const a=[-39.69683028665376,220.9460984245205,-275.9285104469687,138.357751867269,-30.66479806614716,2.506628277459239],c=[-54.47609879822406,161.5858368580409,-155.6989798598866,66.80131188771972,-13.28068155288572],e=[-.007784894002430293,-.3223964580411365,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783],f=[.007784695709041462,.3224671290700398,2.445134137142996,3.754408661907416];
  if(p<.02425||p>.97575){const s=p<.5?1:-1,q=Math.sqrt(-2*Math.log(p<.5?p:1-p));return s*(((((e[0]*q+e[1])*q+e[2])*q+e[3])*q+e[4])*q+e[5])/((((f[0]*q+f[1])*q+f[2])*q+f[3])*q+1);}
  const q=p-.5,r=q*q;return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((c[0]*r+c[1])*r+c[2])*r+c[3])*r+c[4])*r+1);}
let ihtBellek='',iht=null;
function ihtimaller(){
  const l=D.modeller,im=l.map(f=>f.model+f.point).join()+D.secili;if(im===ihtBellek)return iht;ihtBellek=im;
  const v=F(N),m=new Uint8Array(N);let al=99,bo=-99;const n=Math.floor(N/l.length);
  for(let i=0;i<N;i++){const j=Math.min(l.length-1,Math.floor(i/n)),f=l[j],ad=j===l.length-1?N-n*j:n,z=ters((i-n*j+.5)/ad),lo=f.lower??f.point-.2,up=f.upper??f.point+.2;v[i]=f.point+z*(z<0?f.point-lo:up-f.point)/1.28155;m[i]=j;al=Math.min(al,v[i]);bo=Math.max(bo,v[i]);}
  al=Math.floor(al);bo=Math.ceil(bo);const e=$('#ihtEksen');e.replaceChildren();for(let s=al;s<=bo;s++){const t=yap('span','',yz(tr(s,0)));t.style.left=(s-al)/(bo-al)*100+'%';e.append(t);}
  $('#ihtOrta').style.left=(D.orta-al)/(bo-al)*100+'%';$('#ihtOrta').hidden=false;
  const once=[...Array(N).keys()].sort((p,q)=>(m[q]===D.secili)-(m[p]===D.secili));return iht={v,m,al,bo,once};
}

const SAHNE={
  para(R){
    const cap=Math.min(R.width,R.height)*.44,cx=R.left+R.width/2,cy=R.top+R.height/2,A=donus+bakX*.55,B=.22+bakY*.35,ca=Math.cos(A),sa=Math.sin(A),cb=Math.cos(B),sb=Math.sin(B),bir=cap/115;
    const koy=(i,X,Y,Z,nx,ny,nz,s,kir)=>{
      const x1=X*ca+Z*sa,z1=-X*sa+Z*ca,y1=Y*cb-z1*sb,z2=Y*sb+z1*cb,n1=-nx*sa+nz*ca,nz2=ny*sb+n1*cb,nx2=nx*ca+nz*sa,per=1/(1-z2*.22);
      const isik=Math.max(0,nx2*-.55+(ny*cb-n1*sb)*-.5+nz2*.67),g=nz2>.02||kir;
      yer(i,cx+x1*cap*per,cy+y1*cap*per,g?bir*s*(1.12-.42*isik)*per:0,g?1:0,kir);
    };
    for(let i=0;i<N;i++){const p=para3[i];koy(i,p[0],p[1],p[2],p[3],p[4],p[5],p[6],0);}
    const e=ekSayi();for(let i=0;i<EK;i++){if(i<e){const t=i/e*Math.PI*2-1.57;koy(N+i,Math.cos(t)*1.13,Math.sin(t)*1.13,0,0,0,1,2.7,1);}else sakla(N+i,cx,cy);}
  },
  kare(R){
    const e=ekSayi(),sut=Math.ceil(e/100),h=Math.min(R.width/(103.5+Math.max(1,sut)),R.height/100),sol=R.left+(R.width-h*(102+sut))/2,ust=R.top+(R.height-100*h)/2,az=D.orta<0;
    for(let i=0;i<N;i++)yer(i,sol+(Math.floor(i/100)+.5)*h,ust+(99.5-i%100)*h,h*.66,1,az&&i>=N-e?1:0);
    for(let i=0;i<EK;i++)i<e&&!az?yer(N+i,sol+(102+Math.floor(i/100))*h,ust+(99.5-i%100)*h,h*.82,1,1):sakla(N+i,sol+103*h,ust+50*h);
  },
  ihtimal(R){
    if(!D.modeller.length)return SAHNE.kare(R);
    const q=ihtimaller(),dar=R.width<500,ad=dar?3.4:5,B=Math.floor(R.width/ad),say=new Uint16Array(B+1),kutu=i=>Math.min(B-1,Math.floor((q.v[i]-q.al)/(q.bo-q.al)*B));
    for(let i=0;i<N;i++)say[kutu(i)]++;const dik=Math.min(ad,R.height/Math.max(...say));say.fill(0);
    for(const i of q.once){const c=kutu(i);yer(i,R.left+(c+.5)*ad,R.bottom-(say[c]+++.5)*dik,Math.min(ad*.8,dik*1.5),1,q.m[i]===D.secili?1:0);}
    for(let i=N;i<T;i++)sakla(i,R.left+r1[i]*R.width,R.bottom);
  },
  erime(R,p){
    const g=D.skor.g,h=Math.min(R.width,R.height)/100,sol=R.left+(R.width-100*h)/2,ust=R.top+(R.height-100*h)/2,kal=N/endeks(p)*100;
    for(let i=0;i<N;i++){if(karisik[i]<kal)yer(i,sol+(Math.floor(i/100)+.5)*h,ust+(i%100+.5)*h,h*.72,1,0);
      else yer(i,((sol+(Math.floor(i/100)+.5)*h)+(r1[i]-.5)*W*1.2+W)%W,H-2-r2[i]*r2[i]*H*.075,h*.5,.75,0);}
    for(let i=N;i<T;i++)sakla(i,r1[i]*W,H+20);
  },
  gecmis(R){
    const g=D.skor.g,n=g.length,{bo,al}=gecmisOlcek(),top=g.reduce((a,v)=>a+Math.max(v,0),0),ad=R.width/n,s=ad>7?3:2,dx=ad*.84/s,taban=R.top+R.height*bo/(bo-al),dy=R.height/(bo-al)*top*s/N;let i=0,bir=0;
    for(let m=0;m<n;m++){bir+=Math.max(g[m],0)/top*N;for(let j=0;i<Math.min(N,Math.round(bir));i++,j++)yer(i,R.left+m*ad+(j%s+.7)*dx,taban-(Math.floor(j/s)+.5)*dy,Math.min(dx*.92,3.6),m===D.yer?1:.5,0);}
    for(;i<T;i++)sakla(i,R.left+r1[i]*R.width,taban);
  },
  hata(R){
    const {g,t}=D.skor,n=g.length,sat=R.height/8,en=Math.asinh(24),orta=R.left+R.width/2,cap=Math.min(sat*.13,R.width<400?3.4:6),yig={};let i=0;
    for(let r=0;r<8;r++){const m=D.sira[r];for(let a=0;a<n;a++){const v=t[m][a],id=m*n+a;i=Math.max(i,id+1);if(v===null){sakla(id,orta,R.top+(r+.5)*sat);continue;}
      const e=v-g[a],X=Math.max(-1,Math.min(1,Math.asinh(e*2)/en))*R.width*.48,kk=r+'_'+Math.round(X/cap),s=yig[kk]=(yig[kk]??-1)+1,Y=(s%2?1:-1)*Math.ceil(s/2)*cap*.95,var2=!D.donem||a>=n-D.donem;
      yer(id,orta+X,R.top+(r+.5)*sat+Math.max(-sat*.44,Math.min(sat*.44,Y)),cap*.92,var2?.9:.1,r===0?1:0);}}
    for(;i<T;i++)sakla(i,orta+(r1[i]-.5)*R.width,R.top+r2[i]*R.height);
  },
  oyun(R){
    const {a,tahmin,acik,ust}=D.oyun,g=D.skor.g,ad=R.width/12,gen=ad*.86,s=Math.max(3,Math.round(Math.sqrt(gen*ust*100/R.height))),dy=R.height*s/(ust*100),dx=gen/s,B=Math.min(dx,dy)*.86;let i=0;
    const kolon=(c,v,O,K)=>{const n=Math.round(v*100);for(let j=0;j<n&&i<T;j++,i++)yer(i,R.left+c*ad+(j%s+.5)*dx,R.bottom-(Math.floor(j/s)+.5)*dy,B,O,K);};
    for(let c=0;c<11;c++)kolon(c,g[a-11+c],.8,0);
    i=N-1600;if(!acik)kolon(11,tahmin,.32,0);for(let j=i;j<N;j++)sakla(j,R.left+11.4*ad,R.bottom);
    let bas=0;for(let c=0;c<11;c++)bas+=Math.round(g[a-11+c]*100);for(let j=bas;j<N-1600;j++)sakla(j,R.left+r1[j]*R.width,R.bottom);
    i=N;if(acik)kolon(11,g[a],1,1);for(;i<T;i++){sakla(i,R.left+(11+r1[i])*ad,-40-r2[i]*H*.9);}
  },
  perde(R){for(let i=0;i<N;i++)yer(i,R.left+Math.pow(r1[i],.72)*R.width*.62,R.top+r2[i]*R.height,1.5+r1[i]*3.2,.9,0);for(let i=N;i<T;i++){const j=i-N;j<60?yer(i,R.left+R.width*.62+7,R.top+(j+.5)/60*R.height,3.6,1,1):sakla(i,R.left+R.width*.62,R.top);}},
  soru(R){
    const s=Math.min(R.width,R.height),cx=R.left+R.width/2,cy=R.top+R.height/2,d=D.dusunuyor?zaman*1.6:0;
    for(let i=0;i<N;i++){const [u,v]=soruN[i];if(d){const q=.16+.3*r1[i],a=r2[i]*6.283+d*(1.4-r1[i]);yer(i,cx+Math.cos(a)*q*s,cy+Math.sin(a)*q*s,s/260,.9,r1[i]<.12?1:0);}else yer(i,cx+u*s,cy+v*s,s/230*(1+r1[i]*.8),.9,0);}
    for(let i=N;i<T;i++)sakla(i,cx,cy);
  }
};
// 2018 sonundaki 100'ün p oranına kadar geldiği yer; ay içinde de akıcı ilerler.
function endeks(p){const g=D.skor.g,m=p*g.length;let e=100;for(let i=0;i<g.length&&i<m;i++)e*=1+g[i]/100*Math.min(1,m-i);return e;}

const sahneler=$$('[data-sahne]').map(e=>({e,ad:e.dataset.sahne,bolum:e.closest('section')}));
function sec(){let en=1e9,s=sahneler[0];for(const c of sahneler){const r=c.e.getBoundingClientRect(),u=Math.abs(r.top+r.height/2-H/2);if(u<en){en=u;s=c;}}return s;}
let sonAy=-1;
function erimeYaz(p){
  const g=D.skor.g,m=Math.max(0,Math.min(g.length-1,Math.ceil(p*g.length)-1)),e=endeks(p),im=Math.round(p*2000);if(im===sonAy)return;sonAy=im;
  $('#erAy').textContent=p<=0?(EN?'End of 2018':'2018 sonu'):ayAdi(m);$('#erKalan').textContent=tr(1e4/e,1e4/e<99.95?1:0);
  $('#erTeknik').textContent=EN?`What cost 100 lira now costs ${binlik(Math.round(e))}. Cumulative CPI ${binlik(Math.round(e-100))}%.`:`O gün 100 lira olan şey şimdi ${binlik(Math.round(e))} lira. Birikimli TÜFE %${binlik(Math.round(e-100))}.`;
}
function adim(t){
  // Ölçü gelmeden çizmek 0/0 üretir ve noktalar bir daha geri dönmez.
  kare=0;if(!W||!H)return;const an=t/1000,dt=Math.max(0,Math.min(.05,an-zaman||.016));zaman=an;
  const s=sec(),R=s.e.getBoundingClientRect(),b2=s.bolum.getBoundingClientRect(),p=Math.max(0,Math.min(1,-b2.top/Math.max(1,b2.height-H)));aktif=s.ad;
  // Para gelirken bir tur atar, sonra durur; sayfa kaydıkça yine döner.
  const hedefD=-.42+Math.max(0,scrollY/H)*1.8;donus+=(hedefD-donus)*(azalt.matches?1:1-Math.exp(-dt*1.7));
  SAHNE[aktif](R,p);
  let sicak=0;if(aktif==='erime'){erimeYaz(p);const g=D.skor.g,m=p*g.length;let q=0,w=0;for(let i=Math.max(0,Math.floor(m)-2);i<=Math.min(g.length-1,Math.floor(m)+1);i++){const c=1/(1+Math.abs(i+.5-m));q+=g[i]*c;w+=c;}sicak=p>0&&w?Math.min(1,Math.max(0,(q/w-.8)/8)):0;}
  else if(aktif==='oyun'&&D.oyun.acik)sicak=Math.min(1,Math.max(0,(D.skor.g[D.oyun.a]-1)/12))*.8;
  isi+=(sicak-isi)*(azalt.matches?1:1-Math.exp(-dt*4));if(Math.abs(sicak-isi)<.002)isi=sicak;document.documentElement.style.setProperty('--isi',(isi*100).toFixed(1)+'%');
  const cap=Math.min(120,W*.16),hemen=azalt.matches;fg*=Math.exp(-dt*2.2);let gez=0;
  for(let i=0,j=0;i<T;i++){
    const h=hemen?1:1-Math.exp(-dt*hiz[i]*(aktif==='para'?1.5:1.15));let X=tx[i],Y=ty[i];
    if(fg>.02&&to[i]){const ux=x[i]-fx,uy=y[i]-fy,u=ux*ux+uy*uy;if(u<cap*cap){const l=Math.sqrt(u)||1,g=(1-l/cap)*46*fg;X+=ux/l*g;Y+=uy/l*g;}}
    const ax=(X-x[i])*h,ay=(Y-y[i])*h;x[i]+=ax;y[i]+=ay;b[i]+=(tb[i]-b[i])*h;o[i]+=(to[i]-o[i])*h;k[i]+=(tk[i]-k[i])*h;if(o[i]>.02)gez=Math.max(gez,Math.abs(ax)+Math.abs(ay));
    veri[j++]=x[i];veri[j++]=y[i];veri[j++]=b[i];veri[j++]=o[i];veri[j++]=k[i];
  }
  gl.viewport(0,0,tuval.width,tuval.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U_e,W,H);gl.uniform1f(U_d,dpr);gl.bufferSubData(gl.ARRAY_BUFFER,0,veri);gl.drawArrays(gl.POINTS,0,T);
  if(gez>.03||fg>.03||D.dusunuyor||Math.abs(hedefD-donus)>.002||isi!==sicak||an-sonIs<.4)iste();
}
const U_e=U('e'),U_d=U('d'),iste=()=>{if(!kare&&!document.hidden)kare=requestAnimationFrame(adim);};
uyandir=()=>{sonIs=performance.now()/1000;iste();};
// Oyunda gerçek değer yukarıdan yağsın diye noktaları önce ekranın üstüne taşır.
D.yagmur=()=>{const e=$('[data-sahne=oyun]').getBoundingClientRect(),ad=e.width/12;for(let i=N;i<T;i++){x[i]=e.left+(11+r1[i]*.86)*ad;y[i]=-20-r2[i]*H*.9;o[i]=1;b[i]=4;k[i]=1;}uyandir();};
function boy(){W=tuval.clientWidth;H=tuval.clientHeight;dpr=Math.min(2,devicePixelRatio||1);tuval.width=W*dpr;tuval.height=H*dpr;if(ilk&&W){ilk=false;for(let i=0;i<T;i++){x[i]=W*(r1[i]*1.4-.2);y[i]=H*(r2[i]*1.4-.2);b[i]=1.6;}}uyandir();}
new ResizeObserver(boy).observe(tuval);boy();addEventListener('scroll',uyandir,{passive:true});document.addEventListener('visibilitychange',uyandir);
const dokun=e=>{if(!W||!H)return;fx=e.clientX;fy=e.clientY;fg=azalt.matches?0:1;bakX=fx/W-.5;bakY=fy/H-.5;uyandir();};
addEventListener('pointermove',dokun,{passive:true});addEventListener('pointerdown',dokun,{passive:true});
}else document.documentElement.classList.add('tuvalsiz');
}
