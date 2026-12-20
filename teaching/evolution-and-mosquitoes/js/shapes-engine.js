    function gauss(){
      let u = 1 - Math.random(), v = Math.random();
      return Math.sqrt(-2*Math.log(u)) * Math.cos(2*Math.PI*v);
    }


    // The mosquito, seen from the side and facing left: head (with eye,
    // antennae and the needle-like mouthparts), thorax (carrying the three
    // visible legs and the one visible wing) and abdomen. Every feature the
    // rooms let evolve is one number here, each held inside its own limits, so
    // whatever mutation does the drawing is still recognisably a mosquito.
    // Nothing in this list is "for" anything: the limits are only there so the
    // picture stays readable, not because some value is the right one.
    const SHAPES = {
      mosquito: {
        label: 'mosquito',
        // The drawing is re-centred left-to-right on its own needle-tip-to-
        // abdomen-tip extent, and its widest possible reach (everything at its
        // upper limit) stays inside ±100.
        extent: 200,
        params: {
          headRx:      {min:7,   max:14,  circular:false},
          headRy:      {min:6,   max:13,  circular:false},
          headHue:     {min:0,   max:360, circular:true},
          headLight:   {min:14,  max:68,  circular:false},
          thoraxRx:    {min:13,  max:27,  circular:false},
          thoraxRy:    {min:9,   max:22,  circular:false},
          thoraxHue:   {min:0,   max:360, circular:true},
          thoraxLight: {min:14,  max:68,  circular:false},
          abdRx:       {min:20,  max:46,  circular:false},
          abdRy:       {min:4.5, max:17,  circular:false},
          abdHue:      {min:0,   max:360, circular:true},
          abdLight:    {min:14,  max:68,  circular:false},
          eyeR:        {min:2.5, max:9,   circular:false},
          eyeHue:      {min:0,   max:360, circular:true},
          antLen:      {min:8,   max:44,  circular:false},
          probLen:     {min:8,   max:46,  circular:false},
          legLen:      {min:24,  max:66,  circular:false},
          wingLen:     {min:24,  max:70,  circular:false},
          wingW:       {min:6,   max:24,  circular:false},
        },
        // A plain brown ancestral insect, every length near the middle of its
        // range, so there is room to evolve in either direction.
        ancestor(){
          return {
            headRx: 10, headRy: 9, headHue: 30, headLight: 32,
            thoraxRx: 19, thoraxRy: 14, thoraxHue: 30, thoraxLight: 36,
            abdRx: 32, abdRy: 9.5, abdHue: 30, abdLight: 40,
            eyeR: 5.5, eyeHue: 150,
            antLen: 25, probLen: 27, legLen: 46,
            wingLen: 46, wingW: 14
          };
        },
        draw(ctx, genome){
          const g = genome;
          const fill = (h, l) => `hsl(${h.toFixed(1)}, 50%, ${l.toFixed(1)}%)`;
          const edge = (h, l) => `hsl(${h.toFixed(1)}, 45%, ${Math.max(6, l - 16).toFixed(1)}%)`;
          const headEdge = edge(g.headHue, g.headLight);
          const thoraxEdge = edge(g.thoraxHue, g.thoraxLight);

          // Layout, before centring: the thorax sits at the origin, the head
          // tucked slightly low in front of it, the abdomen trailing behind
          // and drooping a little.
          const th = {x: 0, y: 0, rx: g.thoraxRx, ry: g.thoraxRy, rot: 0};
          const hd = {x: -th.rx - g.headRx * 0.55, y: th.ry * 0.25, rx: g.headRx, ry: g.headRy, rot: 0};
          const tilt = 0.14;
          const ab = {x: th.rx * 0.8 + g.abdRx * Math.cos(tilt), y: th.ry * 0.2 + g.abdRx * Math.sin(tilt),
                      rx: g.abdRx, ry: g.abdRy, rot: tilt};

          // The needle points forward and down from the front of the head.
          const pa = 0.62;
          const pStart = {x: hd.x - hd.rx * 0.85, y: hd.y + hd.ry * 0.35};
          const pEnd = {x: pStart.x - g.probLen * Math.cos(pa), y: pStart.y + g.probLen * Math.sin(pa)};

          // Two antennae, forward and up from the top of the head.
          const aBase = {x: hd.x - hd.rx * 0.35, y: hd.y - hd.ry * 0.75};
          const antAngles = [0.7, 1.05];
          const antTips = antAngles.map(a => ({x: aBase.x - g.antLen * Math.cos(a), y: aBase.y - g.antLen * Math.sin(a)}));

          // One wing, raised up and back from the top of the thorax, so its
          // outline (long or short, broad or narrow) is in plain view.
          const wa = -0.42;
          const wBase = {x: th.rx * 0.1, y: -th.ry * 0.7};
          const wC = {x: wBase.x + g.wingLen / 2 * Math.cos(wa), y: wBase.y + g.wingLen / 2 * Math.sin(wa)};

          // Centre on the real left-to-right extent
          // — the needle, the abdomen and the wing all change length
          // independently, so any of them can be the part that sticks out
          // furthest. The vertical position stays fixed, so a body does not
          // jump up and down just because its legs got longer.
          const left = Math.min(pEnd.x, hd.x - hd.rx, ...antTips.map(t => t.x));
          const right = Math.max(ab.x + ab.rx * Math.cos(tilt), wBase.x + g.wingLen * Math.cos(wa));
          ctx.save(); ctx.translate(-(left + right) / 2, -10);
          ctx.lineJoin = 'round'; ctx.lineCap = 'round';

          function ellipse(e){ ctx.beginPath(); ctx.ellipse(e.x, e.y, e.rx, e.ry, e.rot, 0, Math.PI * 2); }
          function line(a, b){ ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }

          // Legs first, so the body covers where they join it. Three legs
          // seen from one side: front reaching forward, middle down, hind back.
          const legs = [
            {f: -0.5, femur: [-0.86, 0.5], tibia: [-0.32, 0.95], foot: -1},
            {f:  0.05, femur: [-0.2, 0.98], tibia: [ 0.18, 0.98], foot:  1},
            {f:  0.55, femur: [ 0.85, 0.53], tibia: [ 0.42, 0.91], foot:  1},
          ];
          ctx.strokeStyle = thoraxEdge; ctx.lineWidth = 1.7;
          legs.forEach(L => {
            const ax = th.x + L.f * th.rx;
            const ay = th.y + th.ry * Math.sqrt(1 - L.f * L.f) * 0.8;
            const knee = {x: ax + L.femur[0] * g.legLen * 0.42, y: ay + L.femur[1] * g.legLen * 0.42};
            const ankle = {x: knee.x + L.tibia[0] * g.legLen * 0.48, y: knee.y + L.tibia[1] * g.legLen * 0.48};
            const toe = {x: ankle.x + L.foot * g.legLen * 0.12, y: ankle.y + g.legLen * 0.03};
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(knee.x, knee.y);
            ctx.lineTo(ankle.x, ankle.y); ctx.lineTo(toe.x, toe.y); ctx.stroke();
          });

          // Abdomen, with faint bands to read as an insect's segments.
          ellipse(ab);
          ctx.fillStyle = fill(g.abdHue, g.abdLight); ctx.fill();
          ctx.save(); ctx.clip();
          ctx.translate(ab.x, ab.y); ctx.rotate(ab.rot);
          ctx.strokeStyle = edge(g.abdHue, g.abdLight); ctx.lineWidth = 1.1; ctx.globalAlpha = 0.6;
          for (let k = 1; k <= 5; k++) {
            const x = -ab.rx + (k / 6) * 2 * ab.rx;
            ctx.beginPath(); ctx.moveTo(x, -ab.ry); ctx.lineTo(x, ab.ry); ctx.stroke();
          }
          ctx.restore();
          ellipse(ab); ctx.strokeStyle = edge(g.abdHue, g.abdLight); ctx.lineWidth = 1.5; ctx.stroke();

          // The wing, see-through, with a few veins.
          ctx.save();
          ctx.translate(wC.x, wC.y); ctx.rotate(wa);
          ctx.beginPath(); ctx.ellipse(0, 0, g.wingLen / 2, g.wingW / 2, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(205, 218, 226, 0.55)'; ctx.fill();
          ctx.strokeStyle = 'rgba(70, 82, 92, 0.8)'; ctx.lineWidth = 1.1; ctx.stroke();
          ctx.lineWidth = 0.7; ctx.globalAlpha = 0.7;
          const hl = g.wingLen / 2, hw = g.wingW / 2;
          line({x: -hl, y: 0}, {x: hl * 0.92, y: 0});
          line({x: -hl * 0.3, y: 0}, {x: hl * 0.6, y: -hw * 0.75});
          line({x: -hl * 0.3, y: 0}, {x: hl * 0.6, y: hw * 0.75});
          ctx.restore();

          // Thorax over the wing's root, then the head.
          ellipse(th);
          ctx.fillStyle = fill(g.thoraxHue, g.thoraxLight); ctx.fill();
          ctx.strokeStyle = thoraxEdge; ctx.lineWidth = 1.5; ctx.stroke();

          // Needle and antennae start inside the head, so draw them first.
          ctx.strokeStyle = headEdge; ctx.lineWidth = 2;
          line(pStart, pEnd);
          ctx.lineWidth = 1.2;
          antAngles.forEach((a, i) => {
            const tip = antTips[i];
            line(aBase, tip);
            // Short hairs along each antenna, the feathery look a mosquito's
            // antennae have. Their number follows the antenna's length.
            const ux = -Math.cos(a), uy = -Math.sin(a);
            ctx.lineWidth = 0.7;
            for (let d = 5; d < g.antLen - 1; d += 4) {
              const p = {x: aBase.x + ux * d, y: aBase.y + uy * d};
              line({x: p.x - uy * 2.2, y: p.y + ux * 2.2}, {x: p.x + uy * 2.2, y: p.y - ux * 2.2});
            }
            ctx.lineWidth = 1.2;
          });

          ellipse(hd);
          ctx.fillStyle = fill(g.headHue, g.headLight); ctx.fill();
          ctx.strokeStyle = headEdge; ctx.lineWidth = 1.5; ctx.stroke();

          // The eye can grow past the edge of the head: a mosquito's eyes
          // really do take up most of it.
          const eye = {x: hd.x - hd.rx * 0.15, y: hd.y - hd.ry * 0.05};
          ctx.beginPath(); ctx.arc(eye.x, eye.y, g.eyeR, 0, Math.PI * 2);
          ctx.fillStyle = `hsl(${g.eyeHue.toFixed(1)}, 60%, 32%)`; ctx.fill();
          ctx.strokeStyle = 'rgba(20, 18, 16, 0.7)'; ctx.lineWidth = 1; ctx.stroke();
          ctx.beginPath(); ctx.arc(eye.x - g.eyeR * 0.35, eye.y - g.eyeR * 0.35, g.eyeR * 0.25, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'; ctx.fill();
          ctx.restore();
        }
      }
    };

    function freshAncestor(shapeKey){ return SHAPES[shapeKey].ancestor(); }

    // Every trait is nudged by an unbiased random amount and then held inside
    // its own limits, so any set of values still draws a sensible mosquito.
    function mutate(genome, sigmaFrac, shapeKey){
      const params = SHAPES[shapeKey].params;
      const out = {};
      for(const k of Object.keys(params)){
        const p = params[k]; const range = p.max - p.min;
        if(p.circular){
          let nv = genome[k] + gauss()*sigmaFrac*range*0.5;
          out[k] = ((nv - p.min) % range + range) % range + p.min;
        } else {
          const nv = genome[k] + gauss()*sigmaFrac*range;
          out[k] = Math.min(p.max, Math.max(p.min, nv));
        }
      }
      return out;
    }

    function normDist(g1, g2, shapeKey){
      const params = SHAPES[shapeKey].params; const keys = Object.keys(params);
      let sum = 0;
      for(const k of keys){
        const p = params[k]; const range = p.max - p.min; let d;
        if(p.circular){
          let raw = Math.abs(g1[k]-g2[k]) % range; d = Math.min(raw, range-raw) / (range/2);
        } else { d = Math.abs(g1[k]-g2[k]) / range; }
        sum += d*d;
      }
      return Math.sqrt(sum / keys.length);
    }

    function drawGenome(ctx, w, h, genome, shapeKey){
      ctx.clearRect(0,0,w,h); ctx.save(); ctx.translate(w/2, h/2);
      const scale = Math.min(w,h) / (SHAPES[shapeKey].extent || 190); ctx.scale(scale, scale);
      SHAPES[shapeKey].draw(ctx, genome); ctx.restore();
    }
