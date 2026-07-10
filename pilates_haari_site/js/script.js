(function(){
  var home=document.getElementById('page-home');
  var about=document.getElementById('about-page');
  var schedule=document.getElementById('schedule-page');
  var pricing=document.getElementById('pricing-page');
  var header=document.querySelector('.site-header');
  function setActive(route){
    document.querySelectorAll('.nav-link[aria-current]').forEach(function(a){a.removeAttribute('aria-current');});
    var activeHref=route==='about'?'#about-page':route==='schedule'?'#schedule-page':route==='pricing'?'#pricing-page':'#home';
    document.querySelectorAll('.nav-link[href="'+activeHref+'"]').forEach(function(a){a.setAttribute('aria-current','page');});
  }
  function show(route, target){
    if(!home||!about||!schedule||!pricing){return;}
    var isAbout=route==='about';
    var isSchedule=route==='schedule';
    var isPricing=route==='pricing';
    home.hidden=isAbout||isSchedule||isPricing;
    about.hidden=!isAbout;
    schedule.hidden=!isSchedule;
    pricing.hidden=!isPricing;
    document.body.classList.toggle('is-about-page',isAbout);
    document.body.classList.toggle('is-schedule-page',isSchedule);
    document.body.classList.toggle('is-pricing-page',isPricing);
    setActive(isAbout?'about':isSchedule?'schedule':isPricing?'pricing':'home');
    if(header){header.classList.remove('header-hidden');}
    window.requestAnimationFrame(function(){
      if(target&&target!=='home'){
        var el=document.getElementById(target);
        if(el){el.scrollIntoView({block:'start'});return;}
      }
      window.scrollTo({top:0,left:0});
    });
  }
  function routeFromHash(){
    var hash=(window.location.hash||'#home').replace('#','');
    if(hash==='about-page'){show('about');return;}
    if(hash==='schedule-page'){show('schedule');return;}
    if(hash==='pricing-page'){show('pricing');return;}
    if(hash==='contact'){show('home','contact');return;}
    show('home',hash||'home');
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a){return;}
    var href=a.getAttribute('href');
    if(href==='#about-page'||href==='#schedule-page'||href==='#pricing-page'||href==='#home'||href==='#contact'){
      e.preventDefault();
      if(window.location.hash!==href){window.location.hash=href;}else{routeFromHash();}
    }
  });
  window.addEventListener('hashchange',routeFromHash);
  routeFromHash();
})();

