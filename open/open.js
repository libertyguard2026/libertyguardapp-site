/* Liberty Guard portal links (approved by David, Dec 23 2026): one app, one QR code per portal.
   https://libertyguardapp.com/open/<portal>/ (+ ?link=ABCD-2345 for organizations).
   When the app is in the stores, phones go straight to the right store. Once the app is packaged, Apple Universal
   Links / Android App Links will open the installed app directly from these same addresses.
   Set the store addresses here AND in index.html (STORES) when the app is published. */
(function(){
  var STORES={ios:'',android:''};
  var P={
    personal:{name:'Personal',org:false,choose:'Personal'},
    family:{name:'Family Care',org:false,choose:'Family Care'},
    attorney:{name:'Attorney',org:true},
    firm:{name:'Law Firm',org:true},
    nonprofit:{name:'Nonprofit',org:true},
    agency:{name:'Data Collection Agency',org:true}
  };
  var id=document.body.getAttribute('data-portal'),p=P[id];if(!p)return;
  var code='';try{var c=(new URLSearchParams(location.search).get('link')||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(/^[A-Z0-9]{8}$/.test(c))code=c.slice(0,4)+'-'+c.slice(4)}catch(e){}
  var ua=navigator.userAgent||'',isIOS=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&'ontouchend' in document),isAndroid=/Android/.test(ua);
  var store=isIOS?STORES.ios:isAndroid?STORES.android:'';
  /* Personal and Family Care go straight to the store. Organizations stay to see their app code first. */
  if(store&&!p.org){location.replace(store);return;}
  function $(s){return document.querySelector(s)}
  function t(s,v){var e=$(s);if(e)e.textContent=v}
  document.title='Liberty Guard · '+p.name;
  t('#o-name',p.name);
  if(!p.org){t('#o-step','Download Liberty Guard, then choose '+p.choose+' when you create your account.');}
  else if(code){t('#o-step','Download Liberty Guard, choose Organization when you create your account, and enter your app code.');$('#o-code').hidden=false;t('#o-code b',code);t('#o-note','Use the work email you registered with on the Liberty Guard website. The code works once.');}
  else if(id==='agency'){t('#o-step','Register your agency on the Liberty Guard website first. Your app code is emailed to you when access opens, 6 months after the Liberty Guard app launches.');t('#o-note','Then download Liberty Guard, choose Organization when you create your account, and enter your app code.');}
  else{t('#o-step','Register your organization on the Liberty Guard website first. When you finish, your app code is shown on screen and emailed to you.');t('#o-note','Then download Liberty Guard, choose Organization when you create your account, and enter your app code.');}
  [].forEach.call(document.querySelectorAll('[data-store]'),function(el){var u=STORES[el.getAttribute('data-store')];if(u){var a=document.createElement('a');a.href=u;a.textContent=el.textContent;a.rel='noopener';el.replaceWith(a);}else{el.parentNode.previousElementSibling.textContent=el.getAttribute('data-store')==='ios'?'COMING SOON TO THE':'COMING SOON TO'}});
})();
