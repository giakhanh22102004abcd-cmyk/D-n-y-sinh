// A compact index on phones. Keep native disclosure controls and keyboard access.
(() => {
 const footer=document.getElementById('m1Directory');
 if(!footer)return;
 const narrow=matchMedia('(max-width:820px)');
 function layout(){
   for(const section of footer.querySelectorAll('details')){
     section.open=!narrow.matches||section.contains(document.activeElement)
   }
 }
 layout();
 if(narrow.addEventListener)narrow.addEventListener('change',layout);
 else narrow.addListener(layout);
 const top=()=>{
   document.querySelector('header .brand')?.focus({preventScroll:true});
   window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 };
 footer.querySelector('[data-directory-top]').addEventListener('click',top);
 footer.addEventListener('click',event=>{
   const anchor=event.target.closest('a[href^="#"]');
   if(anchor&&anchor.hash===location.hash&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
     event.preventDefault();top()
   }
 })
})();
