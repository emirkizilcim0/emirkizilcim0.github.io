// Each instrument has its own symbol, palette and moving detail.
const instruments = {
  kiroshi: ['#6feaff','#ff69d1',
    '<path d="M-27 -6Q0 -32 27 -6 M-18 4Q0 -14 18 4 M-9 14Q0 5 9 14"/><circle class="beat" cy="23" r="3"/>'],
  gaze: ['#58ffe3','#3db5ff',
    '<path d="M-38 0Q0 -43 38 0Q0 43 -38 0Z"/><g class="look"><circle r="14"/><circle r="5" fill="currentColor"/></g>'],
  chapter: ['#ffbcda','#ff855d',
    '<path d="M0 -15Q-14 -26 -34 -21V20Q-14 16 0 26Q14 16 34 20V-21Q14 -26 0 -15V26"/><path class="page" d="M0 -15L21 -33V7L0 26Z"/>'],
  dspace: ['#a8ff85','#1edfc4',
    '<ellipse cy="-20" rx="29" ry="10"/><path d="M-29 -20V20C-29 34 29 34 29 20V-20M-29 0C-29 14 29 14 29 0"/><path class="scan" d="M-38 0H38"/>'],
  face: ['#8fcaff','#926aff',
    '<path d="M-32 -17V-32H-17M17 -32H32V-17M-32 17V32H-17M17 32H32V17M-15 -10V-6M15 -10V-6M0 -10V5H-4M-11 15Q0 24 11 15"/><path class="scan" d="M-37 0H37"/>'],
  wall: ['#ff8b66','#ff396d',
    '<path d="M0 -35L28 -24V-5Q28 19 0 35Q-28 19 -28 -5V-24Z"/><path class="beat" d="M-18 1H-10L-5 -9L3 11L10 -2H18"/>'],
  eket: ['#ffd272','#ff8661',
    '<path d="M-20 -31H12L26 -17V30H-20ZM12 -30V-16H25M-10 -6H14M-10 5H9M-10 16H2"/><path class="scan" d="M-32 0H34"/>'],
  mentra: ['#e0a6ff','#a37aff',
    '<g class="beat"><path d="M0 23Q-28 4 0 -32Q28 4 0 23ZM0 24Q-35 26 -35 -10Q-18 -9 -12 1M0 24Q35 26 35 -10Q18 -9 12 1"/></g>'],
  bede: ['#64e7ff','#4383ff',
    '<path d="M-31 18V28M-11 7V28M9 12V28M29 -5V28"/><path class="chart" d="M-32 2L-10 -16L6 -8L31 -30M15 -30H31V-14"/>']
};

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const pauseButton = document.querySelector('#pause');
const root = document.documentElement;
let paused;
function setPaused(value) {
  paused = value;
  root.classList.toggle('paused', paused);
  pauseButton.title = paused ? 'Play animations' : 'Pause animations';
  pauseButton.setAttribute('aria-label', pauseButton.title);
  pauseButton.innerHTML = paused ? '▶' : 'Ⅱ';
}
setPaused(motionPreference.matches);
motionPreference.addEventListener('change', e => setPaused(e.matches));
pauseButton.onclick = () => setPaused(!paused);
document.querySelector('.controls').hidden = false;

const art = document.querySelector('.art');
let inView = true;
const visibility = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.target === art) inView = entry.isIntersecting;
    else entry.target.classList.toggle('onscreen', entry.isIntersecting);
  }
});
visibility.observe(art);
for (const card of document.querySelectorAll('article')) {
  const [light, accent, icon] = instruments[card.dataset.art];
  const emblem = document.createElement('div');
  emblem.className = 'emblem';
  emblem.setAttribute('aria-hidden','true');
  card.style.setProperty('--light', light);
  emblem.style.setProperty('--light', light);
  emblem.style.setProperty('--accent', accent);
  emblem.innerHTML = `<div class="horizon"></div>
    <svg viewBox="-180 -100 360 200" stroke="currentColor" stroke-width="4" stroke-linejoin="round">
      <g fill="none">
        <circle class="orbit" r="80" stroke-width="1" stroke-dasharray="95 9 60 2"/>
        <circle class="reverse" r="75" stroke-width="3" stroke-dasharray="1.5 2.7"/>
        <circle class="orbit" r="68" stroke="var(--accent)" stroke-width="7" stroke-dasharray="107 6 66 3 25 7"/>
        <circle class="reverse" r="59" stroke-dasharray="43 5 8 6"/>
        <circle r="51" stroke="var(--accent)" stroke-width="2"/>
        <circle class="orbit" r="46" stroke-width="2" stroke-dasharray="2 4"/>
        <g stroke-linecap="round" stroke-width="3.5">${icon}</g>
      </g>
    </svg>`;
  card.prepend(emblem);
  visibility.observe(card);
}

