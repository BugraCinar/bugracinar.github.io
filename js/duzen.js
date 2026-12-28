/* menü aşağı inince saydamlaşır; örnekler geniş ekranda satırın altında şerit olarak açılır, yandaki alan uzamaz */
(function(){
 var bar=document.querySelector(".bar");
 if(bar&&"IntersectionObserver" in window){
  var g=document.createElement("i");g.className="gozcu";g.setAttribute("aria-hidden","true");document.body.prepend(g);
  new IntersectionObserver(function(l){bar.classList.toggle("inmis",!l[l.length-1].isIntersecting)}).observe(g);
 }
 /* ornekler, makineden basilan fis gibi */
 function fisle(d){ var u=d.querySelector("ul"),l=[].slice.call(u.children),n=l.length; [].forEach.call(u.querySelectorAll("h4,p"),function(h){h.innerHTML=h.innerHTML.replace(/e-ticaret|e-commerce/gi,"<span style=\"white-space:nowrap\">$&</span>")}); u.classList.add("belgeler"); u.style.setProperty("--n",n<2?2:n==4?4:Math.min(n,3)); l.forEach(function(x,i){ var f=document.createElement("div");f.className="belge";f.style.setProperty("--i",i);f.append.apply(f,[].slice.call(x.childNodes));x.append(f) }); }
 function bas(u){ u.classList.remove("basiliyor");void u.offsetWidth;u.classList.add("basiliyor") }
 var genis=matchMedia("(min-width:900px) and (min-height:451px)"),alan=[].slice.call(document.querySelectorAll(".alanlar>.alan"));
 function kapat(d){ if(d._s){d.append(d._l);d._s.remove();d._s=null} d.open=false }
 /* tuş, ya da tarayıcının sayfada bulma özelliği açtığında (toggle) aynı şerit açılır */
 function dinle(d,serAc){
  d.querySelector("summary").addEventListener("click",function(e){ if(!genis.matches){if(!d.open)bas(d._l);return} e.preventDefault(); if(d.open)kapat(d);else serAc() });
  d.addEventListener("toggle",function(){if(genis.matches&&d.open&&!d._s)serAc()});
 }
 alan.forEach(function(a,i){
  var d=a.querySelector("details.isler"); if(!d)return;
  d._l=d.querySelector("ul");
  fisle(d);
  var es=alan[i%2?i-1:i+1],son=i%2||!es?a:es;
  function serAc(){
   var o=es&&es.querySelector("details.isler"); if(o&&o.open)kapat(o);
   var s=document.createElement("div");s.className="serit-ac isler "+(a.className.match(/z-\w+/)||[""])[0];
   s.append(d._l);d._s=s;if(d._l.children.length<2)d._l.children[0].classList.toggle("sag",i%2==1);son.after(s);d.open=true;bas(d._l);
  }
  dinle(d,serAc);
 });
 /* son satır: geniş ekranda fişler iki sütunu da kullanır */
 var ka=document.querySelector(".kapanis"),k=ka&&ka.querySelector("details.isler"); if(k){ k._l=k.querySelector("ul"); fisle(k); dinle(k,function(){
  var s=document.createElement("div");s.className="serit-ac isler";s.append(k._l);k._s=s;ka.append(s);k.open=true;bas(k._l) }) }
 genis.addEventListener("change",function(){alan.concat(ka||[]).forEach(function(a){var d=a.querySelector("details.isler");if(d&&d._s)kapat(d)})});
 /* makine, gövde resmi gelmeden yazılarıyla yarım görünmez; sayfa açıldıktan sonra kalan resimler sırayla alınır, menüden atlayınca hazır olur */
 [].forEach.call(document.querySelectorAll(".mak"),function(m){ var g=m.querySelector(".govde"); if(!g||g.complete&&g.naturalWidth)return; m.classList.add("bekle"); function ac(){m.classList.remove("bekle")} g.addEventListener("load",ac);g.addEventListener("error",ac) });
 addEventListener("load",function(){ var c=navigator.connection; if(c&&c.saveData)return; var r=[].slice.call(document.querySelectorAll("img[loading=lazy]")),b=window.requestIdleCallback||function(f){setTimeout(f,120)};
  (function sira(){ r.splice(0,6).forEach(function(i){i.loading="eager"}); if(r.length)setTimeout(function(){b(sira,{timeout:600})},120) })() });
})();
