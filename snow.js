// Falling snow, 1 to 27 December (by the visitor's own clock)
(() => {
  const now = new Date();
  if (!(now.getMonth() === 11 && now.getDate() <= 27)) return;
  if (new URLSearchParams(location.search).has('glitch')) return; // glitch preview: no snow
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas');
  c.id = 'snow'; c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50';
  document.body.appendChild(c);
  const g = c.getContext('2d');
  let W, H, flakes;
  const flake = y => ({ x: Math.random()*W, y, r: 1.2 + Math.random()*2.8, v: 25 + Math.random()*45, p: Math.random()*6.3 });
  function size(){
    const d = Math.min(devicePixelRatio, 2);
    W = innerWidth; H = innerHeight; c.width = W*d; c.height = H*d; g.setTransform(d,0,0,d,0,0);
    flakes = Array.from({ length: Math.min(160, Math.round(W/8)) }, () => flake(Math.random()*H));
  }
  let last = 0;
  function fall(ms){
    const dt = Math.min((ms - last)/1000, .05); last = ms;
    g.clearRect(0,0,W,H);
    // white flakes with a blue edge, so they show on light and dark sections
    g.fillStyle = '#fff'; g.strokeStyle = 'rgba(70,160,220,.7)'; g.lineWidth = 1;
    for (const f of flakes){
      f.y += f.v*dt; f.x += Math.sin(ms/900 + f.p)*.4;
      if (f.y > H + 5) Object.assign(f, flake(-5));
      g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.3); g.fill(); g.stroke();
    }
    requestAnimationFrame(fall);
  }
  addEventListener('resize', size);
  size(); requestAnimationFrame(fall);
})();
