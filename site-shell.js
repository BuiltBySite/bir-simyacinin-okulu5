/* Bir Simyacının Okulu — kalıcı kabuk
   Sayfalar kalıcı bir kabuğun içindeki çerçevede açılır; fon müziği ve WhatsApp butonu kabukta yaşar,
   böylece sayfalar arasında geçerken müzik susmaz. Kabuk kurulamazsa sayfa kendi başına çalışır. */
(function(){
  var FRAME='bso-frame';
  var WAICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1 2.7 11.5 11.5 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z"/></svg>';
  /* sayfanın kendi WhatsApp butonu (kabuk kurulmadığında) */
  function addWA(){
    var put=function(){
      if(document.getElementById('waf'))return;
      var WA=(window.BSO_WA||'905303683949');
      var st=document.createElement('style');
      st.textContent='#waf{position:fixed;right:18px;bottom:18px;z-index:90;width:60px;height:60px;border-radius:50%;display:grid;place-items:center;background:#25d366;color:#fff;text-decoration:none;box-shadow:0 12px 30px -8px rgba(0,0,0,.6);animation:wafp 2.6s infinite;transition:transform .4s,bottom .7s cubic-bezier(.65,0,.15,1)}#waf:hover{transform:scale(1.08)}#waf svg{width:32px;height:32px}#waf .tip{position:absolute;right:72px;top:50%;transform:translateY(-50%);white-space:nowrap;padding:8px 14px;border-radius:99px;background:rgba(14,9,8,.85);color:#f1e9dc;font:500 13px Manrope,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .3s}#waf:hover .tip{opacity:1}@keyframes wafp{0%{box-shadow:0 12px 30px -8px rgba(0,0,0,.6),0 0 0 0 rgba(37,211,102,.55)}70%{box-shadow:0 12px 30px -8px rgba(0,0,0,.6),0 0 0 16px rgba(37,211,102,0)}100%{box-shadow:0 12px 30px -8px rgba(0,0,0,.6),0 0 0 0 rgba(37,211,102,0)}}@media(max-width:820px){#waf{right:12px;bottom:12px;width:56px;height:56px}body.cta #waf{bottom:84px}}@media (prefers-reduced-motion:reduce){#waf{animation:none}}';
      document.head.appendChild(st);
      var a=document.createElement('a');a.id='waf';a.href='https://wa.me/'+WA+'?text='+encodeURIComponent('Merhaba, Bir Simyacının Okulu hakkında bilgi almak istiyorum.');a.target='_blank';a.rel='noopener';a.setAttribute('aria-label','WhatsApp ile yazın');
      a.innerHTML='<span class="tip">WhatsApp ile yazın</span>'+WAICON;document.body.appendChild(a);
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',put);else put();
  }
  /* Yönetim panelinde düzenlenirken: fon müziği ve WhatsApp butonu kapalı */
  if(/[?&]duzenle=1\b/.test(location.search)&&window.parent!==window){window.__BSO_IN_SHELL=true;window.__BSO_DUZENLEME=true;try{document.write('<style>.bgm,#waf{display:none!important}</style>')}catch(e){}return}
  if(window.name===FRAME){window.__BSO_IN_SHELL=true;document.documentElement.classList.add('in-shell');try{document.write('<style>.bgm{display:none!important}</style>')}catch(e){}return}
  /* Kabuk yalnızca site doğrudan açıldığında kurulur; başka bir sayfanın içinde (ör. önizleme ekranı) gösterilirken
     ya da daha önce çerçeve açılamadıysa sayfa kendi başına çalışır. */
  var embedded=true;try{embedded=window.top!==window}catch(e){}
  var noShell=false;try{noShell=sessionStorage.getItem('bso-noshell')==='1'}catch(e){}
  var bot=/bot|crawl|spider|slurp|bingpreview|lighthouse|pagespeed|facebookexternalhit|whatsapp|telegram|twitterbot|linkedinbot|embedly|headless/i.test(navigator.userAgent||'');
  if(embedded||noShell||bot){addWA();return}
  var WA=(window.BSO_WA||'905303683949');
  try{window.stop()}catch(e){}
  var url=location.href;
  window.__BSO_SHELL=true;
  document.documentElement.innerHTML=
  '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+(document.title||'Bir Simyacının Okulu')+'</title>'+
  '<link rel="icon" href="favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png"><link rel="apple-touch-icon" href="apple-touch-icon.png"><meta name="theme-color" content="#0a0706">'+
  '<link rel="stylesheet" href="fonts.css">'+
  '<style>'+
  'html,body{margin:0;height:100%;background:#0a0706;overflow:hidden;color-scheme:dark}'+
  '#bsoF{position:fixed;inset:0;width:100%;height:100%;border:0;display:block;background:#0a0706}'+
  '.bgm{position:fixed;left:16px;bottom:16px;z-index:5;display:flex;align-items:center;gap:10px;padding:6px 16px 6px 6px;border-radius:99px;background:rgba(14,9,8,.8);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:inset 0 0 0 1px rgba(210,176,106,.22),0 10px 30px -10px rgba(0,0,0,.7);font-family:Manrope,system-ui,sans-serif;opacity:0;transition:opacity .6s,bottom .7s cubic-bezier(.65,0,.15,1)}'+
  '.bgm.show{opacity:1}'+
  '.bgm button{width:44px;height:44px;flex:none;border-radius:50%;border:0;cursor:pointer;display:grid;place-items:center;background:linear-gradient(135deg,#f3dfae,#d2b06a 50%,#a57c3a);color:#170e07}'+
  '.bgm button svg{width:18px;height:18px}.bars{display:flex;align-items:flex-end;gap:2px;height:16px}.bars i{width:3px;height:4px;background:#170e07;border-radius:1px}'+
  '.bgm.on .bars i{animation:eq 1s ease-in-out infinite}.bgm.on .bars i:nth-child(2){animation-delay:.25s}.bgm.on .bars i:nth-child(3){animation-delay:.5s}'+
  '@keyframes eq{0%,100%{height:4px}50%{height:16px}}'+
  '.bgm .lb{font-size:12.5px;color:#a99a86;white-space:nowrap}.bgm .lb b{display:block;font-weight:500;color:#f1e9dc;font-size:13px;line-height:1.2}'+
  '.bgm input{width:96px;accent-color:#d2b06a;height:28px;cursor:pointer}.bgm.novol input{display:none}'+
  '.waf{position:fixed;right:18px;bottom:18px;z-index:5;width:60px;height:60px;border-radius:50%;display:grid;place-items:center;background:#25d366;color:#fff;box-shadow:0 12px 30px -8px rgba(0,0,0,.6),0 0 0 0 rgba(37,211,102,.6);text-decoration:none;animation:pulse 2.6s infinite;transition:transform .4s,bottom .7s cubic-bezier(.65,0,.15,1)}'+
  '.waf:hover{transform:scale(1.08)}.waf svg{width:32px;height:32px}'+
  '.waf .tip{position:absolute;right:72px;top:50%;transform:translateY(-50%);white-space:nowrap;padding:8px 14px;border-radius:99px;background:rgba(14,9,8,.85);color:#f1e9dc;font:500 13px Manrope,sans-serif;opacity:0;pointer-events:none;transition:opacity .3s}.waf:hover .tip{opacity:1}'+
  '@keyframes pulse{0%{box-shadow:0 12px 30px -8px rgba(0,0,0,.6),0 0 0 0 rgba(37,211,102,.55)}70%{box-shadow:0 12px 30px -8px rgba(0,0,0,.6),0 0 0 16px rgba(37,211,102,0)}100%{box-shadow:0 12px 30px -8px rgba(0,0,0,.6),0 0 0 0 rgba(37,211,102,0)}}'+
  'a:focus-visible,button:focus-visible,input:focus-visible{outline:2px solid #f3dfae;outline-offset:3px}'+
  '@media(max-width:820px){.bgm{left:12px;bottom:12px;padding-right:12px}.bgm .lb{display:none}.bgm input{width:80px}.waf{right:12px;bottom:12px;width:56px;height:56px}body.cta .bgm,body.cta .waf{bottom:84px}}'+
  '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}'+
  '</style></head><body>'+
  '<iframe id="bsoF" name="'+FRAME+'" title="Bir Simyacının Okulu" allow="autoplay; fullscreen"></iframe>'+
  '<div class="bgm" id="bgm" role="group" aria-label="Fon müziği"><button id="bgmBtn" aria-pressed="false" aria-label="Fon müziğini aç"><span id="bgmIc"></span></button><span class="lb"><b>Fon müziği</b><span id="bgmSt">Kapalı</span></span><input type="range" id="bgmVol" min="0" max="100" value="40" aria-label="Fon müziği ses düzeyi"><audio id="bgmA" src="media/arka-plan-muzigi.mp3" loop preload="none"></audio></div>'+
  '<a class="waf" id="waf" href="https://wa.me/'+WA+'?text='+encodeURIComponent('Merhaba, Bir Simyacının Okulu hakkında bilgi almak istiyorum.')+'" target="_blank" rel="noopener" aria-label="WhatsApp ile yazın"><span class="tip">WhatsApp ile yazın</span><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1 2.7 11.5 11.5 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z"/></svg></a>'+
  '</body>';

  var $=function(s){return document.getElementById(s)};
  var F=$('bsoF'),A=$('bgmA'),W=$('bgm'),B=$('bgmBtn'),IC=$('bgmIc'),ST=$('bgmSt'),V=$('bgmVol');
  F.src=url;
  /* güvenlik: çerçeve 8 saniyede açılmazsa kabuksuz yeniden yükle */
  var okLoaded=false;
  setTimeout(function(){if(okLoaded)return;try{sessionStorage.setItem('bso-noshell','1')}catch(e){}location.replace(url)},8000);

  /* --- adres ve başlık eşitleme --- */
  var sync=function(){try{var w=F.contentWindow;document.title=w.document.title;if(w.location.href!==location.href)history.replaceState(null,'',w.location.href)}catch(e){}};

  /* --- fon müziği --- */
  var get=function(k){try{return localStorage.getItem(k)}catch(e){return null}},put=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ON='<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>',OFF='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor"/><path d="m16 9 5 6m0-6-5 6" stroke="currentColor" stroke-width="1.8"/></svg>';
  var off=get('bso-bgm')==='off',ducked=false,waiting=false,target=(+(get('bso-bgm-vol')||40))/100;if(!isFinite(target))target=.4;V.value=Math.round(target*100);
  A.volume=.5;if(Math.abs(A.volume-.5)>.01)W.classList.add('novol');
  var ui=function(){var p=!A.paused;W.classList.toggle('on',p);IC.innerHTML=p?ON:OFF;B.setAttribute('aria-pressed',p);B.setAttribute('aria-label',p?'Fon müziğini kapat':'Fon müziğini aç');ST.textContent=p?'Çalıyor':(ducked&&!off?'Duraklatıldı':(waiting&&!off?'Dokununca başlar':'Kapalı'))};
  var others=function(){try{var d=F.contentDocument;return Array.prototype.some.call(d.querySelectorAll('audio,video'),function(m){return !m.paused&&!m.muted})}catch(e){return false}};
  var fade;var play=function(){if(A.preload!=='auto')A.preload='auto';A.volume=0;var pr=A.play();if(!pr)pr=Promise.resolve();return pr.then(function(){waiting=false;if(others()){ducked=true;A.pause();return}clearInterval(fade);fade=setInterval(function(){A.volume=Math.min(target,A.volume+target/30);if(A.volume>=target)clearInterval(fade)},50)})};
  A.addEventListener('play',ui);A.addEventListener('pause',ui);
  var check=function(){if(others()){if(!A.paused){ducked=true;A.pause()}}else if(ducked){ducked=false;if(!off)play().catch(function(){})}ui()};
  B.addEventListener('click',function(){if(A.paused){off=false;put('bso-bgm','on');if(others()){ducked=true;ui();return}play().catch(function(){})}else{off=true;ducked=false;put('bso-bgm','off');A.pause()}});
  V.addEventListener('input',function(){target=V.value/100;clearInterval(fade);A.volume=target;put('bso-bgm-vol',V.value)});
  var first=function(){if(!off&&A.paused&&!others())play().catch(function(){})};

  /* --- çerçeve her sayfa yüklediğinde --- */
  var mo=null;
  F.addEventListener('load',function(){
    try{if(F.contentDocument&&F.contentDocument.body&&F.contentDocument.body.children.length)okLoaded=true}catch(e){}
    sync();
    try{
      var w=F.contentWindow,d=w.document;
      w.addEventListener('hashchange',sync);
      ['play','playing','pause','ended','volumechange'].forEach(function(t){d.addEventListener(t,check,true)});
      ['pointerdown','keydown','touchstart'].forEach(function(t){d.addEventListener(t,first,true)});
      if(mo)mo.disconnect();
      mo=new MutationObserver(function(){document.body.classList.toggle('cta',d.body.classList.contains('cta'))});
      mo.observe(d.body,{attributes:true,attributeFilter:['class']});
      document.body.classList.toggle('cta',d.body.classList.contains('cta'));
    }catch(e){}
    setTimeout(function(){W.classList.add('show')},F.contentWindow&&/index\.html$|\/$/.test(F.contentWindow.location.pathname)?1900:300);
    check();
  });
  ['pointerdown','keydown','touchstart'].forEach(function(t){addEventListener(t,first,true)});
  addEventListener('popstate',function(){});
  ui();
  if(!off)setTimeout(function(){play().catch(function(){waiting=true;ui()})},RM?200:2000);
})();
