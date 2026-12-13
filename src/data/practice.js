(function (global) {
  'use strict';

  const SD = (global.SD = global.SD || {});

  SD.PRACTICE = [
    {
      id: 'db-melting',
      category: 'Fix the incident',
      title: 'The database is melting',
      topic: 'Caching',
      level: 'Beginner',
      duration: '3 min',
      summary: 'Product pages hit 450 ms and DB CPU hits 92% after a traffic surge.',
      prompt: 'Your shop made the front page of a big news site. Product pages now take almost half a second, and the database is 92% busy.\n\nThe app server is comfortable at 30% CPU. Looking at the queries, nine in ten are reads of the same few hundred products.',
      question: 'What do you do first?',
      lessonLink: '#/caching/2',
      lessonLabel: 'See the Caching lesson',
      legend: ['request', 'response', 'slow', 'cache'],
      beforeMetrics: [
        { label: 'PAGE LOAD (P95)', value: '450 ms', accent: 'danger' },
        { label: 'DATABASE CPU', value: '92%', accent: 'danger' },
        { label: 'APP SERVER CPU', value: '30%' },
        { label: 'ADDED COST', value: '$0' },
      ],
      beforeDiagram: {
        nodes: [
          { id: 'u', kind: 'crowd', x: 145, y: 270, label: '20,000 shoppers' },
          { id: 'lb', kind: 'hex', color: 'orange', icon: 'balancer', x: 300, y: 205, label: 'Load\nBalancer' },
          { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 455, y: 145, label: 'App\nServer', load: 30 },
          { id: 'db', kind: 'cylinder', color: 'red', icon: 'db', x: 615, y: 95, label: 'Database', load: 92, alert: true, badge: { text: 'Melting!', tone: 'danger' } },
        ],
        edges: [
          { from: 'u', to: 'lb', dx1: 44, dy1: -16, dx2: -36, dy2: 14, bidir: true, packets: [{ type: 'request', speed: 0.45 }] },
          { from: 'lb', to: 'app', dx1: 35, dy1: -14, dx2: -35, dy2: 14, bidir: true, packets: [{ type: 'request', speed: 0.45, offset: 0.25 }] },
          { from: 'app', to: 'db', dx1: 36, dy1: -14, dx2: -36, dy2: 14, alert: true, bidir: true, label: '90% repeat reads', packets: [{ type: 'slow', speed: 0.2 }, { type: 'slow', reverse: true, speed: 0.2, offset: 0.5 }] },
        ],
      },
      options: [
        {
          key: 'A',
          text: 'Add two more app servers',
          correct: false,
          why: 'The app server is only at 30% CPU. Adding more app servers sends even more concurrent queries into the already-overloaded database.',
        },
        {
          key: 'B',
          text: 'Put an in-memory cache in front of the database',
          correct: true,
          why: 'Nine reads in ten ask for the same few hundred products, so most of them never need the database at all. With 80% of reads answered from memory, the database drops to 25% and pages come back in 40 ms.\n\nKeep the cache honest: delete an entry when its product changes, and give every entry a TTL as a safety net.',
          takeaway: 'Find the bottleneck first, then take work away from it. Reads that repeat are the cheapest work to remove.',
          afterMetrics: [
            { label: 'PAGE LOAD (P95)', value: '40 ms', accent: 'green' },
            { label: 'DATABASE CPU', value: '25%', accent: 'green' },
            { label: 'APP SERVER CPU', value: '32%', accent: 'green' },
            { label: 'ADDED COST', value: '+$120 / mo', accent: 'green' },
          ],
          afterDiagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 145, y: 270, label: '20,000 shoppers' },
              { id: 'lb', kind: 'hex', color: 'orange', icon: 'balancer', x: 300, y: 205, label: 'Load\nBalancer' },
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 455, y: 145, label: 'App\nServer', load: 32 },
              { id: 'cache', kind: 'cylinder', color: 'green', icon: 'bolt', x: 615, y: 275, label: 'Redis\nCache', load: 28, badge: { text: '80% HIT', tone: 'green' } },
              { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 615, y: 95, label: 'Database', load: 25 },
            ],
            edges: [
              { from: 'u', to: 'lb', dx1: 44, dy1: -16, dx2: -36, dy2: 14, bidir: true, packets: [{ type: 'request', speed: 0.5 }, { type: 'response', reverse: true, speed: 0.5, offset: 0.5 }] },
              { from: 'lb', to: 'app', dx1: 35, dy1: -14, dx2: -35, dy2: 14, bidir: true, packets: [{ type: 'request', speed: 0.5 }] },
              { from: 'app', to: 'cache', dx1: 36, dy1: 16, dx2: -36, dy2: -16, bidir: true, label: '1 ms RAM', packets: [{ type: 'cache', speed: 0.6 }] },
              { from: 'app', to: 'db', dx1: 36, dy1: -14, dx2: -36, dy2: 14, style: 'dashed', label: '20% misses' },
            ],
          },
        },
        {
          key: 'C',
          text: 'Move the database to a machine twice the size',
          correct: false,
          why: 'Vertical scaling buys temporary breathing room at 2-4x the price, requires downtime to resize, and still wastes CPU recomputing identical reads.',
        },
        {
          key: 'D',
          text: 'Serve the product photos from a CDN',
          correct: false,
          why: 'Images are static files; moving them to a CDN speeds up asset downloads, not the slow HTML/API query melting your database.',
        },
      ],
    },

    {
      id: 'checkout-hangs',
      category: 'Fix the incident',
      title: 'Checkout hangs for 4 seconds',
      topic: 'Message Queues',
      level: 'Beginner',
      duration: '3 min',
      summary: 'Users click "Pay Now" and wait 4 seconds while PDF invoices and emails send.',
      prompt: 'Your payment charges in 120 ms, but checkout requests take 4,100 ms because the server waits to render a PDF receipt and call an external SMTP email provider before replying.',
      question: 'How do you make checkout snappy without losing receipts?',
      lessonLink: '#/message-queues/1',
      lessonLabel: 'See the Message Queues lesson',
      legend: ['request', 'slow', 'event', 'response'],
      beforeMetrics: [
        { label: 'CHECKOUT P95', value: '4,100 ms', accent: 'danger' },
        { label: 'TIMEOUT ERRORS', value: '3.8%', accent: 'danger' },
        { label: 'ORDER API CPU', value: '45%' },
      ],
      beforeDiagram: {
        nodes: [
          { id: 'u', kind: 'laptop', x: 165, y: 215, label: 'buyer', pill: 'POST /checkout' },
          { id: 'api', kind: 'hex', color: 'blue', icon: 'server', x: 390, y: 205, label: 'Checkout\nAPI', load: 45 },
          { id: 'smtp', kind: 'hex', color: 'red', icon: 'cube', x: 610, y: 205, label: 'PDF + SMTP', alert: true, badge: { text: '3,900 ms', tone: 'danger' } },
        ],
        edges: [
          { from: 'u', to: 'api', dx1: 48, dy1: 0, dx2: -38, dy2: 0, bidir: true, alert: true, label: 'blocked 4.1s', packets: [{ type: 'slow', speed: 0.15 }] },
          { from: 'api', to: 'smtp', dx1: 40, dy1: 0, dx2: -40, dy2: 0, alert: true, bidir: true, label: 'synchronous wait', packets: [{ type: 'slow', speed: 0.15 }] },
        ],
      },
      options: [
        {
          key: 'A',
          text: 'Increase the browser HTTP timeout to 30 seconds',
          correct: false,
          why: 'Users still stare at a spinner for 4+ seconds and abandon their carts if the email server hiccups.',
        },
        {
          key: 'B',
          text: 'Push a receipt job to a queue after payment and return 200 immediately',
          correct: true,
          why: 'Once payment succeeds and the order row is saved, enqueue an `OrderPlaced` job to a durable Message Queue and respond in 140 ms. Background workers render the PDF and send the email with automatic retries.',
          takeaway: 'Never block a user HTTP request on slow third-party side effects like email, PDFs, or webhooks.',
          afterMetrics: [
            { label: 'CHECKOUT P95', value: '140 ms', accent: 'green' },
            { label: 'TIMEOUT ERRORS', value: '0.0%', accent: 'green' },
            { label: 'ORDER API CPU', value: '26%', accent: 'green' },
          ],
          afterDiagram: {
            nodes: [
              { id: 'u', kind: 'laptop', x: 145, y: 215, label: 'buyer', pill: '140 ms OK' },
              { id: 'api', kind: 'hex', color: 'blue', icon: 'server', x: 345, y: 205, label: 'Checkout\nAPI', load: 26 },
              { id: 'q', kind: 'hex', color: 'teal', icon: 'queue', x: 520, y: 120, label: 'Receipt\nQueue' },
              { id: 'w', kind: 'hex', color: 'green', icon: 'server', x: 635, y: 255, label: 'Worker', load: 35 },
            ],
            edges: [
              { from: 'u', to: 'api', dx1: 44, dy1: 0, dx2: -38, dy2: 0, bidir: true, label: '140 ms', packets: [{ type: 'request', speed: 0.5 }, { type: 'response', reverse: true, speed: 0.5, offset: 0.5 }] },
              { from: 'api', to: 'q', dx1: 35, dy1: -16, dx2: -35, dy2: 14, label: 'enqueue', packets: [{ type: 'event', speed: 0.45 }] },
              { from: 'q', to: 'w', dx1: 30, dy1: 18, dx2: -28, dy2: -18, label: 'async email', packets: [{ type: 'event', speed: 0.4, offset: 0.4 }] },
            ],
          },
        },
        {
          key: 'C',
          text: 'Skip sending receipts during busy hours',
          correct: false,
          why: 'Dropping transactional receipts damages customer trust and violates compliance.',
        },
      ],
    },

    {
      id: 'sticky-session-trap',
      category: 'Spot the weak point',
      title: 'Why is Server 1 at 90% while Server 2 naps?',
      topic: 'Load Balancing',
      level: 'Beginner',
      duration: '2 min',
      summary: 'A 3-node cluster has uneven CPU load and logs users out during deploys.',
      prompt: 'You added a Load Balancer in front of 3 App Servers, yet App 1 sits at 88% CPU while App 2 and App 3 sit at 18%. Worse, restarting App 1 logs out thousands of users.',
      question: 'Which design flaw is causing both problems?',
      lessonLink: '#/load-balancing/2',
      lessonLabel: 'See Load Balancing',
      legend: ['request', 'slow'],
      beforeMetrics: [
        { label: 'APP 1 CPU', value: '88%', accent: 'danger' },
        { label: 'APP 2 / 3 CPU', value: '18%' },
        { label: 'DEPLOY LOGOUTS', value: 'Yes', accent: 'danger' },
      ],
      beforeDiagram: {
        nodes: [
          { id: 'lb', kind: 'hex', color: 'orange', icon: 'balancer', x: 225, y: 205, label: 'Sticky\nLB' },
          { id: 's1', kind: 'hex', color: 'red', icon: 'server', x: 540, y: 95, label: 'App 1\n(RAM auth)', load: 88, alert: true },
          { id: 's2', kind: 'hex', color: 'blue', icon: 'server', x: 540, y: 205, label: 'App 2', load: 18 },
          { id: 's3', kind: 'hex', color: 'blue', icon: 'server', x: 540, y: 315, label: 'App 3', load: 17 },
        ],
        edges: [
          { from: 'lb', to: 's1', dx1: 38, dy1: -18, dx2: -38, dy2: 14, alert: true, label: 'pinned IP', packets: [{ type: 'slow', speed: 0.45 }, { type: 'slow', speed: 0.45, offset: 0.5 }] },
          { from: 'lb', to: 's2', dx1: 40, dy1: 0, dx2: -40, dy2: 0, style: 'dashed' },
          { from: 'lb', to: 's3', dx1: 38, dy1: 18, dx2: -38, dy2: -14, style: 'dashed' },
        ],
      },
      options: [
        {
          key: 'A',
          text: 'Sessions are stored in App Server RAM with sticky routing',
          correct: true,
          why: 'Storing sessions in local server memory forces the Load Balancer to pin users to one box (corporate NAT IPs skew traffic to App 1) and loses sessions on restart. Moving sessions to shared Redis makes every App Server stateless and evenly balanced.',
          takeaway: 'Keep application servers stateless; store session state in a shared store like Redis.',
          afterMetrics: [
            { label: 'ALL APP CPU', value: '41%', accent: 'green' },
            { label: 'DEPLOY LOGOUTS', value: '0', accent: 'green' },
          ],
          afterDiagram: {
            nodes: [
              { id: 'lb', kind: 'hex', color: 'orange', icon: 'balancer', x: 205, y: 205, label: 'Round-Robin\nLB' },
              { id: 's1', kind: 'hex', color: 'blue', icon: 'server', x: 455, y: 105, label: 'App 1', load: 41 },
              { id: 's2', kind: 'hex', color: 'blue', icon: 'server', x: 455, y: 205, label: 'App 2', load: 40 },
              { id: 's3', kind: 'hex', color: 'blue', icon: 'server', x: 455, y: 305, label: 'App 3', load: 42 },
              { id: 'redis', kind: 'cylinder', color: 'green', icon: 'bolt', x: 650, y: 205, label: 'Shared\nSessions' },
            ],
            edges: [
              { from: 'lb', to: 's1', dx1: 36, dy1: -16, dx2: -36, dy2: 14, packets: [{ type: 'request', speed: 0.45 }] },
              { from: 'lb', to: 's2', dx1: 38, dy1: 0, dx2: -38, dy2: 0, packets: [{ type: 'request', speed: 0.45, offset: 0.33 }] },
              { from: 'lb', to: 's3', dx1: 36, dy1: 16, dx2: -36, dy2: -14, packets: [{ type: 'request', speed: 0.45, offset: 0.66 }] },
              { from: 's2', to: 'redis', dx1: 38, dy1: 0, dx2: -38, dy2: 0, bidir: true, label: 'shared state' },
            ],
          },
        },
        {
          key: 'B',
          text: 'DNS TTL is set to 5 minutes',
          correct: false,
          why: 'DNS only resolves the Load Balancer IP; uneven backend server load happens behind the Load Balancer.',
        },
      ],
    },

    {
      id: 'qps-napkin-math',
      category: 'Do the math',
      title: 'Size a URL shortener for 50M daily clicks',
      topic: 'Napkin Math',
      level: 'Beginner',
      duration: '3 min',
      summary: 'Convert 50M redirects/day into peak QPS and 5-year storage.',
      prompt: 'Your URL shortener handles 50 million redirects per day (peak is 3x average) and creates 500,000 new short links per day (500 bytes per record).',
      question: 'Roughly what are Peak Read QPS and 5-year DB storage?',
      lessonLink: '#/napkin-math/1',
      lessonLabel: 'See Napkin Math',
      legend: ['request'],
      beforeMetrics: [
        { label: 'DAILY CLICKS', value: '50 M / day' },
        { label: 'NEW LINKS', value: '500k / day' },
        { label: 'RECORD SIZE', value: '500 bytes' },
      ],
      beforeDiagram: {
        nodes: [
          { id: 'c', kind: 'crowd', x: 185, y: 215, label: '50M clicks/d' },
          { id: 's', kind: 'hex', color: 'blue', icon: 'server', x: 430, y: 205, label: 'Redirect\nAPI' },
          { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 625, y: 205, label: '5-Year\nStore' },
        ],
        edges: [
          { from: 'c', to: 's', dx1: 50, dy1: 0, dx2: -40, dy2: 0, label: '? peak QPS', packets: [{ type: 'request', speed: 0.45 }] },
          { from: 's', to: 'db', dx1: 40, dy1: 0, dx2: -38, dy2: 0, label: '? TB (5y)' },
        ],
      },
      options: [
        {
          key: 'A',
          text: '~1,750 peak QPS and ~450 GB over 5 years',
          correct: true,
          why: '50M / 86,400s ≈ 580 avg QPS × 3 ≈ 1,740 peak QPS.\n500,000 × 500 B = 250 MB/day × 365 × 5 ≈ 456 GB over 5 years. Easily served by 1-2 app nodes + Redis + one replicated SSD database!',
          takeaway: 'Divide daily events by ~86,400 (or 100,000 for mental speed) and multiply by 3 for peak.',
          afterMetrics: [
            { label: 'PEAK READ QPS', value: '~1,740 / s', accent: 'green' },
            { label: 'DAILY STORAGE', value: '250 MB / d', accent: 'green' },
            { label: '5-YEAR TOTAL', value: '~456 GB', accent: 'green' },
          ],
        },
        {
          key: 'B',
          text: '~50,000 peak QPS and ~45 TB over 5 years',
          correct: false,
          why: 'Check your powers of 10: 500k × 500 bytes is 250 MB/day (not 25 GB/day), and 50M/day is ~580/sec average.',
        },
      ],
    },

    {
      id: 'quiz-foundations',
      category: 'Quick check',
      title: 'Module 01 Quiz: Request Lifecycle & Math',
      topic: '01. Foundations',
      level: 'Beginner',
      duration: '2 min',
      summary: 'Verify how DNS, TLS handshakes, and tail latency behave in production.',
      prompt: 'A user in London loads a page from a server in London (10 ms network RTT). The server runs 1 fast SQL query (5 ms), and the browser fetches 1 HTML + 20 assets over HTTP/2.',
      question: 'What cuts initial connection overhead the most for repeat visits?',
      lessonLink: '#/request-lifecycle/7',
      lessonLabel: 'Review Request Lifecycle',
      legend: ['handshake', 'response'],
      beforeMetrics: [
        { label: 'RTT', value: '10 ms' },
        { label: 'SQL QUERY', value: '5 ms' },
      ],
      beforeDiagram: {
        nodes: [
          { id: 'u', kind: 'laptop', x: 185, y: 215, label: 'London user', pill: 'HTTP/2 + Keep-Alive' },
          { id: 's', kind: 'hex', color: 'blue', icon: 'server', x: 525, y: 205, label: 'London\nServer', load: 18 },
        ],
        edges: [
          { from: 'u', to: 's', dx1: 48, dy1: 0, dx2: -40, dy2: 0, bidir: true, label: 'Reuse 1 TLS tunnel', packets: [{ type: 'handshake', speed: 0.4 }, { type: 'response', reverse: true, speed: 0.4, offset: 0.5 }] },
        ],
      },
      options: [
        {
          key: 'A',
          text: 'HTTP Keep-Alive + HTTP/2 multiplexing + DNS caching',
          correct: true,
          why: 'Caching DNS avoids the resolver hop, and HTTP/2 multiplexing reuses one warm TCP+TLS connection for all 21 files.',
          takeaway: 'Every avoided round trip shaves full network RTTs off page load.',
        },
        {
          key: 'B',
          text: 'Opening 20 separate TCP connections in parallel',
          correct: false,
          why: 'Twenty separate TCP + TLS handshakes waste CPU, sockets, and extra round trips.',
        },
      ],
    },
  ];
})(window);
