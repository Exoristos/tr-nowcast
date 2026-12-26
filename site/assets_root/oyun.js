{
const TUR=[35,42,54,84,94],GERI=17,c=$('#c'),x=c.getContext('2d'),sahne=$('#sahne'),et=$('#etiket'),g=$('#g'),ac=$('#ac'),sonuc=$('#sonuc');
let W=0,H=0,tur=0,tahmin=2,acik=false,p=0,ust=6,hedefUst=6,kare=0,tut=false,bitti=false,hata=[];
const dar=()=>W<=760,orta=()=>W<1300,cekil=()=>W<=960,kapak=()=>W*(dar()?.44:.58),Y=v=>H-34-v/ust*(H-74),X=k=>{const m=dar()?14:56;return m+(kapak()-m-(dar()?12:30))*(k+GERI)/(GERI);};
const yaz=(s,a,b,n,k=500,h='left',r='#17140c')=>{x.font=`${k} ${n}px Archivo,Arial,sans-serif`;x.textAlign=h;x.fillStyle=r;x.fillText(s,a,b);};
// Etiketler üst üste binmesin diye satırları en az bir satır boyu aralar.
function arala(l,bosluk){l.sort((a,b)=>a.y-b.y);l.forEach((e,i)=>{e.z=i?Math.max(e.y,l[i-1].z+bosluk):e.y;});let son=H-18;for(let i=l.length-1;i>=0;i--){l[i].z=Math.min(l[i].z,son);son=l[i].z-bosluk;}return l;}
function ciz(){
  kare=0;let canli=false;const a=TUR[tur],h=azalt.matches?1:.13,hp=acik?1:0;
  p+=(hp-p)*h;ust+=(hedefUst-ust)*h;if(Math.abs(hp-p)>.001||Math.abs(hedefUst-ust)>.01)canli=true;else{p=hp;ust=hedefUst;}
  x.clearRect(0,0,W,H);
  const adim=ust>9?5:ust>4?2:1;for(let v=0;v<ust;v+=adim){x.fillStyle='#ddd8ca';x.fillRect(0,Y(v),W,1);yaz(yz(v),dar()?6:20,Y(v)-6,dar()?12:14,500,'left','#5d584a');}
  x.beginPath();for(let k=-GERI;k<0;k++)x[k>-GERI?'lineTo':'moveTo'](X(k),Y(VERI.g[a+k]));x.lineWidth=dar()?4:7;x.lineJoin='round';x.strokeStyle='#17140c';x.stroke();
  const sx=X(-1),sy=Y(VERI.g[a-1]),tx=kapak()+(dar()?21:31);
  x.setLineDash([3,9]);x.lineCap='round';x.lineWidth=dar()?3:4;x.beginPath();x.moveTo(sx,sy);x.lineTo(tx,Y(tahmin));x.stroke();x.setLineDash([]);x.lineCap='butt';
  x.beginPath();x.arc(sx,sy,dar()?6:9,0,7);x.fillStyle='#17140c';x.fill();yaz(ayAdi(a-1).replace(/ \d+/,m=>dar()?'':m),sx-4,H-10,dar()?12:15,600,'right');
  if(p>.002){
    const ger=VERI.g[a],bx=tx+(orta()?26:70),n=orta()?13:17;x.globalAlpha=Math.min(1,p*1.4);
    x.strokeStyle='#d9001b';x.lineWidth=dar()?4:7;x.beginPath();x.moveTo(sx,sy);x.lineTo(sx+(tx-sx)*p,sy+(Y(ger)-sy)*p);x.stroke();
    const l=arala([...AD.map((ad,m)=>({ad:orta()?ad.replace(' aynısı','').replace(' again',''):ad,v:VERI.t[m][a],r:'#17140c'})),{ad:EN?'You':'Sen',v:tahmin,r:'#17140c',k:900}].map(e=>({...e,y:Y(e.v)})),orta()?17:23);
    // Gerçek rakam büyük; diğer satırların ona değmemesi için sağa yaslanır.
    l.forEach(e=>{x.strokeStyle='#8d8776';x.lineWidth=1;x.beginPath();x.moveTo(tx+6,e.y);x.lineTo(bx-6,e.z-5);x.stroke();x.beginPath();x.arc(tx,e.y,e.k?7:4,0,7);x.fillStyle=e.r;x.fill();yaz(`${e.ad} ${tr(e.v)}`,bx,e.z,n,e.k??500);});
    x.beginPath();x.arc(tx,Y(ger),dar()?8:13,0,7);x.fillStyle='#d9001b';x.fill();if(cekil())yaz(yz(tr(ger)),tx+12,Y(ger)+(ger<VERI.g[a-1]?34:-16),26,900,'right','#d9001b');x.globalAlpha=1;
  }
  et.style.transform=`translateX(${p*(cekil()?101:52)}%)`;{const f=$('#tahmin'),gen=W-(kapak()+(W-kapak())*.52)-f.offsetLeft-18,o=cekil()?1:Math.min(1,gen/f.scrollWidth);f.style.transform=`scale(${1+(o-1)*p})`;}et.firstElementChild.style.top=Y(Math.min(tahmin,ust))+'px';
  if(canli)iste();
}
const iste=()=>{if(!kare)kare=requestAnimationFrame(ciz);};
function soyle(v){if(acik||bitti)return;tahmin=Math.max(0,Math.min(15,Math.round(v*10)/10));g.value=tahmin;fiyat($('#tahmin'),tahmin,1);g.setAttribute('aria-valuetext',EN?tr(tahmin,1)+' percent':'yüzde '+tr(tahmin,1));if(tahmin>ust-.4)hedefUst=Math.min(16,tahmin+2);iste();}
function kur(){
  acik=false;const a=TUR[tur],gec=VERI.g.slice(a-GERI,a);hedefUst=Math.max(5,...gec)+1;if(!tur&&!p)ust=hedefUst;
  $('#ay').textContent=ayAdi(a);$('#alt').textContent=EN?'your guess':'senin tahminin';ac.textContent=EN?'Lift the tag':'Etiketi aç';g.disabled=false;sonuc.textContent=EN?`Month ${tur+1} of ${TUR.length}. The month before was ${tr(VERI.g[a-1])}%.`:`${tur+1}. ay, toplam ${TUR.length}. Bir önceki ay %${tr(VERI.g[a-1])} olmuştu.`;
  bitti=false;soyle(Math.round(VERI.g[a-1]*10)/10);
}
function acEtiket(){
  const a=TUR[tur],ger=VERI.g[a],f=Math.abs(tahmin-ger),gecilen=VERI.t.filter(t=>Math.abs(t[a]-ger)>f).length;hata.push(f);acik=true;g.disabled=true;
  hedefUst=Math.max(5,ger,tahmin,...VERI.t.map(t=>t[a]),...VERI.g.slice(a-GERI,a))*1.1;
  fiyat($('#tahmin'),ger,2);$('#alt').textContent=EN?'what happened':'gerçekleşen';
  const s=document.createElement('b');s.textContent=EN?`It was ${tr(ger)}%. `:`%${tr(ger)} çıktı. `;sonuc.replaceChildren(s,EN?`You missed by ${tr(f)} points and beat ${gecilen===8?'all eight':gecilen||'none'} of the eight forecasters.`.replace('all eight of the eight','all eight'):`Sen ${tr(f)} puan yanıldın, sekiz tahminciden ${gecilen===8?'hepsini geçtin.':gecilen?gecilen+' tanesini geçtin.':'hiçbirini geçemedin.'}`);
  ac.textContent=tur<TUR.length-1?(EN?'Next month':'Sıradaki ay'):(EN?'My result':'Sonucum');iste();
}
function bitir(){
  bitti=true;const ort=l=>l.reduce((a,b)=>a+b,0)/l.length,ben=ort(hata),d=AD.map((ad,m)=>[ad,ort(TUR.map(a=>Math.abs(VERI.t[m][a]-VERI.g[a])))]),yer=d.filter(e=>e[1]<ben).length+1,iyi=d.reduce((a,b)=>b[1]<a[1]?b:a);
  const s=document.createElement('b');s.textContent=EN?`You came ${yer}${['st','nd','rd'][yer-1]??'th'} out of nine. `:`Dokuz kişide ${yer}. oldun. `;sonuc.replaceChildren(s,EN?`You missed by ${tr(ben)} points on average over five months. The best of the machines and the survey was ${iyi[0]}, at ${tr(iyi[1])}.`:`Beş ayda ortalama ${tr(ben)} puan yanıldın. Makineler ve anket arasında en iyisi ${iyi[0]}, ${tr(iyi[1])}.`);ac.textContent=EN?'Play again':'Baştan oyna';
}
ac.onclick=()=>{if(bitti){tur=0;hata=[];kur();}else if(!acik)acEtiket();else if(tur<TUR.length-1){tur++;kur();}else bitir();};
g.oninput=()=>soyle(+g.value);
const oku=e=>{const r=sahne.getBoundingClientRect();soyle((H-34-(e.clientY-r.top))/(H-74)*ust);};
sahne.onpointerdown=e=>{if(acik)return;tut=true;sahne.setPointerCapture(e.pointerId);oku(e);};sahne.onpointermove=e=>{if(tut)oku(e);};sahne.onpointerup=sahne.onpointercancel=()=>{tut=false;};
const gozcu=new ResizeObserver(()=>{W=sahne.clientWidth;H=sahne.clientHeight;const o=Math.min(devicePixelRatio||1,2);c.width=W*o;c.height=H*o;x.setTransform(o,0,0,o,0,0);iste();});gozcu.observe(sahne);
kur();document.fonts?.ready.then(iste);
}