// Sample a trefoil tube, a sphere and a double helix at matching indices.
// Interpolate in 3D before projecting each point onto the canvas.
const canvas = art.querySelector('canvas');
const ctx = canvas.getContext('2d');
const cycle = document.querySelector('#cycle');
cycle.title = 'Change particle shape';
const names = ['01 / Trefoil','02 / Sphere','03 / Helix'];
const { sin, cos, PI } = Math;
const tau = PI * 2;
const rows = matchMedia('(max-width: 760px)').matches ? 320 : 520;
const cols = 48;
const points = Array.from(names, () => new Float32Array(rows * cols * 3));
for (let i = 0; i < rows; i++) {
  const t = tau * i / rows;
  const r = 2 + cos(3*t);
  const x = r*cos(2*t), y = r*sin(2*t), z = 1.2*sin(3*t);
  const dx = -3*sin(3*t)*cos(2*t)-2*y, dy = -3*sin(3*t)*sin(2*t)+2*x;
  const dz = 3.6*cos(3*t), length = Math.hypot(dx,dy,dz), flat = Math.hypot(dx,dy);
  const nx = dy/flat, ny = -dx/flat;
  for (let j = 0; j < cols; j++) {
    const k = (i*cols+j)*3;
    const u = tau*j/cols, a = u+3*t;
    const b = .76*cos(a), c = .76*sin(a)/length;
    points[0].set([x+nx*b-ny*dz*c,y+ny*b+nx*dz*c,z-flat*c],k);
    const latitude = PI*(j+.5)/cols;
    const rad = 2.93+.15*cos(6*t+latitude*7);
    points[1].set([rad*sin(latitude)*cos(t),rad*sin(latitude)*sin(t),rad*cos(latitude)],k);
    const phase = t*1.7 + (j%2)*PI;
    points[2].set([(t-PI)*1.06,(1.34+.44*cos(u))*cos(phase),(1.34+.44*cos(u))*sin(phase)+.44*sin(u)],k);
  }
}
const current = points[0].slice();
const origin = current.slice();
let shape = 0, mix = 1, time = 0, last = 0, tx = 0, ty = 0, yaw = 0, pitch = 0;
const colors = ['#167ce5','#229fff','#40cfff','#74faff','#879aff','#9566ff','#e572ff'];
function render() {
  const w = canvas.width, h = canvas.height;
  const scale = Math.min(w/8.4,h/7.9);
  const angle = time*.23 - .35;
  const ax = .44 + sin(time*.48)*.31 + pitch, ay = yaw + .43*sin(time*.35);
  const ca = cos(angle), sa = sin(angle), cx = cos(ax), sx = sin(ax), cy = cos(ay), sy = sin(ay);
  ctx.clearRect(0,0,w,h);
  ctx.globalCompositeOperation = 'lighter';
  const blend = mix*mix*(3-2*mix);
  if (mix < 1) {
    for (let i=0;i<current.length;i++) current[i]=origin[i]+(points[shape][i]-origin[i])*blend;
  } else current.set(points[shape]);
  const dot = Math.max(1,scale*.019);
  for (let i=0;i<current.length;i+=3) {
    const x=current[i], y=current[i+1]*cx-current[i+2]*sx, z=current[i+1]*sx+current[i+2]*cx;
    const X=x*cy-z*sy, Z=x*sy+z*cy;
    const px=X*ca-y*sa, py=X*sa+y*ca;
    const s=scale*(1+.034*Z);
    const band = Math.floor(3+px*.66+py*.48+sin(time+i*.00018));
    ctx.fillStyle=colors[Math.max(0,Math.min(6,band))];
    ctx.globalAlpha=.63+Z*.11;
    ctx.fillRect(w*.5+px*s,h*.49+py*s,dot,dot);
  }
}
new ResizeObserver(() => {
  const ratio=Math.min(devicePixelRatio,2);
  canvas.width=Math.round(canvas.clientWidth*ratio);
  canvas.height=Math.round(canvas.clientHeight*ratio);
  render();
}).observe(canvas);
cycle.onclick=()=>{
  origin.set(current);
  shape=(shape+1)%names.length;
  cycle.firstElementChild.textContent=names[shape];
  mix=paused?1:0;
  render();
};
art.onpointermove=e=>{
  const rect=art.getBoundingClientRect();
  tx=(e.clientX-rect.left)/rect.width-.5;
  ty=(e.clientY-rect.top)/rect.height-.5;
};
art.onpointerleave=()=>{tx=ty=0};
function frame(now) {
  requestAnimationFrame(frame);
  if (paused || !inView || dialog.open || now-last < 1000/32) return;
  const dt=Math.min((now-last)/1000,.06);
  time+=dt;
  last=now;
  mix=Math.min(1,mix+dt*1.2);
  yaw+=(tx-yaw)*.095;
  pitch+=(ty-pitch)*.095;
  render();
}
requestAnimationFrame(frame);
