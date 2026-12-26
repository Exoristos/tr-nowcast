{
// Sarı sütun ziyaretçinin tahmini, pembe gerçekleşen. Üst üste bindikleri kısım turuncu olur.
const TUR=[35,42,54,84,94],GERI=11,s=$('#oyunCizim'),sahne=$('#sahne'),g=$('#g'),ac=$('#ac'),sonuc=$('#sonuc'),yaris=$('#yaris');
let W=0,H=0,tur=0,tahmin=2,acik=false,p=0,ust=6,hedefUst=6,kare=0,tut=false,bitti=false,hata=[];
const Y=v=>H-30-v/ust*(H-64);
function ciz(){
  kare=0;if(!H)return;const a=TUR[tur],h=azalt.matches?1:.14,hp=acik?1:0;p+=(hp-p)*h;ust+=(hedefUst-ust)*h;
  const canli=Math.abs(hp-p)>.002||Math.abs(hedefUst-ust)>.01;if(!canli){p=hp;ust=hedefUst;}
  const l=[],sol=38,son=Math.max(84,(W-sol)*.24),w=(W-sol-son-14)/GERI,adim=ust>9?4:ust>4?2:1,sag=W-son;
  for(let v=0;v<ust;v+=adim)l.push(cizgi('line',{x1:sol,x2:W,y1:Y(v),y2:Y(v),class:'ince'}),cizgi('text',{x:0,y:Y(v)+5},yz(v)));
  for(let k=0;k<GERI;k++){const v=VERI.g[a-GERI+k];l.push(cizgi('rect',{x:sol+k*w+1,width:Math.max(2,w-3),y:Y(v),height:Y(0)-Y(v),class:'gri'}));}
  l.push(cizgi('text',{x:sol,y:H-6},ayAdi(a-GERI)),cizgi('text',{x:sag+son/2,y:H-6,'text-anchor':'middle',class:'guclu'},ayAdi(a)));
  l.push(cizgi('rect',{x:sag,width:son,y:Y(tahmin),height:Y(0)-Y(tahmin),class:'f'}),cizgi('rect',{x:sag,width:son,y:Y(tahmin)-3,height:6,class:'gri'}));
  if(p>0){const v=VERI.g[a]*p;l.push(cizgi('rect',{x:sag,width:son,y:Y(v),height:Y(0)-Y(v),class:'g'}));}
  s.replaceChildren(...l);if(canli)iste();
}
const iste=()=>{if(!kare)kare=requestAnimationFrame(ciz);};
function soyle(v){if(acik||bitti)return;tahmin=Math.max(0,Math.min(15,Math.round(v*10)/10));g.value=tahmin;$('#tahmin').textContent=tr(tahmin,1);g.setAttribute('aria-valuetext',EN?tr(tahmin,1)+' percent':'yüzde '+tr(tahmin,1));if(tahmin>ust-.4)hedefUst=Math.min(16,tahmin+2);iste();}
function kur(){
  acik=false;bitti=false;p=0;const a=TUR[tur],o=VERI.g[a-1];hedefUst=Math.max(5,...VERI.g.slice(a-GERI,a))+1;
  $('#oyunAy').textContent=ayAdi(a);ac.textContent=EN?'Show what happened':'Ne olduğunu göster';g.disabled=false;yaris.replaceChildren();
  sonuc.textContent=EN?`Month ${tur+1} of ${TUR.length}. The month before, 100 lira of shopping went up by ${para(o)}.`:`${tur+1}. ay, toplam ${TUR.length}. Bir önceki ay 100 liralık alışverişe ${para(o)} eklenmişti.`;soyle(Math.round(o*10)/10);
}
function liste(l,ben){
  yaris.replaceChildren(...[...l,[EN?'You':'Sen',ben,1]].sort((a,b)=>a[1]-b[1]).map(([ad,v,m])=>{const e=yap('li',m?'ben':'');e.append(yap('span','',ad),yap('span','',(EN?'off by ':'')+tr(v)+(EN?'':' puan')));return e;}));
}
function goster(){
  const a=TUR[tur],ger=VERI.g[a],f=Math.abs(tahmin-ger);hata.push(f);acik=true;g.disabled=true;hedefUst=Math.max(5,ger,tahmin,...VERI.g.slice(a-GERI,a))*1.1;
  const l=AD.map((ad,m)=>[ad,VERI.t[m][a]]).filter(e=>e[1]!==null).map(([ad,v])=>[ad,Math.abs(v-ger)]),n=l.filter(e=>e[1]>f).length;
  sonuc.replaceChildren(yap('b','',EN?`It was ${tr(ger)}%. `:`%${tr(ger)} çıktı. `),EN?`You were ${para(f)} off per 100 lira and beat ${n||'none'} of the ${l.length} forecasters.`:`100 lirada ${para(f)} yanıldın. ${l.length} tahminciden ${n===l.length?'hepsini geçtin.':n?n+' tanesini geçtin.':'hiçbirini geçemedin.'}`);
  liste(l,f);ac.textContent=tur<TUR.length-1?(EN?'Next month':'Sıradaki ay'):(EN?'My result':'Sonucum');iste();
}
function bitir(){
  bitti=true;const ort=l=>l.reduce((a,b)=>a+b,0)/l.length,ben=ort(hata),d=AD.map((ad,m)=>[ad,ort(TUR.filter(a=>VERI.t[m][a]!==null).map(a=>Math.abs(VERI.t[m][a]-VERI.g[a])))]),yer=d.filter(e=>e[1]<ben).length+1;
  sonuc.replaceChildren(yap('b','',EN?`You came ${yer}${['st','nd','rd'][yer-1]??'th'} out of nine. `:`Dokuz kişide ${yer}. oldun. `),EN?`Over five months you were ${para(ben)} off per 100 lira on average.`:`Beş ayda 100 lira başına ortalama ${para(ben)} yanıldın.`);
  liste(d,ben);ac.textContent=EN?'Play again':'Baştan oyna';
}
ac.onclick=()=>{if(bitti){tur=0;hata=[];kur();}else if(!acik)goster();else if(tur<TUR.length-1){tur++;kur();}else bitir();};
g.oninput=()=>soyle(+g.value);
const oku=e=>{const r=sahne.getBoundingClientRect();soyle((H-30-(e.clientY-r.top))/(H-64)*ust);};
sahne.onpointerdown=e=>{if(acik)return;tut=true;sahne.setPointerCapture(e.pointerId);oku(e);};sahne.onpointermove=e=>{if(tut)oku(e);};sahne.onpointerup=sahne.onpointercancel=()=>{tut=false;};
new ResizeObserver(()=>{W=s.clientWidth;H=s.clientHeight;iste();}).observe(s);
kur();
}
