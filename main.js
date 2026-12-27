(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))},lerp=function(a,b,t){return a+(b-a)*t};
var ease=function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
var root=document.documentElement,vw=innerWidth,vh=innerHeight,sy=scrollY,coarse=matchMedia('(hover:none)').matches;
var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* calm mode: reduced-motion keeps intro + reveals, stops loops/parallax; footer toggle overrides */
var pref=store.get('haire-motion');
var calm=pref?pref==='calm':matchMedia('(prefers-reduced-motion:reduce)').matches;
function setCalm(v,save){calm=v;document.body.classList.toggle('calm',v);var b=$('.mot');if(b){b.setAttribute('aria-pressed',String(v));$('b',b).textContent=v?'calm':'on'}if(save)store.set('haire-motion',v?'calm':'full');$$('[data-loop]').forEach(function(x){v?x.pause():x.play&&x.play().catch(function(){})})}
setCalm(calm,false);
var mb=$('.mot');if(mb)mb.addEventListener('click',function(){setCalm(!calm,true)});
var yr=$('#yr');if(yr)yr.textContent=new Date().getFullYear();

/* split words (for headings .split and scrub text) */
$$('.split').forEach(function(h){
  (function walk(n){[].slice.call(n.childNodes).forEach(function(c){
    if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(t){if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(' '));return}var w=document.createElement('span');w.className='w';var i=document.createElement('span');i.textContent=t;i.style.transitionDelay=(h.querySelectorAll('.w').length*.06)+'s';w.appendChild(i);f.appendChild(w)});c.replaceWith(f)}
    else if(c.nodeType===1&&c.tagName!=='BR'&&!c.classList.contains('w'))walk(c)})})(h);
});
var st=$('#stmtText'),sw=[];
if(st){var txt=st.textContent.trim();st.setAttribute('aria-label',txt);st.textContent='';txt.split(/\s+/).forEach(function(t,i,a){var s=document.createElement('span');s.className='wd'+(/^(entrance\.|HAIRÉ|rearranges)/.test(t)?' em':'');s.setAttribute('aria-hidden','true');s.textContent=t;st.appendChild(s);st.appendChild(document.createTextNode(' '));sw.push(s)})}

/* reveals: pre-state only for below-the-fold things, set by JS so page is complete without it */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove('pre');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
$$('.rv,.split').forEach(function(el){var r=el.getBoundingClientRect();if(r.top>vh*.95){el.classList.add('pre');io.observe(el)}});

/* hero ----------------------------------------------------------- */
var hero=$('.hero'),wrapH=$('.hero-wrap'),hv=$('#heroVideo'),wmBox=$('.wm-box'),navLogo=$('.nav-logo'),hm=$('.hero-media'),veil=$('.veil'),hb=$('.hero-big'),hb_w=$$('.hero-big .w');
var started=false;
function go(){if(started)return;started=true;hero.classList.add('go')}
var HOLD=6.4,hdur=8.7,introDone=false,hcur=0;
if(hv){
  var fb=setTimeout(go,4600);
  hv.addEventListener('error',function(){clearTimeout(fb);setTimeout(go,700)},true);
  hv.addEventListener('loadedmetadata',function(){if(hv.duration)hdur=hv.duration});
  var chk=function(){if(hv.currentTime>=2.4){go();return}if(!started)requestAnimationFrame(chk)};
  if(calm){hv.addEventListener('loadedmetadata',function(){try{hv.currentTime=HOLD}catch(e){}});setTimeout(go,300)}
  else{var pl=hv.play();
    if(pl&&pl.then)pl.then(function(){requestAnimationFrame(chk)}).catch(function(){try{hv.currentTime=HOLD}catch(e){}setTimeout(go,900)})}
}else go();
/* the film plays on load and holds at HOLD; scrolling then scrubs the hair-flip to the end */
function heroVideo(p){
  if(!hv||!hdur)return;
  if(calm){if(!hv.paused)hv.pause();return}
  if(!introDone&&p<.004){
    if(hv.currentTime>=HOLD){hv.pause();introDone=true;hcur=HOLD}else hcur=hv.currentTime;
    return}
  if(!hv.paused)hv.pause();introDone=true;
  var tgt=HOLD+clamp(p/.55,0,1)*(hdur-HOLD-.06);
  hcur+=(tgt-hcur)*.14;if(Math.abs(tgt-hcur)<.004)hcur=tgt;
  if(Math.abs((hv.currentTime||0)-hcur)>.012){try{hv.currentTime=hcur}catch(e){}}
}

