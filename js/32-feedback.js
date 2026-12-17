'use strict';
/* Anonymous in-app feedback. Sends ONLY category, message, language and
   optional page name to same-origin /api/feedback. No account, email,
   identifier or health record is attached. */
(function () {
  var STR = {
    ar: {open:'عندك تعليق أو اقتراح؟',short:'شاركي رأيك',body:'ساعدينا نحسّن التطبيق. رأيك بيوصل من غير اسم أو إيميل.',title:'شاركي رأيك',warn:'⚠️ ما تكتبيش اسمك أو رقمك أو أي بيانات صحية. النموذج ده للتحسين بس، مش للطوارئ ولا للاستشارة الطبية، ومش هنقدر نرد عليكِ.',cat:'نوع التعليق',cats:{improvement:'اقتراح تحسين',content:'خطأ في المحتوى',technical:'مشكلة تقنية',missing:'موضوع ناقص'},msg:'تعليقك',ph:'اكتبي اقتراحك أو المشكلة اللي شفتيها…',page:'إرفاق اسم الصفحة الحالية (اختياري)',send:'ابعت التعليق',sending:'بيتبعت…',done:'وصلنا تعليقك، شكراً لكِ ♡',fail:'ما اتبعتش. جرّبي تاني بعد شوية.',close:'اقفلي',empty:'اكتبي تعليقك الأول.'},
    en: {open:'Have a comment or suggestion?',short:'Give feedback',body:'Help us improve the app. Your feedback arrives with no name or email.',title:'Give feedback',warn:'⚠️ Do not write your name, phone number or any health details. This form is for improvements only — not emergencies or medical advice — and we cannot reply to you.',cat:'Feedback type',cats:{improvement:'Improvement idea',content:'Content error',technical:'Technical problem',missing:'Missing topic'},msg:'Your feedback',ph:'Write your suggestion or the problem you saw…',page:'Attach current page name (optional)',send:'Send feedback',sending:'Sending…',done:'Your feedback reached us. Thank you ♡',fail:'It did not send. Please try again shortly.',close:'Close',empty:'Please write your feedback first.'}
  };
  function lang(){return (document.documentElement.lang||'').toLowerCase().indexOf('ar')===0?'ar':'en';}
  function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;}
  var style=el('style');
  style.textContent='.wf-fb-btn{font:inherit;font-weight:700;color:#0f766e;background:#fff1ec;border:1px solid #f3c6b8;border-radius:999px;padding:10px 18px;cursor:pointer;min-height:44px;margin-inline-start:8px}'+
  '.wf-fb-card{display:flex;gap:14px;align-items:center;background:linear-gradient(135deg,#fff1ec,#e6f4f1);border:1px solid #f3c6b8;border-radius:20px;padding:16px;margin:18px 0}'+
  '.wf-fb-card b{display:block;font-size:17px;margin-bottom:4px}.wf-fb-card p{margin:0 0 10px;color:#475569;font-size:14px;line-height:1.6}'+
  '.wf-fb-overlay{position:fixed;inset:0;background:rgba(15,40,36,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto}'+
  '.wf-fb-dialog{background:#fff;border-radius:24px;max-width:420px;width:100%;padding:24px 20px;box-shadow:0 24px 60px rgba(0,0,0,.25);color:#0f3d36}'+
  '.wf-fb-dialog h2{margin:0 0 10px;font-size:22px}.wf-fb-warn{background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.7}'+
  '.wf-fb-dialog label{display:block;font-weight:700;margin:14px 0 6px}.wf-fb-dialog select,.wf-fb-dialog textarea{width:100%;box-sizing:border-box;font:inherit;border:1px solid #cbd5e1;border-radius:12px;padding:11px;background:#fff;color:#0f3d36}'+
  '.wf-fb-dialog textarea{min-height:110px;resize:vertical}.wf-fb-check{display:flex!important;gap:8px;align-items:flex-start;font-weight:400!important;font-size:14px;line-height:1.6}'+
  '.wf-fb-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px}'+
  '.wf-fb-primary{font:inherit;font-weight:800;color:#fff;background:#c93a2a;border:0;border-radius:999px;padding:12px 22px;cursor:pointer;min-height:48px}'+
  '.wf-fb-ghost{font:inherit;font-weight:700;color:#0f766e;background:#fff;border:1px solid #bfe3db;border-radius:999px;padding:12px 20px;cursor:pointer;min-height:48px}'+
  '.wf-fb-status{min-height:24px;text-align:center;font-weight:700;margin-top:12px}.wf-fb-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;opacity:0}';
  document.head.appendChild(style);
  function openDialog(){
    var s=STR[lang()],opened=Date.now();
    var overlay=el('div','wf-fb-overlay');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label',s.title);
    var box=el('div','wf-fb-dialog');box.appendChild(el('h2','',s.title));box.appendChild(el('p','wf-fb-warn',s.warn));
    var form=el('form');
    form.appendChild(el('label','',s.cat));
    var select=el('select');select.name='category';
    Object.keys(s.cats).forEach(function(k){var o=el('option','',s.cats[k]);o.value=k;select.appendChild(o);});
    form.appendChild(select);
    form.appendChild(el('label','',s.msg));
    var area=el('textarea');area.name='message';area.maxLength=1000;area.placeholder=s.ph;area.required=true;form.appendChild(area);
    var checkLabel=el('label','wf-fb-check');var check=el('input');check.type='checkbox';check.name='includePage';checkLabel.appendChild(check);checkLabel.appendChild(document.createTextNode(s.page));form.appendChild(checkLabel);
    var hp=el('input','wf-fb-hp');hp.name='website';hp.tabIndex=-1;hp.autocomplete='off';hp.setAttribute('aria-hidden','true');form.appendChild(hp);
    var status=el('div','wf-fb-status');status.setAttribute('role','status');
    var actions=el('div','wf-fb-actions');
    var send=el('button','wf-fb-primary',s.send);send.type='submit';
    var closeBtn=el('button','wf-fb-ghost',s.close);closeBtn.type='button';
    function close(){overlay.remove();document.removeEventListener('keydown',onKey);}
    function onKey(e){if(e.key==='Escape')close();}
    closeBtn.addEventListener('click',close);
    overlay.addEventListener('click',function(e){if(e.target===overlay)close();});
    document.addEventListener('keydown',onKey);
    actions.appendChild(send);actions.appendChild(closeBtn);form.appendChild(actions);form.appendChild(status);
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var message=area.value.trim();
      if(!message){status.textContent=s.empty;return;}
      send.disabled=true;send.textContent=s.sending;status.textContent='';
      fetch('/api/feedback',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({category:select.value,message:message,lang:lang(),page:check.checked?location.pathname:'',website:hp.value,elapsed:Date.now()-opened})})
      .then(function(r){if(!r.ok)throw new Error('send');status.textContent=s.done;area.value='';send.textContent=s.send;send.disabled=false;setTimeout(close,1600);})
      .catch(function(){status.textContent=s.fail;send.textContent=s.send;send.disabled=false;});
    });
    box.appendChild(form);overlay.appendChild(box);document.body.appendChild(overlay);select.focus();
  }
  function addFooter(){
    var footer=document.querySelector('footer');if(!footer||footer.querySelector('.wf-fb-btn'))return;
    var btn=el('button','wf-fb-btn','✎ '+STR[lang()].short);btn.type='button';btn.addEventListener('click',openDialog);footer.appendChild(btn);
  }
  function addHome(){
    var app=document.getElementById('app');if(!app||app.querySelector('.wf-fb-card'))return;
    var anchor=app.querySelector('.wf-share-card')||app.querySelector('.today-card,[class*="today"],.cards');if(!anchor)return;
    var s=STR[lang()],card=el('section','wf-fb-card'),text=el('div');
    text.appendChild(el('b','',s.open));text.appendChild(el('p','',s.body));
    var btn=el('button','wf-fb-btn',s.short);btn.type='button';btn.addEventListener('click',openDialog);text.appendChild(btn);
    card.appendChild(text);anchor.insertAdjacentElement('afterend',card);
  }
  function refresh(){addFooter();addHome();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh);else refresh();
  new MutationObserver(refresh).observe(document.documentElement,{childList:true,subtree:true});
  window.__wfOpenFeedback=openDialog;
})();
