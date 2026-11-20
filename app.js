/* Comportements communs à toutes les pages */
(function(){
  var d=document;
  var $=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};
  var LANG=d.documentElement.lang||'fr',LOC=LANG==='fr'?'fr-FR':'en-US';
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.$=$;window.$$=$$;window.LANG=LANG;window.reduce=reduce;
  window.fmt=function(n,dd){return Number(n).toLocaleString(LOC,{minimumFractionDigits:dd||0,maximumFractionDigits:dd||0})};

  function init(){

  /* menu mobile */
  var burger=$('.burger'),menu=$('#menu');
  if(burger){burger.addEventListener('click',function(){var o=menu.classList.toggle('open');burger.setAttribute('aria-expanded',o)})}

  /* titre en lettres (accueil) */
  var t=$('#title');
  if(t){var txt=t.getAttribute('data-text')||'TOUJANE';txt.split('').forEach(function(c,i){var s=d.createElement('span');s.textContent=c;s.setAttribute('aria-hidden','true');s.style.animationDelay=(i*90)+'ms';t.appendChild(s)})}

  /* lumière du héros */
  var hero=$('.hero'),glow=$('#glow');
  if(hero&&glow){hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();glow.style.setProperty('--mx',(e.clientX-r.left)+'px');glow.style.setProperty('--my',(e.clientY-r.top)+'px')})}

  /* soleil : la position suit la page (heure du jour) puis le défilement */
  var d0=parseFloat(d.body.dataset.d0||0),d1=parseFloat(d.body.dataset.d1||1);
  var sun=$('#sun'),trkb=$('#trkb'),par=$$('[data-par]'),heads=$$('.hero>img,.phead>img'),scene=$('#scene'),tick=false;
  function onScroll(){tick=false;
    var h=d.documentElement.scrollHeight-innerHeight,q=h>0?Math.min(1,Math.max(0,scrollY/h)):0,p=d0+(d1-d0)*q;
    trkb.style.width=(p*100)+'%';sun.style.left=(p*100)+'%';sun.classList.toggle('moon',p>.76);
    if(!reduce){
      heads.forEach(function(im){im.style.transform='translateY('+(scrollY*.16)+'px)'});
      par.forEach(function(el){var box=el.parentElement.getBoundingClientRect();if(box.bottom<0||box.top>innerHeight)return;var m=(box.top+box.height/2-innerHeight/2)/innerHeight;el.style.transform='translateY('+(Math.max(-1,Math.min(1,m))*-4.5)+'%)'});
    }
    if(scene){var r=scene.getBoundingClientRect(),k=Math.min(1,Math.max(0,(innerHeight-r.top)/(innerHeight+r.height)));scene.style.setProperty('--sy',(8+k*62).toFixed(1))}
  }
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});addEventListener('resize',onScroll);onScroll();

  /* compteurs (le texte final est déjà dans la page) */
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);
      var el=e.target,to=parseFloat(el.dataset.count),dd=+el.dataset.dec,s=performance.now(),suf=el.textContent.indexOf('+')>-1?'+':'';
      (function f(n){var k=Math.min(1,(n-s)/1400),v=to*(1-Math.pow(1-k,3));el.textContent=fmt(v,dd)+(k===1?suf:'');if(k<1)requestAnimationFrame(f)})(s)})},{threshold:.6});
    $$('[data-count]').forEach(function(el){io.observe(el)});
  }

  /* étoiles */
  var cv=$('#stars');
  if(cv){var cx=cv.getContext('2d'),st=[];
    var size=function(){var r=cv.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,2);cv.width=r.width*dp;cv.height=r.height*dp;st=[];for(var i=0;i<130;i++)st.push([Math.random(),Math.random(),Math.random()*1.4+.4,Math.random()*6.28]);draw(0)};
    var draw=function(tm){cx.clearRect(0,0,cv.width,cv.height);var k=cv.width/(cv.getBoundingClientRect().width||1);st.forEach(function(s){var a=.45+.45*Math.sin(tm/900+s[3]);cx.fillStyle='rgba(255,244,214,'+a.toFixed(2)+')';cx.beginPath();cx.arc(s[0]*cv.width,s[1]*cv.height,s[2]*k,0,6.283);cx.fill()})};
    size();addEventListener('resize',size);
    if(!reduce){(function loop(tm){var r=cv.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)draw(tm);requestAnimationFrame(loop)})(0)}
  }

  /* ambiance : le vent dans la montagne */
  var snd=$('#snd'),ac=null,gain=null;
  if(snd){
    var sync=function(on){snd.setAttribute('aria-pressed',on);$('.t',snd).textContent=on?snd.dataset.on:snd.dataset.off};
    snd.addEventListener('click',function(){
      var on=snd.getAttribute('aria-pressed')!=='true';
      if(on&&!ac){try{
        ac=new (window.AudioContext||window.webkitAudioContext)();
        var len=ac.sampleRate*3,buf=ac.createBuffer(1,len,ac.sampleRate),dd=buf.getChannelData(0),last=0;
        for(var i=0;i<len;i++){var w=Math.random()*2-1;last=(last+.02*w)/1.02;dd[i]=last*3.5}
        var src=ac.createBufferSource();src.buffer=buf;src.loop=true;
        var f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=.7;
        var lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.09;lg.gain.value=220;lfo.connect(lg);lg.connect(f.frequency);lfo.start();
        gain=ac.createGain();gain.gain.value=0;src.connect(f);f.connect(gain);gain.connect(ac.destination);src.start();
      }catch(e){ac=null;return}}
      if(!ac)return;
      sync(on);if(ac.resume)ac.resume();gain.gain.cancelScheduledValues(ac.currentTime);gain.gain.linearRampToValueAtTime(on?.5:0,ac.currentTime+1.2);
    });
  }
  }
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init);else init();
})();