var fl={x:0,y:0,s:1};
function measureWm(){wmBox.style.transform='none';var a=wmBox.getBoundingClientRect(),svg=$('.wm',wmBox).getBoundingClientRect();var n=$('svg',navLogo).getBoundingClientRect();
  var pl=navLogo.style.opacity;
  fl.s=n.width/svg.width;fl.x=n.left-svg.left;fl.y=n.top-svg.top;fl.ox=0;fl.oy=0}
function heroFrame(){
  var total=wrapH.offsetHeight-vh,p=clamp(sy/total,0,1);
  var e=ease(p);
  hm.style.transform=(vw<=1000?'scale('+(1.04+.12*e)+')':'translate3d(0,'+(4-4*e)+'%,0) scale('+(1.08+.12*e)+')');heroVideo(p);
  veil.style.opacity=clamp((p-.25)/.55,0,1)*.97;
  root.style.setProperty('--p',clamp((p-.35)/.4,0,1).toFixed(3));
  var m=ease(clamp(p/.7,0,1));
  wmBox.style.transform='translate3d('+fl.x*m+'px,'+fl.y*m+'px,0) scale('+lerp(1,fl.s,m)+')';
  var tag=$('.wm-tag',wmBox);tag.style.opacity=1-clamp(p/.2,0,1);
  $('.hero-meta').style.opacity=.75*(1-clamp(p/.15,0,1));$('.scroll-cue').style.opacity=1-clamp(p/.15,0,1);
  var bp=clamp((p-.62)/.3,0,1);hb.style.opacity=bp>0?1:0;hb_w.forEach(function(w,i){w.firstChild.style.transform='translateY('+(112*(1-clamp(bp*2.5-i*.22,0,1)))+'%)'});
  hero.dataset.veil=p>.5?'1':'';
  var landed=p>=.98;navLogo.classList.toggle('show',landed||(sy>wrapH.offsetHeight));wmBox.style.visibility=landed?'hidden':'visible';
  hero.style.pointerEvents=sy>wrapH.offsetHeight?'none':'';
}

/* marquee */
var mq=$$('.mq-t'),mqx=[0,0],vel=0,lastY=sy;
function mqFrame(){
  mq.forEach(function(t,i){var half=t.scrollWidth/2||1;if(!t.dataset.cl){t.innerHTML+=t.innerHTML;t.dataset.cl=1}
    var w=t.scrollWidth/2;mqx[i]+=(calm?0:(i?.6:-.6))+vel*(i?.35:-.35);mqx[i]=((mqx[i]%w)+w)%w;t.style.transform='translate3d('+(i?(-w+mqx[i]):(-mqx[i]))+'px,0,0) skewX('+clamp(-vel*.5,-8,8)+'deg)'});
}

/* statement scrub */
var stmt=$('.stmt'),sline=$('.stmt-line path');
function stmtFrame(){var r=stmt.getBoundingClientRect(),p=clamp(-r.top/(stmt.offsetHeight-vh),0,1);var n=Math.round(clamp(p*1.15,0,1)*sw.length);sw.forEach(function(w,i){w.classList.toggle('on',i<n)});sline.style.strokeDashoffset=1-clamp(p*1.05,0,1)}

/* horizontal collections */
var hs=$('.hs'),track=$('.hs-track'),hbar=$('.hs-bar i');
function hsSize(){var d=Math.max(0,track.scrollWidth-vw);hs.style.height=(d+vh)+'px';hs._d=d}
function hsFrame(){var r=hs.getBoundingClientRect(),p=clamp(-r.top/(hs.offsetHeight-vh),0,1);track.style.transform='translate3d('+(-hs._d*p)+'px,0,0)';hbar.style.transform='scaleX('+p+')';
  $$('.card .ph img',track).forEach(function(im,i){if(im.style.transform&&/scale\(1\.5\)/.test(im.getAttribute('style')))return;im.style.translate=((p*-1+.5)*30*(i%2?1:-1))+'px 0'})}

/* iris + scrub video */
var iris=$('.iris'),sv=$('#scrubV'),caps=$$('.cap'),lis=$$('.iris-list li'),imask=$('.iris-mask'),svReady=false,svT=0,svCur=-1;
if(sv){sv.addEventListener('loadedmetadata',function(){svReady=true});setTimeout(function(){sv.preload='auto'},3500)}
function irisFrame(){var r=iris.getBoundingClientRect(),pin=iris.offsetHeight-vh;
  var enter=clamp(1-r.top/vh,0,1),p=clamp(-r.top/pin,0,1);
  var R=Math.hypot(vw,vh)/2;var open=ease(clamp(enter*1.0,0,1))*0.999;
  var close=clamp((p-.9)/.1,0,1);
  imask.style.setProperty('--r',(R*open*(1-0*close))+'px');
  if(svReady&&sv.duration){var t=clamp((p-.04)/.9,0,1)*(sv.duration-.05);if(Math.abs(t-svCur)>.016){svCur=t;sv.currentTime=t}}
  var tt=svCur<0?0:svCur,B=[0,1.5,3.2,4.4,6.3],ci=0;for(var bi=0;bi<B.length;bi++)if(tt>=B[bi]-.001)ci=bi;caps.forEach(function(c,i){c.classList.toggle('on',i===ci&&enter>.6)});lis.forEach(function(c,i){c.classList.toggle('on',i===ci)})}