(function(){
  var carousel=document.querySelector('[data-schedule-carousel]');
  if(!carousel){return;}
  var board=carousel.querySelector('.schedule-board');
  var days=[].slice.call(carousel.querySelectorAll('.schedule-day'));
  var prev=carousel.querySelector('[data-schedule-prev]');
  var next=carousel.querySelector('[data-schedule-next]');
  var current=carousel.querySelector('[data-schedule-current]');
  var total=carousel.querySelector('[data-schedule-total]');
  var tabsWrap=carousel.querySelector('[data-schedule-tabs]');
  if(!board||!days.length){return;}

  var active=0;
  var shortDays=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'];
  var tabs=[];
  days.forEach(function(day){day.classList.add('in')});
  function pad(n){return String(n).padStart(2,'0')}
  function syncBoardHeight(){
    if(!carousel.offsetWidth){return;}
    var wasReady=carousel.classList.contains('is-ready');
    if(wasReady){carousel.classList.remove('is-ready');}
    var max=0;
    days.forEach(function(day){
      var prevDisplay=day.style.display;
      var prevPosition=day.style.position;
      var prevVisibility=day.style.visibility;
      var prevWidth=day.style.width;
      day.style.display='block';
      day.style.position='absolute';
      day.style.visibility='hidden';
      day.style.width='100%';
      max=Math.max(max,day.offsetHeight);
      day.style.display=prevDisplay;
      day.style.position=prevPosition;
      day.style.visibility=prevVisibility;
      day.style.width=prevWidth;
    });
    if(wasReady){carousel.classList.add('is-ready');}
    if(max){board.style.minHeight=max+'px';}
  }
  function showDay(index, focusTab){
    syncBoardHeight();
    active=(index+days.length)%days.length;
    days.forEach(function(day,i){
      var on=i===active;
      day.classList.toggle('is-active',on);
      day.setAttribute('aria-hidden',on?'false':'true');
      day.classList.remove('is-entering');
      if(on){
        window.requestAnimationFrame(function(){day.classList.add('is-entering')});
      }
    });
    tabs.forEach(function(tab,i){
      var on=i===active;
      tab.classList.toggle('is-active',on);
      tab.setAttribute('aria-selected',on?'true':'false');
      tab.tabIndex=on?0:-1;
    });
    if(current){current.textContent=pad(active+1)}
    if(total){total.textContent=pad(days.length)}
    if(focusTab&&tabs[active]){tabs[active].focus()}
  }

  if(tabsWrap){
    tabsWrap.setAttribute('role','tablist');
    days.forEach(function(day,i){
      var title=day.querySelector('.schedule-day__head h2');
      var tab=document.createElement('button');
      tab.type='button';
      tab.className='schedule-day-tab';
      tab.textContent=shortDays[i]||String(i+1);
      tab.setAttribute('role','tab');
      tab.setAttribute('aria-label',title?title.textContent:tab.textContent);
      tab.addEventListener('click',function(){showDay(i)});
      tabsWrap.appendChild(tab);
      tabs.push(tab);
    });
  }

  prev&&prev.addEventListener('click',function(){showDay(active-1)});
  next&&next.addEventListener('click',function(){showDay(active+1)});
  carousel.addEventListener('keydown',function(e){
    if(e.key==='ArrowLeft'){e.preventDefault();showDay(active+1,true)}
    if(e.key==='ArrowRight'){e.preventDefault();showDay(active-1,true)}
  });

  var startX=null;
  board.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse'&&e.button!==0){return;}
    startX=e.clientX;
  },{passive:true});
  board.addEventListener('pointerup',function(e){
    if(startX===null){return;}
    var delta=e.clientX-startX;
    startX=null;
    if(Math.abs(delta)<44){return;}
    showDay(delta<0?active+1:active-1);
  },{passive:true});
  board.addEventListener('pointercancel',function(){startX=null},{passive:true});

  carousel.classList.add('is-ready');
  window.addEventListener('load',function(){window.requestAnimationFrame(syncBoardHeight)});
  window.addEventListener('resize',function(){window.requestAnimationFrame(syncBoardHeight)});
  window.addEventListener('hashchange',function(){window.requestAnimationFrame(syncBoardHeight)});
  showDay(0);
})();

