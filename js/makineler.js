/* Altı makine, tek stok. Kitaplık yok, boştayken hiçbir şey çalışmaz. */
(function(){'use strict';
var M=window.METIN,D=document,sakin=matchMedia('(prefers-reduced-motion:reduce)');
function $(s,k){return (k||D).querySelector(s)} function $$(s,k){return [].slice.call((k||D).querySelectorAll(s))}
function yaz(s,o){return s.replace(/\{(\w+)\}/g,function(_,a){return o[a]})}
function bekle(ms){return new Promise(function(r){setTimeout(r,sakin.matches?0:ms)})}
function oynat(el,kareler,sure,ease,tut){ if(sakin.matches) sure=1; var a=el.animate(kareler,{duration:sure,easing:ease||'cubic-bezier(.45,0,.3,1)',fill:'forwards'}); return a.finished.then(function(){ if(tut!==false){ var son=kareler[kareler.length-1]; for(var k in son) if(k!=='offset'&&k!=='easing') el.style[k]=son[k]; } a.cancel(); },function(){}) }

/* ortak veri: bütün makineler buradan okur, buraya yazar */
var stok=Object.assign({},M.ilkStok),dinle=[],elDis=0; // elDis: ziyaretçi depo dışındaki bir makineye kaç kez dokundu
function toplam(){return stok.kupa+stok.defter+stok.termos}
function degisti(){ var t=('00'+toplam()).slice(-3); $$('[data-toplam]').forEach(function(s){ $$('.serit',s).forEach(function(h,i){h.style.setProperty('--n',t[i])}) }); $$('[data-stok]').forEach(function(e){ var n=stok[e.dataset.stok]; e.textContent=n; e.parentNode.classList.toggle('yok',!n) }); dinle.forEach(function(f){f()});
 /* stok değişince eski sayıyı söyleyen cümleler ipucuna döner: sayfada iki ayrı stok sayısı görünmez */
 $$('.mak').forEach(function(k){ if(!k._st)return; k._st=0; var d=$('[data-durum]',k.parentNode); d.removeAttribute('role'); d.textContent=k.parentNode.dataset.ip }) }

/* tuşlar: basılınca basılı fotoğraf görünür */
function tus(b,is){ var g=b.previousElementSibling; if(!g||!g.classList.contains('basik')) g=null; var kal=b.hasAttribute('aria-pressed'),t;
 function in_(){ b.classList.add('in'); if(g&&!kal) g.classList.add('on') } function out(){ b.classList.remove('in'); if(g&&!kal) g.classList.remove('on') }
 b.addEventListener('pointerdown',in_); ['pointerup','pointercancel','pointerleave'].forEach(function(e){b.addEventListener(e,out)}); b._bas=function(){ in_(); clearTimeout(t); t=setTimeout(out,170) };
 b.addEventListener('click',function(){ b._bas(); is() }); return g }

var kur={}, dene={}; // dene: makine ilk görüldüğünde kendini bir kez gösterir
kur.erp=function(k,de){ var p=$('[data-k=paket]',k),is=$('[data-k=isik]',k),la=$('[data-k=lamba]',k),y=$('[data-yazi]',k),sira=['kupa','defter','termos'],i=0,mesgul=false,bek=0,gos=false,el0=0; var Y=M.yer.erp._paket,sol='translateX('+(-100*36/Y[2])+'%)',sag='translateX('+(100*20.5/Y[2])+'%)'; p.style.transform=sol; p.style.opacity=1;
 /* g: gösteri. Gösteri sürerken bu tuşa basılırsa gelen paket ziyaretçinin olur; başka makineye dokunulduysa paket okunmadan geri döner */
 function bitti(){ mesgul=gos=false; if(bek){bek--;okut()} }
 function okut(g){ if(mesgul){ if(gos){gos=false;return} bek=Math.min(bek+1,3);return} mesgul=true; gos=!!g; el0=elDis; var u=sira[i%3]; return oynat(p,[{transform:sol},{transform:'none'}],430).then(function(){ if(gos&&elDis!==el0) return oynat(p,[{transform:'none'},{transform:sol}],430).then(bitti); gos=false; i++; is.classList.add('on'); la.classList.add('on'); stok[u]++; return bekle(190).then(function(){ degisti(); y.textContent=yaz(M.geldi,{u:M.urun[u]}); de(yaz(M.geldiUzun,{u:M.urun[u],n:toplam()}),1); return bekle(260) }).then(function(){ is.classList.remove('on'); return oynat(p,[{transform:'none'},{transform:sag}],380) }).then(function(){ return oynat(p,[{opacity:1},{opacity:0}],140) }).then(function(){ p.style.transform=sol; return oynat(p,[{opacity:0},{opacity:1}],180) }).then(function(){ la.classList.remove('on'); bitti() }) }) }
 tus($('[data-tus]',k),function(){okut()}); dene.erp=function(){ $('[data-tus]',k)._bas(); return okut(1) } };

kur.eticaret=function(k,de){ var te=$('[data-tepsi]',k),tu=$('[data-tutar]',k),raf={},sepet=[]; $$('.raf',k).forEach(function(r){raf[r.dataset.u]=r}); var yu={kupa:'tkupa',defter:'tdefter',termos:'ttermos'},yk=[-37,-12.4,12.4,37];
 function tutar(){ var t=sepet.reduce(function(a,b){return a+M.fiyat[b.u]},0); [tu,$('[data-ktutar]')].forEach(function(e){ if(e){ e.textContent=t+' '+M.para; e.classList.toggle('uzun',t>999) } }); return t }
 dinle.push(function(){ for(var u in raf) if(stok[u]>0&&raf[u].style.visibility==='hidden'){ raf[u].style.visibility=''; oynat(raf[u],[{transform:'translateY(-100%)'},{transform:'none'}],320,'cubic-bezier(.5,0,.9,.6)') } });
 function sec(u){ if(!stok[u]||sepet.length>3){ if(!stok[u]) de(yaz(M.tukendi,{u:M.urun[u]}),1); else de(M.sepetDolu); return bekle(0) } stok[u]--; var x=yk[sepet.length],im=new Image(); im.src=M.kok+'img/eticaret-'+yu[u]+'.webp'; im.alt=''; var o={u:u,im:im,x:x}; sepet.push(o); im.style.transform='translate('+x+'%,-110%)'; te.appendChild(im);
  oynat(raf[u],[{transform:'none'},{transform:'translateY(105%)'}],300,'cubic-bezier(.5,0,.9,.6)').then(function(){ if(stok[u]>0) return oynat(raf[u],[{transform:'translateY(-100%)'},{transform:'none'}],300,'cubic-bezier(.4,0,.5,1)'); raf[u].style.visibility='hidden'; raf[u].style.transform='none' });
  degisti(); de(yaz(M.sepette,{u:M.urun[u],t:tutar(),n:stok[u]}),1);
  return bekle(250).then(function(){ return oynat(im,[{transform:'translate('+x+'%,-110%)'},{transform:'translate('+x+'%,0)',offset:.62,easing:'ease-out'},{transform:'translate('+x+'%,-7%)',offset:.8,easing:'ease-in'},{transform:'translate('+x+'%,0)'}],480,'cubic-bezier(.5,0,.9,.6)') }) }
 $$('[data-sec]',k).forEach(function(b){ b.addEventListener('click',function(){sec(b.dataset.sec)}) });
 function al(){ if(!sepet.length) return de(M.sepetBos); var t=tutar(),es=sepet; sepet=[]; es.forEach(function(o,i){ bekle(i*70).then(function(){return oynat(o.im,[{transform:'translate('+o.x+'%,0)'},{transform:'translate('+o.x+'%,115%)'}],280,'cubic-bezier(.5,0,.9,.6)')}).then(function(){o.im.remove()}) }); tutar(); de(yaz(M.alindi,{t:t,n:toplam()}),1) }
 tus($('[data-tus]',k),al);
 // gösteri sepette ürün bırakmaz: atar, satın alır
 dene.eticaret=function(){ return sec('kupa').then(function(){return bekle(1100)}).then(function(){ if(k._el||sepet.length!==1)return; $('[data-tus]',k)._bas(); al(); return bekle(500) }) } };

kur.kurumsal=function(k,de){ var b=$('[data-baslik]',k),s=[1,2,3].map(function(i){return $('[data-s'+i+']',k)}),bas=M.site.map(function(x){return x[0]}),dil=M.ilk,obur=M.ilk?0:1,kul=$('[data-kule]'),oto=0; var ds=$$('[data-dil]',k);
 // başlık kutuya sığana kadar küçülür, gerekirse iki satıra kırılır
 function sigdir(){ var s=b.style,u=k.clientWidth/690,p=48*u,H=b.clientHeight; s.fontStretch='';s.paddingTop='0px'; for(;;){ s.fontSize=p+'px'; if(b.scrollHeight<=H&&b.scrollWidth<=b.clientWidth) break; if(p<=16){ if(s.fontStretch) break; s.fontStretch='75%'; continue } p=Math.max(16,p*.92) } b.classList.add('olc'); var ic=b.scrollHeight; b.classList.remove('olc'); s.paddingTop=Math.max(0,(H-ic)/2)+'px' }
 var gen=0; addEventListener('resize',function(){ if(k.clientWidth!==gen){gen=k.clientWidth;sigdir()} });
 function goster(i,ses){ dil=i; b.value=bas[i]; b.lang=['tr','en','de'][i]; sigdir(); s.forEach(function(e,j){e.textContent=M.site[i][j+1];e.lang=b.lang}); ds.forEach(function(t,j){ t.setAttribute('aria-pressed',j===i); t.previousElementSibling.classList.toggle('on',j===i) }); if(ses) de(yaz(M.dilOldu,{d:M.dilAd[i]})) }
 ds.forEach(function(t,i){ tus(t,function(){oto++;goster(i,true)}) });
 b.addEventListener('input',function(){ oto++; if(/\n/.test(b.value)) b.value=b.value.replace(/\s*\n\s*/g,' '); sigdir(); bas[dil]=b.value; if(kul){kul.dataset.ilk=b.value.trim()||M.merhaba;kuleYaz(kul.dataset.ilk)} de(M.yazildi) }); b.addEventListener('focus',function(){oto++}); b.addEventListener('keydown',function(e){ if(e.key==='Enter'){e.preventDefault();b.blur()} });
 dene.kurumsal=function(){ var no=++oto; return bekle(300).then(function(){ if(no!==oto)return; ds[obur]._bas(); goster(obur); return bekle(1500) }).then(function(){ if(no!==oto)return; ds[M.ilk]._bas(); goster(M.ilk) }) } };

var ac=null; function zil(){ if(!ac)return; [[659,0],[523,.28]].forEach(function(n){ var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+n[1]; o.type='sine';o.frequency.value=n[0]; g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.75); o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.8) }) }
function soyle(m){ if(!ac||!window.speechSynthesis)return; var v=speechSynthesis.getVoices().filter(function(x){return x.localService&&x.lang.slice(0,2)===D.documentElement.lang})[0]; if(!v)return; var u=new SpeechSynthesisUtterance(m); u.voice=v;u.lang=v.lang;u.rate=.92; speechSynthesis.cancel(); setTimeout(function(){speechSynthesis.speak(u)},700) }
kur.ozel=function(k,de){ var bi=$('[data-bilet]',k),no=$('[data-no]',k),ve=$('[data-vezne]',k),la=$('[data-k=lamba]',k),n=42,kn=$('[data-kno]'),sira=0,ses=$('[data-ses]',k),sg;
 // eski bilet koparılıp yana alınır, sonra yenisi yarıktan çıkar
 function kopar(){ var e=bi.cloneNode(true); e.removeAttribute('data-bilet'); e.style.transform=getComputedStyle(bi).transform; bi.style.transform='translateY(102%)'; bi.getAnimations().forEach(function(a){a.cancel()}); bi.parentNode.appendChild(e); oynat(e,[{transform:e.style.transform,opacity:1},{transform:'translate(6%,-16%) rotate(3deg)',opacity:1,offset:.4,easing:'ease-out'},{transform:'translate(58%,-30%) rotate(17deg)',opacity:0}],460,'ease-in').then(function(){e.remove()}) }
 function al(){ n=n>=998?1:n+1; var N=('00'+n).slice(-3),v=(n%3)+1,ben=++sira; kopar(); bekle(170).then(function(){ if(ben!==sira)return; $('b',bi).textContent='A'+N; $('span',bi).textContent=yaz(M.vezne,{v:v}); return oynat(bi,[{transform:'translateY(102%)'},{transform:'translateY(60%)'},{transform:'translateY(56%)'},{transform:'translateY(14%)'}],620,'linear') });
  de(yaz(M.bekle,{n:N})); return bekle(1700).then(function(){ if(ben!==sira)return; if(kn)kn.textContent='A'+N; return oynat(no,[{transform:'none',opacity:1},{transform:'translateY(-60%)',opacity:0}],140,'ease-in').then(function(){ no.textContent='A'+N; ve.textContent=yaz(M.vezne,{v:v}); de(yaz(M.cagri,{n:N,v:v})); zil(); soyle('A '+n+', '+yaz(M.veznede,{v:v})); var c=0; (function yak(){ la.classList.toggle('on',c%2===0); if(++c<6) setTimeout(yak,260) })(); return oynat(no,[{transform:'translateY(60%)',opacity:0},{transform:'none',opacity:1}],200,'ease-out') }) }) }
 tus($('[data-tus]',k),al); sg=tus(ses,function(){ if(!ac){ var C=window.AudioContext||window.webkitAudioContext; if(!C)return; ac=new C(); zil() } else { ac.close(); ac=null; if(window.speechSynthesis)speechSynthesis.cancel() } var a=!!ac; ses.setAttribute('aria-pressed',a); sg.classList.toggle('on',a); $('span',ses).textContent=a?M.sesKapa:M.sesAc; de(a?M.sesAcik:M.sesKapali) });
 dene.ozel=function(){ $('[data-tus]',k)._bas(); return al() } };

