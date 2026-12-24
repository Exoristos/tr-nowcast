// Sıra veri.js'teki t dizisiyle aynı olmalı.
const EN=document.documentElement.lang==='en';
const AD=EN?['Economist survey','Chronos-2','Enis\'s model','TimesFM','ARIMA','ETS','Last month again','Last year again']:['Ekonomist anketi','Chronos-2','Enis\'in modeli','TimesFM','ARIMA','ETS','Son ayın aynısı','Geçen yılın aynısı'];
const AY=EN?['January','February','March','April','May','June','July','August','September','October','November','December']:['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const $=s=>document.querySelector(s),tr=(v,b=2)=>(EN?v.toFixed(b):v.toFixed(b).replace('.',',')).replace('-','−'),yz=s=>EN?s+'%':'%'+s,ayAdi=a=>AY[a%12]+' '+(2019+Math.floor(a/12));
const azalt=matchMedia('(prefers-reduced-motion: reduce)');
// Fiyat etiketi yazımı: kuruş küçük ve yukarıda.
function fiyat(el,v,b){const [a,k]=tr(v,b).split(EN?'.':',');el.textContent=a;const s=document.createElement('sup');s.textContent=(EN?'.':',')+k;el.append(s);}
