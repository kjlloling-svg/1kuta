export const themeConfig={cookie:'kuta-theme',storage:'archive-theme'};
/** Blocking head script: one attribute controls all themes, before the first paint. */
function bootstrap(config){
 const root=document.documentElement,media=matchMedia('(prefers-color-scheme: dark)');
 const valid=value=>value==='dark'||value==='light';
 const stored=()=>{try{return localStorage.getItem(config.storage);}catch{return null;}};
 const choose=()=>{const value=stored();return valid(value)?value:media.matches?'dark':'light';};
 const sync=()=>document.querySelectorAll('button[data-theme-control]:not([disabled])').forEach(button=>button.setAttribute('aria-checked',String(root.dataset.theme==='dark')));
 const apply=theme=>{if(root.dataset.theme!==theme)root.dataset.theme=theme;sync();window.dispatchEvent(new Event('kuta-theme-change'));};
 const persist=theme=>{try{localStorage.setItem(config.storage,theme);}catch{/* Private browsing may disable storage. */}};
 apply(choose());
 requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.add('theme-ready')));
 window.addEventListener('kuta-set-theme',event=>{if(valid(event.detail)){persist(event.detail);apply(event.detail);}});
 window.addEventListener('pageshow',()=>apply(choose()));
 window.addEventListener('storage',event=>{if(event.key===config.storage||event.key===null)apply(choose());});
 media.addEventListener('change',()=>{if(!valid(stored()))apply(choose());});
}
export const themeBootstrapScript='('+bootstrap.toString()+')('+JSON.stringify(themeConfig)+');';
/**
 * Switch themes. With an origin element, the new theme spreads out as a circle from it
 * (View Transitions API); without support, or with reduced motion, it switches at once.
 * @param {'light'|'dark'} theme
 * @param {Element} [origin]
 */
export function changeTheme(theme,origin){
 const root=document.documentElement;
 const apply=()=>window.dispatchEvent(new CustomEvent('kuta-set-theme',{detail:theme}));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!origin||reduced||typeof document.startViewTransition!=='function'||root.dataset.themeSwitching){apply();return;}
 const box=origin.getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2;
 const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
 root.dataset.themeSwitching=theme;
 const transition=document.startViewTransition(apply);
 transition.ready.then(()=>{
  const easing='cubic-bezier(.7,0,.2,1)',duration=720;
  root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${radius}px at ${x}px ${y}px)`]},{duration,easing,pseudoElement:'::view-transition-new(root)'});
  root.animate({filter:theme==='dark'?['brightness(1)','brightness(.55)']:['brightness(1)','brightness(1.12)']},{duration,easing,pseudoElement:'::view-transition-old(root)'});
 }).catch(()=>{});
 transition.finished.finally(()=>{delete root.dataset.themeSwitching;});
}
