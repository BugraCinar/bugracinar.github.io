/* E-posta fişi: pembe fiş prize girer, kablo onunla birlikte gevşer ve gerilir.
   Kablo tek parça bir hortumdur: kesit renkleri ve yer gölgesi, fişleri çizen ışın izleyiciden ölçüldü (OLCUM),
   her karede ekranın kenarına kadar yeniden çizilir. Hareket bitince hiçbir şey çalışmaz. */
(function(){'use strict';
var D=document,M=window.METIN,sakin=matchMedia('(prefers-reduced-motion:reduce)');
var OLCUM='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';

/* ---- fizik: birim = çizim birimi, saniye ---- */
var BOY=88,PIM=20; // fişin gideceği yol; pimlerin deliğe değdiği yer
function Hareket(){ this.p=0;this.v=0;this.q=0;this.w=0;this.hedef=0;this.g=0;this.kilit=false;this.darbe=0 }
Hareket.prototype={
 adim:function(t){ var h=this.hedef;
  this.g+=((h?BOY+34:0)-this.g)*(1-Math.exp(-t/.085)); // el birden asılmaz
  if(this.kilit){ // ikisi tek parça, prizin kablosuna asılı
   var c=h?0:-9,k=h?26:20; this.w+=((c-this.q)*k*k-2*(h?.42:.8)*k*this.w)*t; this.q+=this.w*t; this.p=BOY+this.q; this.v=this.w;
   if(!h&&this.q<-6.2){ this.kilit=false; this.g=BOY*.7 }
  } else {
   var ic=this.p-this.q>PIM,a; if(h) a=(this.g-this.p)*74-this.v*(ic?17:12); else a=(this.g-this.p)*80-this.v*18.5;
   this.v+=a*t; this.p+=this.v*t;
   this.w+=(-this.q*484-20*this.w)*t; this.q+=this.w*t;
   if(h&&this.p>=BOY+this.q){ var o=(this.v*.55+this.w*.45); this.darbe=this.v-this.w; this.v=this.w=o; this.p=BOY+this.q; this.kilit=true }
  } },
 durdu:function(){ var h=this.hedef; return this.kilit===!!h&&Math.abs(this.v)<.6&&Math.abs(this.w)<.6&&Math.abs(this.q)<.05&&(h||Math.abs(this.p)<.05) },
 otur:function(){ var h=this.hedef; this.p=h?BOY:0; this.g=h?BOY+34:0; this.v=this.w=this.q=this.darbe=0; this.kilit=!!h } };

/* kablo: yay boyunca eşit aralıklı düğümler. z yerdeki kıvrım, h yerden yükseklik. Boyu hiç değişmez:
   fiş çekilince kıvrımlar açılır (önce yakındakiler), geri gelince yeniden toplanır. */
var ARA=12,ZEM=-47,YAR=12,SAP=35,DUZ=3,BOLGE=1300;
function yum(x){ x=x<0?0:x>1?1:x; return x*x*(3-2*x) }
function Kablo(yon,uc,faz,gen,dal){ this.yon=yon;this.uc=uc;this.faz=faz;this.gen=gen;this.dal=dal;this.n=0;this.cek=0;this.hiz=0;
 this.tab=[]; var i,k,z=new Float64Array(BOLGE/ARA+2),m=z.length; // d (çekilen boy) -> kıvrımın açılma oranı
 for(k=0;k<=48;k++){ var o=k/48*1.6-.3,b=0; for(i=0;i<m;i++) z[i]=this.kiv(i*ARA,o); for(i=1;i<m;i++){ var f=(z[i]-z[i-1])/ARA; b+=ARA*(1-Math.sqrt(1-Math.min(.9,f*f))) } this.tab.push([o,b]) }
 var t0=this.bolluk(0); for(k=0;k<this.tab.length;k++) this.tab[k][1]=t0-this.tab[k][1] }
Kablo.prototype={
 kiv:function(s,o){ return this.dalga(s)*(1-o*Math.exp(-s/700)) },
 dalga:function(s){ return -this.gen*Math.sin((s-40)/this.dal*6.2832+this.faz)*yum((s-30)/330)*(1-.55*yum((s-900)/700)) },
 bolluk:function(o){ var t=this.tab,i=1; while(i<t.length-1&&t[i][0]<o)i++; var a=t[i-1],b=t[i]; return a[1]+(b[1]-a[1])*(o-a[0])/(b[0]-a[0]) },
 oran:function(d){ var t=this.tab,i=1; while(i<t.length-1&&t[i][1]<d)i++; var a=t[i-1],b=t[i]; return Math.max(-.4,Math.min(1.35,a[0]+(b[0]-a[0])*(d-a[1])/(b[1]-a[1]))) },
 kur:function(n){ if(n===this.n)return; this.n=n; this.z=new Float64Array(n);this.h=new Float64Array(n);this.vz=new Float64Array(n);this.vh=new Float64Array(n);this.tz=new Float64Array(n);this.th=new Float64Array(n);this.x=new Float64Array(n); this.b=new Float64Array(n);this.e=new Float64Array(n); for(var i=0;i<n;i++){ var s=(i-DUZ)*ARA; this.b[i]=s>0?this.dalga(s):0; this.e[i]=Math.exp(-s/700) } this.amac(); this.z.set(this.tz);this.h.set(this.th) },
 amac:function(){ var o=this.oran(this.cek),inis=205+Math.max(-40,Math.min(190,this.cek*1.1+this.hiz*.12)); for(var i=0;i<this.n;i++){ var s=(i-DUZ)*ARA,q=s/inis; this.tz[i]=this.b[i]*(1-o*this.e[i]); this.th[i]=q<=0?SAP:q>=1?0:SAP*(1+3*q)*(1-q)*(1-q)*(1-q) } },
 adim:function(t){ this.amac(); var n=this.n,z=this.z,h=this.h,vz=this.vz,vh=this.vh,tz=this.tz,th=this.th,i,C=700*700/(ARA*ARA);
  for(i=0;i<DUZ;i++){z[i]=0;h[i]=SAP;vz[i]=vh[i]=0} z[n-1]=tz[n-1];h[n-1]=th[n-1];vz[n-1]=vh[n-1]=0; /* ekran dışındaki uç yerinde: yoksa hiç durulmaz */
  for(i=DUZ;i<n-1;i++){ var ez=z[i]-tz[i],eh=h[i]-th[i];
   vz[i]+=(-ez*230-vz[i]*9+C*.35*((z[i-1]-tz[i-1])+(z[i+1]-tz[i+1])-2*ez))*t; vh[i]+=(-eh*420-vh[i]*8+C*((h[i-1]-th[i-1])+(h[i+1]-th[i+1])-2*eh))*t }
  for(i=DUZ;i<n-1;i++){ z[i]+=vz[i]*t; h[i]+=vh[i]*t; if(h[i]<0){h[i]=0; if(vh[i]<0)vh[i]*=-.15} } },
 vur:function(g){ for(var i=DUZ;i<this.n;i++){ var s=(i-DUZ)*ARA; this.vh[i]+=g*Math.sin(Math.min(1,s/90)*3.1416*.5)*Math.exp(-s/150); this.vz[i]-=g*.8*Math.exp(-s/320)*Math.sin(s/130) } },
 otur:function(){ this.hiz=0; this.amac(); this.z.set(this.tz);this.h.set(this.th);this.vz.fill(0);this.vh.fill(0) },
 durdu:function(){ for(var i=0;i<this.n;i++) if(Math.abs(this.vz[i])+Math.abs(this.vh[i])>.9||Math.abs(this.z[i]-this.tz[i])+Math.abs(this.h[i]-this.th[i])>.09) return false; return true },
 /* düğümlerin dünya x'i: boy sabit, uç fişe bağlı */
 yay:function(uc){ var x=uc-this.yon*DUZ*ARA; for(var i=0;i<this.n;i++){ if(i){ var a=this.z[i]-this.z[i-1],b=this.h[i]-this.h[i-1]; x+=this.yon*Math.sqrt(Math.max(30,ARA*ARA-a*a-b*b)) } this.x[i]=x } } };

/* ---- çizim ---- */
var FI=[-40,-20,0,20,40],HH=[0,6,14,24,35],NV=24,NG=48,G0=-18,G1=30,ISIK=.86,GOZ=420,UZAK=2600,L=null;
function olcum(){ var s=atob(OLCUM); L=new Float32Array(s.length); for(var i=0;i<s.length;i++)L[i]=s.charCodeAt(i) }
function yer(a,v){ var i=0; while(i<a.length-2&&v>a[i+1])i++; var t=(v-a[i])/(a[i+1]-a[i]); return i+(t<0?0:t>.9999?.9999:t) }
var KES=NV*3,T0=15*KES,G00=T0+5*KES;
function kesit(j,fi,te,h,kar){ var a=yer(FI,fi),b=yer([-24,0,24],te),c=yer(HH,h),i0=a|0,b0=b|0,c0=c|0,ta=a-i0,tb=b-b0,tc=c-c0,m=(i0*3+b0)*KES,H0=T0+c0*KES,o=j*KES;
 for(var k=0;k<KES;k++){ var r=(L[m+k]*(1-ta)+L[m+3*KES+k]*ta)*(1-tb)+(L[m+KES+k]*(1-ta)+L[m+4*KES+k]*ta)*tb; r*=(L[H0+k]*(1-tc)+L[H0+KES+k]*tc)/L[T0+2*KES+k]*kar; tR[o+k]=r>254?254:r } }
var EN=400,GA=8,GB=30,GOLGE=(27<<16|32<<8|3)>>>0,tR=new Float32Array(EN*KES),tG=new Float32Array(EN*NG),sR=new Float64Array(KES+3),sG=new Float64Array(NG);
var X=new Float64Array(EN),Y=new Float64Array(EN),R=new Float64Array(EN),GX=new Float64Array(EN),GY=new Float64Array(EN),GO=new Float64Array(EN),E=new Float64Array(EN);
/* dibe doğru kararma: fiş ışığı keser, priz neredeyse kesmez */
var DIP=[.42,.58,.88,.97,1];
/* ışık solda durur: sağa doğru biraz zayıflar */
function uzaklik(x){ x=500*Math.tanh(x/500); return Math.pow(5984900/((x+1500)*(x+1500)+3734900),.38) }
function dip(yon,s){ if(yon<0) return 1; var d=DIP,i=s/8; if(i<0)i=0; if(i>=d.length-1) return d[d.length-1]; var k=i|0; return d[k]+(d[k+1]-d[k])*(i-k) }
function Tuval(k){ this.k=k; this.c=D.createElement('canvas'); this.c.className='fk'; this.x=this.c.getContext('2d',{willReadFrequently:true}) }
Tuval.prototype={
 /* sol,gen: cihaz pikseli olarak sahnedeki dilim; o: birim başına cihaz pikseli; mx: x=0'ın yeri, my: y=0'ın yeri */
 boyla:function(sol,gen,yuk,o,mx,my,dpr){ var c=this.c; if(c.width!==gen||c.height!==yuk){c.width=gen;c.height=yuk;this.im=null} this.o=o;this.mx=mx-sol;this.my=my; c.style.cssText='left:'+sol/dpr+'px;width:'+gen/dpr+'px;height:'+yuk/dpr+'px'; if(!this.im){ this.im=this.x.createImageData(gen,yuk); this.d32=new Uint32Array(this.im.data.buffer) } },
 ciz:function(uc){ var K=this.k,n=K.n,W=this.im.width,H=this.im.height,d=this.im.data,d32=this.d32,o=this.o,mx=this.mx,my=this.my,i,j,c,g,yon=K.yon,mm=NG/(G1-G0);
  K.yay(uc); d32.fill(GOLGE); // rengi hazır, saydam; gölge yalnızca saydamlığı yazar
  for(i=0;i<n;i++){ j=yon>0?i:n-1-i; var z=K.z[j],h=K.h[j],k=UZAK/(UZAK+z),x=K.x[j]; X[i]=mx+x*k*o; Y[i]=my-(GOZ+(ZEM+YAR+h-GOZ)*k)*o; R[i]=YAR*1.027*k*o; GO[i]=k*o; GY[i]=my-(GOZ+(ZEM-GOZ)*k)*o; GX[i]=mx+(x+ISIK*h)*k*o;
   if(X[i]<-60*o||X[i]>W+60*o) continue; // görünmeyen düğüm boyanmaz
   var a=j>0?j-1:0,b=j<n-1?j+1:j,dx=Math.abs(K.x[b]-K.x[a]),dz=(K.z[b]-K.z[a])*yon,dh=(K.h[b]-K.h[a])*yon,bas=(j-DUZ)*ARA,gk=(yon>0?yum((bas-10)/95):yum((bas+36)/60));
   kesit(i,Math.atan2(dz,dx)*57.296,Math.atan2(dh,Math.sqrt(dx*dx+dz*dz))*57.296,h,dip(yon,bas)*uzaklik(x));
   c=yer(HH,h); var c0=c|0,tc=c-c0; for(g=GA;g<=GB;g++) tG[i*NG+g]=gk*(L[G00+c0*NG+g]*(1-tc)+L[G00+(c0+1)*NG+g]*tc) }
  for(i=0;i<n;i++) E[i]=i&&i<n-1?(Y[i+1]-Y[i-1])/(X[i+1]-X[i-1]):0;
  var px,py,x0,x1,t,u,u0,uf,q,p;
  for(i=0;i<n-1;i++){ x0=Math.max(0,Math.ceil(GX[i]-.5)); x1=Math.min(W-1,Math.ceil(GX[i+1]-.5)-1); for(px=x0;px<=x1;px++){ t=(px+.5-GX[i])/(GX[i+1]-GX[i]); var gy=GY[i]+(GY[i+1]-GY[i])*t,go=GO[i]+(GO[i+1]-GO[i])*t,ad=mm/go,y0=Math.max(0,Math.ceil(gy-(GB/mm+G0)*go)),y1=Math.min(H-1,Math.floor(gy-((GA+1)/mm+G0)*go)); q=i*NG; for(g=GA;g<=GB;g++) sG[g]=tG[q+g]*(1-t)+tG[q+NG+g]*t;
    u=((gy-y0-.5)/go-G0)*mm-.5; p=(y0*W+px)*4+3; for(py=y0;py<=y1;py++,p+=W*4,u-=ad){ u0=u|0; uf=u-u0; d[p]=sG[u0]+(sG[u0+1]-sG[u0])*uf } } }
  for(i=0;i<n-1;i++){ x0=Math.max(0,Math.ceil(X[i]-.5)); x1=Math.min(W-1,Math.ceil(X[i+1]-.5)-1); var s=X[i+1]-X[i]; for(px=x0;px<=x1;px++){ t=(px+.5-X[i])/s; var t2=t*t,t3=t2*t,yc=(2*t3-3*t2+1)*Y[i]+(t3-2*t2+t)*s*E[i]+(3*t2-2*t3)*Y[i+1]+(t3-t2)*s*E[i+1],eg=E[i]+(E[i+1]-E[i])*t,co=1/Math.sqrt(1+eg*eg),r=R[i]+(R[i+1]-R[i])*t,dy=(r+.5)/co,ya=Math.max(0,Math.ceil(yc-dy-.5)),yb=Math.min(H-1,Math.floor(yc+dy-.5));
    q=i*KES; for(g=0;g<KES;g++) sR[g]=tR[q+g]+(tR[q+KES+g]-tR[q+g])*t; sR[KES]=sR[KES-3];sR[KES+1]=sR[KES-2];sR[KES+2]=sR[KES-1];
    var au=co/r*.5*NV; u=((ya+.5-yc)*co/r+1)*.5*NV-.5; p=ya*W+px; for(py=ya;py<=yb;py++,p+=W,u+=au){ var uu=u<0?0:u>NV-1?NV-1:u; u0=uu|0; uf=uu-u0; var m=u0*3,cr=sR[m]+(sR[m+3]-sR[m])*uf,cg=sR[m+1]+(sR[m+4]-sR[m+1])*uf,cb=sR[m+2]+(sR[m+5]-sR[m+2])*uf,ov=r+.5-Math.abs(py+.5-yc)*co;
     if(ov>=1) d32[p]=4278190080|(cb+.5)<<16|(cg+.5)<<8|(cr+.5); else if(ov>0){ var pp=p*4,A=d[pp+3]/255*(1-ov),T=ov+A; d[pp]=(cr*ov+3*A)/T; d[pp+1]=(cg*ov+32*A)/T; d[pp+2]=(cb*ov+27*A)/T; d[pp+3]=T*255 } } } }
  this.x.putImageData(this.im,0,0) } };


/* ---- sahne ---- */
var sahne=D.querySelector('[data-fis]'),H=new Hareket(),bas0=0,kpr,kfs,tpr,tfs,olc=null,son=0,artik=0,kos=0,solDur=false,isindi=0,yandi=false,gpr,gfs;
function tasi(l,x){ if(l.son===x)return; l.son=x; l.forEach(function(e){e.style.transform='translate3d('+x+'px,0,0)'}) }
function koy(){ tasi(gfs,-H.p*olc.u); tasi(gpr,-H.q*olc.u); if(yandi!==H.kilit){ yandi=H.kilit; sahne.classList.toggle('takili',yandi) } }
function cizHepsi(hepsi){ koy(); if(hepsi||!solDur) tpr.ciz(-268-H.q); solDur=!hepsi&&H.q===0&&kpr.durdu(); tfs.ciz(288-H.p) }
function olcul(){ var r=sahne.getBoundingClientRect(),dpr=window.devicePixelRatio||1; if(r.width<900&&dpr>2) dpr=2; if(!r.width||!r.height)return; var fb=gfs[gfs.length-1].offsetWidth?gfs[gfs.length-1]:null; if(!fb)return; var u=parseFloat(getComputedStyle(fb).width)/312,o=u*dpr,W=Math.ceil(r.width*dpr)+2,Hh=Math.round(r.height*dpr),mx=r.width/2*dpr,my=90*o;
 olc={u:u}; kpr.kur(Math.min(EN-1,Math.ceil((mx/o-268)/ARA)+DUZ+10)); kfs.kur(Math.min(EN-1,Math.ceil((mx/o-200+90)/ARA)+DUZ+10));
 var a=Math.ceil(mx-170*o),b=Math.floor(mx+170*o); tpr.boyla(-2,a+2,Hh,o,mx,my,dpr); tfs.boyla(b,W-b,Hh,o,mx,my,dpr); cizHepsi(true); if(!isindi){ isindi=1; isin(10) } }
/* ilk basışta takılmasın: çizim kodu, bölüm ilk kez ölçülünce boş zamanda birkaç kez çalıştırılıp derlettirilir */
function isin(k){ (window.requestIdleCallback||setTimeout)(function(){ if(!kos){ tfs.ciz(288-H.p); tpr.ciz(-268-H.q) } if(k>1) isin(k-1) }) }
function kare(z){ kos=0; var t=Math.min(.05,son?(z-son)/1000:.016); son=z; artik+=t; var a=1/480,n=0; while(artik>=a){ artik-=a; ilerle(a) } cizHepsi();
 if(z-bas0>6000||H.durdu()&&kpr.durdu()&&kfs.durdu()) bitir(); else kos=requestAnimationFrame(kare) }
function ilerle(a){ H.adim(a); if(H.darbe){ kfs.vur(H.darbe*.6); kpr.vur(H.darbe*.3); H.darbe=0 } kfs.cek=H.p; kfs.hiz=H.v; kpr.cek=-H.q; kpr.hiz=-H.w; kfs.adim(a); kpr.adim(a) }
function bitir(){ H.otur(); kfs.cek=H.p; kpr.cek=0; kfs.otur(); kpr.otur(); cizHepsi(true); son=artik=0 }
function git(h){ if(!olc){H.hedef=h;H.otur();return} H.hedef=h; if(sakin.matches){ bitir(); return } bas0=performance.now(); if(!kos){ son=0; kos=requestAnimationFrame(kare) } }
if(sahne){ olcum(); kpr=new Kablo(-1,-268,.4,46,900); kfs=new Kablo(1,288,0,104,800); tpr=new Tuval(kpr); tfs=new Tuval(kfs); gfs=[].slice.call(sahne.querySelectorAll('.ff')); gpr=[].slice.call(sahne.querySelectorAll('.fp'));
 var on=sahne.querySelector('.fb'); sahne.insertBefore(tpr.c,on); sahne.insertBefore(tfs.c,on); sahne.classList.add('canli'); if(window.ResizeObserver) new ResizeObserver(olcul).observe(sahne); else { olcul(); addEventListener("resize",olcul) } }

/* ---- düğme ---- */
var kb=D.querySelector('[data-kopya]'),kd=D.querySelector('[data-kdurum]'),kz; if(!kb||!M) return; kb.hidden=false;
kb.addEventListener('click',function(){ var ad=D.querySelector('.posta a').href.slice(7);
 function ol(){ git(1); kb.style.minWidth=Math.ceil(kb.getBoundingClientRect().width)+"px"; kb.textContent=M.kopyalandi; kd.className="kdurum gizli"; kd.textContent=M.kopyaDurum; clearTimeout(kz); kz=setTimeout(function(){git(0);kb.textContent=M.kopyala},4000) }
 function eski(){ var t=D.createElement('textarea'); t.value=ad; t.style.cssText='position:fixed;opacity:0'; D.body.appendChild(t); t.select(); var o=false; try{o=D.execCommand('copy')}catch(_){} t.remove(); kb.focus(); if(o) ol(); else { kd.className="kdurum"; kd.textContent=M.kopyaOlmadi } }
 if(navigator.clipboard&&window.isSecureContext) navigator.clipboard.writeText(ad).then(ol,eski); else eski() });
})();
