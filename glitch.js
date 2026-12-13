// Small glitches on headings whenever the snow (1 to 27 December) is not falling.
// Add ?glitch to a page address to preview it during the snow dates.
(() => {
  const now = new Date();
  const snowing = now.getMonth() === 11 && now.getDate() <= 27;
  if (snowing && !new URLSearchParams(location.search).has('glitch')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const style = document.createElement('style');
  style.textContent = `
.glitch{animation:glitch .28s steps(2,end) 1}
@keyframes glitch{
  0%{filter:drop-shadow(-3px 0 #00e5ff) drop-shadow(3px 0 #ff2e74);translate:-2px 0}
  35%{filter:drop-shadow(3px 0 #00e5ff) drop-shadow(-3px 0 #ff2e74);translate:3px 0;clip-path:inset(12% -10px 38% -10px)}
  70%{filter:drop-shadow(-2px 0 #00e5ff) drop-shadow(2px 0 #ff2e74);translate:-1px 0;clip-path:inset(55% -10px 6% -10px)}
  100%{filter:none;translate:0 0}
}
.glitch-line{position:fixed;left:0;right:0;height:2px;z-index:50;pointer-events:none;opacity:.35;
  background:linear-gradient(90deg,transparent,#00e5ff 30%,#a56cff 70%,transparent)}`;
  document.head.appendChild(style);

  function glitch(){
    const seen = [...document.querySelectorAll('h1, h2, .brand, nav b')].filter(el => {
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight;
    });
    const el = seen[Math.floor(Math.random()*seen.length)];
    if (el){
      el.classList.add('glitch');
      setTimeout(() => el.classList.remove('glitch'), 300);
    }
    const line = document.createElement('div');
    line.className = 'glitch-line';
    line.setAttribute('aria-hidden', 'true');
    line.style.top = Math.random()*100 + '%';
    document.body.appendChild(line);
    setTimeout(() => line.remove(), 140);
  }
  // every 2.5 to 5.5 seconds, only while the page is in view
  (function next(){
    setTimeout(() => { if (!document.hidden) glitch(); next(); }, 2500 + Math.random()*3000);
  })();
})();
