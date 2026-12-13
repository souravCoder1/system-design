(function (global) {
  'use strict';

  const SD = (global.SD = global.SD || {});

  SD.MODULES = [
    { id: 'foundations', num: '01', title: '01. Foundations', color: '#8ab8f0' },
    { id: 'scaling', num: '02', title: '02. Scaling', color: '#7fc278' },
    { id: 'data', num: '03', title: '03. Data & Storage', color: '#a88de2' },
    { id: 'comm', num: '04', title: '04. Communication', color: '#f2a65a' },
    { id: 'reliability', num: '05', title: '05. Reliability', color: '#58b7e8' },
    { id: 'arch', num: '06', title: '06. Architecture', color: '#e9896a' },
    { id: 'security', num: '07', title: '07. Security', color: '#de6b98' },
    { id: 'shipping', num: '08', title: '08. Shipping', color: '#78b89b' },
    { id: 'systems', num: '09', title: '09. Whole Systems', color: '#e3c059' },
  ];

  // Helper to build consistent node layouts quickly
  function reqNodes(opts) {
    const nodes = [
      { id: 'you', kind: 'laptop', x: 185, y: 225, label: 'you', pill: opts.url || 'https://shop.example' },
    ];
    if (opts.dns) {
      nodes.push({
        id: 'dns',
        kind: 'hex',
        color: 'yellow',
        icon: 'globe',
        x: 385,
        y: 95,
        label: 'DNS\nresolver',
        faded: Boolean(opts.dnsFaded),
      });
    }
    if (opts.cdn) {
      nodes.push({
        id: 'cdn',
        kind: 'hex',
        color: 'green',
        icon: 'cdn',
        x: 365,
        y: 120,
        label: 'CDN\nEdge',
      });
    }
    if (opts.server) {
      nodes.push({
        id: 'server',
        kind: 'hex',
        color: 'blue',
        icon: 'server',
        x: opts.serverX || 480,
        y: opts.serverY || 215,
        label: opts.serverLabel || 'Web\nServer',
        load: opts.serverLoad,
        alert: Boolean(opts.serverAlert),
        badge: opts.serverBadge,
      });
    }
    if (opts.db) {
      nodes.push({
        id: 'db',
        kind: 'cylinder',
        color: opts.dbAlert ? 'red' : 'purple',
        icon: 'db',
        x: opts.dbX || 645,
        y: opts.dbY || 140,
        label: 'Database',
        load: opts.dbLoad,
        alert: Boolean(opts.dbAlert),
        badge: opts.dbBadge,
      });
    }
    return nodes;
  }

  SD.LESSONS = [
    // ==================== 01. FOUNDATIONS ====================
    {
      id: 'request-lifecycle',
      moduleId: 'foundations',
      title: 'How a Request Travels',
      subtitle: 'Follow one page load hop by hop — and find out where the time really goes.',
      duration: '10 min',
      level: 'Beginner',
      objectives: [
        'What DNS does and why it is cached',
        'Why a connection costs round trips',
        'The path: browser -> server -> database -> back',
        'Where page-load time actually goes',
        'Cases: a slow query and a distant user',
      ],
      steps: [
        {
          shortTitle: 'Hit Enter',
          tag: 'CONCEPT',
          tagTone: 'blue',
          heading: 'Type a URL and hit Enter',
          body: 'You type `https://shop.example/products` into the browser.\n\nBefore a single byte reaches the store, the browser checks its own memory and OS cache to see if it already knows the server IP address.',
          changes: [{ text: 'Browser parses host `shop.example` and checks local cache' }],
          unlockLearn: 0,
          metrics: [
            { label: 'DNS LOOKUP', value: '—' },
            { label: 'CONNECT', value: '—' },
            { label: 'REQUEST + SERVER', value: '—' },
            { label: 'DOWNLOAD', value: '—' },
            { label: 'TOTAL', value: '0 ms', accent: 'green' },
          ],
          legend: ['request'],
          diagram: {
            nodes: reqNodes({}),
            edges: [],
          },
        },
        {
          shortTitle: 'Find address',
          tag: 'TECHNIQUE',
          tagTone: 'blue',
          heading: 'Look up the IP address via DNS',
          body: 'Human names like `shop.example` must be translated to a routable IP address such as `93.184.216.34`.\n\nYour browser asks a nearby recursive DNS resolver, which returns the IP and tells your device to remember it for 5 minutes (TTL = 300s).',
          changes: [{ text: 'DNS lookup: +20 ms (cached for 5 min)' }],
          unlockLearn: 1,
          metrics: [
            { label: 'DNS LOOKUP', value: '20 ms' },
            { label: 'CONNECT', value: '—' },
            { label: 'REQUEST + SERVER', value: '—' },
            { label: 'DOWNLOAD', value: '—' },
            { label: 'TOTAL', value: '20 ms', accent: 'green' },
          ],
          legend: ['request', 'response'],
          diagram: {
            nodes: reqNodes({ dns: true }),
            edges: [
              {
                from: 'you',
                to: 'dns',
                dx1: 42,
                dy1: -18,
                dx2: -36,
                dy2: 14,
                label: 'shop.example ?',
                packets: [
                  { type: 'request', speed: 0.36 },
                  { type: 'response', reverse: true, speed: 0.36, offset: 0.5 },
                ],
              },
            ],
          },
        },
        {
          shortTitle: 'Connect',
          tag: 'TECHNIQUE',
          tagTone: 'blue',
          heading: 'Open TCP & TLS encrypted tunnel',
          body: 'With the IP in hand, the browser cannot send HTTP yet. First it performs a TCP 3-way handshake, then negotiates TLS keys for HTTPS.\n\nAcross a typical 30 ms network round-trip, two round-trips cost 60 ms before any page data moves.',
          changes: [{ text: 'TCP + TLS handshake: 2 round trips (+60 ms)' }],
          unlockLearn: 2,
          metrics: [
            { label: 'DNS LOOKUP', value: '20 ms' },
            { label: 'CONNECT', value: '60 ms' },
            { label: 'REQUEST + SERVER', value: '—' },
            { label: 'DOWNLOAD', value: '—' },
            { label: 'TOTAL', value: '80 ms', accent: 'green' },
          ],
          legend: ['handshake'],
          diagram: {
            nodes: reqNodes({ dns: true, dnsFaded: true, server: true, serverLoad: 12 }),
            edges: [
              {
                from: 'you',
                to: 'dns',
                dx1: 38,
                dy1: -22,
                dx2: -34,
                dy2: 16,
                style: 'dashed',
                label: 'cached · 5 min',
                labelDx: 18,
                labelDy: -8,
              },
              {
                from: 'you',
                to: 'server',
                dx1: 45,
                dy1: 12,
                dx2: -40,
                dy2: 8,
                elbow: true,
                elbowDy: 46,
                bidir: true,
                label: 'TCP + TLS handshake',
                packets: [
                  { type: 'handshake', speed: 0.42 },
                  { type: 'handshake', reverse: true, speed: 0.42, offset: 0.45 },
                ],
              },
            ],
          },
        },
        {
          shortTitle: 'Request',
          tag: 'TECHNIQUE',
          tagTone: 'blue',
          heading: 'Send the request',
          body: 'Over the open connection the browser sends `GET /products`. The server parses it, checks the session and runs your code.\n\nThat costs one more round trip plus ~10 ms of server work.',
          changes: [{ text: 'Request: 1 round trip + 10 ms server time' }],
          unlockLearn: 2,
          metrics: [
            { label: 'DNS LOOKUP', value: '20 ms' },
            { label: 'CONNECT', value: '60 ms' },
            { label: 'REQUEST + SERVER', value: '40 ms' },
            { label: 'DOWNLOAD', value: '—' },
            { label: 'TOTAL', value: '120 ms', accent: 'green' },
          ],
          legend: ['request', 'response', 'handshake'],
          diagram: {
            nodes: reqNodes({ dns: true, dnsFaded: true, server: true, serverLoad: 30 }),
            edges: [
              {
                from: 'you',
                to: 'dns',
                dx1: 38,
                dy1: -22,
                dx2: -34,
                dy2: 16,
                style: 'dashed',
                label: 'cached · 5 min',
                labelDx: 18,
                labelDy: -8,
              },
              {
                from: 'you',
                to: 'server',
                dx1: 45,
                dy1: 12,
                dx2: -40,
                dy2: 8,
                elbow: true,
                elbowDy: 46,
                label: 'GET /products',
                packets: [
                  { type: 'request', speed: 0.34 },
                  { type: 'handshake', reverse: true, speed: 0.25, offset: 0.55 },
                ],
              },
            ],
          },
        },
        {
          shortTitle: 'Fetch data',
          tag: 'CONCEPT',
          tagTone: 'violet',
          heading: 'Query the database for products',
          body: 'The Web Server rarely stores product rows in memory. It opens a pooled internal connection to the Database and executes `SELECT id, name, price FROM products LIMIT 24`.\n\nBecause both sit inside the same data center, this hop takes ~25 ms.',
          changes: [{ text: 'Database query: +25 ms internal round trip + index scan' }],
          unlockLearn: 3,
          metrics: [
            { label: 'DNS LOOKUP', value: '20 ms' },
            { label: 'CONNECT', value: '60 ms' },
            { label: 'REQUEST + SERVER', value: '65 ms' },
            { label: 'DOWNLOAD', value: '—' },
            { label: 'TOTAL', value: '145 ms', accent: 'green' },
          ],
          legend: ['request', 'response'],
          diagram: {
            nodes: reqNodes({ dns: true, dnsFaded: true, server: true, serverLoad: 34, db: true, dbLoad: 22 }),
            edges: [
              {
                from: 'you',
                to: 'dns',
                dx1: 38,
                dy1: -22,
                dx2: -34,
                dy2: 16,
                style: 'dashed',
                label: 'cached · 5 min',
                labelDx: 18,
                labelDy: -8,
              },
              {
                from: 'you',
                to: 'server',
                dx1: 45,
                dy1: 12,
                dx2: -40,
                dy2: 8,
                elbow: true,
                elbowDy: 46,
                label: 'GET /products',
                packets: [{ type: 'request', speed: 0.3 }],
              },
              {
                from: 'server',
                to: 'db',
                dx1: 36,
                dy1: -14,
                dx2: -36,
                dy2: 14,
                bidir: true,
                label: 'SELECT * FROM products',
                packets: [
                  { type: 'request', speed: 0.42 },
                  { type: 'response', reverse: true, speed: 0.42, offset: 0.5 },
                ],
              },
            ],
          },
        },
        {
          shortTitle: 'Response',
          tag: 'TECHNIQUE',
          tagTone: 'blue',
          heading: 'Stream the HTML response back',
          body: 'The Web Server formats the rows into HTML and writes `200 OK` back over the TLS connection.\n\nFor a 18 KB compressed document, download takes ~10 ms. At 155 ms, the browser begins painting the page!',
          changes: [{ text: 'HTML download: +10 ms (18 KB gzipped)' }],
          unlockLearn: 3,
          metrics: [
            { label: 'DNS LOOKUP', value: '20 ms' },
            { label: 'CONNECT', value: '60 ms' },
            { label: 'REQUEST + SERVER', value: '65 ms' },
            { label: 'DOWNLOAD', value: '10 ms' },
            { label: 'TOTAL', value: '155 ms', accent: 'green' },
          ],
          legend: ['request', 'response'],
          diagram: {
            nodes: reqNodes({ dns: true, dnsFaded: true, server: true, serverLoad: 28, db: true, dbLoad: 18 }),
            edges: [
              {
                from: 'you',
                to: 'server',
                dx1: 45,
                dy1: 12,
                dx2: -40,
                dy2: 8,
                elbow: true,
                elbowDy: 46,
                bidir: true,
                label: '200 OK · 155 ms',
                packets: [{ type: 'response', reverse: true, speed: 0.36 }],
              },
              {
                from: 'server',
                to: 'db',
                dx1: 36,
                dy1: -14,
                dx2: -36,
                dy2: 14,
                style: 'dashed',
                label: '24 rows',
              },
            ],
          },
        },
        {
          shortTitle: 'More files',
          tag: 'TECHNIQUE',
          tagTone: 'green',
          heading: 'Fetch CSS, JS, and product images',
          body: 'The HTML references 40 extra assets: stylesheets, scripts, and product thumbnails.\n\nInstead of opening 40 new connections, HTTP/2 multiplexes them in parallel over the same TLS tunnel, adding ~120 ms.',
          callout: {
            title: 'GOOD TO KNOW',
            text: 'Reusing one TLS connection with HTTP/2 multiplexing saves 40 × 60 ms = 2.4 seconds of repeated handshakes.',
          },
          changes: [{ text: '40 sub-resources over HTTP/2: +120 ms' }],
          unlockLearn: 3,
          metrics: [
            { label: 'DNS LOOKUP', value: '20 ms' },
            { label: 'CONNECT', value: '60 ms' },
            { label: 'REQUEST + SERVER', value: '65 ms' },
            { label: 'DOWNLOAD', value: '130 ms' },
            { label: 'TOTAL', value: '275 ms', accent: 'green' },
          ],
          legend: ['request', 'response'],
          diagram: {
            nodes: reqNodes({ dns: true, dnsFaded: true, server: true, serverLoad: 42, db: true, dbLoad: 15 }),
            edges: [
              {
                from: 'you',
                to: 'server',
                dx1: 45,
                dy1: 12,
                dx2: -40,
                dy2: 8,
                elbow: true,
                elbowDy: 46,
                bidir: true,
                label: '40 files · HTTP/2 mux',
                packets: [
                  { type: 'request', speed: 0.45, offset: 0.0 },
                  { type: 'request', speed: 0.45, offset: 0.25 },
                  { type: 'response', reverse: true, speed: 0.45, offset: 0.1 },
                  { type: 'response', reverse: true, speed: 0.45, offset: 0.6 },
                ],
              },
              {
                from: 'server',
                to: 'db',
                dx1: 36,
                dy1: -14,
                dx2: -36,
                dy2: 14,
                style: 'dashed',
                label: 'static assets',
              },
            ],
          },
        },
        {
          shortTitle: 'Slow query',
          tag: 'PROBLEM',
          tagTone: 'danger',
          heading: 'Case 1: A single unindexed SQL query',
          body: 'What happens if a developer adds `ORDER BY popularity DESC` on a 5-million-row table without an index?\n\nThe Database performs a full table scan. CPU spikes to 88% and one query stalls for 425 ms — blowing up total page load to 675 ms.',
          callout: {
            tone: 'warn',
            title: 'BOTTLENECK',
            text: 'Adding a B-tree index or caching hot reads drops that 425 ms scan back to 4 ms.',
          },
          changes: [{ warn: true, text: 'Database full scan: +400 ms latency, DB CPU 88%' }],
          unlockLearn: 4,
          metrics: [
            { label: 'DNS LOOKUP', value: '20 ms' },
            { label: 'CONNECT', value: '60 ms' },
            { label: 'REQUEST + SERVER', value: '465 ms', accent: 'danger' },
            { label: 'DOWNLOAD', value: '130 ms' },
            { label: 'TOTAL', value: '675 ms', accent: 'amber' },
          ],
          legend: ['request', 'slow'],
          diagram: {
            nodes: reqNodes({
              dns: true,
              dnsFaded: true,
              server: true,
              serverLoad: 38,
              db: true,
              dbLoad: 88,
              dbAlert: true,
              dbBadge: { text: 'Problem', tone: 'danger' },
            }),
            edges: [
              {
                from: 'you',
                to: 'server',
                dx1: 45,
                dy1: 12,
                dx2: -40,
                dy2: 8,
                elbow: true,
                elbowDy: 46,
                label: 'waiting...',
                packets: [{ type: 'request', speed: 0.2 }],
              },
              {
                from: 'server',
                to: 'db',
                dx1: 36,
                dy1: -14,
                dx2: -36,
                dy2: 14,
                alert: true,
                label: '425 ms full scan',
                packets: [{ type: 'slow', speed: 0.14 }],
              },
            ],
          },
        },
        {
          shortTitle: 'Far away',
          tag: 'PROBLEM',
          tagTone: 'danger',
          heading: 'Case 2: Distance still obeys physics',
          body: 'Now move the shopper from Virginia to Sydney while the server stays in Virginia.\n\nLight in fiber takes ~210 ms per round trip. Because TLS + request + asset fetches need multiple round trips, latency explodes to 1,120 ms!',
          changes: [{ warn: true, text: 'Virginia <-> Sydney RTT = 210 ms (4+ round trips)' }],
          unlockLearn: 4,
          metrics: [
            { label: 'DNS LOOKUP', value: '40 ms' },
            { label: 'CONNECT', value: '420 ms', accent: 'danger' },
            { label: 'REQUEST + SERVER', value: '240 ms' },
            { label: 'DOWNLOAD', value: '420 ms' },
            { label: 'TOTAL', value: '1,120 ms', accent: 'danger' },
          ],
          legend: ['request', 'slow', 'response'],
          diagram: {
            nodes: reqNodes({
              url: 'Sydney -> Virginia',
              server: true,
              serverLoad: 31,
              serverBadge: { text: 'us-east-1', tone: 'amber' },
              db: true,
              dbLoad: 20,
            }),
            edges: [
              {
                from: 'you',
                to: 'server',
                dx1: 45,
                dy1: 12,
                dx2: -40,
                dy2: 8,
                elbow: true,
                elbowDy: 46,
                alert: true,
                bidir: true,
                label: '210 ms RTT · 18,000 km',
                packets: [
                  { type: 'slow', speed: 0.16 },
                  { type: 'slow', reverse: true, speed: 0.16, offset: 0.5 },
                ],
              },
              {
                from: 'server',
                to: 'db',
                dx1: 36,
                dy1: -14,
                dx2: -36,
                dy2: 14,
                label: '25 ms',
                packets: [{ type: 'response', speed: 0.45 }],
              },
            ],
          },
        },
        {
          shortTitle: 'Recap',
          tag: 'RECAP',
          tagTone: 'green',
          heading: 'Where the time really goes',
          body: 'Every page load is a budget of round trips plus server work.\n\nYou speed it up by eliminating round trips (DNS cache, keep-alive, CDN near users) and speeding up the slowest hop (indexes & caching).',
          changes: [{ text: 'Lesson complete! All 5 learning goals checked off.' }],
          unlockLearn: 5,
          metrics: [
            { label: 'DNS LOOKUP', value: '20 ms' },
            { label: 'CONNECT', value: '60 ms' },
            { label: 'REQUEST + SERVER', value: '65 ms' },
            { label: 'DOWNLOAD', value: '130 ms' },
            { label: 'TOTAL', value: '275 ms', accent: 'green' },
          ],
          legend: ['request', 'response', 'handshake'],
          diagram: {
            nodes: reqNodes({ dns: true, dnsFaded: true, server: true, serverLoad: 30, db: true, dbLoad: 18 }),
            edges: [
              {
                from: 'you',
                to: 'dns',
                dx1: 38,
                dy1: -22,
                dx2: -34,
                dy2: 16,
                style: 'dashed',
                label: 'cached',
                labelDx: 18,
                labelDy: -8,
              },
              {
                from: 'you',
                to: 'server',
                dx1: 45,
                dy1: 12,
                dx2: -40,
                dy2: 8,
                elbow: true,
                elbowDy: 46,
                bidir: true,
                label: 'HTTP/2 keep-alive',
                packets: [
                  { type: 'request', speed: 0.34 },
                  { type: 'response', reverse: true, speed: 0.34, offset: 0.5 },
                ],
              },
              {
                from: 'server',
                to: 'db',
                dx1: 36,
                dy1: -14,
                dx2: -36,
                dy2: 14,
                bidir: true,
                label: '25 ms',
                packets: [{ type: 'response', speed: 0.4 }],
              },
            ],
            overlayCard: {
              x: 492,
              y: 256,
              width: 244,
              title: 'WHERE THE TIME WENT',
              rows: [
                { label: '1. DNS lookup', value: '20 ms' },
                { label: '2. TCP + TLS', value: '60 ms' },
                { label: '3. Server + DB', value: '65 ms' },
                { label: '4. 40 assets', value: '130 ms' },
                { label: 'Total page ready', value: '275 ms', accent: true },
              ],
            },
          },
        },
      ],
    },

    {
      id: 'latency-throughput',
      moduleId: 'foundations',
      title: 'Latency & Throughput',
      subtitle: 'Speed of one request vs. how many requests per second your system handles.',
      duration: '8 min',
      level: 'Beginner',
      objectives: [
        'Difference between latency (ms) and throughput (req/s)',
        'Why p95 and p99 matter more than averages',
        'How queueing explodes tail latency near 100% CPU',
      ],
      steps: [
        {
          shortTitle: 'One car',
          tag: 'CONCEPT',
          tagTone: 'blue',
          heading: 'Latency is travel time for one item',
          body: 'Latency is how long a single request takes from click to response (measured in milliseconds). A low-latency highway moves one car across town in 40 ms.',
          changes: [{ text: '1 request -> 40 ms response time' }],
          unlockLearn: 1,
          metrics: [
            { label: 'P50 LATENCY', value: '40 ms' },
            { label: 'P99 LATENCY', value: '45 ms' },
            { label: 'THROUGHPUT', value: '25 / s' },
            { label: 'SERVER CPU', value: '15%', accent: 'green' },
          ],
          legend: ['request', 'response'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'laptop', x: 190, y: 210, label: '1 client', pill: 'GET /feed' },
              { id: 's', kind: 'hex', color: 'blue', icon: 'server', x: 520, y: 195, label: 'API\nServer', load: 15 },
            ],
            edges: [
              { from: 'u', to: 's', dx1: 48, dy1: -4, dx2: -40, dy2: 2, bidir: true, label: '40 ms', packets: [{ type: 'request', speed: 0.4 }, { type: 'response', reverse: true, speed: 0.4, offset: 0.5 }] },
            ],
          },
        },
        {
          shortTitle: 'Many lanes',
          tag: 'CONCEPT',
          tagTone: 'blue',
          heading: 'Throughput is requests per second',
          body: 'Throughput is capacity: how many requests complete every second (QPS or RPS). Adding worker threads or server lanes increases throughput even if one trip still takes 40 ms.',
          changes: [{ text: 'Added parallel workers: throughput 25/s -> 450/s' }],
          unlockLearn: 1,
          metrics: [
            { label: 'P50 LATENCY', value: '42 ms' },
            { label: 'P99 LATENCY', value: '68 ms' },
            { label: 'THROUGHPUT', value: '450 / s', accent: 'green' },
            { label: 'SERVER CPU', value: '54%' },
          ],
          legend: ['request', 'response'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 175, y: 215, label: '450 req/s' },
              { id: 'lb', kind: 'hex', color: 'orange', icon: 'balancer', x: 380, y: 205, label: 'Load\nBalancer' },
              { id: 's1', kind: 'hex', color: 'blue', icon: 'server', x: 585, y: 120, label: 'Worker 1', load: 54 },
              { id: 's2', kind: 'hex', color: 'blue', icon: 'server', x: 585, y: 275, label: 'Worker 2', load: 52 },
            ],
            edges: [
              { from: 'u', to: 'lb', dx1: 52, dy1: -4, dx2: -40, dy2: 2, label: '450/s', packets: [{ type: 'request', speed: 0.5 }, { type: 'request', speed: 0.5, offset: 0.5 }] },
              { from: 'lb', to: 's1', dx1: 35, dy1: -14, dx2: -35, dy2: 14, packets: [{ type: 'request', speed: 0.45 }] },
              { from: 'lb', to: 's2', dx1: 35, dy1: 14, dx2: -35, dy2: -14, packets: [{ type: 'request', speed: 0.45, offset: 0.4 }] },
            ],
          },
        },
        {
          shortTitle: 'Queue cliff',
          tag: 'PROBLEM',
          tagTone: 'danger',
          heading: 'Tail latency spikes past 80% utilization',
          body: 'When arrival rate approaches server capacity (95% CPU), requests wait in a queue. Average (p50) might look fine at 90 ms while p99 skyrockets to 1,800 ms!',
          changes: [{ warn: true, text: 'Queue depth grows exponentially near 95% CPU' }],
          unlockLearn: 3,
          metrics: [
            { label: 'P50 LATENCY', value: '90 ms' },
            { label: 'P99 LATENCY', value: '1,800 ms', accent: 'danger' },
            { label: 'THROUGHPUT', value: '500 / s' },
            { label: 'SERVER CPU', value: '95%', accent: 'danger' },
          ],
          legend: ['slow'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 180, y: 215, label: '900 req/s' },
              { id: 'q', kind: 'hex', color: 'yellow', icon: 'queue', x: 385, y: 205, label: 'Request\nQueue', badge: { text: 'Backed up', tone: 'danger' } },
              { id: 's', kind: 'hex', color: 'red', icon: 'server', x: 590, y: 205, label: 'Overloaded\nServer', load: 95, alert: true },
            ],
            edges: [
              { from: 'u', to: 'q', dx1: 52, dy1: -4, dx2: -40, dy2: 2, alert: true, label: 'queued!', packets: [{ type: 'slow', speed: 0.18 }, { type: 'slow', speed: 0.18, offset: 0.35 }, { type: 'slow', speed: 0.18, offset: 0.7 }] },
              { from: 'q', to: 's', dx1: 40, dy1: 0, dx2: -40, dy2: 0, alert: true, label: 'p99 = 1.8s', packets: [{ type: 'slow', speed: 0.14 }] },
            ],
          },
        },
      ],
    },

    {
      id: 'napkin-math',
      moduleId: 'foundations',
      title: 'Napkin Math',
      subtitle: 'Back-of-the-envelope numbers every engineer can compute in 30 seconds.',
      duration: '7 min',
      level: 'Beginner',
      objectives: [
        'Convert daily users into average & peak QPS',
        'Estimate 5-year storage size from row/media bytes',
        'Pick memory vs SSD vs network based on latency numbers',
      ],
      steps: [
        {
          shortTitle: 'DAU to QPS',
          tag: 'TECHNIQUE',
          tagTone: 'blue',
          heading: '1 day ≈ 100,000 seconds (86,400)',
          body: 'If an app has 10M daily active users making 10 requests/day = 100M requests/day.\n\nDivide by ~100,000 seconds -> ~1,000 QPS average. Peak traffic is typically 3x average = ~3,000 QPS.',
          changes: [{ text: '100M req/day ÷ 86,400s ≈ 1,150 avg QPS (3.5k peak)' }],
          unlockLearn: 1,
          metrics: [
            { label: 'DAU', value: '10 M' },
            { label: 'AVG QPS', value: '1,150 / s' },
            { label: 'PEAK QPS', value: '3,500 / s', accent: 'green' },
          ],
          legend: ['request'],
          diagram: {
            nodes: [
              { id: 'c', kind: 'crowd', x: 205, y: 210, label: '10M DAU' },
              { id: 's', kind: 'hex', color: 'blue', icon: 'server', x: 525, y: 195, label: 'Cluster\n(3.5k QPS)', load: 48 },
            ],
            edges: [
              { from: 'c', to: 's', dx1: 55, dy1: -6, dx2: -40, dy2: 6, label: '3,500 req/s peak', packets: [{ type: 'request', speed: 0.5 }, { type: 'request', speed: 0.5, offset: 0.5 }] },
            ],
          },
        },
        {
          shortTitle: 'Storage',
          tag: 'TECHNIQUE',
          tagTone: 'violet',
          heading: 'Bytes × Writes/day × 365 × Years',
          body: 'Suppose users post 2M short records/day, each 500 bytes.\n\n2M × 500 B = 1 GB/day -> 365 GB/year -> ~1.8 TB over 5 years. Easily fits on one replicated SSD database!',
          changes: [{ text: '5-year text storage: ~1.8 TB (fits on 1 DB node)' }],
          unlockLearn: 3,
          metrics: [
            { label: 'DAILY GROWTH', value: '1 GB / day' },
            { label: '1 YEAR', value: '365 GB' },
            { label: '5 YEARS', value: '1.8 TB', accent: 'green' },
          ],
          legend: ['cache'],
          diagram: {
            nodes: [
              { id: 's', kind: 'hex', color: 'blue', icon: 'server', x: 245, y: 205, label: 'App\n2M writes/d' },
              { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 530, y: 195, label: 'SSD DB\n1.8 TB (5y)', load: 25 },
            ],
            edges: [
              { from: 's', to: 'db', dx1: 42, dy1: -4, dx2: -40, dy2: 4, label: '1 GB / day', packets: [{ type: 'cache', speed: 0.36 }] },
            ],
          },
        },
      ],
    },

    // ==================== 02. SCALING ====================
    {
      id: 'load-balancing',
      moduleId: 'scaling',
      title: 'Load Balancing',
      subtitle: 'Distribute traffic across healthy servers and route around crashes automatically.',
      duration: '9 min',
      level: 'Beginner',
      objectives: [
        'L4 (TCP) vs L7 (HTTP path/header) load balancing',
        'Round-robin vs least-connections routing',
        'Health checks draining crashed nodes automatically',
      ],
      steps: [
        {
          shortTitle: 'Single box',
          tag: 'PROBLEM',
          tagTone: 'danger',
          heading: 'One server hits a ceiling (and crashes)',
          body: 'When all traffic lands on a single box, CPU hits 92% and one hardware failure takes the whole product offline.',
          changes: [{ warn: true, text: 'Single point of failure at 92% CPU' }],
          unlockLearn: 0,
          metrics: [
            { label: 'ACTIVE SERVERS', value: '1' },
            { label: 'P95 LATENCY', value: '480 ms', accent: 'danger' },
            { label: 'AVAILABILITY', value: '99.0%' },
          ],
          legend: ['slow'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 195, y: 210, label: '8,000 users' },
              { id: 's', kind: 'hex', color: 'red', icon: 'server', x: 525, y: 200, label: 'App Server', load: 92, alert: true },
            ],
            edges: [{ from: 'u', to: 's', dx1: 54, dy1: -4, dx2: -42, dy2: 4, alert: true, label: 'saturated', packets: [{ type: 'slow', speed: 0.25 }] }],
          },
        },
        {
          shortTitle: 'Add LB',
          tag: 'TECHNIQUE',
          tagTone: 'green',
          heading: 'Place a Load Balancer in front of 3 replicas',
          body: 'The Load Balancer sits at a single public IP and spreads incoming HTTP requests across 3 identical app servers using Round Robin or Least Connections.',
          changes: [{ text: 'Added Load Balancer + 3 App Servers (CPU drops to 31%)' }],
          unlockLearn: 2,
          metrics: [
            { label: 'ACTIVE SERVERS', value: '3', accent: 'green' },
            { label: 'P95 LATENCY', value: '45 ms', accent: 'green' },
            { label: 'AVG CPU', value: '31%' },
          ],
          legend: ['request', 'response'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 160, y: 210, label: '8,000 users' },
              { id: 'lb', kind: 'hex', color: 'orange', icon: 'balancer', x: 370, y: 205, label: 'Load\nBalancer' },
              { id: 's1', kind: 'hex', color: 'blue', icon: 'server', x: 590, y: 100, label: 'App 1', load: 31 },
              { id: 's2', kind: 'hex', color: 'blue', icon: 'server', x: 590, y: 205, label: 'App 2', load: 30 },
              { id: 's3', kind: 'hex', color: 'blue', icon: 'server', x: 590, y: 310, label: 'App 3', load: 32 },
            ],
            edges: [
              { from: 'u', to: 'lb', dx1: 50, dy1: 0, dx2: -40, dy2: 0, label: 'HTTPS', packets: [{ type: 'request', speed: 0.45 }] },
              { from: 'lb', to: 's1', dx1: 35, dy1: -18, dx2: -36, dy2: 14, packets: [{ type: 'request', speed: 0.45 }] },
              { from: 'lb', to: 's2', dx1: 38, dy1: 0, dx2: -38, dy2: 0, packets: [{ type: 'request', speed: 0.45, offset: 0.33 }] },
              { from: 'lb', to: 's3', dx1: 35, dy1: 18, dx2: -36, dy2: -14, packets: [{ type: 'request', speed: 0.45, offset: 0.66 }] },
            ],
          },
        },
        {
          shortTitle: 'Health check',
          tag: 'TECHNIQUE',
          tagTone: 'blue',
          heading: 'Automatic failover when a node dies',
          body: 'Every 5 seconds the Load Balancer pings `GET /health`. If App 2 stops responding, it is removed from the pool immediately — users never see an error.',
          changes: [{ text: 'App 2 failed health check; traffic routed to App 1 & App 3' }],
          unlockLearn: 3,
          metrics: [
            { label: 'HEALTHY NODES', value: '2 / 3' },
            { label: 'ERROR RATE', value: '0.0%', accent: 'green' },
            { label: 'AVG CPU', value: '47%' },
          ],
          legend: ['request'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 160, y: 210, label: '8,000 users' },
              { id: 'lb', kind: 'hex', color: 'orange', icon: 'balancer', x: 370, y: 205, label: 'Load\nBalancer' },
              { id: 's1', kind: 'hex', color: 'blue', icon: 'server', x: 590, y: 105, label: 'App 1', load: 47 },
              { id: 's2', kind: 'hex', color: 'red', icon: 'server', x: 590, y: 205, label: 'App 2', faded: true, badge: { text: 'Unhealthy', tone: 'danger' } },
              { id: 's3', kind: 'hex', color: 'blue', icon: 'server', x: 590, y: 305, label: 'App 3', load: 46 },
            ],
            edges: [
              { from: 'u', to: 'lb', dx1: 50, dy1: 0, dx2: -40, dy2: 0, packets: [{ type: 'request', speed: 0.45 }] },
              { from: 'lb', to: 's1', dx1: 35, dy1: -18, dx2: -36, dy2: 14, packets: [{ type: 'request', speed: 0.45 }] },
              { from: 'lb', to: 's2', dx1: 38, dy1: 0, dx2: -38, dy2: 0, style: 'dashed', label: 'drained' },
              { from: 'lb', to: 's3', dx1: 35, dy1: 18, dx2: -36, dy2: -14, packets: [{ type: 'request', speed: 0.45, offset: 0.5 }] },
            ],
          },
        },
      ],
    },

    {
      id: 'caching',
      moduleId: 'scaling',
      title: 'Caching',
      subtitle: 'Answer repeat reads from RAM in 1 ms instead of hitting disk every time.',
      duration: '10 min',
      level: 'Beginner',
      objectives: [
        'Cache-aside (lazy loading) read & miss path',
        'TTL safety nets and explicit invalidation on write',
        'How an 80%+ hit rate rescues an overloaded database',
      ],
      steps: [
        {
          shortTitle: 'Repeat reads',
          tag: 'PROBLEM',
          tagTone: 'danger',
          heading: '90% of traffic asks for the same 1% of items',
          body: 'Without a cache, every single product page view hits the Database. Even identical reads re-scan disk and burn DB CPU (90%).',
          changes: [{ warn: true, text: 'Database serving 100% of repeat reads at 90% CPU' }],
          unlockLearn: 0,
          metrics: [
            { label: 'CACHE HIT RATE', value: '0%' },
            { label: 'DB CPU', value: '90%', accent: 'danger' },
            { label: 'P95 LATENCY', value: '410 ms', accent: 'danger' },
          ],
          legend: ['slow'],
          diagram: {
            nodes: [
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 225, y: 215, label: 'App\nServer', load: 32 },
              { id: 'db', kind: 'cylinder', color: 'red', icon: 'db', x: 545, y: 195, label: 'Database', load: 90, alert: true },
            ],
            edges: [{ from: 'app', to: 'db', dx1: 42, dy1: -4, dx2: -42, dy2: 4, alert: true, bidir: true, label: 'every read hits disk', packets: [{ type: 'slow', speed: 0.25 }] }],
          },
        },
        {
          shortTitle: 'Cache hit',
          tag: 'TECHNIQUE',
          tagTone: 'green',
          heading: 'Cache-Aside: check Redis RAM first',
          body: 'Before touching the database, the App checks Redis (`GET product:42`). On a cache hit, the JSON comes straight from RAM in ~1 ms — the database never sees the request!',
          changes: [{ text: 'Added Redis cache: 85% hit rate, DB CPU drops to 24%' }],
          unlockLearn: 3,
          metrics: [
            { label: 'CACHE HIT RATE', value: '85%', accent: 'green' },
            { label: 'DB CPU', value: '24%', accent: 'green' },
            { label: 'P95 LATENCY', value: '18 ms', accent: 'green' },
          ],
          legend: ['cache', 'response'],
          diagram: {
            nodes: [
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 195, y: 215, label: 'App\nServer', load: 30 },
              { id: 'cache', kind: 'cylinder', color: 'green', icon: 'bolt', x: 430, y: 120, label: 'Redis\nCache', load: 22, badge: { text: '1 ms hit', tone: 'green' } },
              { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 605, y: 235, label: 'Database', load: 24, faded: true },
            ],
            edges: [
              { from: 'app', to: 'cache', dx1: 35, dy1: -18, dx2: -36, dy2: 14, bidir: true, label: '85% HIT · 1 ms', packets: [{ type: 'cache', speed: 0.55 }, { type: 'response', reverse: true, speed: 0.55, offset: 0.5 }] },
              { from: 'app', to: 'db', dx1: 42, dy1: 4, dx2: -42, dy2: -4, style: 'dashed', label: '15% miss only' },
            ],
          },
        },
        {
          shortTitle: 'Invalidation',
          tag: 'TECHNIQUE',
          tagTone: 'blue',
          heading: 'Keep stale data out: delete on write + TTL',
          body: 'When a seller updates a price in the Database, delete `product:42` from Redis (`DEL`) so the next read refills fresh data. Always pair with a TTL (e.g. 5 min) as a safety net.',
          changes: [{ text: 'Write path invalidates key; TTL bounds staleness' }],
          unlockLearn: 3,
          metrics: [
            { label: 'STALENESS WINDOW', value: '< 10 ms' },
            { label: 'SAFETY TTL', value: '300 s' },
            { label: 'DB CPU', value: '24%', accent: 'green' },
          ],
          legend: ['request', 'cache'],
          diagram: {
            nodes: [
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 195, y: 215, label: 'App\nServer', load: 28 },
              { id: 'cache', kind: 'cylinder', color: 'green', icon: 'bolt', x: 445, y: 115, label: 'Redis\nCache', load: 18 },
              { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 590, y: 245, label: 'Database', load: 24 },
            ],
            edges: [
              { from: 'app', to: 'db', dx1: 42, dy1: 6, dx2: -42, dy2: -6, label: '1. UPDATE price', packets: [{ type: 'request', speed: 0.42 }] },
              { from: 'app', to: 'cache', dx1: 35, dy1: -18, dx2: -36, dy2: 14, label: '2. DEL product:42', packets: [{ type: 'cache', speed: 0.42, offset: 0.45 }] },
            ],
          },
        },
      ],
    },

    {
      id: 'cdn',
      moduleId: 'scaling',
      title: 'Content Delivery (CDN)',
      subtitle: 'Serve images, JS, and video from edge servers down the street from users.',
      duration: '7 min',
      level: 'Beginner',
      objectives: [
        'How edge PoPs cut cross-ocean latency',
        'Origin shield and Cache-Control headers',
      ],
      steps: [
        {
          shortTitle: 'Origin pull',
          tag: 'CONCEPT',
          tagTone: 'blue',
          heading: 'Edge cache hits avoid crossing the ocean',
          body: 'A CDN places 200+ edge servers near users worldwide. The first user in Sydney triggers an origin fetch; the next 100,000 Sydney users receive the file in 12 ms.',
          changes: [{ text: 'Sydney image fetch: 240 ms -> 12 ms via CDN PoP' }],
          unlockLearn: 2,
          metrics: [
            { label: 'EDGE HIT', value: '12 ms', accent: 'green' },
            { label: 'ORIGIN OFFLOAD', value: '94%', accent: 'green' },
          ],
          legend: ['request', 'response'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'laptop', x: 165, y: 220, label: 'Sydney user', pill: 'GET /hero.webp' },
              { id: 'cdn', kind: 'hex', color: 'green', icon: 'cdn', x: 405, y: 170, label: 'Sydney\nCDN PoP', badge: { text: 'HIT · 12 ms', tone: 'green' } },
              { id: 'orig', kind: 'cylinder', color: 'purple', icon: 'db', x: 625, y: 215, label: 'Origin\nVirginia', faded: true },
            ],
            edges: [
              { from: 'u', to: 'cdn', dx1: 45, dy1: -8, dx2: -38, dy2: 8, bidir: true, label: '12 ms', packets: [{ type: 'request', speed: 0.5 }, { type: 'response', reverse: true, speed: 0.5, offset: 0.5 }] },
              { from: 'cdn', to: 'orig', dx1: 40, dy1: 8, dx2: -38, dy2: -8, style: 'dashed', label: '6% cache miss' },
            ],
          },
        },
      ],
    },

    // ==================== 03. DATA & STORAGE ====================
    {
      id: 'replication',
      moduleId: 'data',
      title: 'Replication',
      subtitle: 'Keep standby copies of your database for high availability and read scaling.',
      duration: '9 min',
      level: 'Intermediate',
      objectives: [
        'Primary-replica write vs read splitting',
        'Synchronous vs asynchronous replication lag',
        'Promoting a replica during failover',
      ],
      steps: [
        {
          shortTitle: 'Primary + Replicas',
          tag: 'TECHNIQUE',
          tagTone: 'blue',
          heading: 'Writes go to Primary; reads spread across Replicas',
          body: 'One Primary node accepts all `INSERT/UPDATE` writes and streams its Write-Ahead Log (WAL) to two Read Replicas. Read-heavy queries spread across replicas.',
          changes: [{ text: 'Added 2 Read Replicas; primary read load cut by 70%' }],
          unlockLearn: 1,
          metrics: [
            { label: 'REPLICA LAG', value: '15 ms' },
            { label: 'PRIMARY CPU', value: '28%', accent: 'green' },
            { label: 'READ CAPACITY', value: '3×', accent: 'green' },
          ],
          legend: ['request', 'cache', 'response'],
          diagram: {
            nodes: [
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 185, y: 205, label: 'App\nCluster', load: 35 },
              { id: 'pri', kind: 'cylinder', color: 'purple', icon: 'db', x: 430, y: 120, label: 'Primary\n(R/W)', load: 28, badge: { text: 'Leader', tone: 'green' } },
              { id: 'r1', kind: 'cylinder', color: 'teal', icon: 'db', x: 605, y: 205, label: 'Replica 1\n(Read)', load: 32 },
              { id: 'r2', kind: 'cylinder', color: 'teal', icon: 'db', x: 430, y: 300, label: 'Replica 2\n(Read)', load: 30 },
            ],
            edges: [
              { from: 'app', to: 'pri', dx1: 36, dy1: -16, dx2: -36, dy2: 14, label: 'writes', packets: [{ type: 'request', speed: 0.42 }] },
              { from: 'app', to: 'r2', dx1: 36, dy1: 18, dx2: -36, dy2: -14, bidir: true, label: 'reads', packets: [{ type: 'response', reverse: true, speed: 0.42 }] },
              { from: 'pri', to: 'r1', dx1: 34, dy1: 12, dx2: -34, dy2: -12, label: 'WAL stream', packets: [{ type: 'cache', speed: 0.38 }] },
              { from: 'pri', to: 'r2', dx1: 0, dy1: 38, dx2: 0, dy2: -34, label: '15 ms lag', packets: [{ type: 'cache', speed: 0.38, offset: 0.4 }] },
            ],
          },
        },
        {
          shortTitle: 'Failover',
          tag: 'TECHNIQUE',
          tagTone: 'green',
          heading: 'If Primary dies, promote Replica 1',
          body: 'When the Primary fails health checks, the orchestrator promotes the freshest replica to be the new Primary and updates connection routing.',
          changes: [{ text: 'Replica 1 promoted to Leader; writes resume in < 10s' }],
          unlockLearn: 3,
          metrics: [
            { label: 'FAILOVER TIME', value: '8 s', accent: 'green' },
            { label: 'DATA LOSS (ASYNC)', value: '~15 ms' },
          ],
          legend: ['request', 'cache'],
          diagram: {
            nodes: [
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 185, y: 205, label: 'App\nCluster', load: 40 },
              { id: 'pri', kind: 'cylinder', color: 'red', icon: 'db', x: 430, y: 120, label: 'Old Primary', faded: true, badge: { text: 'Down', tone: 'danger' } },
              { id: 'r1', kind: 'cylinder', color: 'purple', icon: 'db', x: 605, y: 205, label: 'New Leader', load: 44, badge: { text: 'Promoted', tone: 'green' } },
              { id: 'r2', kind: 'cylinder', color: 'teal', icon: 'db', x: 430, y: 300, label: 'Replica 2', load: 26 },
            ],
            edges: [
              { from: 'app', to: 'r1', dx1: 42, dy1: 0, dx2: -42, dy2: 0, label: 'writes rerouted', packets: [{ type: 'request', speed: 0.45 }] },
              { from: 'r1', to: 'r2', dx1: -32, dy1: 18, dx2: 34, dy2: -14, label: 'WAL', packets: [{ type: 'cache', speed: 0.35 }] },
            ],
          },
        },
      ],
    },

    {
      id: 'sharding',
      moduleId: 'data',
      title: 'Sharding',
      subtitle: 'Split massive tables horizontally across independent database machines.',
      duration: '10 min',
      level: 'Intermediate',
      objectives: [
        'Choosing a shard key (tenant_id, user_id)',
        'Avoiding hot shards and cross-shard joins',
      ],
      steps: [
        {
          shortTitle: 'Shard router',
          tag: 'TECHNIQUE',
          tagTone: 'blue',
          heading: 'Partition data by customer or user ID',
          body: 'When a single database outgrows disk or write IOPS, split rows across shards: e.g. `hash(user_id) % 3`. Each shard holds ~33% of rows and writes.',
          changes: [{ text: 'Split 12 TB database into 3 × 4 TB shards' }],
          unlockLearn: 2,
          metrics: [
            { label: 'SHARDS', value: '3' },
            { label: 'WRITE IOPS', value: '3×', accent: 'green' },
            { label: 'PER-SHARD SIZE', value: '4 TB' },
          ],
          legend: ['request', 'response'],
          diagram: {
            nodes: [
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 185, y: 205, label: 'Shard\nRouter' },
              { id: 's1', kind: 'cylinder', color: 'purple', icon: 'db', x: 520, y: 95, label: 'Shard 0\n(0..33%)', load: 34 },
              { id: 's2', kind: 'cylinder', color: 'purple', icon: 'db', x: 520, y: 205, label: 'Shard 1\n(34..66%)', load: 36 },
              { id: 's3', kind: 'cylinder', color: 'purple', icon: 'db', x: 520, y: 315, label: 'Shard 2\n(67..99%)', load: 33 },
            ],
            edges: [
              { from: 'app', to: 's1', dx1: 38, dy1: -18, dx2: -38, dy2: 14, label: 'uid % 3 == 0', packets: [{ type: 'request', speed: 0.42 }] },
              { from: 'app', to: 's2', dx1: 40, dy1: 0, dx2: -40, dy2: 0, label: 'uid % 3 == 1', packets: [{ type: 'request', speed: 0.42, offset: 0.35 }] },
              { from: 'app', to: 's3', dx1: 38, dy1: 18, dx2: -38, dy2: -14, label: 'uid % 3 == 2', packets: [{ type: 'request', speed: 0.42, offset: 0.7 }] },
            ],
          },
        },
      ],
    },

    // ==================== 04. COMMUNICATION ====================
    {
      id: 'message-queues',
      moduleId: 'comm',
      title: 'Message Queues',
      subtitle: 'Decouple slow background work so user requests return in 20 ms.',
      duration: '8 min',
      level: 'Intermediate',
      objectives: [
        'Async producer -> queue -> worker pool pattern',
        'Load leveling during traffic spikes',
        'Idempotency & dead-letter queues',
      ],
      steps: [
        {
          shortTitle: 'Enqueue & return',
          tag: 'TECHNIQUE',
          tagTone: 'green',
          heading: 'Return 202 Accepted immediately; process in background',
          body: 'Instead of making the user wait 3 seconds for PDF generation or email sending, push a job message onto a Queue (SQS / RabbitMQ / Kafka) and return immediately.\n\nWorkers pull jobs at their own steady pace.',
          changes: [{ text: 'Checkout latency drops from 3,200 ms -> 35 ms' }],
          unlockLearn: 3,
          metrics: [
            { label: 'USER LATENCY', value: '35 ms', accent: 'green' },
            { label: 'QUEUE DEPTH', value: '142 jobs' },
            { label: 'WORKERS', value: '4 active' },
          ],
          legend: ['request', 'event', 'response'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'laptop', x: 145, y: 215, label: 'buyer', pill: 'POST /order' },
              { id: 'api', kind: 'hex', color: 'blue', icon: 'server', x: 345, y: 205, label: 'Order\nAPI', load: 24 },
              { id: 'q', kind: 'hex', color: 'teal', icon: 'queue', x: 525, y: 120, label: 'Email & PDF\nQueue' },
              { id: 'w', kind: 'hex', color: 'orange', icon: 'server', x: 645, y: 255, label: 'Worker\nPool', load: 58 },
            ],
            edges: [
              { from: 'u', to: 'api', dx1: 42, dy1: 0, dx2: -38, dy2: 0, bidir: true, label: '35 ms', packets: [{ type: 'request', speed: 0.45 }, { type: 'response', reverse: true, speed: 0.45, offset: 0.5 }] },
              { from: 'api', to: 'q', dx1: 35, dy1: -18, dx2: -35, dy2: 14, label: 'enqueue job', packets: [{ type: 'event', speed: 0.45 }] },
              { from: 'q', to: 'w', dx1: 30, dy1: 18, dx2: -28, dy2: -18, label: 'consume', packets: [{ type: 'event', speed: 0.35, offset: 0.4 }] },
            ],
          },
        },
      ],
    },

    // ==================== 05. RELIABILITY ====================
    {
      id: 'rate-limiting',
      moduleId: 'reliability',
      title: 'Rate Limiting',
      subtitle: 'Protect APIs from abuse, noisy neighbors, and retry storms.',
      duration: '8 min',
      level: 'Intermediate',
      objectives: [
        'Token bucket & sliding window counters',
        'Returning HTTP 429 with Retry-After',
      ],
      steps: [
        {
          shortTitle: 'Token bucket',
          tag: 'TECHNIQUE',
          tagTone: 'blue',
          heading: 'Reject excess traffic at the edge with HTTP 429',
          body: 'An API Gateway tracks each client key in Redis using a Token Bucket. Normal users pass straight through; a scraper sending 5,000 req/s gets `429 Too Many Requests` before touching your database.',
          changes: [{ text: 'Scraper blocked at Gateway; core DB stays at 22% CPU' }],
          unlockLearn: 2,
          metrics: [
            { label: 'ALLOWED', value: '100 req/min', accent: 'green' },
            { label: 'BLOCKED (429)', value: '4,900 / s' },
            { label: 'DB CPU', value: '22%', accent: 'green' },
          ],
          legend: ['request', 'slow'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 165, y: 210, label: 'Clients + Bot' },
              { id: 'gw', kind: 'hex', color: 'orange', icon: 'shield', x: 385, y: 205, label: 'API\nGateway', badge: { text: '429 Guard', tone: 'green' } },
              { id: 'redis', kind: 'cylinder', color: 'green', icon: 'bolt', x: 385, y: 78, label: 'Redis\nBuckets' },
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 605, y: 205, label: 'Core\nService', load: 22 },
            ],
            edges: [
              { from: 'u', to: 'gw', dx1: 50, dy1: 0, dx2: -40, dy2: 0, label: 'burst 5k/s', packets: [{ type: 'slow', speed: 0.45 }, { type: 'request', speed: 0.45, offset: 0.5 }] },
              { from: 'gw', to: 'redis', dx1: 0, dy1: -36, dx2: 0, dy2: 36, bidir: true, label: 'DECR token' },
              { from: 'gw', to: 'app', dx1: 42, dy1: 0, dx2: -42, dy2: 0, label: '100/m allowed', packets: [{ type: 'request', speed: 0.35 }] },
            ],
          },
        },
      ],
    },

    // ==================== 06. ARCHITECTURE ====================
    {
      id: 'monolith-microservices',
      moduleId: 'arch',
      title: 'Monolith vs Microservices',
      subtitle: 'When one deployable unit beats 20 networked services — and when to split.',
      duration: '8 min',
      level: 'Intermediate',
      objectives: [
        'In-process function calls vs network RPC hops',
        'Independent scaling & team boundaries',
      ],
      steps: [
        {
          shortTitle: 'Modular monolith',
          tag: 'CONCEPT',
          tagTone: 'blue',
          heading: 'Start with a clean modular monolith',
          body: 'Inside one process, calling `billing.charge()` takes nanoseconds and shares a single database transaction. Split out a service only when a team or scaling bottleneck truly demands it.',
          changes: [{ text: '0.01 ms internal calls; 1 deploy pipeline' }],
          unlockLearn: 2,
          metrics: [
            { label: 'INTERNAL CALLS', value: '0.01 ms', accent: 'green' },
            { label: 'NETWORK HOPS', value: '1' },
          ],
          legend: ['request', 'response'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'laptop', x: 185, y: 215, label: 'Client' },
              { id: 'm', kind: 'hex', color: 'blue', icon: 'cube', x: 430, y: 200, label: 'Modular\nMonolith', load: 34 },
              { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 625, y: 200, label: 'Shared DB', load: 28 },
            ],
            edges: [
              { from: 'u', to: 'm', dx1: 48, dy1: -4, dx2: -42, dy2: 4, bidir: true, label: 'HTTP', packets: [{ type: 'request', speed: 0.4 }, { type: 'response', reverse: true, speed: 0.4, offset: 0.5 }] },
              { from: 'm', to: 'db', dx1: 40, dy1: 0, dx2: -38, dy2: 0, bidir: true, label: 'ACID Tx' },
            ],
          },
        },
      ],
    },

    // ==================== 07. SECURITY ====================
    {
      id: 'authentication',
      moduleId: 'security',
      title: 'Authentication',
      subtitle: 'Sessions, JWTs, OAuth2, and where tokens are verified.',
      duration: '8 min',
      level: 'Beginner',
      objectives: [
        'Stateful session cookies vs stateless JWTs',
        'Short-lived access tokens + refresh rotation',
      ],
      steps: [
        {
          shortTitle: 'Verify token',
          tag: 'TECHNIQUE',
          tagTone: 'blue',
          heading: 'Verify signatures at the gateway before routing',
          body: 'Clients present an `HttpOnly` cookie or `Authorization: Bearer` JWT. The gateway checks the cryptographic signature (or Redis session) and injects `X-User-Id` downstream.',
          changes: [{ text: 'Verified identity in < 1 ms at edge' }],
          unlockLearn: 2,
          metrics: [
            { label: 'TOKEN TTL', value: '15 min' },
            { label: 'VERIFY COST', value: '0.4 ms', accent: 'green' },
          ],
          legend: ['request', 'handshake'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'laptop', x: 175, y: 215, label: 'Browser', pill: 'Cookie / JWT' },
              { id: 'auth', kind: 'hex', color: 'orange', icon: 'shield', x: 410, y: 205, label: 'Auth\nGateway' },
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 610, y: 205, label: 'Backend\nAPI', load: 24 },
            ],
            edges: [
              { from: 'u', to: 'auth', dx1: 48, dy1: 0, dx2: -40, dy2: 0, label: 'Bearer JWT', packets: [{ type: 'handshake', speed: 0.4 }] },
              { from: 'auth', to: 'app', dx1: 40, dy1: 0, dx2: -40, dy2: 0, label: 'X-User-Id: 42', packets: [{ type: 'request', speed: 0.4, offset: 0.5 }] },
            ],
          },
        },
      ],
    },

    // ==================== 08. SHIPPING ====================
    {
      id: 'ci-cd-deployments',
      moduleId: 'shipping',
      title: 'CI/CD & Zero-Downtime Deploys',
      subtitle: 'Rolling updates, blue-green switches, and canary rollouts.',
      duration: '6 min',
      level: 'Beginner',
      objectives: [
        'Rolling & canary traffic shifting (5% -> 50% -> 100%)',
        'Instant rollback on error spikes',
      ],
      steps: [
        {
          shortTitle: 'Canary 5%',
          tag: 'TECHNIQUE',
          tagTone: 'green',
          heading: 'Send 5% of live traffic to v2 before full rollout',
          body: 'Instead of replacing every server at once, spin up a v2 Canary and send 5% of requests to it. If p99 latency and 5xx errors stay flat for 10 minutes, shift 100% safely.',
          changes: [{ text: 'Canary v2 healthy at 5% traffic · 0 errors' }],
          unlockLearn: 2,
          metrics: [
            { label: 'CANARY SPLIT', value: '5% v2', accent: 'green' },
            { label: '5XX ERRORS', value: '0.00%', accent: 'green' },
          ],
          legend: ['request', 'event'],
          diagram: {
            nodes: [
              { id: 'lb', kind: 'hex', color: 'orange', icon: 'balancer', x: 210, y: 205, label: 'Traffic\nRouter' },
              { id: 'v1', kind: 'hex', color: 'blue', icon: 'server', x: 525, y: 125, label: 'Fleet v1\n(95%)', load: 42 },
              { id: 'v2', kind: 'hex', color: 'green', icon: 'server', x: 525, y: 275, label: 'Canary v2\n(5%)', load: 18, badge: { text: 'Healthy', tone: 'green' } },
            ],
            edges: [
              { from: 'lb', to: 'v1', dx1: 38, dy1: -14, dx2: -38, dy2: 14, label: '95%', packets: [{ type: 'request', speed: 0.5 }, { type: 'request', speed: 0.5, offset: 0.5 }] },
              { from: 'lb', to: 'v2', dx1: 38, dy1: 14, dx2: -38, dy2: -14, label: '5% canary', packets: [{ type: 'event', speed: 0.35 }] },
            ],
          },
        },
      ],
    },

    // ==================== 09. WHOLE SYSTEMS ====================
    {
      id: 'url-shortener',
      moduleId: 'systems',
      title: 'Design a URL Shortener',
      subtitle: 'Turn 100M links/day into 5 ms redirects with caching & base62 IDs.',
      duration: '12 min',
      level: 'Intermediate',
      objectives: [
        '100:1 read-to-write ratio shapes the architecture',
        'Base62 short codes from unique IDs',
        '301 vs 302 redirects + Redis hot-link cache',
      ],
      steps: [
        {
          shortTitle: 'Create & redirect',
          tag: 'TECHNIQUE',
          tagTone: 'green',
          heading: 'Fast 302 redirects backed by Redis + Sharded DB',
          body: 'Shortening is rare (writes), while clicking links is 100× more frequent (reads).\n\n1. `POST /shorten` generates a unique 64-bit ID -> Base62 (`aZ91kQ`) and stores it.\n2. `GET /aZ91kQ` hits Redis in 2 ms and responds `302 Found` with `Location: ...`.',
          changes: [{ text: '95% of clicks served directly from Redis in 2 ms' }],
          unlockLearn: 3,
          metrics: [
            { label: 'READ QPS', value: '12,000 / s' },
            { label: 'REDIRECT P95', value: '5 ms', accent: 'green' },
            { label: 'CACHE HIT', value: '95%', accent: 'green' },
          ],
          legend: ['request', 'cache', 'response'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 155, y: 215, label: '12k clicks/s' },
              { id: 'api', kind: 'hex', color: 'blue', icon: 'server', x: 375, y: 205, label: 'Redirect\nService', load: 34 },
              { id: 'redis', kind: 'cylinder', color: 'green', icon: 'bolt', x: 585, y: 115, label: 'Redis\nHot URLs', load: 26 },
              { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 585, y: 285, label: 'URL Store\n(Base62)', load: 18 },
            ],
            edges: [
              { from: 'u', to: 'api', dx1: 48, dy1: 0, dx2: -38, dy2: 0, bidir: true, label: '302 Found', packets: [{ type: 'request', speed: 0.5 }, { type: 'response', reverse: true, speed: 0.5, offset: 0.5 }] },
              { from: 'api', to: 'redis', dx1: 35, dy1: -16, dx2: -36, dy2: 14, bidir: true, label: '95% hit', packets: [{ type: 'cache', speed: 0.55 }] },
              { from: 'api', to: 'db', dx1: 35, dy1: 16, dx2: -36, dy2: -14, style: 'dashed', label: '5% miss + writes' },
            ],
          },
        },
      ],
    },
  ];
})(window);
