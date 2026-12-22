(function(){
  "use strict";
  var raiz=document.documentElement;
  var quieto=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* barra de carga del header = progreso de la página */
  var cab=document.getElementById("cab");
  var carga=document.getElementById("carga");
  var pct=document.getElementById("pct");
  var dudas=carga?carga.querySelectorAll(".duda"):[];
  var ultimo=-1;

  function cuadro(){
    var alto=raiz.scrollHeight-innerHeight;
    cab.style.setProperty("--p",alto>0?(scrollY/alto).toFixed(4):0);

    if(!carga) return;
    var r=carga.getBoundingClientRect();
    var recorrido=carga.offsetHeight-innerHeight;
    // se llena rápido (menos de media pantalla de scroll), así no cansa
    var q=Math.min(1,Math.max(0,-r.top/(recorrido*0.8)));
    var n=Math.round(q*100);
    if(n===ultimo) return;
    ultimo=n;
    carga.style.setProperty("--q",q.toFixed(3));
    pct.textContent=n;
    var idx=Math.min(dudas.length-1,Math.floor(q*dudas.length));
    for(var i=0;i<dudas.length;i++){
      dudas[i].classList.toggle("activa",i===idx);
      dudas[i].classList.toggle("hecha",i<idx);
    }
    carga.classList.toggle("llena",n>=100);
  }
  var pedido=false;
  function alScroll(){ if(!pedido){pedido=true;requestAnimationFrame(function(){pedido=false;cuadro();});} }
  addEventListener("scroll",alScroll,{passive:true});
  addEventListener("resize",alScroll);
  cuadro();

  /* aparecer, antes de que entre en pantalla */
  var els=document.querySelectorAll(".revelar");
  if(quieto||!("IntersectionObserver" in window)){
    els.forEach(function(e){e.classList.add("visto");});
  }else{
    var io=new IntersectionObserver(function(ents){
      ents.forEach(function(en){
        if(en.isIntersecting){
          var hermanos=Array.prototype.indexOf.call(en.target.parentNode.children,en.target);
          en.target.style.transitionDelay=(hermanos%4)*60+"ms";
          en.target.classList.add("visto");io.unobserve(en.target);
        }
      });
    },{rootMargin:"0px 0px 12% 0px"});
    els.forEach(function(e){io.observe(e);});
  }

  /* calculadora de ahorro */
  var km=document.getElementById("km"), pn=document.getElementById("p-nafta"), pl=document.getElementById("p-luz");
  var kmOut=document.getElementById("km-out");
  var rN=document.getElementById("r-nafta"), rL=document.getElementById("r-luz"), rA=document.getElementById("r-ahorro");
  var fmt=new Intl.NumberFormat("es-AR",{maximumFractionDigits:0});
  function plata(v){return "$ "+fmt.format(Math.max(0,Math.round(v)));}
  function calcular(){
    var k=Number(km.value)||0, nafta=Number(pn.value)||0, luz=Number(pl.value)||0;
    var mes=k*30;
    var gN=mes/100*9*nafta, gL=mes/100*16*luz;
    kmOut.textContent=k+" km";
    km.style.setProperty("--r",((k-km.min)/(km.max-km.min)*100)+"%");
    rN.textContent=plata(gN); rL.textContent=plata(gL); rA.textContent=plata(gN-gL);
  }
  if(km){
    [km,pn,pl].forEach(function(e){e.addEventListener("input",calcular);});
    document.getElementById("calc").addEventListener("submit",function(e){e.preventDefault();});
    calcular();
  }
})();