kur.backend=function(k,de){ var b=$('[data-k=bilye]',k),L=[0,1,2].map(function(i){return $('[data-k=lamba'+i+']',k)}),R=$('[data-k=ret]',k),y=$('[data-yazi]',k),yt=$('[data-yetki]',k),yg,izin=true,mes=false,cev=false,yol=0,pos=-268; var w=M.yer.backend._bilye[2]; function X(u){return 'translateX('+(u/6.9/w*100)+'%)'} b.style.transform=X(-268);
 function lam(){ L.forEach(function(l){l.classList.remove('on')}); R.classList.remove('on') }
 function git(a,c,t){pos=c;return oynat(b,[{transform:X(a)},{transform:X(c)}],t)}
 dinle.push(function(){ if(cev&&!mes){ cev=false; lam(); y.textContent=M.yBekle } });
 /* yetki istek yoldayken değişirse o istek cevap vermeden kapıya döner */
 function yolla(){ if(mes)return; mes=true; cev=false; lam(); var n=++yol; function a(f){ return function(){ if(n!==yol) throw yol; return f() } }
  return git(-268,-204,240).then(a(function(){ if(!izin){ R.classList.add('on'); y.textContent=M.yRet; de(M.yRetUzun); return oynat(b,[{transform:X(-204)},{transform:X(-268),offset:.6},{transform:X(-256),offset:.8},{transform:X(-268)}],520,'ease-out') }
   L[0].classList.add('on'); y.textContent=M.yGiris; return bekle(420).then(a(function(){return git(-204,0,440)})).then(a(function(){ L[1].classList.add('on'); y.textContent=M.ySunucu; return bekle(420) })).then(a(function(){return git(0,204,440)})).then(a(function(){ L[2].classList.add('on'); y.textContent=M.yVeri; return bekle(480) })).then(a(function(){return git(204,-268,760)})).then(a(function(){ cev=true; y.textContent=yaz(M.yCevap,{n:toplam()}); de(yaz(M.yCevapUzun,{n:toplam()}),1) })) })).catch(function(e){ if(e!==yol) throw e; if(pos!==-268) return git(pos,-268,420) }).then(function(){mes=false}) }

 tus($('[data-tus]',k),yolla); yg=tus(yt,function(){ izin=!izin; yol++; yt.setAttribute('aria-pressed',izin); yg.classList.toggle('on',!izin); $('span',yt).textContent=izin?M.yetkili:M.yetkisiz; lam(); y.textContent=M.yBekle; de(izin?M.yetkiAcik:M.yetkiKapali) });
 dene.backend=function(){ $('[data-tus]',k)._bas(); return yolla() } };

