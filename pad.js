(() => {
  const pad = document.getElementById("pad");
  const msg = document.getElementById("pad-msg");
  if (!pad) return;
  const card = pad.closest(".pad-card");
  const ns = "http://www.w3.org/2000/svg";
  const step = 100, off = 50, hit = 34;
  const dots = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const g = document.createElementNS(ns, "g");
    const ring = document.createElementNS(ns, "circle");
    const dot = document.createElementNS(ns, "circle");
    const x = off + c * step, y = off + r * step;
    ring.setAttribute("class", "ring"); ring.setAttribute("cx", x); ring.setAttribute("cy", y); ring.setAttribute("r", 26);
    dot.setAttribute("class", "dot"); dot.setAttribute("cx", x); dot.setAttribute("cy", y); dot.setAttribute("r", 8);
    g.append(ring, dot); pad.append(g);
    dots.push({ x, y, g });
  }
  const line = document.createElementNS(ns, "polyline");
  pad.prepend(line);
  let path = [], drawing = false, tip = null;

  const point = e => {
    const b = pad.getBoundingClientRect();
    return { x: (e.clientX - b.left) * 400 / b.width, y: (e.clientY - b.top) * 400 / b.height };
  };
  const render = () => {
    const pts = path.map(i => `${dots[i].x},${dots[i].y}`);
    if (drawing && tip) pts.push(`${tip.x},${tip.y}`);
    line.setAttribute("points", pts.join(" "));
  };
  const reset = () => {
    path = []; tip = null;
    dots.forEach(d => d.g.classList.remove("on"));
    pad.classList.remove("bad");
    card.classList.remove("open");
    render();
  };
  const visit = p => {
    dots.forEach((d, i) => {
      if (!path.includes(i) && Math.hypot(d.x - p.x, d.y - p.y) < hit) {
        path.push(i); d.g.classList.add("on");
        if (navigator.vibrate) navigator.vibrate(8);
      }
    });
  };

  pad.addEventListener("pointerdown", e => {
    reset(); drawing = true; msg.textContent = "Keep going.";
    pad.setPointerCapture(e.pointerId);
    const p = point(e); tip = p; visit(p); render();
  });
  pad.addEventListener("pointermove", e => {
    if (!drawing) return;
    const p = point(e); tip = p; visit(p); render();
  });
  const finish = () => {
    if (!drawing) return;
    drawing = false; tip = null; render();
    if (path.length >= 6) {
      card.classList.add("open");
      msg.textContent = "Unlocked. That's the whole login.";
    } else if (path.length > 0) {
      pad.classList.add("bad");
      msg.textContent = `${path.length} dots. Connect at least 6.`;
      setTimeout(reset, 900);
    }
  };
  pad.addEventListener("pointerup", finish);
  pad.addEventListener("pointercancel", finish);
})();
