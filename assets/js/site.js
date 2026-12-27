/* aiwithkorea.com: features. Each block runs on its own, so one failure never stops the others. */
(function(){
'use strict';
var ko=document.documentElement.lang==='ko',root=document.documentElement.dataset.root||'';
var $=function(i){return document.getElementById(i)},all=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function part(name,fn){try{fn()}catch(e){console.warn('[site] '+name,e)}}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function copy(text,ok,bad){
  function old(){var t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();var r=false;try{r=document.execCommand('copy')}catch(e){}t.remove();r?ok():bad()}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(ok,old);else old();
}

/* Daily headline list, read as text line by line: a quote mark inside a title can't break it */
function titles(){
  var s=all('script:not([src])').filter(function(x){return /\bheadlines\s*=\s*\[/.test(x.textContent)})[0],out=[];
  if(s)s.textContent.split(/\r?\n/).forEach(function(l){var m=l.match(/^\s*(?:var\s+headlines\s*=\s*\[)?\s*(['"`])(.+)\1\s*,?\s*(?:\]\s*;?)?\s*$/);if(m)out.push(m[2].replace(/\\(['"`\\])/g,'$1').trim())});
  return out.length>1?out:window.headlines||out;
}

part('menu',function(){
  var bar=$('bar'),b=$('burger'),nav=$('nav'),last=0,prog=$('prog');
  function set(o){bar.classList.toggle('open',o);b.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''}
  b.addEventListener('click',function(){set(!bar.classList.contains('open'))});
  nav.addEventListener('click',function(e){if(e.target.closest('a'))set(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&bar.classList.contains('open')){set(false);b.focus()}});
  matchMedia('(min-width:1200px)').addEventListener('change',function(){set(false)});
  var tick=false;
  function on(){tick=false;var y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
    prog.style.transform='scaleX('+(h>0?Math.min(1,y/h):0)+')';bar.classList.toggle('solid',y>40);
    if(Math.abs(y-last)>6){bar.classList.toggle('up',y>last&&y>400);last=y}}
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(on)}},{passive:true});on();
  var links={};all('a[href^="#"]',nav).forEach(function(a){links[a.hash.slice(1)]=a});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){all('.on',nav).forEach(function(a){a.classList.remove('on');a.removeAttribute('aria-current')});var a=links[e.target.id];if(a){a.classList.add('on');a.setAttribute('aria-current','true')}}})},{rootMargin:'-45% 0px -50% 0px'});
  all('main>section[id]').forEach(function(s){io.observe(s)});
});

part('language',function(){ // keep the same section when switching language
  all('#lang,.langlink').forEach(function(a){a.addEventListener('click',function(){var on=document.querySelector('#nav a.on');if(on&&on.hash!=='#news'&&!/\/\//.test(a.getAttribute('href')))a.hash=on.hash})});
});

part('clock',function(){
  var c=$('kstClock'),f=new Intl.DateTimeFormat(ko?'ko-KR':'en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
  function go(){c.textContent='KST '+f.format(new Date())}go();setInterval(go,1000);
});

part('ticker',function(){
  var el=$('tickerText'),list=titles(),i=0;if(!el||!list||!list.length||calm)return;
  setInterval(function(){if(document.hidden)return;i=(i+1)%list.length;el.classList.add('sw');setTimeout(function(){el.textContent=list[i];el.classList.remove('sw')},280)},4600);
});

part('question',function(){
  var el=$('rotator'),i=0,q=ko?['우리는 정말 올바른 문제를 풀고 있는가?','증상을 고치고 있는가, 원인을 고치고 있는가?','AI에게 묻기 전에, 무엇을 당연하게 여겼는가?','이 답이 틀렸다면, 어디서부터 틀렸는가?','보이지 않던 사람은 누구인가?']:['Are we really solving the right problem?','Are we fixing the symptom or the cause?','What did we take for granted before asking AI?','If this answer is wrong, where did it go wrong?','Who is the person we have not seen?'];
  if(calm||!el.animate)return;
  setInterval(function(){if(document.hidden)return;i=(i+1)%q.length;el.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-14px)'}],{duration:260,easing:'ease-in'}).onfinish=function(){el.textContent=q[i];el.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:560,easing:'cubic-bezier(.19,1,.22,1)'})}},4800);
});

part('news',function(){
  var s=$('newsSearch');if(!s)return;var cards=all('.news-card'),empty=$('newsEmpty'),cat='all',grid=$('newsGrid');
  grid.classList.add('few');function full(){grid.classList.remove('few');if(window.ScrollTrigger)ScrollTrigger.refresh()}
  $('newsMore').addEventListener('click',function(){full();cards[4]&&cards[4].focus()});
  var same=[['애플','apple'],['오픈ai','openai'],['구글','google'],['제미나이','gemini'],['앤트로픽','anthropic'],['클로드','claude'],['챗gpt','chatgpt'],['엔비디아','nvidia'],['메타','meta'],['마이크로소프트','microsoft'],['코파일럿','copilot'],['퍼플렉시티','perplexity'],['미스트랄','mistral']];
  function hit(t,q){if(t.indexOf(q)>-1)return true;return same.some(function(p){return (q===p[0]&&t.indexOf(p[1])>-1)||(q===p[1]&&t.indexOf(p[0])>-1)})}
  function go(){grid.classList.remove('few');var q=s.value.trim().toLowerCase(),n=0;cards.forEach(function(c){
    var ok=(cat==='all'||(' '+c.dataset.cat+' ').indexOf(' '+cat+' ')>-1)&&(!q||hit(((c.dataset.search||'')+' '+c.textContent).toLowerCase(),q));
    c.classList.toggle('hidden',!ok);if(ok)n++});empty.hidden=n>0;if(window.ScrollTrigger)ScrollTrigger.refresh()}
  s.addEventListener('input',go);
  all('.nf').forEach(function(b){b.addEventListener('click',function(){cat=b.dataset.nf;all('.nf').forEach(function(x){x.setAttribute('aria-pressed',x===b)});go()})});
});

part('tool',function(){
  var S=$('f-situation'),T=$('f-tried'),W=$('f-why'),out=$('promptOut'),msg=$('copyMsg');
  var P=ko?[['팀 이직률이 2년째 높고, 핵심 인력이 계속 떠납니다','복지를 늘리고 연봉을 조정하고 워크숍을 열었습니다','젊은 세대는 원래 한곳에 오래 안 다닌다고 생각했습니다'],['회의가 매주 길어지고, 결론이 나도 다음 주에 같은 회의를 반복합니다','회의 규칙을 만들고 회의록 양식을 바꿨습니다','참석자들이 준비를 안 해 온다고 생각했습니다'],['프로모션을 늘려도 매출이 6개월째 제자리입니다','광고 채널을 재배분하고 할인 폭을 키웠습니다','경쟁사가 가격을 내려서라고 생각했습니다']]
  :[['Team turnover has been high for two years and key people keep leaving','We improved benefits, adjusted pay and ran workshops','I assumed younger people never stay in one place for long'],['Meetings get longer every week, and we repeat the same one even after a decision','We set meeting rules and changed the minutes template','I assumed people were not preparing'],['Sales have been flat for six months despite more promotions','We moved ad budget between channels and increased discounts','I assumed a competitor had cut prices']];
  var tx=ko?['당신은 구조적 사고 전문가입니다.\n아래 상황에서 증상과 진짜 원인을 분리해 주십시오.\n\n현재 상황: ','\n지금까지 시도한 해결책: ','\n그래도 해결되지 않은 이유: ',"\n\n요청 사항:\n① 위 내용에서 증상과 원인을 구분해 주십시오\n② 'Why?'를 다섯 번 반복해 근본 원인까지 파고들어 주십시오\n③ 마지막에 '진짜 문제'를 한 문장으로 정의해 주십시오\n\n제 판단에 동의하지 마시고, 제가 당연하게 여기는 것을\n의심하게 만드는 질문을 함께 던져 주십시오."]
  :['You are an expert in structured thinking.\nSeparate the symptoms from the real causes in the situation below.\n\nCurrent situation: ','\nWhat we have tried: ','\nWhy I think it did not work: ','\n\nPlease do the following:\n1. Separate symptoms from causes in what I wrote\n2. Ask "Why?" five times to dig down to the root cause\n3. Finish by defining the real problem in one sentence\n\nDo not simply agree with my judgment. Include questions that\nmake me doubt what I am taking for granted.'];
  var ph=ko?['[무슨 일이 일어나고 있는가]','[무엇을 해봤는가]','[왜 안 됐다고 생각하는가]']:['[what is happening]','[what you tried]','[why you think it failed]'];
  function draw(){out.textContent='';[S,T,W].forEach(function(f,i){out.append(tx[i]);var m=document.createElement('mark');m.textContent=f.value.trim()||ph[i];out.append(m)});out.append(tx[3])}
  [S,T,W].forEach(function(f){f.addEventListener('input',draw)});
  $('toolForm').addEventListener('submit',function(e){e.preventDefault()});
  all('[data-preset]').forEach(function(b){b.addEventListener('click',function(){var p=P[+b.dataset.preset];[S,T,W].forEach(function(f,i){f.value=p[i]});draw();if(!calm)all('mark',out).forEach(function(m,i){m.animate([{backgroundSize:'0 100%'},{backgroundSize:'100% 100%'}],{duration:700,delay:i*180,fill:'backwards',easing:'cubic-bezier(.19,1,.22,1)'})})})});
  draw();
  $('copyBtn').addEventListener('click',function(){copy(out.textContent,function(){msg.textContent=ko?'복사됐어요. 쓰는 AI에 붙여 넣으세요':'Copied. Paste it into your AI';setTimeout(function(){msg.textContent=''},3500)},function(){msg.textContent=ko?'복사가 막혀 있어요. 글을 직접 선택해 복사해 주세요':'Copying is blocked. Please select the text and copy it'})});
});

part('copy buttons',function(){all('[data-copy]').forEach(function(b){var t=b.textContent;b.addEventListener('click',function(){copy(b.dataset.copy,function(){b.textContent=ko?'복사됨':'Copied';setTimeout(function(){b.textContent=t},2200)},function(){b.textContent=ko?'직접 선택':'Select it'})})})});

/* Today's Short: data/today-video.json is refreshed every morning by GitHub Actions */
part('shorts',function(){
  var KST=324e5,DAY=864e5,list=$('shortsList'),play=$('todayPlay'),screen=$('player'),items=[],queue=[];
  var tone=[['#fff','#0b1530'],['#3a63d2','#fff'],['#dfe7fb','#0b1530'],['#1a2850','#fff']];
  var fallback={recent:[{id:'3aeDNE4LQGE',title:'휴가 인수인계, AI에게 맡기기 전에 정할 3가지',published:'2026-12-23T23:12:28+00:00'},{id:'iAxFdcmv1uQ',title:'신입 첫 주 안내문, AI에게 맡기기 전에 정할 3가지',published:'2026-12-23T07:49:51+00:00'},{id:'x30nA9IQrEk',title:'AI 보고서 쓰기 전 정할 3가지: 결정 범위·기한·결정권자',published:'2026-12-22T08:06:51+00:00'}]};
  function swap(now){var k=new Date(now+KST),t=Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate(),6)-KST;return now<t?t-DAY:t}
  function day(ms){return new Intl.DateTimeFormat(ko?'ko-KR':'en-US',{timeZone:'Asia/Seoul',month:'long',day:'numeric'}).format(new Date(ms))}
  function name(t){return t.replace(/\s*\|.*$/,'').replace(/\s*#\S+/g,'').trim()}
  /* English titles for the English page. A new Korean Short without one gets a general English line. */
  var EN={hARCJ6DlRu0:'New Year plans: 3 things to decide before you ask AI','3aeDNE4LQGE':'Leave handovers: 3 things to decide before you ask AI',iAxFdcmv1uQ:'A new hire’s first-week guide: 3 things to decide before you ask AI',x30nA9IQrEk:'Before AI writes your report, decide 3 things: scope, deadline, decision-maker',FkE9DjOkzNc:'Why you shouldn’t use AI interview questions as they are','7q4404PCEa8':'3 things to decide before you ask AI for answers',LKpueLmklnE:'Why AI-written emails feel cold',tuEt66nVmcg:'Why meetings run long',dyT2tKanC9c:'Before you ask AI for answers, look at the problem again',LFFDV3ub5Es:'Where to find the essays and the homepage','0-wQ24zRG4E':'Why AI-written emails feel cold'};
  function title(v){var n=name(v.title);if(ko||!/[가-힣]/.test(n))return n;return EN[v.id]||(/전에 정할 3가지/.test(n)?'3 things to decide before you ask AI':'Today’s one-minute Short (in Korean)')}
  function info(v){ // tells search engines about today's video
    var s=$('ld-video')||document.createElement('script');s.type='application/ld+json';s.id='ld-video';
    s.textContent=JSON.stringify({'@context':'https://schema.org','@type':'VideoObject',name:title(v),description:title(v)+(ko?'. 매일 오전 6시에 바뀌는 1분 쇼츠.':'. A one-minute Short, new every day at 6 a.m. KST.'),thumbnailUrl:'https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg',uploadDate:v.published,embedUrl:'https://www.youtube.com/embed/'+v.id,url:'https://www.youtube.com/shorts/'+v.id,inLanguage:'ko'}).replace(/</g,'\\u003c');
    if(!s.parentNode)document.head.append(s);
  }
  function embed(box,id){
    var f=document.createElement('iframe'),ok=false;
    f.src='https://www.youtube-nocookie.com/embed/'+id+'?rel=0&playsinline=1&autoplay=1'+(queue.length?'&playlist='+queue.filter(function(q){return q!==id}).join(','):'');
    f.title='YouTube Shorts';f.allow='autoplay; encrypted-media; picture-in-picture; web-share';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
    function no(){if(ok)return;ok=true;f.remove();var d=document.createElement('div');d.className='novid';d.textContent=ko?'이 화면에서는 영상을 바로 재생할 수 없습니다.':'This video can’t play here.';var a=document.createElement('a');a.className='btn';a.target='_blank';a.rel='noopener';a.href='https://www.youtube.com/shorts/'+id;a.textContent=ko?'YouTube에서 보기':'Watch on YouTube';d.append(a);box.append(d);a.focus()}
    document.addEventListener('securitypolicyviolation',function(e){if(/youtube/.test(e.blockedURI))no()});
    var c=box.querySelector('.cover');if(c)c.hidden=true;if(c)c.style.display='none';box.append(f);
  }
  function stop(){all('.sl iframe,.sl .novid,#player iframe,#player .novid').forEach(function(f){f.remove()});all('.cover').forEach(function(c){c.hidden=false;c.style.display=''})}
  function render(d){
    var cut=swap(Date.now()),seen={};
    items=(d.recent||[]).filter(function(v){return /^[\w-]{11}$/.test(v.id)&&(ko?/[가-힣]/.test(v.title):true)&&Date.parse(v.published)<=cut}).sort(function(a,b){return Date.parse(b.published)-Date.parse(a.published)}).filter(function(v){var n=name(v.title);if(seen[n])return false;return seen[n]=1}).slice(0,8);
    if(!items.length)return;queue=items.map(function(v){return v.id});
    var v=items[0];$('todayTitle').textContent=$('coverTitle').textContent=title(v);part('video info',function(){info(v)});
    $('todayWhen').textContent=ko?day(cut)+' 오늘의 쇼츠, 매일 오전 6시 교체':'Today’s Short, '+day(cut)+'. New daily at 6 a.m. KST';
    $('todayLink').href='https://www.youtube.com/shorts/'+v.id;
    list.textContent='';
    (calm?[1]:[0,1,2]).forEach(function(set){items.forEach(function(v,i){
      var s=document.createElement('div');s.className='swiper-slide sl';s.style.setProperty('--c',tone[i%4][0]);s.style.setProperty('--t',tone[i%4][1]);
      s.innerHTML='<div class="screen"><button type="button" class="cover"><span class="cover-t" lang="ko"></span><span class="tri" aria-hidden="true"></span></button></div><time></time>';
      s.querySelector('.cover-t').textContent=name(v.title);if(set!==1)s.setAttribute('aria-hidden','true');var t=s.querySelector('time');t.textContent=day(Date.parse(v.published));t.dateTime=v.published;
      if(!i){var n=document.createElement('span');n.className='new';n.textContent=ko?'오늘':'Today';t.append(n)}
      var b=s.querySelector('button');if(set!==1)b.tabIndex=-1;b.setAttribute('aria-label',name(v.title)+(ko?' 재생':', play'));
      s.querySelector('.screen').addEventListener('click',function(e){if(b.style.display==='none')return;stop();embed(this,v.id)});list.append(s)})});
  }
  play.addEventListener('click',function(){if(items[0]){stop();embed(screen,items[0].id)}});
  render(fallback);
  fetch(root+'data/today-video.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(render).catch(function(){}).then(function(){
    var box=$('shortsSwiper');
    function start(){ // Swiper loads only when the strip is near
      var c=document.createElement('link');c.rel='stylesheet';c.href=root+'assets/vendor/swiper-bundle.min.css';document.head.insertBefore(c,document.head.querySelector('link[rel=stylesheet]'));
      var s=document.createElement('script');s.src=root+'assets/vendor/swiper-bundle.min.js';s.onload=function(){
        var n=items.length,sw=new Swiper(box,{slidesPerView:'auto',spaceBetween:20,initialSlide:calm?0:n,grabCursor:true,speed:calm?0:600,freeMode:{enabled:true,momentumRatio:.5},effect:calm?'slide':'coverflow',coverflowEffect:{rotate:16,stretch:0,depth:130,modifier:1,slideShadows:false}});
        var hold=0,W=function(){return sw.slides[n].swiperSlideOffset-sw.slides[0].swiperSlideOffset||1};
        function wrap(){var w=W(),x=sw.translate;if(x>-w*.5)sw.setTranslate(x-w);else if(x<-w*1.5)sw.setTranslate(x+w)}
        function go(d){hold=performance.now()+2600;if(!calm)wrap();d>0?sw.slideNext():sw.slidePrev()}
        $('nextS').addEventListener('click',function(){go(1)});$('prevS').addEventListener('click',function(){go(-1)});
        var over=false,seen=false;box.addEventListener('pointerenter',function(e){over=e.pointerType==='mouse'});box.addEventListener('pointerleave',function(){over=false});
        box.addEventListener('focusin',function(){over=true});box.addEventListener('focusout',function(){over=false});
        sw.on('touchStart',function(){hold=Infinity});sw.on('touchEnd',function(){hold=performance.now()+1500});
        new IntersectionObserver(function(e){seen=e[0].isIntersecting}).observe(box);
        if(!calm){var last=0;(function drift(now){requestAnimationFrame(drift);var dt=Math.min(90,now-last||0);last=now;if(!seen||over||document.hidden||now<hold||box.querySelector('iframe,.novid'))return;
          sw.wrapperEl.style.transitionDuration='0ms';sw.slides.forEach(function(s){s.style.transitionDuration='0ms'});sw.setTranslate(sw.translate-dt*.034);wrap()})(0)}
        $('shorts').classList.add('ready');window.__shorts=sw};document.head.append(s)}
    new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();start()}},{rootMargin:'500px'}).observe(box);
  });
});

part('note video',function(){
  var v=$('noteVid'),b=$('noteBtn');
  new IntersectionObserver(function(es){es.forEach(function(e){if(!v.muted)return;if(e.isIntersecting&&!calm)v.play().catch(function(){});else v.pause()})},{threshold:.3}).observe(v);
  b.addEventListener('click',function(){v.muted=false;v.loop=false;v.controls=true;v.currentTime=0;v.play().catch(function(){});b.hidden=true;b.style.display='none'});
});

part('books',function(){
  var d=$('book'),t=$('toast'),KEY='book-2027-01';
  function open(){t.hidden=true;store(KEY,'1');d.showModal()}
  all('[data-book-open]').forEach(function(b){b.addEventListener('click',open)});
  $('bookX').addEventListener('click',function(){d.close()});
  d.addEventListener('click',function(e){if(e.target===d)d.close()});
  $('toastX').addEventListener('click',function(){t.hidden=true});
  // one small notice per visitor, after they have started reading
  if(store(KEY)||location.hash)return;
  var seen=false;addEventListener('scroll',function s(){if(seen||scrollY<innerHeight*1.2)return;seen=true;removeEventListener('scroll',s);if(!d.open){t.hidden=false;store(KEY,'1');var off=setTimeout(function(){t.hidden=true},14000);t.addEventListener('pointerenter',function(){clearTimeout(off)});t.addEventListener('focusin',function(){clearTimeout(off)})}},{passive:true});
});

part('analytics',function(){ // after the page is usable, and only on the real site
  if(!/(^|\.)aiwithkorea\.com$/.test(location.hostname))return;var done=false;
  function go(){if(done)return;done=true;
    window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','G-8F2Y8048ZH');
    window.clarity=window.clarity||function(){(clarity.q=clarity.q||[]).push(arguments)};
    ['https://www.googletagmanager.com/gtag/js?id=G-8F2Y8048ZH','https://www.clarity.ms/tag/zuxcsgzufe'].forEach(function(u){var s=document.createElement('script');s.async=true;s.src=u;document.head.append(s)})}
  ['pointerdown','keydown','scroll'].forEach(function(e){addEventListener(e,go,{once:true,passive:true})});setTimeout(go,6000);
});
})();
