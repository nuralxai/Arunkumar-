// Screen-wide glitch bursts whenever the snow (1 to 27 December) is not falling.
// Add ?glitch to a page address to preview it during the snow dates.
(() => {
  const now = new Date();
  const snowing = now.getMonth() === 11 && now.getDate() <= 27;
  if (snowing && !new URLSearchParams(location.search).has('glitch')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const BURST = 450; // milliseconds
  const GAP = 5000;  // clear reading time between bursts
  const style = document.createElement('style');
  style.textContent = `
.glitch{animation:glitch ${BURST}ms steps(3,end) 1}
@keyframes glitch{
  0%{filter:drop-shadow(-6px 0 #00e5ff) drop-shadow(6px 0 #ff2e74);translate:var(--gx) 0}
  40%{filter:drop-shadow(7px 0 #00e5ff) drop-shadow(-7px 0 #ff2e74);translate:calc(var(--gx) * -1) 2px}
  75%{filter:drop-shadow(-4px 0 #00e5ff) drop-shadow(4px 0 #ff2e74);translate:calc(var(--gx) * .5) 0}
  100%{filter:none;translate:0 0}
}
#glitch-screen{position:fixed;inset:0;z-index:55;pointer-events:none;overflow:hidden}
#glitch-screen.on::before{content:"";position:absolute;inset:0;
  background:repeating-linear-gradient(transparent 0 3px,rgba(0,229,255,.07) 3px 4px)}
#glitch-screen i{position:absolute;left:-5%;width:110%;mix-blend-mode:screen;
  -webkit-backdrop-filter:hue-rotate(110deg) saturate(2.5);backdrop-filter:hue-rotate(110deg) saturate(2.5);
  animation:slice ${BURST}ms steps(3,end) both}
@keyframes slice{0%{translate:-4% 0}40%{translate:5% 0}75%{translate:-2% 0}100%{translate:3% 0}}`;
  document.head.appendChild(style);

  const screen = document.createElement('div');
  screen.id = 'glitch-screen';
  screen.setAttribute('aria-hidden', 'true');
  document.body.appendChild(screen);

  const PARTS = 'h1,h2,h3,p,img,canvas:not(#snow),.btn,.chip,.venture,.service,.path li,.tags,.links,.brand,nav b,dl>div,.term,.announce';
  const tints = ['rgba(0,229,255,.16)', 'rgba(255,46,116,.14)', 'rgba(165,108,255,.18)', 'transparent'];
  const pick = a => a[Math.floor(Math.random()*a.length)];

  function glitch(){
    // shake and colour-split everything that is on screen
    screen.classList.add('on');
    const hit = [...document.querySelectorAll(PARTS)].filter(el => {
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight && r.width > 0;
    });
    hit.forEach(el => {
      el.style.setProperty('--gx', (Math.random()*24 - 12).toFixed(0) + 'px');
      el.classList.add('glitch');
    });
    // torn horizontal slices from top to bottom
    for (let k = 0; k < 14; k++){
      const s = document.createElement('i');
      s.style.top = (k*100/14 + Math.random()*5) + '%';
      s.style.height = (4 + Math.random()*34) + 'px';
      s.style.background = pick(tints);
      screen.appendChild(s);
    }
    setTimeout(() => {
      hit.forEach(el => el.classList.remove('glitch'));
      screen.replaceChildren();
      screen.classList.remove('on');
    }, BURST);
  }
  // one burst, then a full gap, only while the page is in view
  (function next(){
    setTimeout(() => { if (!document.hidden) glitch(); next(); }, GAP + BURST);
  })();
})();
