/* 404: dil seçimi, istenen adres, tek küçük şaka (tuş yayı döndürür, yine bir şey düşmez) */
(function(){'use strict';
var D=document,sakin=matchMedia('(prefers-reduced-motion:reduce)'),yol=location.pathname;
function $(s){return D.querySelector(s)} function hepsi(s,f){[].forEach.call(D.querySelectorAll(s),f)}
var en=/\/en(\/|$)/i.test(yol)||!/^tr\b/i.test(navigator.language||'');
var M=en?{baslik:'This page doesn’t exist, Buğra Çınar',aciklama:'This page doesn’t exist.',h1:'This page doesn’t exist',ev:'Go to the home page',stokta:'In stock',tus:'Look again',fis:'This page is out of stock',not:'There may be a typo in the address.',bak:'Looking',hala:'Still',durum:'Looked again. Still nothing.'}
:{bak:'Bakıyorum',hala:'Hâlâ',durum:'Tekrar baktım, hâlâ yok.'};
if(en){ D.documentElement.lang='en'; D.title=M.baslik; $('meta[name=description]').content=M.aciklama; hepsi('[data-y]',function(e){e.textContent=M[e.dataset.y]}); hepsi('[data-ev]',function(a){a.setAttribute('href','en/index.html')}) }

/* fişte istenen adres */
if(location.protocol!=='file:'&&!/\/404(\.html)?$/.test(yol)){ var a=yol; try{a=decodeURIComponent(yol)}catch(_){} var ad=$('[data-adres]'); ad.textContent=a; ad.hidden=false }

/* tuş */
var t=$('[data-tus]'),g=$('.basili'),y=$('[data-yay]'),et=$('[data-y=stokta]'),sa=$('[data-sayi]'),du=$('[data-durum]'),im=null,mesgul=false,z;
function yukle(){ if(im)return; im=new Image(); im.alt=''; im.src='img/404-yay.webp'; y.appendChild(im) }
function in_(){t.classList.add('in');g.classList.add('on')} function out(){t.classList.remove('in');g.classList.remove('on')}
t.addEventListener('pointerdown',in_); ['pointerup','pointercancel','pointerleave'].forEach(function(e){t.addEventListener(e,out)});
function son(){ y.classList.remove('on'); et.textContent=M.hala; sa.style.visibility=''; du.textContent=M.durum; mesgul=false }
t.addEventListener('click',function(){ in_(); clearTimeout(z); z=setTimeout(out,170); if(mesgul)return; mesgul=true; du.textContent=''; yukle();
 if(sakin.matches||!im.animate){ setTimeout(son,60); return }
 et.textContent=M.bak; sa.style.visibility='hidden';
 (im.decode?im.decode():Promise.resolve()).then(function(){ y.classList.add('on'); return im.animate([{transform:'none'},{transform:'translateY(-100%)'}],{duration:850,iterations:2,easing:'steps(12,end)'}).finished }).then(son,son) });
addEventListener('load',function(){ (window.requestIdleCallback||setTimeout)(yukle,{timeout:2000}) });
})();
