
/* ── CURSOR ── */
const dot = document.getElementById('cur-dot'), ring = document.getElementById('cur-ring');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.left = mx + 'px'; dot.style.top = my + 'px'; });
(function loop() { rx += (mx - rx) * .13; ry += (my - ry) * .13; ring.style.left = rx + 'px'; ring.style.top = ry + 'px'; requestAnimationFrame(loop); })();
document.querySelectorAll('a,button,.mission-card,.stat-card').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('hov'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('hov'));
});

/* ── MOBILE MENU ── */
document.getElementById('nav-ham').onclick = () => document.getElementById('mob-menu').classList.add('open');
document.getElementById('mob-close').onclick = () => document.getElementById('mob-menu').classList.remove('open');
document.querySelectorAll('#mob-menu a').forEach(a => a.onclick = () => document.getElementById('mob-menu').classList.remove('open'));

/* ── SCROLL PROGRESS + DEPTH ── */
window.addEventListener('scroll', () => {
    const p = window.scrollY / (document.body.scrollHeight - window.innerHeight);
    document.getElementById('scroll-bar').style.width = (p * 100) + '%';
    document.getElementById('depth-fill').style.height = (p * 100) + '%';
    document.getElementById('depth-val').textContent = Math.round(p * 11000) + 'm';
});

/* ── SCROLL REVEAL ── */
const srObs = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) e.target.classList.add('vis'); }); }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.sr,.stat-card').forEach(el => srObs.observe(el));

/* ── COUNTERS ── */
const cntObs = new IntersectionObserver(es => {
    es.forEach(e => {
        if (!e.isIntersecting || e.target.dataset.done) return;
        e.target.dataset.done = '1';
        const tgt = parseInt(e.target.dataset.target);
        const span = e.target.querySelector('.count');
        const t0 = performance.now();
        (function tick(now) {
            const prog = Math.min((now - t0) / 1800, 1);
            const ease = 1 - Math.pow(1 - prog, 3);
            span.textContent = Math.round(tgt * ease);
            if (prog < 1) requestAnimationFrame(tick);
        })(performance.now());
    });
}, { threshold: .5 });
document.querySelectorAll('.stat-card').forEach(el => cntObs.observe(el));

/* ══ THREE.JS BACKGROUND PARTICLES ══ */
(function () {
    const canvas = document.getElementById('bg-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, .1, 500);
    camera.position.z = 80;

    const N = window.innerWidth < 600 ? 1800 : 3800;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), vel = new Float32Array(N * 3);

    for (let i = 0; i < N; i++) {
        const i3 = i * 3;
        pos[i3] = (Math.random() - .5) * 220;
        pos[i3 + 1] = (Math.random() - .5) * 220;
        pos[i3 + 2] = (Math.random() - .5) * 200 - 20;
        vel[i3] = (Math.random() - .5) * .007;
        vel[i3 + 1] = (Math.random() - .5) * .005 + .002;
        vel[i3 + 2] = (Math.random() - .5) * .003;
        const t = Math.random();
        if (t < .6) { col[i3] = .02; col[i3 + 1] = .18; col[i3 + 2] = .38; }
        else if (t < .85) { col[i3] = .04; col[i3 + 1] = .5; col[i3 + 2] = .65; }
        else { col[i3] = .15; col[i3 + 1] = 1; col[i3 + 2] = .82; }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({ size: 1.1, vertexColors: true, transparent: true, opacity: .5, sizeAttenuation: true, depthWrite: false });
    scene.add(new THREE.Points(geo, mat));

    let tZ = 80, cZ = 80, tRX = 0, cRX = 0, tmx = 0, tmy = 0, cmx = 0, cmy = 0, frame = 0;
    window.addEventListener('scroll', () => {
        const p = window.scrollY / (document.body.scrollHeight - window.innerHeight);
        tZ = 80 - p * 55; tRX = -p * .22;
    });
    document.addEventListener('mousemove', e => { tmx = (e.clientX / window.innerWidth - .5) * 16; tmy = (e.clientY / window.innerHeight - .5) * 10; });
    window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });

    (function animate() {
        requestAnimationFrame(animate); frame++;
        for (let i = 0; i < N; i++) {
            const i3 = i * 3;
            pos[i3] += vel[i3]; pos[i3 + 1] += vel[i3 + 1]; pos[i3 + 2] += vel[i3 + 2] + Math.sin(frame * .008 + i) * .002;
            if (pos[i3 + 1] > 110) pos[i3 + 1] = -110;
            if (pos[i3] > 110) pos[i3] = -110; if (pos[i3] < -110) pos[i3] = 110;
            if (pos[i3 + 2] > 80) pos[i3 + 2] = -120; if (pos[i3 + 2] < -120) pos[i3 + 2] = 80;
        }
        geo.attributes.position.needsUpdate = true;
        cZ += (tZ - cZ) * .04; cRX += (tRX - cRX) * .04; cmx += (tmx - cmx) * .04; cmy += (tmy - cmy) * .04;
        camera.position.z = cZ; camera.position.x = cmx; camera.position.y = -cmy; camera.rotation.x = cRX;
        renderer.render(scene, camera);
    })();
})();