kur.ai=function(k,de){ var g=$('[data-goz]',k),m=$('[data-mercek]',k),bu=$('[data-buyuk]',k),y=$('[data-yazi]',k),la=[0,1,2].map(function(i){return $('[data-k=lamba'+i+']',k)}); var Z=2.1,le=[[-.42,-.40],[.10,.52],[.34,-.56]],bul=[],x=-.02,z=.02,tut=null,oto=0,kap=m.parentNode;
 bu.style.backgroundSize=(100*Z/(.4294*.8))+'%';
 function koy(a,b){ var r=Math.hypot(a,b); if(r>.86){a*=.86/r;b*=.86/r} x=a;z=b; m.style.left=(50+x*50)+'%'; m.style.top=(50+z*50)+'%'; var W=1/(.4294*.8),bs=W*Z; function p(v){ return ((.5+v*.5)*bs-.5)/(bs-1)*100 } bu.style.backgroundPosition=p(x)+'% '+p(z)+'%'; le.forEach(function(q,i){ if(bul.indexOf(i)<0&&Math.hypot(q[0]+.02-x,q[1]-z)<.15) bulundu(i) }) }
 function bulundu(i){ bul.push(i); var h=D.createElement('i'); h.style.left=(50+(le[i][0]+.02)*50)+'%'; h.style.top=(50+le[i][1]*50)+'%'; g.appendChild(h); la[bul.length-1].classList.add('on'); y.textContent=yaz(M.leke,{n:bul.length}); de(bul.length<3?yaz(M.bulundu,{k:3-bul.length}):M.hepsi) }
 var kut,bek; function yer(e){ return [((e.clientX-kut.left)/kut.width*2-1),((e.clientY-kut.top)/kut.height*2-1)] }
 m.addEventListener('pointerdown',function(e){ oto++; kut=kap.getBoundingClientRect(); var q=yer(e); tut=[q[0]-x,q[1]-z]; m.setPointerCapture(e.pointerId) });
 m.addEventListener('pointermove',function(e){ if(!tut)return; var q=yer(e); bek=[q[0]-tut[0],q[1]-tut[1]]; if(!m._r) m._r=requestAnimationFrame(function(){ m._r=0; koy(bek[0],bek[1]) }) });
 ['pointerup','pointercancel'].forEach(function(e){m.addEventListener(e,function(){tut=null})});
 m.addEventListener('keydown',function(e){ var t={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]; if(!t)return; e.preventDefault(); oto++; koy(x+t[0]*.07,z+t[1]*.07) });
 function sur(a,b,ms){ var no=++oto,x0=x,z0=z,t0=0; if(sakin.matches){koy(a,b);return Promise.resolve()} return new Promise(function(r){ requestAnimationFrame(function ad(t){ if(no!==oto)return r(); t0=t0||t; var q=Math.min((t-t0)/ms,1),s=q*q*(3-2*q); koy(x0+(a-x0)*s,z0+(b-z0)*s); if(q<1) requestAnimationFrame(ad); else r() }) }) }
 g.addEventListener('click',function(e){ kut=kap.getBoundingClientRect(); var q=yer(e); sur(q[0],q[1],380) }); g.style.cursor='pointer';
 tus($('[data-tus]',k),function(){ bul=[]; $$('i',g).forEach(function(i){i.remove()}); la.forEach(function(l){l.classList.remove('on')}); y.textContent=yaz(M.leke,{n:0}); sur(-.02,.02,300); de(M.hepsi&&D.getElementById('ai').dataset.ip) });
 koy(x,z); dene.ai=function(){ return bekle(200).then(function(){return sur(-.40,-.34,1300)}) } };

