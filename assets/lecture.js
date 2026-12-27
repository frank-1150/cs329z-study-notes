(()=>{
 const allowed=['zh','en','bi'],store='cs329z-lang';
 const topmost=()=>{for(const el of document.querySelectorAll('.speech-row,.chapter>h2')){const r=el.getBoundingClientRect();if(r.bottom>90)return[el,r.top]}return null};
 function setLang(value,user=false){
  const v=allowed.includes(value)?value:'zh',anchor=user&&scrollY>200?topmost():null,root=document.documentElement;
  if(anchor)root.style.overflowAnchor='none';
  document.documentElement.dataset.lang=v;document.documentElement.lang=v==='en'?'en':'zh-CN';
  document.querySelectorAll('[data-set-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.setLang===v)));
  if(anchor){const fix=()=>scrollBy({top:anchor[0].getBoundingClientRect().top-anchor[1],behavior:'instant'});fix();requestAnimationFrame(()=>{fix();requestAnimationFrame(()=>{fix();root.style.overflowAnchor=''})})}
  if(user){try{localStorage.setItem(store,v)}catch{}const u=new URL(location.href);if(u.searchParams.has('lang')){u.searchParams.set('lang',v);try{history.replaceState(null,'',u)}catch{}}}
 }
 setLang(document.documentElement.dataset.lang);
 document.querySelectorAll('[data-set-lang]').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.setLang,true)));
 const sidebar=document.querySelector('.sidebar'),toggle=document.querySelector('.nav-toggle');
 toggle.addEventListener('click',()=>toggle.setAttribute('aria-expanded',String(sidebar.classList.toggle('open'))));
 sidebar.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{sidebar.classList.remove('open');toggle.setAttribute('aria-expanded','false')}));
 const dialog=document.querySelector('#image-dialog'),zoomImg=dialog.querySelector('img'),zoomLabel=dialog.querySelector('.zoom-label');
 const imgs=[...document.querySelectorAll('.slide-trigger img')];let cur=-1;
 const show=i=>{if(i<0||i>=imgs.length)return;cur=i;zoomImg.src=imgs[i].src;zoomImg.alt=imgs[i].alt;zoomLabel.textContent=imgs[i].alt;if(!dialog.open)dialog.showModal()};
 imgs.forEach((im,i)=>im.closest('button').addEventListener('click',()=>show(i)));
 dialog.querySelector('button').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 const chapters=[...document.querySelectorAll('.chapter')];
 const active=()=>{let k=-1;chapters.forEach((c,i)=>{if(c.getBoundingClientRect().top<=120)k=i});return k};
 let ticking=false,last=-2;
 const mark=()=>{ticking=false;const k=active();if(k===last)return;last=k;sidebar.querySelectorAll('a.active').forEach(a=>a.classList.remove('active'));if(k<0)return;const a=sidebar.querySelector(`a[href="#s${k+1}"]`);if(a){a.classList.add('active');const r=a.offsetTop-sidebar.clientHeight/2;if(sidebar.clientHeight)sidebar.scrollTo({top:r})}};
 addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(mark)}},{passive:true});mark();
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||/input|textarea|select/i.test(e.target.tagName))return;
  if(dialog.open){if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1);return}
  if(e.key==='j'||e.key==='k'){const c=chapters[active()+(e.key==='j'?1:-1)];if(c)c.scrollIntoView();else if(e.key==='k')scrollTo(0,0)}
  const to=e.key==='ArrowRight'?'.pager .next':e.key==='ArrowLeft'?'.pager .prev':null;if(to){const a=document.querySelector(to);if(a)location.href=a.href}
 });
})();