(function(){
  var body=document.body;
  var openBtn=document.querySelector('[data-menu-open]');
  var overlay=document.getElementById('nav-overlay');
  var closeBtn=document.querySelector('[data-menu-close]');
  var header=document.querySelector('.site-header');
  var lastScrollY=window.pageYOffset||document.documentElement.scrollTop||0;
  var ticking=false;
  function updateHeaderOnScroll(){
    if(!header){return;}
    var currentY=window.pageYOffset||document.documentElement.scrollTop||0;
    var menuOpen=overlay&&overlay.classList.contains('open');
    if(menuOpen||currentY<24){
      header.classList.remove('header-hidden');
    }else if(currentY>lastScrollY+8){
      header.classList.add('header-hidden');
    }else if(currentY<lastScrollY-8){
      header.classList.remove('header-hidden');
    }
    lastScrollY=Math.max(currentY,0);
    ticking=false;
  }
  window.addEventListener('scroll',function(){
    if(!ticking){
      window.requestAnimationFrame(updateHeaderOnScroll);
      ticking=true;
    }
  },{passive:true});
  function setMenu(open){
    if(!overlay)return;
    overlay.classList.toggle('open',open);
    if(header){header.classList.remove('header-hidden');}
    overlay.setAttribute('aria-hidden',open?'false':'true');
    body.style.overflow=open?'hidden':'';
    if(open){var f=overlay.querySelector('a,button');f&&f.focus();}
    else{
      if(document.activeElement&&typeof document.activeElement.blur==='function'){document.activeElement.blur();}
      openBtn&&openBtn.blur();
    }
  }
  openBtn&&openBtn.addEventListener('click',function(){openBtn.blur();setMenu(true)});
  closeBtn&&closeBtn.addEventListener('click',function(){closeBtn.blur();setMenu(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
  overlay&&overlay.querySelectorAll('.nav-link').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});

  // Scroll reveal
  var io;
  if('IntersectionObserver' in window){
    io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.14,rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});
  }else{document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in')});}

  // Team carousel — desktop loop preserved, mobile/touch made stable
  var track=document.querySelector('.team__track');
  if(track){
    var teamImages=[].slice.call(track.querySelectorAll('.member__photo img'));
    var imagesReady=false;
    var imageWarmupTimer=setTimeout(function(){imagesReady=true;},1400);
    var imagesReadyPromise=Promise.all(teamImages.map(function(img){
      img.loading='eager';
      if('fetchPriority' in img){img.fetchPriority='high';}
      if(img.complete&&img.naturalWidth){return Promise.resolve();}
      if(img.decode){return img.decode().catch(function(){});}
      return new Promise(function(resolve){
        img.addEventListener('load',resolve,{once:true});
        img.addEventListener('error',resolve,{once:true});
      });
    })).then(function(){clearTimeout(imageWarmupTimer);imagesReady=true;});
    var reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var mobileLayout=window.matchMedia?window.matchMedia('(max-width: 719px)'):null;
    var coarsePointer=window.matchMedia?window.matchMedia('(pointer: coarse)'):null;
    var noHover=window.matchMedia?window.matchMedia('(hover: none)'):null;
    var timer=null,resumeTimer=null,settleTimer=null,dragging=false,dragStartX=0,dragStartLeft=0;
    var step=0,setW=0,originalCount=0,wrapScheduled=false,resizeT=null;

    function useSafeMobileMode(){
      var narrow=!!(mobileLayout&&mobileLayout.matches);
      var touchOnly=!!(coarsePointer&&coarsePointer.matches&&noHover&&noHover.matches);
      return narrow||touchOnly;
    }
    function canAutoplay(){
      return !reduceMotion&&!document.hidden;
    }
    function measure(){
      var card=track.querySelector('.member');
      var cs=getComputedStyle(track);
      var gap=parseFloat(cs.columnGap||cs.gap)||0;
      var visibleCards=track.querySelectorAll('.member:not([aria-hidden="true"])').length;
      originalCount=visibleCards||4;
      step=card?card.getBoundingClientRect().width+gap:0;
      setW=step*originalCount;
    }
    function setInstantScroll(left){
      var oldBehavior=track.style.scrollBehavior;
      track.style.scrollBehavior='auto';
      track.scrollLeft=left;
      track.style.scrollBehavior=oldBehavior;
    }
    function shiftBy(d){
      setInstantScroll(track.scrollLeft+d);
      if(dragging){dragStartLeft+=d;}
    }
	    function wrap(){
	      wrapScheduled=false;
	      if(!step)return;
	      var sl=track.scrollLeft;
	      if(sl>setW*2+step*.5){shiftBy(-setW);}
	      else if(sl<setW-step*.5){shiftBy(setW);}
	    }
    function onScroll(){
      if(!wrapScheduled){wrapScheduled=true;requestAnimationFrame(wrap);}
    }
	    function advance(){
	      if(!step||!canAutoplay())return;
	      var i=Math.round(track.scrollLeft/step);
	      if(i>=originalCount*2){
	        setInstantScroll(track.scrollLeft-setW);
	        i-=originalCount;
	      }else if(i<originalCount){
	        setInstantScroll(track.scrollLeft+setW);
	        i+=originalCount;
	      }
	      var next=(i+1)*step;
	      clearTimeout(settleTimer);
	      track.scrollTo({left:next,behavior:'smooth'});
	      if(next>=setW*2){
	        settleTimer=setTimeout(function(){setInstantScroll(setW);},950);
	      }
	    }
	    function play(){
	      if(!imagesReady){imagesReadyPromise.then(function(){if(!dragging){play();}});return;}
	      if(dragging||!canAutoplay()||timer)return;
	      track.classList.add('is-autoplaying');
	      timer=setInterval(advance,useSafeMobileMode()?1700:2200);
	    }
	    function stop(){
	      if(timer){clearInterval(timer);timer=null;}
	      track.classList.remove('is-autoplaying');
	      if(!dragging){track.style.scrollSnapType='';}
	      clearTimeout(settleTimer);
	      clearTimeout(resumeTimer);
	    }
    function resumeSoon(){
	      clearTimeout(resumeTimer);
	      if(!canAutoplay())return;
	      resumeTimer=setTimeout(play,1000);
	    }
    function syncMode(){
      measure();
      stop();
      wrapScheduled=false;
      dragging=false;
      track.style.scrollSnapType='';
      track.style.cursor='';
      track.classList.toggle('is-mobile-carousel',useSafeMobileMode());
      track.classList.toggle('is-desktop-carousel',!useSafeMobileMode());
      if(step){
        setInstantScroll(setW);
      }
      play();
    }

    track.addEventListener('scroll',onScroll,{passive:true});
    track.addEventListener('touchstart',function(){stop();},{passive:true});
    track.addEventListener('touchend',resumeSoon,{passive:true});
    track.addEventListener('touchcancel',resumeSoon,{passive:true});
    track.addEventListener('wheel',function(){stop();resumeSoon();},{passive:true});
    track.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')stop();});
    track.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){if(dragging)return;resumeSoon();}});
    track.addEventListener('pointerdown',function(e){
      if(e.pointerType!=='mouse')return;
      dragging=true;dragStartX=e.clientX;dragStartLeft=track.scrollLeft;
      track.style.scrollSnapType='none';
      track.style.cursor='grabbing';
      if(track.setPointerCapture){track.setPointerCapture(e.pointerId);}
      e.preventDefault();
      stop();
    });
    track.addEventListener('pointermove',function(e){
      if(!dragging)return;
      track.scrollLeft=dragStartLeft-(e.clientX-dragStartX);
    });
    function endDrag(){
      if(!dragging)return;
      dragging=false;
      track.style.scrollSnapType='';
      track.style.cursor='';
      if(step){
        track.scrollTo({left:Math.round(track.scrollLeft/step)*step,behavior:'smooth'});
      }
      resumeSoon();
    }
    track.addEventListener('pointerup',endDrag);
    track.addEventListener('pointercancel',endDrag);
    window.addEventListener('resize',function(){
      clearTimeout(resizeT);
      resizeT=setTimeout(syncMode,180);
    },{passive:true});
    window.addEventListener('load',function(){setTimeout(syncMode,120);});
    document.addEventListener('visibilitychange',function(){document.hidden?stop():resumeSoon();});
    if(mobileLayout&&mobileLayout.addEventListener){mobileLayout.addEventListener('change',syncMode);}
    if(coarsePointer&&coarsePointer.addEventListener){coarsePointer.addEventListener('change',syncMode);}
    if(noHover&&noHover.addEventListener){noHover.addEventListener('change',syncMode);}
    syncMode();
  }

  // Footer booking link: keep the contact jump from landing too low under the fixed header
  var footerBookingLink=document.querySelector('.site-footer .footer-nav a[href="#contact"]');
  if(footerBookingLink){
    footerBookingLink.addEventListener('click',function(e){
      var target=document.getElementById('contact');
      if(!target)return;
      e.preventDefault();
      e.stopPropagation();
      var headerH=header?header.getBoundingClientRect().height:0;
      var rect=target.getBoundingClientRect();
      var visibleH=Math.max(window.innerHeight-headerH,0);
      var top=rect.top+window.pageYOffset-headerH+((rect.height-visibleH)/2);
      window.scrollTo({top:Math.max(top,0),behavior:'smooth'});
      if(history&&history.pushState){history.pushState(null,'','#contact');}
    });
  }

  // Contact forms (front-end only)
  document.querySelectorAll('#contact-form,[data-contact-form]').forEach(function(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var ok=form.querySelector('.form-ok')||document.getElementById('form-ok');
      var fields=['name','phone','msg'];
      var hasEmpty=fields.some(function(name){
        var field=form.querySelector('[name="'+name+'"]');
        return !field || !String(field.value).trim();
      });
      if(ok){
        ok.classList.add('show');
        ok.classList.toggle('error',hasEmpty);
        ok.textContent=hasEmpty?'אחד מהפרטים ריק':'תודה! פנייתכם נשלחה.';
      }
      if(hasEmpty){return;}
      form.reset();
    });
  });
})();