/* makine ekrana yaklaşınca kurulur, ilk görüldüğünde bir kez kendini gösterir.
   Gösteriler sıradadır: aynı anda tek makine oynar, ziyaretçi bir şeye dokunurken yenisi başlamaz. */
var hazir={}; $$(".alan").forEach(function(a){a.dataset.ip=$("[data-durum]",a).textContent});
function cumleler(ad){ var u=['kupa','defter','termos'].map(function(x){return M.urun[x]}),h=function(s){return u.map(function(x){return yaz(s,{u:x,n:100,t:1360,v:3,k:2,d:M.dilAd[1]})})}; return [].concat.apply([],({erp:[M.geldiUzun],eticaret:[M.sepette,M.sepetDolu,M.tukendi,M.sepetBos,M.alindi],kurumsal:[M.dilOldu,M.yazildi],ozel:[M.bekle,M.cagri,M.sesAcik,M.sesKapali],backend:[M.yRetUzun,M.yCevapUzun,M.yetkiAcik,M.yetkiKapali],ai:[M.bulundu,M.hepsi]}[ad]).map(h)) }
function ipYer(a){ var d=$('[data-durum]',a),o=D.createElement('div'); o.style.cssText='position:absolute;visibility:hidden;left:0;top:0;width:'+d.clientWidth+'px'; cumleler(a.id).concat(a.dataset.ip).forEach(function(s){ var p=D.createElement('p'); p.className='ipucu'; p.style.minHeight=0; p.textContent=s; o.appendChild(p) }); d.parentNode.appendChild(o); var h=Math.max.apply(0,[].map.call(o.children,function(p){return Math.ceil(p.getBoundingClientRect().height)})); o.remove(); d.style.minHeight=h+'px' }
var ipG=innerWidth; addEventListener('resize',function(){ if(innerWidth===ipG)return; ipG=innerWidth; for(var ad in hazir) ipYer(D.getElementById(ad)) });
function kurul(k){ var ad=k.dataset.m; if(hazir[ad])return; hazir[ad]=1; var d=k.parentNode.querySelector("[data-durum]"); d.removeAttribute("role"); ipYer(k.parentNode); kur[ad](k,function(t,st){d.textContent=t;k._st=st?1:0}); ["pointerdown","keydown","focusin"].forEach(function(e){ k.addEventListener(e,function(){ dene[ad]=null; k._el=1; d.setAttribute("role","status"); if(ad!=="erp") elDis++ },{capture:true}) }) }
var kurSira=[],kuruyor=0; function kurAl(){ if(kuruyor||!kurSira.length)return; kuruyor=1; (window.requestIdleCallback||setTimeout)(function(){ kurul(kurSira.shift()); setTimeout(function(){kuruyor=0;kurAl()},60) },{timeout:900}) }
var sirada=[],oynuyor=false,sonEl=-1e4; ["pointerdown","keydown","focusin"].forEach(function(e){D.addEventListener(e,function(){sonEl=performance.now()},{capture:true,passive:true})});
function siradaki(){ if(oynuyor||!sirada.length)return; var k=sirada[0],ad=k.dataset.m,b=2500-(performance.now()-sonEl); if(!k._gor||!dene[ad]&&hazir[ad]){ sirada.shift(); return siradaki() } if(b>0){ clearTimeout(siradaki.t); siradaki.t=setTimeout(siradaki,b+20); return } sirada.shift(); kurul(k); var f=dene[ad]; if(!f)return siradaki(); dene[ad]=null; gor.unobserve(k); oynuyor=true;
 Promise.resolve(f()).then(function(){ oynuyor=false; setTimeout(function(){ if(!k._el){ var d=k.parentNode.querySelector("[data-durum]"); d.textContent=k.parentNode.dataset.ip } },3200); setTimeout(siradaki,450) }) }
