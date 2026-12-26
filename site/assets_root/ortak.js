// Sıra oyun.json'daki t dizisiyle aynı olmalı.
const EN=document.documentElement.lang==='en',KOK=EN?'../':'';
const AD=EN?['Economist survey','Chronos-2','Enis’s model','TimesFM','ARIMA','ETS','Last month again','Last year again']:['Ekonomist anketi','Chronos-2','Enis’in modeli','TimesFM','ARIMA','ETS','Son ayın aynısı','Geçen yılın aynısı'];
const KOD=['anket_pka','chronos2_uni','bridge','timesfm3_mv','arima','ets','naive','seasonal_naive'];
const AY=EN?['January','February','March','April','May','June','July','August','September','October','November','December']:['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const AYDA=['Ocak’ta','Şubat’ta','Mart’ta','Nisan’da','Mayıs’ta','Haziran’da','Temmuz’da','Ağustos’ta','Eylül’de','Ekim’de','Kasım’da','Aralık’ta'];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],tr=(v,b=2)=>(EN?v.toFixed(b):v.toFixed(b).replace('.',',')).replace('-','−'),yz=s=>EN?s+'%':String(s).startsWith('−')?'−%'+String(s).slice(1):'%'+s,ayAdi=a=>AY[a%12]+' '+(2019+Math.floor(a/12));
const binlik=v=>v.toLocaleString(EN?'en-US':'tr-TR');
// Yüzde, yüz lirada demek: 1,16 → "1 lira 16 kuruş". İşareti çağıran söyler.
function para(v){const k=Math.round(Math.abs(v)*100),l=Math.floor(k/100),r=k%100;return [l&&l+'\u00a0lira',(r||!l)&&r+'\u00a0kuruş'].filter(Boolean).join(' ');}
function yap(ad,sinif,metin){const e=document.createElement(ad);if(sinif)e.className=sinif;if(metin!==undefined)e.textContent=metin;return e;}
function cizgi(ad,o,metin){const e=document.createElementNS('http://www.w3.org/2000/svg',ad);for(const k in o)e.setAttribute(k,o[k]);if(metin!==undefined)e.textContent=metin;return e;}
const azalt=matchMedia('(prefers-reduced-motion: reduce)');
// Sahnelerin ortak durumu. Arayüz yazar, noktalar okur; değişince uyandir() çağrılır.
const D={orta:null,modeller:[],secili:0,skor:VERI,kim:2,yer:VERI.g.length-1,donem:0,sira:AD.map((_,i)=>i),dusunuyor:false,oyun:{a:35,tahmin:2,acik:false,ust:6}};
let uyandir=()=>{};
// Geçmiş grafiğinin ölçeği: çizgiyle noktalar aynı yere otursun.
const gecmisOlcek=()=>{const h=[...D.skor.g,...D.skor.t.flat().filter(v=>v!==null)];return {bo:Math.max(...h)*1.02,al:Math.min(0,...D.skor.t[D.kim].filter(v=>v!==null))};};
