// Parametric surfaces sampled in depth order. Redraw only on resize or input.
(() => {
  const canvas = document.querySelector('#field');
  const context = canvas.getContext('2d');
  if (!context) return;
  const figure = canvas.closest('figure');
  const caption = figure.querySelector('output');
  const names = ['Neural terrain', 'Latent sphere', 'Twisted manifold'];
  let current = 0;

  function render() {
    const w = canvas.clientWidth;
    if (!w) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2) * w / 640;
    canvas.width = Math.round(640 * scale);
    canvas.height = Math.round(440 * scale);
    context.scale(scale, scale);
    const tau = 2 * Math.PI;
    const points = [];
    const peak = (x, z, a, b) => Math.exp(-((x / a) ** 2 + (z / b) ** 2));
    const add = (x, y, depth, radius, opacity, accent) =>
      points.push({x, y, depth, radius, opacity, accent});

    if (current === 0) {
      for (let j = 0; j <= 105; j++) {
        const z = j / 52.5 - 1;
        for (let i = 0; i <= 152; i++) {
          const x = i / 76 - 1;
          const u = x + z * .22;
          const h = 198 * peak(u - .23, z + .24, .37, .5)
                  + 102 * peak(u + .55, z + .08, .32, .44)
                  + 108 * peak(u - .72, z - .48, .42, .4)
                  - 68 * peak(u + .12, z - .51, .49, .34)
                  + 28 * Math.sin(5 * u - 2 * z);
          const px = 320 + 271 * x - 36 * z + 6 * x * z;
          const py = 270 + 85 * z + 18 * x - h;
          const edge = Math.min(1, (1.03 - Math.abs(x)) * 6, (1.05 - Math.abs(z)) * 7);
          const accent = h > 106 + 12 * Math.sin(x * 6) || (z > .15 && h > 70);
          add(px, py, z, 1.13 + .23 * z, edge * (.79 + z * .2), accent);
        }
      }
    } else {
      for (let j = 0; j < 84; j++) {
        const v = tau * j / 84;
        for (let i = 0; i < 156; i++) {
          const u = tau * i / 156;
          const t = v / 2;
          const r = 153 + 22 * Math.sin(4 * u + 6 * t) * Math.sin(t) ** 2 + 17 * Math.cos(7 * t);
          const ring = 146 + 58 * Math.cos(v + 3 * u);
          const x = current === 1 ? r * Math.cos(u) * Math.sin(t) : ring * Math.cos(u);
          const z = current === 1 ? r * Math.sin(u) * Math.sin(t) : ring * Math.sin(u);
          const y = current === 1 ? r * Math.cos(t) : 55 * Math.sin(v + 3 * u) + 50 * Math.cos(2 * u);
          const a = current === 1 ? .6 : -.45;
          const b = y * Math.cos(a) - z * Math.sin(a);
          const d = z * Math.cos(a) + y * Math.sin(a);
          add(320 + .91 * x + .41 * b, 220 + .91 * b - .41 * x, d,
            1.1 + d / 600, .52 + d / 460, current === 1 ? y < -60 : Math.cos(v) > .6);
        }
      }
      points.sort((a, b) => a.depth - b.depth);
    }

    for (const p of points) {
      context.fillStyle = p.accent ? '#ff5016' : '#161718';
      context.globalAlpha = p.opacity;
      context.beginPath();
      context.arc(p.x, p.y, p.radius, 0, tau);
      context.fill();
    }
  }

  figure.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => {
      current = (current + Number(button.value) + names.length) % names.length;
      caption.textContent = 'Fig. 0' + (current + 1) + '  /  ' + names[current];
      render();
    });
  });
  new ResizeObserver(render).observe(canvas);
  figure.querySelector('.controls').hidden = false;
})();
