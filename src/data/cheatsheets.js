(function (global) {
  'use strict';

  const SD = (global.SD = global.SD || {});

  SD.CHEATSHEETS = [
    {
      id: 'foundations',
      title: '01. Foundations',
      subtitle: 'Request lifecycle, latency vs throughput, and napkin math.',
      cards: [
        {
          title: 'How a Request Travels',
          lesson: '#/request-lifecycle/4',
          stepChips: [
            { label: 'step 2 · DNS', link: '#/request-lifecycle/2' },
            { label: 'step 3 · Connect', link: '#/request-lifecycle/3' },
            { label: 'step 4 · Request', link: '#/request-lifecycle/4' },
            { label: 'step 8 · Slow DB', link: '#/request-lifecycle/8' },
          ],
          timeline: ['1. DNS (20 ms)', '2. TCP+TLS (60 ms)', '3. Server+DB (65 ms)', '4. Assets (130 ms)'],
          kv: [
            { k: 'DNS cache TTL', v: 'Minutes to hours' },
            { k: 'HTTP/2 mux savings', v: 'Reuses 1 TLS tunnel for 40+ files' },
            { k: 'Cross-ocean RTT', v: '~150–240 ms per round trip' },
          ],
          tip: 'Eliminate round trips first (keep-alive, CDN), then shrink the slowest hop (indexes, cache).',
        },
        {
          title: 'Latency & Napkin Math',
          lesson: '#/napkin-math/1',
          stepChips: [
            { label: 'Latency vs QPS', link: '#/latency-throughput/1' },
            { label: 'Queue cliff', link: '#/latency-throughput/3' },
            { label: 'DAU -> QPS', link: '#/napkin-math/1' },
          ],
          kv: [
            { k: 'Seconds in a day', v: '86,400 (~100k mental math)' },
            { k: 'Peak vs Average QPS', v: 'Peak ≈ 3× average' },
            { k: 'RAM read', v: '~100 ns – 1 ms (Redis)' },
            { k: 'SSD random read', v: '~100 µs – 2 ms' },
            { k: 'Utilization cliff', v: 'Keep CPU < 70% to avoid tail spikes' },
          ],
        },
      ],
    },
    {
      id: 'scaling',
      title: '02. Scaling & Caching',
      subtitle: 'Load balancers, stateless services, Redis caching, and CDNs.',
      cards: [
        {
          title: 'Load Balancing & Statelessness',
          lesson: '#/load-balancing/2',
          stepChips: [
            { label: 'Add LB', link: '#/load-balancing/2' },
            { label: 'Health checks', link: '#/load-balancing/3' },
          ],
          kv: [
            { k: 'L4 vs L7 LB', v: 'L4 routes TCP; L7 inspects URLs/headers' },
            { k: 'Stateless rule', v: 'Never store sessions in app RAM' },
            { k: 'Health endpoint', v: 'GET /health drained automatically' },
          ],
        },
        {
          title: 'Caching & CDNs',
          lesson: '#/caching/2',
          stepChips: [
            { label: 'Cache-aside', link: '#/caching/2' },
            { label: 'Invalidation', link: '#/caching/3' },
            { label: 'CDN Edge', link: '#/cdn/1' },
          ],
          kv: [
            { k: 'Cache-aside', v: 'Read cache -> miss? DB -> set cache' },
            { k: 'Invalidation', v: 'Delete key on DB write + set TTL safety net' },
            { k: 'CDN sweet spot', v: 'Images, JS/CSS, video, public GETs' },
          ],
          tip: 'A 90% cache hit rate reduces database read load by 10×.',
        },
      ],
    },
    {
      id: 'data-reliability',
      title: '03–05. Data, Queues & Reliability',
      subtitle: 'Replication, sharding, async workers, and rate limiting.',
      cards: [
        {
          title: 'Replication & Sharding',
          lesson: '#/replication/1',
          stepChips: [
            { label: 'Replicas', link: '#/replication/1' },
            { label: 'Failover', link: '#/replication/2' },
            { label: 'Sharding', link: '#/sharding/1' },
          ],
          kv: [
            { k: 'Read Replicas', v: 'Scale reads; watch replication lag' },
            { k: 'Sharding', v: 'Scale writes & TB+ storage by tenant/user ID' },
            { k: 'Hot shard risk', v: 'Avoid keys like celebrity_id or timestamp' },
          ],
        },
        {
          title: 'Queues & Rate Limits',
          lesson: '#/message-queues/1',
          stepChips: [
            { label: 'Queues', link: '#/message-queues/1' },
            { label: 'Rate Limit', link: '#/rate-limiting/1' },
          ],
          kv: [
            { k: 'Message Queue', v: 'Decouple slow work (PDF, email, video)' },
            { k: 'Rate Limiter', v: 'Token bucket in Redis -> HTTP 429' },
            { k: 'Retry rule', v: 'Exponential backoff + jitter + idempotency key' },
          ],
        },
      ],
    },
    {
      id: 'guides',
      title: 'Cross-Course Reference Guides',
      subtitle: 'If you see this symptom -> likely cause -> reach for.',
      isTableGuide: true,
      rows: [
        { symptom: 'DB CPU 90%+ on repeat reads', cause: 'Same hot rows queried every request', fix: 'Redis cache-aside + TTL', link: '#/practice/db-melting' },
        { symptom: '1 slow endpoint (400+ ms)', cause: 'Unindexed table scan or N+1 query', fix: 'Add B-tree index or batch query', link: '#/request-lifecycle/8' },
        { symptom: 'Distant users see 1s+ loads', cause: 'Cross-ocean TLS + asset round trips', fix: 'CDN edge PoPs + HTTP/2', link: '#/request-lifecycle/9' },
        { symptom: 'Checkout times out at spikes', cause: 'Blocking on email/PDF/webhooks', fix: 'Message Queue + worker pool', link: '#/practice/checkout-hangs' },
        { symptom: '1 app node hot, others idle', cause: 'Sticky sessions in local RAM', fix: 'Stateless apps + Redis sessions', link: '#/practice/sticky-session-trap' },
      ],
    },
  ];
})(window);
