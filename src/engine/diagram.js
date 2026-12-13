(function (global) {
  'use strict';

  const SD = (global.SD = global.SD || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const COLOR_MAP = {
    yellow: { top: 'var(--iso-yellow-top)', left: 'var(--iso-yellow-left)', right: 'var(--iso-yellow-right)' },
    blue: { top: 'var(--iso-blue-top)', left: 'var(--iso-blue-left)', right: 'var(--iso-blue-right)' },
    purple: { top: 'var(--iso-purple-top)', left: 'var(--iso-purple-left)', right: 'var(--iso-purple-right)' },
    orange: { top: 'var(--iso-orange-top)', left: 'var(--iso-orange-left)', right: 'var(--iso-orange-right)' },
    green: { top: 'var(--iso-green-top)', left: 'var(--iso-green-left)', right: 'var(--iso-green-right)' },
    red: { top: 'var(--iso-red-top)', left: 'var(--iso-red-left)', right: 'var(--iso-red-right)' },
    teal: { top: 'var(--iso-teal-top)', left: 'var(--iso-teal-left)', right: 'var(--iso-teal-right)' },
  };

  const PACKET_STYLE = {
    request: { fill: '#f28c45', stroke: 'var(--wire)', r: 4.5, hollow: false },
    response: { fill: '#5cb85c', stroke: 'var(--wire)', r: 4.5, hollow: false },
    handshake: { fill: 'var(--sheet)', stroke: '#3c9a45', r: 4.3, hollow: true },
    slow: { fill: '#eab308', stroke: 'var(--wire)', r: 4.8, hollow: false },
    cache: { fill: '#7b5cd6', stroke: 'var(--wire)', r: 4.5, hollow: false },
    event: { fill: '#2aa198', stroke: 'var(--wire)', r: 4.5, hollow: false },
  };

  function el(tag, attrs, children) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) {
          node.setAttribute(k, String(v));
        }
      }
    }
    if (children) {
      for (const ch of children) {
        if (typeof ch === 'string') {
          node.appendChild(document.createTextNode(ch));
        } else if (ch) {
          node.appendChild(ch);
        }
      }
    }
    return node;
  }

  function renderIcon(iconName, cx, cy) {
    const g = el('g', {
      transform: `translate(${cx}, ${cy})`,
      stroke: 'var(--wire)',
      'stroke-width': '1.6',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      fill: 'none',
    });

    switch (iconName) {
      case 'globe':
        g.appendChild(el('circle', { cx: 0, cy: 0, r: 9 }));
        g.appendChild(el('ellipse', { cx: 0, cy: 0, rx: 4.2, ry: 9 }));
        g.appendChild(el('line', { x1: -8.5, y1: 0, x2: 8.5, y2: 0 }));
        break;
      case 'server':
        g.appendChild(el('rect', { x: -8, y: -7, width: 16, height: 6, rx: 1.3, fill: 'var(--sheet)' }));
        g.appendChild(el('rect', { x: -8, y: 1, width: 16, height: 6, rx: 1.3, fill: 'var(--sheet)' }));
        g.appendChild(el('circle', { cx: -4.8, cy: -4, r: 0.9, fill: 'var(--wire)' }));
        g.appendChild(el('circle', { cx: -4.8, cy: 4, r: 0.9, fill: 'var(--wire)' }));
        g.appendChild(el('line', { x1: -1.5, y1: -4, x2: 5, y2: -4 }));
        g.appendChild(el('line', { x1: -1.5, y1: 4, x2: 5, y2: 4 }));
        break;
      case 'db':
        g.appendChild(el('ellipse', { cx: 0, cy: -5, rx: 7.5, ry: 3.2, fill: 'var(--sheet)' }));
        g.appendChild(el('path', { d: 'M-7.5 -5v10c0 1.8 3.4 3.2 7.5 3.2s7.5-1.4 7.5-3.2V-5' }));
        g.appendChild(el('path', { d: 'M-7.5 0c0 1.8 3.4 3.2 7.5 3.2s7.5-1.4 7.5-3.2' }));
        break;
      case 'balancer':
        g.appendChild(el('circle', { cx: -6, cy: 0, r: 2, fill: 'var(--wire)' }));
        g.appendChild(el('circle', { cx: 6, cy: -5.5, r: 1.8, fill: 'var(--wire)' }));
        g.appendChild(el('circle', { cx: 6, cy: 0, r: 1.8, fill: 'var(--wire)' }));
        g.appendChild(el('circle', { cx: 6, cy: 5.5, r: 1.8, fill: 'var(--wire)' }));
        g.appendChild(el('path', { d: 'M-4 0H1M1 0L4.5 -5.5M1 0H4.5M1 0L4.5 5.5' }));
        break;
      case 'bolt':
        g.appendChild(el('path', { d: 'M1 -9L-6 1h5l-2 8L7 -1H2l-1-8z', fill: 'var(--sheet)' }));
        break;
      case 'cdn':
        g.appendChild(el('circle', { cx: 0, cy: -5.5, r: 2.2, fill: 'var(--sheet)' }));
        g.appendChild(el('circle', { cx: -6, cy: 4.5, r: 2.2, fill: 'var(--sheet)' }));
        g.appendChild(el('circle', { cx: 6, cy: 4.5, r: 2.2, fill: 'var(--sheet)' }));
        g.appendChild(el('path', { d: 'M-1.5 -3.7L-4.8 2.6M1.5 -3.7L4.8 2.6M-3.8 4.5h7.6' }));
        break;
      case 'queue':
        g.appendChild(el('rect', { x: -9, y: -5.5, width: 18, height: 11, rx: 2, fill: 'var(--sheet)' }));
        g.appendChild(el('line', { x1: -4, y1: -5.5, x2: -4, y2: 5.5 }));
        g.appendChild(el('line', { x1: 1, y1: -5.5, x2: 1, y2: 5.5 }));
        g.appendChild(el('line', { x1: 5.5, y1: -2, x2: 5.5, y2: 2 }));
        break;
      case 'shield':
        g.appendChild(el('path', { d: 'M0 -9L7.5 -6v5.2c0 4.8-3.2 8.2-7.5 9.8-4.3-1.6-7.5-5-7.5-9.8V-6L0 -9z', fill: 'var(--sheet)' }));
        g.appendChild(el('path', { d: 'M-2.8 0.5l2 2 3.8-4' }));
        break;
      case 'search':
        g.appendChild(el('circle', { cx: -1.5, cy: -1.5, r: 5.5, fill: 'var(--sheet)' }));
        g.appendChild(el('line', { x1: 2.7, y1: 2.7, x2: 7.5, y2: 7.5 }));
        break;
      case 'cube':
        g.appendChild(el('path', { d: 'M0 -8.5L7.5 -4.2V4.2L0 8.5L-7.5 4.2V-4.2L0 -8.5z', fill: 'var(--sheet)' }));
        g.appendChild(el('path', { d: 'M-7.5 -4.2L0 0l7.5-4.2M0 0v8.5' }));
        break;
      default:
        g.appendChild(el('circle', { cx: 0, cy: 0, r: 5.5, fill: 'var(--sheet)' }));
        break;
    }
    return g;
  }

  function renderPillLabel(text, x, y, opts) {
    opts = opts || {};
    const fontSize = opts.fontSize || 11.5;
    const padX = opts.padX || 10;
    const h = opts.height || 24;
    const width = Math.max(44, text.length * (fontSize * 0.61) + padX * 2);
    const g = el('g', { transform: `translate(${x}, ${y})` });
    g.appendChild(
      el('rect', {
        x: -width / 2 + 1.5,
        y: -h / 2 + 2,
        width,
        height: h,
        rx: h / 2,
        fill: 'var(--drop)',
        opacity: '0.2',
      })
    );
    g.appendChild(
      el('rect', {
        x: -width / 2,
        y: -h / 2,
        width,
        height: h,
        rx: h / 2,
        fill: opts.bg || 'var(--sheet)',
        stroke: opts.stroke || 'var(--wire)',
        'stroke-width': '1.4',
      })
    );
    const t = el(
      'text',
      {
        x: 0,
        y: 4,
        'text-anchor': 'middle',
        'font-family': 'var(--font-mono)',
        'font-size': fontSize,
        'font-weight': opts.weight || '700',
        fill: opts.color || 'var(--ink)',
      },
      [text]
    );
    g.appendChild(t);
    return g;
  }

  function renderLoadMeter(loadPct, x, y) {
    const pct = Math.max(0, Math.min(100, loadPct));
    const barColor = pct >= 85 ? '#d9534f' : pct >= 65 ? '#e89b2d' : '#58b358';
    const g = el('g', { transform: `translate(${x}, ${y})` });

    g.appendChild(
      el('rect', {
        x: -48,
        y: -12,
        width: 96,
        height: 24,
        rx: 12,
        fill: 'var(--sheet)',
        stroke: pct >= 85 ? 'var(--danger-border)' : 'var(--wire)',
        'stroke-width': '1.4',
      })
    );
    // Tiny gear dot
    g.appendChild(el('circle', { cx: -35, cy: 0, r: 4.5, fill: 'none', stroke: 'var(--muted)', 'stroke-width': '1.5' }));
    g.appendChild(el('circle', { cx: -35, cy: 0, r: 1.5, fill: 'var(--muted)' }));

    // Track
    g.appendChild(el('rect', { x: -25, y: -3.5, width: 36, height: 7, rx: 3.5, fill: 'var(--line)' }));
    // Fill
    const fillW = Math.max(4, (36 * pct) / 100);
    g.appendChild(el('rect', { x: -25, y: -3.5, width: fillW, height: 7, rx: 3.5, fill: barColor }));

    g.appendChild(
      el(
        'text',
        {
          x: 28,
          y: 4,
          'text-anchor': 'middle',
          'font-family': 'var(--font-mono)',
          'font-size': '11',
          'font-weight': '800',
          fill: pct >= 85 ? 'var(--danger-ink)' : 'var(--ink)',
        },
        [`${pct}%`]
      )
    );
    return g;
  }

  function renderLaptopNode(node) {
    const g = el('g', { transform: `translate(${node.x}, ${node.y})` });
    // Shadow + base pad
    g.appendChild(
      el('path', {
        d: 'M-58 4 L0 -26 L58 4 L0 36 Z',
        fill: 'var(--drop)',
        opacity: '0.16',
        transform: 'translate(2, 10)',
      })
    );
    g.appendChild(
      el('path', {
        d: 'M-56 0 L0 -28 L56 0 L0 30 L-56 0 Z',
        fill: 'var(--iso-laptop-top)',
        stroke: 'var(--wire)',
        'stroke-width': '1.6',
        'stroke-linejoin': 'round',
      })
    );
    g.appendChild(
      el('path', {
        d: 'M-56 0 L0 30 L0 37 L-56 7 Z',
        fill: 'var(--iso-laptop-side)',
        stroke: 'var(--wire)',
        'stroke-width': '1.5',
        'stroke-linejoin': 'round',
      })
    );
    g.appendChild(
      el('path', {
        d: 'M0 30 L56 0 L56 7 L0 37 Z',
        fill: 'var(--iso-laptop-side)',
        stroke: 'var(--wire)',
        'stroke-width': '1.5',
        'stroke-linejoin': 'round',
      })
    );

    // Laptop screen & keyboard
    g.appendChild(
      el('polygon', {
        points: '-26,-42 12,-56 12,-14 -26,0',
        fill: 'var(--sheet)',
        stroke: 'var(--wire)',
        'stroke-width': '1.6',
        'stroke-linejoin': 'round',
      })
    );
    g.appendChild(
      el('polygon', {
        points: '-22,-38 8,-49 8,-19 -22,-8',
        fill: 'var(--violet)',
        stroke: 'var(--wire)',
        'stroke-width': '1',
      })
    );
    g.appendChild(
      el('polygon', {
        points: '-26,0 12,-14 38,0 0,14',
        fill: 'var(--sheet)',
        stroke: 'var(--wire)',
        'stroke-width': '1.6',
        'stroke-linejoin': 'round',
      })
    );
    g.appendChild(
      el('polygon', {
        points: '-16,-1 9,-10 26,-1 1,8',
        fill: 'var(--line)',
        stroke: 'var(--muted)',
        'stroke-width': '0.8',
      })
    );

    if (node.pill) {
      g.appendChild(renderPillLabel(node.pill, -26, -60, { fontSize: 11, bg: 'var(--sheet)' }));
    }
    g.appendChild(renderPillLabel(node.label || 'you', 0, 56, { fontSize: 11.5 }));
    return g;
  }

  function renderCrowdNode(node) {
    const g = el('g', { transform: `translate(${node.x}, ${node.y})` });
    g.appendChild(
      el('path', {
        d: 'M-64 4 L0 -30 L64 4 L0 38 Z',
        fill: 'var(--drop)',
        opacity: '0.16',
        transform: 'translate(2, 10)',
      })
    );
    g.appendChild(
      el('path', {
        d: 'M-62 0 L0 -32 L62 0 L0 34 Z',
        fill: 'var(--iso-laptop-top)',
        stroke: 'var(--wire)',
        'stroke-width': '1.6',
        'stroke-linejoin': 'round',
      })
    );
    g.appendChild(
      el('path', {
        d: 'M-62 0 L0 34 L0 41 L-62 7 Z',
        fill: 'var(--iso-laptop-side)',
        stroke: 'var(--wire)',
        'stroke-width': '1.5',
      })
    );
    g.appendChild(
      el('path', {
        d: 'M0 34 L62 0 L62 7 L0 41 Z',
        fill: 'var(--iso-laptop-side)',
        stroke: 'var(--wire)',
        'stroke-width': '1.5',
      })
    );

    const people = [
      { x: -24, y: -12, c: '#a8c5eb' },
      { x: -4, y: -19, c: '#bea4e0' },
      { x: 16, y: -12, c: '#a6cc8f' },
      { x: -34, y: 0, c: '#bea4e0' },
      { x: -13, y: -4, c: '#f7d889' },
      { x: 7, y: -4, c: '#eba96b' },
      { x: 28, y: 0, c: '#f7d889' },
      { x: -19, y: 10, c: '#a6cc8f' },
      { x: 2, y: 12, c: '#a8c5eb' },
      { x: 22, y: 12, c: '#eba96b' },
    ];

    for (const p of people) {
      g.appendChild(
        el('rect', {
          x: p.x - 5.5,
          y: p.y - 6,
          width: 11,
          height: 15,
          rx: 4.5,
          fill: p.c,
          stroke: 'var(--wire)',
          'stroke-width': '1.3',
        })
      );
      g.appendChild(
        el('circle', {
          cx: p.x,
          cy: p.y - 11,
          r: 4,
          fill: 'var(--sheet)',
          stroke: 'var(--wire)',
          'stroke-width': '1.3',
        })
      );
    }

    g.appendChild(renderPillLabel(node.label || 'users', 0, 60, { fontSize: 11.5 }));
    return g;
  }

  function renderHexNode(node) {
    const pal = COLOR_MAP[node.color || 'blue'] || COLOR_MAP.blue;
    const g = el('g', { transform: `translate(${node.x}, ${node.y})` });
    const lines = (node.label || '').split('\n').filter(Boolean);
    const maxChars = lines.reduce((m, l) => Math.max(m, l.length), 0);
    const fontSize = maxChars > 12 ? 9.5 : 10.5;
    const hw = Math.max(42, Math.ceil(maxChars * (fontSize * 0.36)) + 14);

    // Soft drop shadow
    g.appendChild(
      el('polygon', {
        points: `0,-36 ${hw},-15 ${hw},23 0,44 -${hw},23 -${hw},-15`,
        fill: 'var(--drop)',
        opacity: '0.18',
        transform: 'translate(2, 10)',
      })
    );

    // Extruded bottom sides
    g.appendChild(
      el('polygon', {
        points: `-${hw},15 0,35 0,47 -${hw},27`,
        fill: pal.left,
        stroke: 'var(--wire)',
        'stroke-width': '1.5',
        'stroke-linejoin': 'round',
      })
    );
    g.appendChild(
      el('polygon', {
        points: `0,35 ${hw},15 ${hw},27 0,47`,
        fill: pal.right,
        stroke: 'var(--wire)',
        'stroke-width': '1.5',
        'stroke-linejoin': 'round',
      })
    );

    // Top hexagon face
    g.appendChild(
      el('polygon', {
        points: `0,-38 ${hw},-17 ${hw},15 0,35 -${hw},15 -${hw},-17`,
        fill: pal.top,
        stroke: node.alert ? 'var(--danger-border)' : 'var(--wire)',
        'stroke-width': node.alert ? '2.2' : '1.6',
        'stroke-linejoin': 'round',
      })
    );

    // Icon & label inside hex
    g.appendChild(renderIcon(node.icon || 'server', 0, -19));

    lines.forEach((line, idx) => {
      const yPos = lines.length > 1 ? 3 + idx * 12 : 9;
      g.appendChild(
        el(
          'text',
          {
            x: 0,
            y: yPos,
            'text-anchor': 'middle',
            'font-family': 'var(--font-mono)',
            'font-size': fontSize,
            'font-weight': '700',
            fill: 'var(--ink)',
          },
          [line]
        )
      );
    });

    return g;
  }

  function renderCylinderNode(node) {
    const pal = COLOR_MAP[node.color || 'purple'] || COLOR_MAP.purple;
    const g = el('g', { transform: `translate(${node.x}, ${node.y})` });
    const lines = (node.label || '').split('\n').filter(Boolean);
    const maxChars = lines.reduce((m, l) => Math.max(m, l.length), 0);
    const fontSize = maxChars > 12 ? 9.5 : 10.5;
    const rx = Math.max(38, Math.ceil(maxChars * (fontSize * 0.36)) + 12);

    // Shadow
    g.appendChild(
      el('ellipse', {
        cx: 2,
        cy: 36,
        rx: rx + 2,
        ry: 17,
        fill: 'var(--drop)',
        opacity: '0.18',
      })
    );

    // Cylinder body
    g.appendChild(
      el('path', {
        d: `M-${rx} -14 v38 c0 10 ${Math.round(rx * 0.45)} 17 ${rx} 17 s${rx} -7 ${rx} -17 v-38 Z`,
        fill: pal.left,
        stroke: node.alert ? 'var(--danger-border)' : 'var(--wire)',
        'stroke-width': node.alert ? '2.2' : '1.6',
        'stroke-linejoin': 'round',
      })
    );

    // Top ellipse
    g.appendChild(
      el('ellipse', {
        cx: 0,
        cy: -14,
        rx,
        ry: 17,
        fill: pal.top,
        stroke: node.alert ? 'var(--danger-border)' : 'var(--wire)',
        'stroke-width': node.alert ? '2.2' : '1.6',
      })
    );

    g.appendChild(renderIcon(node.icon || 'db', 0, -15));

    lines.forEach((line, idx) => {
      const yPos = lines.length > 1 ? 15 + idx * 11.5 : 20;
      g.appendChild(
        el(
          'text',
          {
            x: 0,
            y: yPos,
            'text-anchor': 'middle',
            'font-family': 'var(--font-mono)',
            'font-size': fontSize,
            'font-weight': '700',
            fill: 'var(--ink)',
          },
          [line]
        )
      );
    });

    return g;
  }

  function renderBoxNode(node) {
    const pal = COLOR_MAP[node.color || 'blue'] || COLOR_MAP.blue;
    const g = el('g', { transform: `translate(${node.x}, ${node.y})` });

    g.appendChild(
      el('polygon', {
        points: '0,-28 36,-10 0,10 -36,-10',
        fill: 'var(--drop)',
        opacity: '0.18',
        transform: 'translate(2, 26)',
      })
    );

    g.appendChild(
      el('polygon', {
        points: '-36,-10 0,10 0,32 -36,12',
        fill: pal.left,
        stroke: 'var(--wire)',
        'stroke-width': '1.5',
        'stroke-linejoin': 'round',
      })
    );
    g.appendChild(
      el('polygon', {
        points: '0,10 36,-10 36,12 0,32',
        fill: pal.right,
        stroke: 'var(--wire)',
        'stroke-width': '1.5',
        'stroke-linejoin': 'round',
      })
    );
    g.appendChild(
      el('polygon', {
        points: '0,-29 36,-10 0,10 -36,-10',
        fill: pal.top,
        stroke: node.alert ? 'var(--danger-border)' : 'var(--wire)',
        'stroke-width': node.alert ? '2.2' : '1.6',
        'stroke-linejoin': 'round',
      })
    );

    g.appendChild(renderIcon(node.icon || 'cube', 0, -10));
    if (node.label) {
      g.appendChild(renderPillLabel(node.label, 0, 44, { fontSize: 10.5, height: 21 }));
    }
    return g;
  }

  function buildEdgePathD(fromNode, toNode, edge) {
    const x1 = fromNode.x + (edge.dx1 || 0);
    const y1 = fromNode.y + (edge.dy1 || 0);
    const x2 = toNode.x + (edge.dx2 || 0);
    const y2 = toNode.y + (edge.dy2 || 0);

    if (edge.curve) {
      const mx = (x1 + x2) / 2 + (edge.cx || 0);
      const my = (y1 + y2) / 2 + (edge.cy || 0);
      return { d: `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`, lx: mx, ly: my };
    }

    if (edge.elbow) {
      const midX = (x1 + x2) / 2 + (edge.elbowDx || 0);
      const midY = Math.max(y1, y2) + (edge.elbowDy || 28);
      return {
        d: `M ${x1} ${y1} L ${midX - 18} ${midY} L ${x2} ${y2}`,
        lx: (x1 + x2) / 2,
        ly: midY + 4,
      };
    }

    return {
      d: `M ${x1} ${y1} L ${x2} ${y2}`,
      lx: (x1 + x2) / 2 + (edge.labelDx || 0),
      ly: (y1 + y2) / 2 + (edge.labelDy || 0),
    };
  }

  class IsometricDiagram {
    constructor(containerEl, options) {
      this.container = containerEl;
      this.options = options || {};
      this.playing = true;
      this.rafId = null;
      this.startTime = null;
      this.pauseOffset = 0;
      this.pausedAt = null;
      this.packetInstances = [];
      this.selectedNodeId = null;
    }

    destroy() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    setPlaying(isPlaying) {
      if (this.playing === isPlaying) return;
      this.playing = isPlaying;
      if (!isPlaying) {
        this.pausedAt = performance.now();
      } else if (this.pausedAt !== null && this.startTime !== null) {
        this.pauseOffset += performance.now() - this.pausedAt;
        this.pausedAt = null;
      }
    }

    replay() {
      this.startTime = performance.now();
      this.pauseOffset = 0;
      this.pausedAt = null;
      this.playing = true;
      this.updatePackets(this.startTime);
    }

    render(spec, selectedNodeId) {
      this.destroy();
      this.packetInstances = [];
      this.selectedNodeId = selectedNodeId || null;
      this.container.innerHTML = '';

      if (!spec) return;

      const vb = spec.viewBox || '0 0 760 400';
      const svg = el('svg', {
        class: 'diagram-svg',
        viewBox: vb,
        preserveAspectRatio: 'xMidYMid meet',
        role: 'img',
        'aria-label': spec.ariaLabel || 'System architecture diagram',
      });

      // Defs: isometric grid + arrow markers
      const defs = el('defs');
      const pattern = el('pattern', {
        id: 'iso-grid',
        width: '48',
        height: '27.7128',
        patternUnits: 'userSpaceOnUse',
      });
      pattern.appendChild(
        el('path', {
          d: 'M 24 0 L 48 13.856 L 24 27.7128 L 0 13.856 Z',
          fill: 'none',
          stroke: 'var(--grid-line)',
          'stroke-width': '1',
        })
      );
      defs.appendChild(pattern);

      const arrowEnd = el('marker', {
        id: 'arrow-end',
        viewBox: '0 0 10 10',
        refX: '8',
        refY: '5',
        markerWidth: '6.5',
        markerHeight: '6.5',
        orient: 'auto-start-reverse',
      });
      arrowEnd.appendChild(el('path', { d: 'M 0 1.5 L 8.5 5 L 0 8.5 z', fill: 'var(--wire)' }));
      defs.appendChild(arrowEnd);

      const arrowMuted = el('marker', {
        id: 'arrow-muted',
        viewBox: '0 0 10 10',
        refX: '8',
        refY: '5',
        markerWidth: '6',
        markerHeight: '6',
        orient: 'auto-start-reverse',
      });
      arrowMuted.appendChild(el('path', { d: 'M 0 1.5 L 8.5 5 L 0 8.5 z', fill: 'var(--muted)' }));
      defs.appendChild(arrowMuted);

      svg.appendChild(defs);

      // Isometric background fill
      svg.appendChild(el('rect', { x: -200, y: -200, width: 1400, height: 1000, fill: 'url(#iso-grid)' }));

      const nodeMap = {};
      for (const n of spec.nodes || []) {
        nodeMap[n.id] = n;
      }

      // Ground highlights (under nodes)
      const haloLayer = el('g');
      for (const n of spec.nodes || []) {
        if (n.highlight || n.id === this.selectedNodeId) {
          haloLayer.appendChild(
            el('path', {
              d: 'M-56 0 L0 -29 L56 0 L0 29 Z',
              transform: `translate(${n.x}, ${n.y + 18})`,
              fill: 'var(--green-2)',
              opacity: '0.22',
              stroke: 'var(--green-3)',
              'stroke-width': '1.6',
            })
          );
        }
      }
      svg.appendChild(haloLayer);

      // Edges layer
      const edgesLayer = el('g');
      const packetLayer = el('g');
      const labelsLayer = el('g');

      (spec.edges || []).forEach((edge, idx) => {
        const fromNode = nodeMap[edge.from];
        const toNode = nodeMap[edge.to];
        if (!fromNode || !toNode) return;

        const { d, lx, ly } = buildEdgePathD(fromNode, toNode, edge);
        const isDashed = edge.style === 'dashed';

        const pathAttrs = {
          d,
          fill: 'none',
          stroke: isDashed ? 'var(--muted)' : edge.alert ? 'var(--danger-border)' : 'var(--wire)',
          'stroke-width': isDashed ? '1.5' : '2',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'marker-end': isDashed ? 'url(#arrow-muted)' : 'url(#arrow-end)',
        };
        if (isDashed) {
          pathAttrs['stroke-dasharray'] = '5 5';
        }
        if (edge.bidir) {
          pathAttrs['marker-start'] = isDashed ? 'url(#arrow-muted)' : 'url(#arrow-end)';
        }

        const pathEl = el('path', pathAttrs);
        edgesLayer.appendChild(pathEl);

        if (edge.label) {
          labelsLayer.appendChild(
            renderPillLabel(edge.label, lx, ly + (edge.labelOffsetY || 0), {
              fontSize: 11,
              bg: edge.alert ? 'var(--danger-bg)' : 'var(--sheet)',
              stroke: edge.alert ? 'var(--danger-border)' : 'var(--wire)',
              color: edge.alert ? 'var(--danger-ink)' : 'var(--ink)',
            })
          );
        }

        if (edge.packets && edge.packets.length) {
          edge.packets.forEach((pkt, pIdx) => {
            const style = PACKET_STYLE[pkt.type || 'request'] || PACKET_STYLE.request;
            const dot = el('circle', {
              cx: -50,
              cy: -50,
              r: style.r,
              fill: style.fill,
              stroke: style.stroke,
              'stroke-width': style.hollow ? '2.2' : '1.5',
            });
            packetLayer.appendChild(dot);
            this.packetInstances.push({
              pathEl,
              dotEl: dot,
              reverse: Boolean(pkt.reverse),
              speed: pkt.speed || 0.28,
              offset: pkt.offset !== undefined ? pkt.offset : (pIdx * 0.36 + idx * 0.12) % 1,
            });
          });
        }
      });

      svg.appendChild(edgesLayer);

      // Nodes layer
      const nodesLayer = el('g');
      for (const n of spec.nodes || []) {
        const wrapper = el('g', {
          opacity: n.faded ? '0.48' : '1',
          style: this.options.onNodeClick ? 'cursor:pointer' : '',
        });

        let shape;
        switch (n.kind) {
          case 'laptop':
            shape = renderLaptopNode(n);
            break;
          case 'crowd':
            shape = renderCrowdNode(n);
            break;
          case 'cylinder':
            shape = renderCylinderNode(n);
            break;
          case 'box':
            shape = renderBoxNode(n);
            break;
          default:
            shape = renderHexNode(n);
            break;
        }
        wrapper.appendChild(shape);

        if (typeof n.load === 'number') {
          wrapper.appendChild(renderLoadMeter(n.load, n.x, n.y - 54));
        }

        if (n.badge) {
          wrapper.appendChild(
            renderPillLabel(n.badge.text, n.x, n.y - (typeof n.load === 'number' ? 82 : 54), {
              fontSize: 10.5,
              height: 22,
              bg: n.badge.tone === 'danger' ? 'var(--danger-bg)' : n.badge.tone === 'amber' ? 'var(--amber)' : 'var(--green)',
              stroke: n.badge.tone === 'danger' ? 'var(--danger-border)' : 'var(--wire)',
              color: n.badge.tone === 'danger' ? 'var(--danger-ink)' : 'var(--ink)',
            })
          );
        }

        if (this.options.onNodeClick) {
          wrapper.addEventListener('click', () => this.options.onNodeClick(n));
        }

        nodesLayer.appendChild(wrapper);
      }

      svg.appendChild(nodesLayer);
      svg.appendChild(packetLayer);
      svg.appendChild(labelsLayer);

      // Optional in-diagram summary overlay card (e.g. Recap breakdown)
      if (spec.overlayCard) {
        const oc = spec.overlayCard;
        const og = el('g', { transform: `translate(${oc.x || 480}, ${oc.y || 24})` });
        const boxH = 38 + (oc.rows || []).length * 20;
        og.appendChild(
          el('rect', {
            x: 0,
            y: 0,
            width: oc.width || 248,
            height: boxH,
            rx: 10,
            fill: 'var(--card)',
            stroke: 'var(--wire)',
            'stroke-width': '1.5',
          })
        );
        og.appendChild(
          el(
            'text',
            {
              x: 12,
              y: 20,
              'font-family': 'var(--font-mono)',
              'font-size': '10',
              'font-weight': '800',
              fill: 'var(--muted)',
            },
            [oc.title || 'BREAKDOWN']
          )
        );
        (oc.rows || []).forEach((row, rIdx) => {
          const ry = 40 + rIdx * 20;
          og.appendChild(
            el(
              'text',
              {
                x: 12,
                y: ry,
                'font-family': 'var(--font-mono)',
                'font-size': '11',
                fill: 'var(--ink-2)',
              },
              [row.label]
            )
          );
          og.appendChild(
            el(
              'text',
              {
                x: (oc.width || 248) - 12,
                y: ry,
                'text-anchor': 'end',
                'font-family': 'var(--font-mono)',
                'font-size': '11',
                'font-weight': '800',
                fill: row.accent ? 'var(--green-3)' : 'var(--ink)',
              },
              [row.value]
            )
          );
        });
        svg.appendChild(og);
      }

      this.container.appendChild(svg);

      // Kick off animation loop
      this.startTime = performance.now();
      this.pauseOffset = 0;
      this.pausedAt = null;
      const tick = (now) => {
        if (this.playing) {
          this.updatePackets(now);
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.updatePackets(this.startTime);
      this.rafId = requestAnimationFrame(tick);
    }

    updatePackets(now) {
      const elapsedSec = Math.max(0, (now - (this.startTime || now) - this.pauseOffset) / 1000);
      for (const p of this.packetInstances) {
        try {
          const total = p.pathEl.getTotalLength();
          if (!total || !isFinite(total)) continue;
          let progress = (elapsedSec * p.speed + p.offset) % 1;
          if (p.reverse) progress = 1 - progress;
          const pt = p.pathEl.getPointAtLength(progress * total);
          p.dotEl.setAttribute('cx', pt.x.toFixed(1));
          p.dotEl.setAttribute('cy', pt.y.toFixed(1));
        } catch (_) {
          // Ignore detached SVG path edge case
        }
      }
    }
  }

  SD.IsometricDiagram = IsometricDiagram;
})(window);