/* ══ FEATURE CANVASES ══ */
function initFC(id, palette, type) {
    const cv = document.getElementById(id);
    if (!cv) return;
    const ctx = cv.getContext('2d');
    let w, h;
    function resize() { w = cv.offsetWidth; h = cv.offsetHeight; cv.width = w; cv.height = h; }
    resize();
    const ro = new ResizeObserver(resize); ro.observe(cv.parentElement);

    const particles = Array.from({ length: 100 }, () => ({
        x: Math.random() * 1.2 - .1, y: Math.random() * 1.2 - .1,
        vx: (Math.random() - .5) * .0006, vy: (Math.random() - .5) * .0004 - .0002,
        size: Math.random() * 2.8 + .4,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: Math.random() * .55 + .15
    }));

    let f = 0;
    (function draw() {
        requestAnimationFrame(draw); f++;
        if (!w || !h) return;
        ctx.clearRect(0, 0, w, h);
        const g = ctx.createLinearGradient(0, 0, w, h);
        if (type === 1) { g.addColorStop(0, '#010d18'); g.addColorStop(.5, '#062040'); g.addColorStop(1, '#0a1a30'); }
        else { g.addColorStop(0, '#021510'); g.addColorStop(.5, '#043020'); g.addColorStop(1, '#031a14'); }
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

        // Grid
        ctx.strokeStyle = 'rgba(77,255,214,0.04)'; ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = 0; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

        // Glow
        const ox = w * (.6 + Math.sin(f * .008) * .1), oy = h * (.4 + Math.cos(f * .006) * .12);
        const gl = ctx.createRadialGradient(ox, oy, 0, ox, oy, Math.min(w, h) * .45);
        gl.addColorStop(0, type === 1 ? 'rgba(77,255,214,0.09)' : 'rgba(80,255,140,0.08)');
        gl.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gl; ctx.fillRect(0, 0, w, h);

        // Particles
        for (const p of particles) {
            p.x += p.vx; p.y += p.vy + Math.sin(f * .012 + p.x * 10) * .0001;
            if (p.y < -.05) p.y = 1.05; if (p.x < -.05) p.x = 1.05; if (p.x > 1.05) p.x = -.05;
            ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color.replace('XX', Math.floor(p.alpha * 255).toString(16).padStart(2, '0'));
            ctx.fill();
        }
        // Scan line
        const sy = (f * .8) % h;
        const sg = ctx.createLinearGradient(0, sy - 6, 0, sy + 6);
        sg.addColorStop(0, 'rgba(77,255,214,0)'); sg.addColorStop(.5, 'rgba(77,255,214,0.05)'); sg.addColorStop(1, 'rgba(77,255,214,0)');
        ctx.fillStyle = sg; ctx.fillRect(0, sy - 6, w, 12);
    })();
}
initFC('fc1', ['rgba(10,127,165,XX)', 'rgba(77,255,214,XX)', 'rgba(6,50,81,XX)', 'rgba(14,74,104,XX)'], 1);
initFC('fc2', ['rgba(10,90,58,XX)', 'rgba(77,255,214,XX)', 'rgba(6,64,32,XX)', 'rgba(26,138,80,XX)'], 2);
