/* aiwithkorea.com: motion with GSAP, ScrollTrigger and Lenis.
   Loaded after the first paint. With "reduce motion" on, nothing here runs and the page stays complete. */
(function(){
'use strict';
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var root=document.documentElement.dataset.root||'',V=root+'assets/vendor/';
var $$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
function load(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src=V+u;s.onload=ok;s.onerror=no;document.head.append(s)})}
function start(){load('gsap.min.js').then(function(){return Promise.all([load('ScrollTrigger.min.js'),load('SplitText.min.js')])}).then(run).catch(function(e){console.warn('[motion]',e)})}
if(document.readyState==='complete')setTimeout(start,60);else addEventListener('load',function(){setTimeout(start,60)});

function run(){
  gsap.registerPlugin(ScrollTrigger,SplitText);gsap.set('.q',{xPercent:-50,x:0,y:0});var mm=gsap.matchMedia();

  /* hero: light finds its way through the question maze, then the dot answers */
  var line=$$('.maze'),dot='.dot circle:first-child',rings='.dot .ring';
  var tl=gsap.timeline({repeat:-1,repeatDelay:2.6});
  tl.set(line,{opacity:1,strokeDasharray:'0 100',strokeDashoffset:0})
    .to(line,{strokeDasharray:'26 100',duration:.9,ease:'power1.in'})
    .to(line,{strokeDashoffset:-76,duration:2.1,ease:'none'})
    .to(line,{strokeDasharray:'0 100',strokeDashoffset:-100,duration:.6,ease:'power1.out'})
    .fromTo(dot,{opacity:0,scale:.3},{opacity:1,scale:1,duration:.5,ease:'back.out(3)'},'-=.15')
    .fromTo(rings,{opacity:.9,scale:1},{opacity:0,scale:5.5,duration:1.9,ease:'power2.out',stagger:.35},'<')
    .to(dot,{opacity:0,duration:.8},'-=.5');
  ScrollTrigger.create({trigger:'#top',start:'top bottom',end:'bottom top',onToggle:function(s){s.isActive?tl.play():tl.pause()}});

  mm.add('(min-width:900px) and (pointer:fine)',function(){
    var mv1=gsap.quickTo('.q','x',{duration:1.2,ease:'power3'}),mv2=gsap.quickTo('.q','y',{duration:1.2,ease:'power3'});
    var per=document.querySelector('.person'),px=per&&gsap.quickTo(per,'x',{duration:1.4,ease:'power3'});
    function mv(e){var x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;mv1(x*-26);mv2(y*-18);if(px)px(x*14)}
    var h=document.getElementById('top');h.addEventListener('pointermove',mv);
    gsap.to('.scene',{yPercent:14,ease:'none',scrollTrigger:{trigger:'#top',start:'top top',end:'bottom top',scrub:true}});
    /* Lenis smooth wheel on desktop only; touch keeps its native feel */
    var lenis,tick;load('lenis.min.js').then(function(){
      lenis=new Lenis({lerp:.12,anchors:{offset:-64}});window.__lenis=lenis;lenis.on('scroll',ScrollTrigger.update);
      tick=function(t){lenis.raf(t*1000)};gsap.ticker.add(tick);gsap.ticker.lagSmoothing(0);
      var b=document.getElementById('book');new MutationObserver(function(){b.open?lenis.stop():lenis.start()}).observe(b,{attributes:true,attributeFilter:['open']});
    });
    return function(){h.removeEventListener('pointermove',mv);if(tick)gsap.ticker.remove(tick);if(lenis)lenis.destroy()};
  });

  /* city of light behind the hero; phones wait until the page has settled */
  var all=function(s){return Array.from(document.querySelectorAll(s))};
  var phone=innerWidth<900,cv=document.getElementById('city'),gpu=!!document.createElement('canvas').getContext('webgl',{failIfMajorPerformanceCaveat:true});
  if(gpu)setTimeout(function(){load('city.js').then(function(){var m=AI_city;var c=m.default(cv,phone),on=scrollY<innerHeight;cv.classList.add('on');
    new IntersectionObserver(function(e){c.run(on=e[0].isIntersecting)}).observe(cv);
    document.addEventListener('visibilitychange',function(){c.run(on)})}).catch(function(e){console.warn('[city]',e)})},phone?2600:300);

  /* people change for as long as the wide picture is on screen */
  var ppl=all('.ppl'),pi=0,seen=false;
  function full(n){if(n&&n.dataset.src){var so=n.previousElementSibling;so.srcset=so.dataset.srcset;n.src=n.dataset.src;delete n.dataset.src}return n}
  if(ppl.length>1){new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen)full(ppl[(pi+1)%ppl.length])},{rootMargin:'300px'}).observe(document.querySelector('.vista'));
    setInterval(function(){if(document.hidden||!seen)return;var n=full(ppl[pi=(pi+1)%ppl.length]);full(ppl[(pi+1)%ppl.length]);
      function show(){ppl.forEach(function(p){p.classList.toggle('on',p===n)})}n.decode().then(show,show)},4200)}
  if(document.querySelector('.vista-in')){gsap.fromTo('.vista-in',{clipPath:'inset(26% 24% 26% 24% round 30px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',ease:'none',scrollTrigger:{trigger:'.vista',start:'top 75%',end:'top top',scrub:.5}});
    gsap.fromTo('.vista-ph',{scale:1.14},{scale:1,ease:'none',scrollTrigger:{trigger:'.vista',start:'top bottom',end:'bottom top',scrub:.5}})}

  /* globe */
  var gl=document.getElementById('globe');
  if(gpu)gl.closest('.about').classList.add('live');
  if(gpu)new IntersectionObserver(function(e,o){if(!e[0].isIntersecting)return;o.disconnect();load('world.js').then(function(){var m=AI_world;
    var w=m.default(gl,phone);gl.classList.add('on');new IntersectionObserver(function(e){w.run(e[0].isIntersecting)}).observe(gl)}).catch(function(e){console.warn('[globe]',e)})},{rootMargin:'400px'}).observe(gl);

  /* cards tilt toward the hand and float while they wait */
  var css=document.createElement('link');css.rel='stylesheet';css.href=V+'atropos.min.css';document.head.insertBefore(css,document.head.querySelector('link[rel=stylesheet]'));
  function tilt(el,o){if(el.classList.contains('tl'))return;var a=document.createElement('div'),b=document.createElement('div'),c=document.createElement('div');a.className='atropos-scale';b.className='atropos-rotate';c.className='atropos-inner';
    while(el.firstChild)c.append(el.firstChild);b.append(c);a.append(b);el.append(a);el.classList.add('atropos','tl');Atropos(Object.assign({el:el,rotateXMax:11,rotateYMax:11,activeOffset:26,shadow:false,highlight:true,rotateTouch:'scroll-y',duration:420},o))}
  load('atropos.min.js').then(function(){
    all('.news-card,.reads>a').forEach(function(e){tilt(e)});
    var sl=document.getElementById('shortsList');function deck(){all('#shortsList .screen').forEach(function(s){if(!s.querySelector('.cover-t')||s.classList.contains('tl'))return;s.querySelector('.cover-t').dataset.atroposOffset='4';tilt(s,{rotateXMax:16,rotateYMax:16})})}
    if(sl){deck();new MutationObserver(deck).observe(sl,{childList:true})}ScrollTrigger.refresh()});
  all('.reads>a,.bk>div,.gates li').forEach(function(e,i){e.style.animation='bob '+(5+i%3)+'s ease-in-out '+(-i*1.3)+'s infinite'});

  /* words flow, faster with the scroll */
  var rows=all('.flow-r').map(function(r){return{p:r.firstElementChild,d:+r.dataset.dir,x:0}}),sv=0,near=false;
  ScrollTrigger.create({trigger:'.flow',start:'top bottom',end:'bottom top',onToggle:function(s){near=s.isActive},onUpdate:function(s){sv=s.getVelocity()/260}});
  gsap.ticker.add(function(t,dt){if(!near)return;sv*=.93;rows.forEach(function(r){var w=r.p.scrollWidth/4;r.x+=r.d*(1+Math.min(5,Math.abs(sv)*.5))*dt*.045;if(r.x<-w)r.x+=w;if(r.x>0)r.x-=w;r.p.style.transform='translate3d('+r.x+'px,0,0)'})});

  /* headings rise line by line */
  document.fonts.ready.then(function(){all('main h2,blockquote').forEach(function(h){if(h.closest('.today,.dawn,.vista')||h.getBoundingClientRect().top<innerHeight)return;
    SplitText.create(h,{type:'lines',mask:'lines',autoSplit:true,onSplit:function(s){return gsap.from(s.lines,{yPercent:112,duration:1.05,ease:'expo.out',stagger:.11,scrollTrigger:{trigger:h,start:'top 88%',once:true}})}})});ScrollTrigger.refresh()});

  /* main buttons lean toward the pointer */
  if(matchMedia('(pointer:fine)').matches)all('.acts .btn').forEach(function(b){var x=gsap.quickTo(b,'x',{duration:.5,ease:'power3'}),y=gsap.quickTo(b,'y',{duration:.5,ease:'power3'});
    b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();x((e.clientX-r.left-r.width/2)*.22);y((e.clientY-r.top-r.height/2)*.3)});b.addEventListener('pointerleave',function(){x(0);y(0)})});

  /* three huge lines slide against each other */
  $$('.big').forEach(function(b,i){var d=i%2?-1:1;gsap.fromTo(b,{xPercent:-16*d},{xPercent:12*d,ease:'none',scrollTrigger:{trigger:'#cut',start:'top bottom',end:'bottom top',scrub:.6}})});

  /* six steps: sideways walk from night to dawn on desktop, stacked cards on phones */
  mm.add('(min-width:1000px) and (min-height:620px)',function(){
    var sec=document.getElementById('framework'),tr=document.getElementById('track');sec.classList.add('h');
    var len=function(){return tr.scrollWidth-innerWidth};
    var walk=gsap.to(tr,{x:function(){return -len()},ease:'none',scrollTrigger:{trigger:'.dawn-pin',start:'top top',end:function(){return '+='+len()},pin:true,scrub:.5,anticipatePin:1,invalidateOnRefresh:true}});
    gsap.to('.thread i',{scaleX:1,ease:'none',scrollTrigger:{trigger:sec,start:'top top',end:function(){return '+='+len()},scrub:.5,invalidateOnRefresh:true}});
    $$('.st .num').forEach(function(n){gsap.fromTo(n,{yPercent:26},{yPercent:0,ease:'none',scrollTrigger:{trigger:n.parentNode,containerAnimation:walk,start:'left right',end:'left 35%',scrub:true}})});
    ScrollTrigger.refresh();
    return function(){sec.classList.remove('h')};
  });

  /* books open up toward the reader */
  gsap.fromTo('.b1',{rotateY:62,x:-60},{rotateY:12,x:0,ease:'none',scrollTrigger:{trigger:'#products',start:'top 85%',end:'top 5%',scrub:.8}});
  gsap.fromTo('.b2',{rotateY:-62,x:60,y:26},{rotateY:-12,x:0,y:26,ease:'none',scrollTrigger:{trigger:'#products',start:'top 85%',end:'top 5%',scrub:.8}});

  /* figures count up once */
  $$('.figs [data-n]').forEach(function(b){var o={v:0},n=+b.dataset.n;ScrollTrigger.create({trigger:b,start:'top 88%',once:true,onEnter:function(){gsap.to(o,{v:n,duration:1.6,ease:'power3.out',onUpdate:function(){b.textContent=Math.round(o.v)}})}})});

  /* lists arrive in order, only those still below the fold */
  document.documentElement.classList.add('motion');
  var rv=$$('.news-card,.roles li,.reads>a,.prog-l>li,.gates li,.kits li').filter(function(e){return e.getBoundingClientRect().top>innerHeight});
  rv.forEach(function(e){e.classList.add('rv')});
  ScrollTrigger.batch(rv,{start:'top 92%',once:true,onEnter:function(b){b.forEach(function(e,i){e.style.transitionDelay=i*80+'ms';e.classList.add('in');setTimeout(function(){e.classList.remove('rv','in');e.style.transitionDelay=''},1200+i*80)})}});
  addEventListener('load',function(){ScrollTrigger.refresh()});if(document.fonts)document.fonts.ready.then(function(){ScrollTrigger.refresh()});
}
})();