var maks=$$(".mak"); if("IntersectionObserver" in window){ var yakin=new IntersectionObserver(function(l){ l.forEach(function(e){ if(e.isIntersecting){ yakin.unobserve(e.target); kurSira.push(e.target); kurAl() } }) },{rootMargin:"700px 0px"}); maks.forEach(function(k){yakin.observe(k)});
 var gor; if(!sakin.matches){ gor=new IntersectionObserver(function(l){ l.forEach(function(e){ var k=e.target; clearTimeout(k._z); k._gor=e.isIntersecting; if(!k._gor)return; k._z=setTimeout(function(){ if(sirada.indexOf(k)<0) sirada.push(k); siradaki() },550) }) },{threshold:.75}); maks.forEach(function(k){gor.observe(k)}) } }
else maks.forEach(kurul);

/* açılıştaki yığın: üzerine gelince ekranda adı yazar */
var ku=$('[data-kule]'); function kuleYaz(t){ ku.textContent=t; ku.style.fontSize=t.length>16?'.72em':/\S{9}/.test(t)?'.8em':'' }
$$('.kule a').forEach(function(a){ function g(){kuleYaz(a.dataset.ad)} function c(){kuleYaz(ku.dataset.ilk)} a.addEventListener('mouseenter',g);a.addEventListener('mouseleave',c);a.addEventListener('focus',g);a.addEventListener('blur',c) });
/* tembel bölümler: açılıştan sonra her boş anda biri kalıcı açılır; sayfa içi bağlantı, arama ve klavye doğru yere gitsin diye önce hepsi açılır */
var tem=$$('.tembel'); function acHepsi(){ tem.splice(0).forEach(function(e){e.classList.remove('tembel')}) }
function acSira(){ if(!tem.length)return; (window.requestIdleCallback||setTimeout)(function(){ var e=tem.shift(); if(e)e.classList.remove('tembel'); setTimeout(acSira,120) },{timeout:1500}) }
if(location.hash) acHepsi(); else if(D.readyState==='complete') acSira(); else addEventListener('load',function(){setTimeout(acSira,300)});
D.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('a[href^="#"]')) acHepsi() },true); D.addEventListener('keydown',function(e){ if(e.key==='Tab'||e.key==='End') acHepsi() },true);
/* menü */
var dar=$('.dar'); $$('a',dar).forEach(function(a){a.addEventListener('click',function(){dar.open=false})}); D.addEventListener('keydown',function(e){ if(e.key==='Escape'&&dar.open){dar.open=false;$('summary',dar).focus()} }); D.addEventListener('click',function(e){ if(dar.open&&!dar.contains(e.target)) dar.open=false });
/* dil: öbür dilin sayfası, o an bakılan bölümden açılır */
var dg=$('[data-dilgec]'),dgA=dg.getAttribute('href'); function dilYer(){ var c=innerHeight*.45,y=''; $$('main [id]').forEach(function(e){ var r=e.getBoundingClientRect(); if(r.top<=c&&r.bottom>0) y=e.id }); dg.href=dgA+(y&&y!=='bas'?'#'+y:'') } ['pointerdown','focus','click'].forEach(function(e){dg.addEventListener(e,dilYer)});
})();
