(function (global) {
  'use strict';

  const SD = (global.SD = global.SD || {});

  SD.BLUEPRINTS = [
    {
      id: 'saas',
      title: 'A SaaS web app',
      subtitle: 'Think of a project tracker, a CRM, or an invoicing tool.',
      tags: ['Many customers, one system', 'Mostly reads', 'Busy in office hours'],
      stages: [
        {
          scale: '100',
          label: '100 USERS',
          heading: 'One machine is more than enough',
          body: 'At 100 users you get a request every few seconds. Keep architecture boring: one VM running your App Server and one managed Database with automated nightly backups.',
          metrics: [
            { label: 'USERS', value: '100' },
            { label: 'PEAK TRAFFIC', value: '≈ 1 / s' },
            { label: 'DATA', value: '≈ 200 MB' },
            { label: 'APP SERVERS', value: '1' },
            { label: 'CLOUD BILL, ROUGHLY', value: '≈ $20 / mo', accent: 'green' },
          ],
          legend: ['request', 'response'],
          newItems: [
            { title: 'Single App + DB', lesson: '#/request-lifecycle/4', badge: 'Foundations · 4', text: 'One modular monolith handles auth, API, and HTML on a $20/mo box.' },
            { title: 'Nightly Backups', lesson: '#/replication/1', badge: 'Data · 1', text: 'Automated daily snapshots to object storage protect against mistakes.' },
          ],
          notYet: [
            'Load balancers & microservices — zero traffic justification at 1 req/s.',
            'Redis cache or read replicas — Postgres fits all 200 MB in RAM already.',
          ],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 165, y: 245, label: '100 users' },
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 400, y: 185, label: 'App Server\n(Monolith)', load: 8, lesson: '#/request-lifecycle/4', desc: 'Handles all HTTP requests and business logic in one deployable process.' },
              { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 610, y: 145, label: 'Database', load: 5, lesson: '#/replication/1', desc: 'Single managed PostgreSQL instance holding ~200 MB of tenant data.' },
              { id: 'bak', kind: 'box', color: 'yellow', icon: 'cube', x: 610, y: 280, label: 'Nightly Backups', desc: 'Encrypted snapshot copied off-box every night.' },
            ],
            edges: [
              { from: 'u', to: 'app', dx1: 48, dy1: -14, dx2: -38, dy2: 14, bidir: true, label: '1 req/s', packets: [{ type: 'request', speed: 0.35 }, { type: 'response', reverse: true, speed: 0.35, offset: 0.5 }] },
              { from: 'app', to: 'db', dx1: 38, dy1: -10, dx2: -38, dy2: 10, bidir: true, packets: [{ type: 'request', speed: 0.4 }] },
              { from: 'db', to: 'bak', dx1: 0, dy1: 36, dx2: 0, dy2: -30, style: 'dashed', label: 'daily' },
            ],
          },
        },
        {
          scale: '1K',
          label: '1,000 USERS',
          heading: 'Add a standby database & CDN for static assets',
          body: 'Customers rely on the tool during work hours. Downtime hurts now, so separate the Database onto its own managed primary + standby replica and put a CDN in front of JS/CSS.',
          metrics: [
            { label: 'USERS', value: '1,000' },
            { label: 'PEAK TRAFFIC', value: '≈ 15 / s' },
            { label: 'DATA', value: '≈ 4 GB' },
            { label: 'APP SERVERS', value: '1–2' },
            { label: 'CLOUD BILL, ROUGHLY', value: '≈ $120 / mo', accent: 'green' },
          ],
          legend: ['request', 'response', 'cache'],
          newItems: [
            { title: 'CDN for Static Assets', lesson: '#/cdn/1', badge: 'CDN · 1', text: 'Offloads JS bundles, logos, and uploaded avatars from your server.' },
            { title: 'Standby Replica', lesson: '#/replication/1', badge: 'Replication · 1', text: 'Warm failover copy eliminates single-disk outage risk.' },
          ],
          notYet: [
            'Sharding or message queues — 15 req/s runs comfortably on 2 small instances.',
          ],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 140, y: 245, label: '1K users' },
              { id: 'cdn', kind: 'hex', color: 'green', icon: 'cdn', x: 300, y: 120, label: 'CDN\nEdge', lesson: '#/cdn/1', desc: 'Serves JS, CSS, and assets from edge PoPs worldwide.' },
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 375, y: 235, label: 'App Server', load: 18, lesson: '#/request-lifecycle/4', desc: 'Runs API and background cron tasks.' },
              { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 590, y: 155, label: 'Primary DB', load: 16, lesson: '#/replication/1', desc: 'Handles all writes and reads.' },
              { id: 'rep', kind: 'cylinder', color: 'teal', icon: 'db', x: 590, y: 290, label: 'Standby\nReplica', load: 6, lesson: '#/replication/2', desc: 'Continuous WAL streaming for automatic failover.' },
            ],
            edges: [
              { from: 'u', to: 'cdn', dx1: 35, dy1: -22, dx2: -32, dy2: 18, bidir: true, label: 'assets', packets: [{ type: 'response', reverse: true, speed: 0.45 }] },
              { from: 'u', to: 'app', dx1: 50, dy1: 0, dx2: -40, dy2: 0, bidir: true, label: '15 / s', packets: [{ type: 'request', speed: 0.4 }] },
              { from: 'app', to: 'db', dx1: 36, dy1: -14, dx2: -36, dy2: 14, bidir: true, packets: [{ type: 'request', speed: 0.45 }] },
              { from: 'db', to: 'rep', dx1: 0, dy1: 38, dx2: 0, dy2: -34, label: 'WAL', packets: [{ type: 'cache', speed: 0.35 }] },
            ],
          },
        },
        {
          scale: '10K',
          label: '10,000 USERS',
          heading: 'Load balance stateless apps + add Redis cache',
          body: 'Office-hour bursts push a single server past 70%. Add a Load Balancer over 3 stateless App Servers, move sessions and hot dashboard queries to Redis, and move PDF/email jobs to a Queue.',
          metrics: [
            { label: 'USERS', value: '10,000' },
            { label: 'PEAK TRAFFIC', value: '≈ 120 / s' },
            { label: 'DATA', value: '≈ 45 GB' },
            { label: 'APP SERVERS', value: '3' },
            { label: 'CLOUD BILL, ROUGHLY', value: '≈ $650 / mo', accent: 'green' },
          ],
          legend: ['request', 'cache', 'event'],
          newItems: [
            { title: 'Load Balancer + 3 Replicas', lesson: '#/load-balancing/2', badge: 'LB · 2', text: 'Zero-downtime deploys and automatic crash recovery.' },
            { title: 'Redis Cache & Sessions', lesson: '#/caching/2', badge: 'Caching · 2', text: 'Cuts repeat database reads by 75% and shares login state.' },
            { title: 'Background Queue', lesson: '#/message-queues/1', badge: 'Queues · 1', text: 'CSV exports and email digests run asynchronously in workers.' },
          ],
          notYet: [
            'Database sharding — 45 GB still runs effortlessly on one Primary + 1 Read Replica.',
          ],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 120, y: 230, label: '10K users' },
              { id: 'lb', kind: 'hex', color: 'orange', icon: 'balancer', x: 275, y: 215, label: 'Load\nBalancer', lesson: '#/load-balancing/2', desc: 'Routes HTTPS traffic across 3 healthy stateless servers.' },
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 435, y: 215, label: 'App Fleet\n(×3)', load: 34, lesson: '#/load-balancing/2', desc: 'Three stateless app containers behind the LB.' },
              { id: 'cache', kind: 'cylinder', color: 'green', icon: 'bolt', x: 435, y: 85, label: 'Redis', load: 22, lesson: '#/caching/2', desc: 'Caches hot queries & user sessions in RAM.' },
              { id: 'q', kind: 'hex', color: 'teal', icon: 'queue', x: 630, y: 295, label: 'Job Queue', lesson: '#/message-queues/1', desc: 'Async exports, webhooks, and email workers.' },
              { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 630, y: 145, label: 'Primary +\nReplica', load: 29, lesson: '#/replication/1', desc: '45 GB relational store with read replica.' },
            ],
            edges: [
              { from: 'u', to: 'lb', dx1: 44, dy1: -4, dx2: -36, dy2: 4, packets: [{ type: 'request', speed: 0.5 }] },
              { from: 'lb', to: 'app', dx1: 38, dy1: 0, dx2: -38, dy2: 0, packets: [{ type: 'request', speed: 0.5, offset: 0.3 }] },
              { from: 'app', to: 'cache', dx1: 0, dy1: -36, dx2: 0, dy2: 34, bidir: true, packets: [{ type: 'cache', speed: 0.55 }] },
              { from: 'app', to: 'db', dx1: 36, dy1: -14, dx2: -36, dy2: 14, bidir: true, packets: [{ type: 'request', speed: 0.4 }] },
              { from: 'app', to: 'q', dx1: 36, dy1: 16, dx2: -36, dy2: -14, packets: [{ type: 'event', speed: 0.4 }] },
            ],
          },
        },
        {
          scale: '100K',
          label: '100,000 USERS',
          heading: 'Read replicas, full-text search & object storage',
          body: 'Dashboard searches like `LIKE "%invoice%"` start slowing down Postgres. Offload search to a dedicated Search Index, store uploaded files in Object Storage behind the CDN, and scale to 2 Read Replicas.',
          metrics: [
            { label: 'USERS', value: '100,000' },
            { label: 'PEAK TRAFFIC', value: '≈ 800 / s' },
            { label: 'DATA', value: '≈ 600 GB' },
            { label: 'APP SERVERS', value: '8–12' },
            { label: 'CLOUD BILL, ROUGHLY', value: '≈ $4,200 / mo', accent: 'green' },
          ],
          legend: ['request', 'cache', 'event'],
          newItems: [
            { title: 'Dedicated Search Index', lesson: '#/request-lifecycle/8', badge: 'Search', text: 'Fast inverted index handles instant filtering without table scans.' },
            { title: 'Object Storage + CDN', lesson: '#/cdn/1', badge: 'Files', text: 'Attachments and exports live in S3/GCS, never on app disks.' },
          ],
          notYet: [
            'Multi-region active-active writes — keep one primary region while latency is < 150 ms.',
          ],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 115, y: 235, label: '100K users' },
              { id: 'lb', kind: 'hex', color: 'orange', icon: 'balancer', x: 265, y: 215, label: 'LB + WAF', lesson: '#/rate-limiting/1', desc: 'Load balancing plus rate limiting & TLS termination.' },
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 425, y: 215, label: 'App Fleet\n(×10)', load: 42, lesson: '#/load-balancing/2', desc: 'Auto-scaling pool of 8-12 app nodes.' },
              { id: 'cache', kind: 'cylinder', color: 'green', icon: 'bolt', x: 425, y: 80, label: 'Redis\nCluster', load: 34, lesson: '#/caching/2', desc: 'Distributed cache & rate limit counters.' },
              { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 635, y: 110, label: 'Primary +\n2 Replicas', load: 38, lesson: '#/replication/1', desc: 'Writes to Primary, analytics/lists to Replicas.' },
              { id: 'srch', kind: 'box', color: 'yellow', icon: 'search', x: 635, y: 230, label: 'Search Index', desc: 'Full-text inverted index synced via events.' },
              { id: 'obj', kind: 'cylinder', color: 'teal', icon: 'cube', x: 635, y: 335, label: 'Object Store', desc: '600 GB+ files and attachments.' },
            ],
            edges: [
              { from: 'u', to: 'lb', dx1: 44, dy1: -4, dx2: -36, dy2: 4, packets: [{ type: 'request', speed: 0.55 }] },
              { from: 'lb', to: 'app', dx1: 38, dy1: 0, dx2: -38, dy2: 0, packets: [{ type: 'request', speed: 0.55, offset: 0.3 }] },
              { from: 'app', to: 'cache', dx1: 0, dy1: -36, dx2: 0, dy2: 34, bidir: true, packets: [{ type: 'cache', speed: 0.55 }] },
              { from: 'app', to: 'db', dx1: 36, dy1: -20, dx2: -36, dy2: 18, bidir: true, packets: [{ type: 'request', speed: 0.45 }] },
              { from: 'app', to: 'srch', dx1: 40, dy1: 0, dx2: -36, dy2: 0, bidir: true, packets: [{ type: 'event', speed: 0.45 }] },
              { from: 'app', to: 'obj', dx1: 36, dy1: 22, dx2: -36, dy2: -18, style: 'dashed' },
            ],
          },
        },
        {
          scale: '1M',
          label: '1M USERS',
          heading: 'Partition write traffic & isolate heavy workloads',
          body: 'At a million users, write volume and reporting queries compete on the Primary DB. Split analytics into an Event Stream + Warehouse, shard large append tables, and run dedicated worker fleets.',
          metrics: [
            { label: 'USERS', value: '1 million' },
            { label: 'PEAK TRAFFIC', value: '≈ 4,500 / s' },
            { label: 'DATA', value: '≈ 8 TB' },
            { label: 'APP SERVERS', value: '40–60' },
            { label: 'CLOUD BILL, ROUGHLY', value: '≈ $45,000 / mo', accent: 'green' },
          ],
          legend: ['request', 'cache', 'event'],
          newItems: [
            { title: 'Event Stream + Warehouse', lesson: '#/message-queues/1', badge: 'Events', text: 'Moves heavy reporting queries completely off production OLTP databases.' },
            { title: 'Rate Limiting at Edge', lesson: '#/rate-limiting/1', badge: 'Reliability · 1', text: 'Stops noisy tenants and misbehaving webhook loops before they hit app servers.' },
          ],
          notYet: [
            'Custom consensus or building your own DB — managed cloud shards handle 8 TB cleanly.',
          ],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 110, y: 235, label: '1M users' },
              { id: 'gw', kind: 'hex', color: 'orange', icon: 'shield', x: 255, y: 215, label: 'Gateway\n+ CDN', lesson: '#/rate-limiting/1', desc: 'Edge caching, JWT auth, and per-tenant rate limits.' },
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 425, y: 215, label: 'Service\nFleet (×50)', load: 48, lesson: '#/monolith-microservices/1', desc: 'Stateless services + dedicated billing/notification workers.' },
              { id: 'cache', kind: 'cylinder', color: 'green', icon: 'bolt', x: 425, y: 80, label: 'Redis\nShards', load: 39, lesson: '#/caching/2', desc: 'Partitioned in-memory cache.' },
              { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 635, y: 105, label: 'DB Shards\n(8 TB)', load: 44, lesson: '#/sharding/1', desc: 'Horizontally partitioned OLTP storage.' },
              { id: 'ev', kind: 'hex', color: 'teal', icon: 'queue', x: 635, y: 225, label: 'Event\nStream', lesson: '#/message-queues/1', desc: 'Kafka/PubSub feeding search & warehouse.' },
              { id: 'wh', kind: 'box', color: 'yellow', icon: 'cube', x: 635, y: 335, label: 'Warehouse', desc: 'Columnar analytics isolated from customer queries.' },
            ],
            edges: [
              { from: 'u', to: 'gw', dx1: 44, dy1: -4, dx2: -36, dy2: 4, packets: [{ type: 'request', speed: 0.6 }] },
              { from: 'gw', to: 'app', dx1: 38, dy1: 0, dx2: -38, dy2: 0, packets: [{ type: 'request', speed: 0.6, offset: 0.25 }] },
              { from: 'app', to: 'cache', dx1: 0, dy1: -36, dx2: 0, dy2: 34, bidir: true, packets: [{ type: 'cache', speed: 0.6 }] },
              { from: 'app', to: 'db', dx1: 36, dy1: -20, dx2: -36, dy2: 18, bidir: true, packets: [{ type: 'request', speed: 0.5 }] },
              { from: 'app', to: 'ev', dx1: 40, dy1: 0, dx2: -36, dy2: 0, packets: [{ type: 'event', speed: 0.5 }] },
              { from: 'ev', to: 'wh', dx1: 0, dy1: 36, dx2: 0, dy2: -30, packets: [{ type: 'event', speed: 0.4, offset: 0.4 }] },
            ],
          },
        },
        {
          scale: '10M',
          label: '10M USERS',
          heading: 'Split by customer, live in several regions',
          body: 'Ten million users, twenty thousand requests a second, tens of terabytes. No single machine holds the data any more, and no single region is close to all your customers.\n\nA SaaS product has a natural seam to cut along: the customer. Each one’s data lives together on one shard, in one region, and nearly every query stays inside it.',
          metrics: [
            { label: 'USERS', value: '10 million', accent: 'green' },
            { label: 'PEAK TRAFFIC', value: '≈ 20,000 / s', accent: 'green' },
            { label: 'DATA', value: '≈ 50 TB', accent: 'green' },
            { label: 'APP SERVERS', value: 'hundreds', accent: 'green' },
            { label: 'CLOUD BILL, ROUGHLY', value: '≈ $500,000 / mo', accent: 'green' },
          ],
          legend: ['request', 'response', 'cache', 'event'],
          newItems: [
            { title: 'Shards, by customer', lesson: '#/sharding/1', badge: 'Sharding · 1', text: 'The database is split by tenant. A directory maps each customer to a shard, and the largest get one to themselves.' },
            { title: 'Routing by customer', lesson: '#/load-balancing/2', badge: 'Routing · 2', text: 'The gateway looks the customer up and sends the request to the right region and shard.' },
            { title: 'EU cell', lesson: '#/cdn/1', badge: 'Multi-Region', text: 'A complete copy of the stack in another region. European customers are served there, and their data stays there.' },
          ],
          notYet: [
            'Sharding by anything but customer — a random key would spread each customer over every shard.',
            'Building your own database — managed distributed SQL already handles this at scale.',
          ],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 110, y: 265, label: '10M users', highlight: true, desc: 'Global traffic routed by geo-DNS and tenant directory.' },
              { id: 'gw', kind: 'hex', color: 'orange', icon: 'balancer', x: 255, y: 205, label: 'Global\nRouter', highlight: true, lesson: '#/load-balancing/2', desc: 'Routes US vs EU customers to their home cell.' },
              { id: 'app', kind: 'hex', color: 'blue', icon: 'server', x: 420, y: 150, label: 'Cell US\n(hundreds)', load: 52, highlight: true, desc: 'Isolated cellular deployment for North America.' },
              { id: 'sh1', kind: 'cylinder', color: 'purple', icon: 'db', x: 625, y: 90, label: 'Shard A-M', load: 45, highlight: true, lesson: '#/sharding/1', desc: 'Tenant shard A-M with dedicated read followers.' },
              { id: 'sh2', kind: 'cylinder', color: 'purple', icon: 'db', x: 625, y: 200, label: 'Shard N-Z', load: 48, lesson: '#/sharding/1', desc: 'Tenant shard N-Z with dedicated read followers.' },
              { id: 'eu', kind: 'box', color: 'yellow', icon: 'cube', x: 420, y: 300, label: 'EU Cell', highlight: true, desc: 'Full replica of the stack in Frankfurt for GDPR & low latency.' },
              { id: 'ev', kind: 'hex', color: 'teal', icon: 'queue', x: 625, y: 310, label: 'Event Bus\n& Lake', lesson: '#/message-queues/1', desc: '50 TB event pipeline & cold analytics storage.' },
            ],
            edges: [
              { from: 'u', to: 'gw', dx1: 42, dy1: -18, dx2: -36, dy2: 14, bidir: true, packets: [{ type: 'request', speed: 0.65 }, { type: 'response', reverse: true, speed: 0.65, offset: 0.5 }] },
              { from: 'gw', to: 'app', dx1: 36, dy1: -16, dx2: -36, dy2: 14, packets: [{ type: 'request', speed: 0.65 }] },
              { from: 'gw', to: 'eu', dx1: 36, dy1: 20, dx2: -34, dy2: -14, label: 'EU tenants', packets: [{ type: 'request', speed: 0.55, offset: 0.4 }] },
              { from: 'app', to: 'sh1', dx1: 38, dy1: -14, dx2: -38, dy2: 14, packets: [{ type: 'cache', speed: 0.55 }] },
              { from: 'app', to: 'sh2', dx1: 38, dy1: 14, dx2: -38, dy2: -14, packets: [{ type: 'cache', speed: 0.55, offset: 0.35 }] },
              { from: 'app', to: 'ev', dx1: 34, dy1: 26, dx2: -36, dy2: -20, style: 'dashed', packets: [{ type: 'event', speed: 0.45 }] },
            ],
          },
        },
      ],
    },

    {
      id: 'chat',
      title: 'A real-time chat app',
      subtitle: 'Direct messages, presence indicators, and group channels under persistent connections.',
      tags: ['Stateful sockets', 'Write-heavy fanout', 'Low latency'],
      stages: [
        {
          scale: '100',
          label: '100 USERS',
          heading: 'One WebSocket server + Postgres',
          body: 'One server holds 100 WebSocket connections in memory effortlessly and writes messages to Postgres.',
          metrics: [
            { label: 'USERS', value: '100' },
            { label: 'PEAK TRAFFIC', value: '≈ 5 msg/s' },
            { label: 'DATA', value: '≈ 500 MB' },
            { label: 'APP SERVERS', value: '1' },
            { label: 'CLOUD BILL, ROUGHLY', value: '≈ $20 / mo', accent: 'green' },
          ],
          legend: ['event', 'response'],
          newItems: [
            { title: 'Persistent WebSockets', lesson: '#/request-lifecycle/3', badge: 'Connections', text: 'One open TCP+TLS socket per user delivers messages in < 20 ms.' },
          ],
          notYet: ['Pub/Sub broker — one process already knows every connected socket.'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 170, y: 220, label: '100 online' },
              { id: 'ws', kind: 'hex', color: 'blue', icon: 'server', x: 425, y: 205, label: 'WebSocket\nServer', load: 6, desc: 'Holds 100 open sockets in RAM.' },
              { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 630, y: 205, label: 'Messages\nDB', load: 4, desc: 'Stores message history.' },
            ],
            edges: [
              { from: 'u', to: 'ws', dx1: 50, dy1: 0, dx2: -40, dy2: 0, bidir: true, label: 'WS', packets: [{ type: 'event', speed: 0.45 }, { type: 'response', reverse: true, speed: 0.45, offset: 0.5 }] },
              { from: 'ws', to: 'db', dx1: 40, dy1: 0, dx2: -38, dy2: 0, label: 'persist' },
            ],
          },
        },
        {
          scale: '10K',
          label: '10,000 USERS',
          heading: 'Redis Pub/Sub connects multiple WebSocket gateways',
          body: 'Once you have 3 WebSocket servers, Alice on WS-1 needs to reach Bob on WS-2. A Redis Pub/Sub bus fans messages across gateway nodes.',
          metrics: [
            { label: 'USERS', value: '10,000' },
            { label: 'PEAK TRAFFIC', value: '≈ 400 msg/s' },
            { label: 'DATA', value: '≈ 80 GB' },
            { label: 'APP SERVERS', value: '3 WS nodes' },
            { label: 'CLOUD BILL, ROUGHLY', value: '≈ $700 / mo', accent: 'green' },
          ],
          legend: ['event', 'cache'],
          newItems: [
            { title: 'Pub/Sub Fanout Bus', lesson: '#/message-queues/1', badge: 'Pub/Sub', text: 'Routes messages between users connected to different WebSocket nodes.' },
            { title: 'Presence Heartbeats', lesson: '#/caching/2', badge: 'Redis TTL', text: '30s TTL keys in Redis track online/typing status.' },
          ],
          notYet: ['Partitioned message store — 80 GB fits on one primary DB.'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 135, y: 225, label: '10K sockets' },
              { id: 'ws1', kind: 'hex', color: 'blue', icon: 'server', x: 355, y: 130, label: 'WS Gate 1', load: 34, desc: 'Holds ~3.3k sockets.' },
              { id: 'ws2', kind: 'hex', color: 'blue', icon: 'server', x: 355, y: 280, label: 'WS Gate 2', load: 36, desc: 'Holds ~3.3k sockets.' },
              { id: 'pub', kind: 'cylinder', color: 'green', icon: 'bolt', x: 565, y: 130, label: 'Redis\nPub/Sub', load: 24, desc: 'Routes channel events in < 1 ms.' },
              { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 565, y: 280, label: 'Chat DB', load: 28, desc: 'Persists messages.' },
            ],
            edges: [
              { from: 'u', to: 'ws1', dx1: 44, dy1: -18, dx2: -36, dy2: 14, bidir: true, packets: [{ type: 'event', speed: 0.5 }] },
              { from: 'u', to: 'ws2', dx1: 44, dy1: 18, dx2: -36, dy2: -14, bidir: true, packets: [{ type: 'event', reverse: true, speed: 0.5, offset: 0.4 }] },
              { from: 'ws1', to: 'pub', dx1: 40, dy1: 0, dx2: -38, dy2: 0, bidir: true, packets: [{ type: 'cache', speed: 0.55 }] },
              { from: 'ws2', to: 'pub', dx1: 35, dy1: -16, dx2: -35, dy2: 16, bidir: true, packets: [{ type: 'cache', reverse: true, speed: 0.55, offset: 0.5 }] },
              { from: 'ws2', to: 'db', dx1: 40, dy1: 0, dx2: -38, dy2: 0, label: 'save' },
            ],
          },
        },
        {
          scale: '10M',
          label: '10M USERS',
          heading: 'Sharded message store + Kafka fanout + push service',
          body: 'At 10M users, billions of messages require wide-column storage sharded by `(channel_id, bucket)` plus async Push Notifications for offline mobile devices.',
          metrics: [
            { label: 'USERS', value: '10 million', accent: 'green' },
            { label: 'PEAK TRAFFIC', value: '≈ 150k msg/s', accent: 'green' },
            { label: 'DATA', value: '≈ 120 TB', accent: 'green' },
            { label: 'APP SERVERS', value: 'hundreds', accent: 'green' },
            { label: 'CLOUD BILL, ROUGHLY', value: '≈ $420,000 / mo', accent: 'green' },
          ],
          legend: ['event', 'cache', 'response'],
          newItems: [
            { title: 'Partitioned Chat Store', lesson: '#/sharding/1', badge: 'Sharding', text: 'Sharded by channel_id + time bucket for sequential disk writes.' },
            { title: 'Offline Push Queue', lesson: '#/message-queues/1', badge: 'Queues', text: 'Delivers APNs / FCM pushes when target socket is offline.' },
          ],
          notYet: ['Storing media blobs inside chat tables — use Object Storage + CDN URLs.'],
          diagram: {
            nodes: [
              { id: 'u', kind: 'crowd', x: 115, y: 235, label: '10M chatters', highlight: true },
              { id: 'ws', kind: 'hex', color: 'blue', icon: 'server', x: 315, y: 210, label: 'Edge WS\nFleet', load: 49, highlight: true, desc: 'Millions of sticky WebSockets.' },
              { id: 'k', kind: 'hex', color: 'teal', icon: 'queue', x: 500, y: 120, label: 'Kafka\nFanout', highlight: true, lesson: '#/message-queues/1', desc: 'Partitioned topic bus for chat rooms.' },
              { id: 'db', kind: 'cylinder', color: 'purple', icon: 'db', x: 640, y: 220, label: 'Sharded\nStore (120TB)', load: 46, lesson: '#/sharding/1', desc: 'Sharded by channel_id.' },
              { id: 'push', kind: 'box', color: 'orange', icon: 'cube', x: 500, y: 315, label: 'Push Workers', desc: 'APNs / FCM mobile alerts.' },
            ],
            edges: [
              { from: 'u', to: 'ws', dx1: 48, dy1: -4, dx2: -38, dy2: 4, bidir: true, packets: [{ type: 'event', speed: 0.65 }] },
              { from: 'ws', to: 'k', dx1: 35, dy1: -18, dx2: -35, dy2: 14, bidir: true, packets: [{ type: 'event', speed: 0.65 }] },
              { from: 'k', to: 'db', dx1: 32, dy1: 18, dx2: -32, dy2: -18, packets: [{ type: 'cache', speed: 0.55 }] },
              { from: 'ws', to: 'push', dx1: 34, dy1: 20, dx2: -34, dy2: -16, packets: [{ type: 'event', speed: 0.45 }] },
            ],
          },
        },
      ],
    },
  ];
})(window);