/* story chapters */
var chaps=$$('.chap'),sis=$$('.si');
var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var i=+e.target.dataset.i;chaps.forEach(function(c,k){c.classList.toggle('on',k===i)});sis.forEach(function(s,k){s.classList.toggle('on',k===i)})}})},{rootMargin:'-45% 0px -45% 0px'});
chaps.forEach(function(c){cio.observe(c)});

/* parallax tiles */
var tiles=$$('[data-sp]');
function tileFrame(){if(calm){tiles.forEach(function(t){t.style.transform=''});return}tiles.forEach(function(t){var r=t.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)return;t.style.transform='translate3d(0,'+((r.top+r.height/2-vh/2)*parseFloat(t.dataset.sp)*2)+'px,0)'})}

/* thread: three strands braid down the page */
var th=$('.thread'),thb=$('.th-bg'),strands=$$('.thread .st'),thLen=[],thStart=0,thEnd=1;
var SDX=[0,.07,-.06],SF=[[.5,.5],[.28,.74],[.72,.3]];
function buildThread(){
  var H=document.documentElement.scrollHeight;th.setAttribute('width',vw);th.setAttribute('height',H);th.style.height=H+'px';
  var base=[];$$('[data-t]').forEach(function(el){var r=el.getBoundingClientRect();base.push([parseFloat(el.dataset.t)*vw,r.top+sy+r.height*.5])});
  if(base.length<2)return;base.unshift([vw*.7,$('.hero-wrap').offsetHeight+vh*.2]);
  strands.forEach(function(s,k){
    var pts=base.map(function(b,i){return[b[0]+SDX[k]*vw*(i%2?-1:1),b[1]]});
    var d='M'+pts[0][0]+' '+pts[0][1];
    for(var i=1;i<pts.length;i++){var A=pts[i-1],B=pts[i],y1=A[1]+(B[1]-A[1])*SF[k][0],y2=A[1]+(B[1]-A[1])*SF[k][1];d+=' C'+A[0]+' '+y1+' '+B[0]+' '+y2+' '+B[0]+' '+B[1]}
    s.setAttribute('d',d);if(k===0)thb.setAttribute('d',d);thLen[k]=s.getTotalLength();s.style.strokeDasharray=thLen[k];thStart=pts[0][1];thEnd=pts[pts.length-1][1]})}
function threadFrame(){strands.forEach(function(s,k){var p=clamp((sy+vh*(.75-.12*k)-thStart)/(thEnd-thStart),0,1);s.style.strokeDashoffset=thLen[k]*(1-p)})}

/* nav theme */
var darks=[];function measureDark(){darks=$$('[data-dark]').map(function(el){var r=el.getBoundingClientRect();return[r.top+sy,r.bottom+sy]})}
function navFrame(){var y=sy+30,d=false;darks.forEach(function(a){if(y>=a[0]&&y<a[1])d=true});if(hero.dataset.veil&&sy<wrapH.offsetHeight)d=true;$('#nav').classList.toggle('dark',d);$('#nav').classList.toggle('solid',sy>wrapH.offsetHeight-vh*1.1)}

