// Share the measured press sequence and the voice track with the guided lesson.
(()=>{
 'use strict';
 document.addEventListener('click',event=>{
  const button=event.target.closest('[data-press]');
  if(!button)return;
  event.preventDefault();
  window.openM1Press(event.isTrusted&&button.dataset.quiet!=='true')
 });
 const url=new URL(location.href);
 if(url.searchParams.get('use')!=='press')return;
 url.searchParams.delete('use');history.replaceState(history.state,'',url);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>window.openM1Press(),{once:true});
 else window.openM1Press()
})();