/* tilt (cards) */
if(!coarse)$$('[data-tilt]').forEach(function(c){c.addEventListener('mousemove',function(e){if(calm)return;var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(900px) rotateY('+x*7+'deg) rotateX('+(-y*7)+'deg) translateY(-6px)'});c.addEventListener('mouseleave',function(){c.style.transform=''})});

/* cursor */
var cur=$('.cur'),cx=0,cy=0,tx=0,ty=0;
if(!coarse){addEventListener('mousemove',function(e){tx=e.clientX;ty=e.clientY;cur.classList.add('on')});
  document.addEventListener('mouseover',function(e){var t=e.target.closest&&e.target.closest('[data-cur]');if(t){$('b',cur).textContent=t.dataset.cur;cur.classList.add('big')}else cur.classList.remove('big')})}
/* hair ribbon that follows the cursor */
var tc=$('.trail'),tctx=tc&&tc.getContext('2d'),tpts=[],tdpr=Math.min(2,window.devicePixelRatio||1);
function trailSize(){if(!tc)return;tc.width=Math.round(vw*tdpr);tc.height=Math.round(vh*tdpr)}
function trailFrame(){
  if(!tc||coarse||calm){if(tc&&tpts.length){tctx.clearRect(0,0,tc.width,tc.height);tpts=[]}return}
  if(cur.classList.contains('on')){var l=tpts[0];if(!l||Math.abs(l.x-cx)+Math.abs(l.y-cy)>.6)tpts.unshift({x:cx,y:cy});else if(tpts.length)tpts.pop()}
  if(tpts.length>36)tpts.length=36;
  tctx.setTransform(tdpr,0,0,tdpr,0,0);tctx.clearRect(0,0,vw,vh);
  if(tpts.length<3)return;tctx.lineCap='round';
  var dk=$('#nav').classList.contains('dark');
  for(var i=1;i<tpts.length-1;i++){var a=tpts[i],b=tpts[i+1],t=1-i/tpts.length;
    tctx.strokeStyle=(dk?'rgba(241,185,200,':'rgba(155,28,69,')+(.6*t).toFixed(3)+')';tctx.lineWidth=7*t;
    tctx.beginPath();tctx.moveTo((tpts[i-1].x+a.x)/2,(tpts[i-1].y+a.y)/2);tctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2);tctx.stroke()}}
/* drag scroll for voices */
var vs=$('.vscroll');if(vs&&!coarse){var down=false,sx=0,sl=0;vs.addEventListener('mousedown',function(e){down=true;sx=e.pageX;sl=vs.scrollLeft;vs.classList.add('drag')});addEventListener('mouseup',function(){down=false;vs.classList.remove('drag')});addEventListener('mousemove',function(e){if(down)vs.scrollLeft=sl-(e.pageX-sx)})}

/* newsletter (no backend: wire to your provider) */
var nf=$('.nf');if(nf)nf.addEventListener('submit',function(e){e.preventDefault();var i=$('input',nf),m=$('.nf-msg',nf);if(!/^\S+@\S+\.\S+$/.test(i.value)){m.textContent='Please enter a valid email.';i.focus();return}m.textContent='You\u2019re on the list. (Demo form — connect your email provider.)';i.value=''});
$$('.add').forEach(function(b){b.addEventListener('click',function(){b.textContent='Added (demo)';setTimeout(function(){b.textContent='Quick add'},1600)})});
$$('a[href="#"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault()})});

/* loop videos only when visible */
var lio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting&&!calm)v.play&&v.play().catch(function(){});else v.pause()})});
$$('[data-loop]').forEach(function(v){lio.observe(v)});

/* menu */
var bg=$('.burger'),dr=$('.drawer');
function menu(o){bg.setAttribute('aria-expanded',String(o));dr.classList.toggle('open',o);dr.setAttribute('aria-hidden',String(!o));document.body.classList.toggle('menu',o)}
bg.addEventListener('click',function(){menu(!dr.classList.contains('open'))});

/* page transition: curtain sweep then jump */
var cu=$('.curtain'),busy=false;
function jump(sel){var t=$(sel);if(!t||busy)return;busy=true;menu(false);
  var y=sel==='#top'?0:t.getBoundingClientRect().top+sy;
  if(sel==='#collections'||sel==='#manifesto')y=t.getBoundingClientRect().top+sy;
  var dur=calm?1:520,up=cu.animate([{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:dur,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'});
  up.onfinish=function(){window.scrollTo(0,y);requestAnimationFrame(function(){requestAnimationFrame(function(){var dn=cu.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:dur,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'});dn.onfinish=function(){cu.getAnimations().forEach(function(a){a.cancel()});busy=false}})})}}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-go]');if(!a)return;var h=a.getAttribute('href');if(h&&h[0]==='#'&&h.length>1){e.preventDefault();jump(h)}});

/* main loop */
var ticking=false;
function frame(){
  sy=scrollY;vel=lerp(vel,clamp((sy-lastY),-40,40),.15);lastY=sy;
  heroFrame();stmtFrame();hsFrame();irisFrame();tileFrame();threadFrame();navFrame();mqFrame();
  cx=lerp(cx,tx,.22);cy=lerp(cy,ty,.22);cur.style.transform='translate3d('+cx+'px,'+cy+'px,0)';trailFrame();root.style.setProperty('--v',calm?0:vel.toFixed(2));
  requestAnimationFrame(frame)}
function measure(){vw=innerWidth;vh=innerHeight;trailSize();measureWm();hsSize();buildThread();measureDark()}
var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(measure,150)});
addEventListener('load',function(){setTimeout(measure,100)});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){measure()});
measure();frame();
if(location.hash&&location.hash.length>1)setTimeout(function(){var t=$(location.hash);if(t)scrollTo(0,t.getBoundingClientRect().top+scrollY)},300);
})();
