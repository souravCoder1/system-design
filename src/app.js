(function (global) {
  'use strict';

  const SD = (global.SD = global.SD || {});

  const STORAGE_KEY = 'sd_studio_state_v1';

  const state = {
    theme: 'light',
    completedLessons: {},
    solvedPractice: {},
    practiceFilter: 'All',
    practiceSelection: {}, // { [practiceId]: optionKey }
    selectedBlueprintNode: null,
    openModules: { foundations: true },
    showProgressPanel: false,
    diagramInstance: null,
    searchQuery: '',
    searchFocusIdx: 0,
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.theme === 'dark' || parsed.theme === 'light') state.theme = parsed.theme;
      if (parsed.completedLessons) state.completedLessons = parsed.completedLessons;
      if (parsed.solvedPractice) state.solvedPractice = parsed.solvedPractice;
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          theme: state.theme,
          completedLessons: state.completedLessons,
          solvedPractice: state.solvedPractice,
        })
      );
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatProse(text) {
    return escapeHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const moon = document.getElementById('theme-icon-moon');
    const sun = document.getElementById('theme-icon-sun');
    if (moon && sun) {
      moon.classList.toggle('hidden', state.theme === 'dark');
      sun.classList.toggle('hidden', state.theme !== 'dark');
    }
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState();
  }

  function parseRoute() {
    let hash = window.location.hash || '#/request-lifecycle/4';
    if (hash === '#' || hash === '#/') {
      hash = '#/request-lifecycle/4';
    }
    const clean = hash.replace(/^#\/?/, '');
    const parts = clean.split('/').filter(Boolean);

    if (parts[0] === 'practice') {
      return { mode: 'practice', id: parts[1] || null };
    }
    if (parts[0] === 'blueprints') {
      return { mode: 'blueprints', id: parts[1] || null, stage: parseInt(parts[2] || '1', 10) };
    }
    if (parts[0] === 'cheatsheets') {
      return { mode: 'cheatsheets', id: parts[1] || null };
    }

    const lessonId = parts[0] || 'request-lifecycle';
    const stepNum = Math.max(1, parseInt(parts[1] || '1', 10) || 1);
    return { mode: 'learn', lessonId, stepNum };
  }

  function updateNavHighlight(mode) {
    document.querySelectorAll('.nav-tab').forEach((el) => {
      el.classList.toggle('active', el.getAttribute('data-mode') === mode);
    });
  }

  function destroyDiagram() {
    if (state.diagramInstance) {
      state.diagramInstance.destroy();
      state.diagramInstance = null;
    }
  }

  function renderMetricsHtml(metrics) {
    return (metrics || [])
      .map((m) => {
        const cls = m.accent ? ` accent-${m.accent}` : '';
        return `
          <div class="metric-card${cls}">
            <div class="metric-label">${escapeHtml(m.label)}</div>
            <div class="metric-value">${escapeHtml(m.value)}</div>
          </div>
        `;
      })
      .join('');
  }

  function renderLegendHtml(legendKeys) {
    const labels = {
      request: 'request',
      response: 'response',
      handshake: 'handshake',
      slow: 'slow hop',
      cache: 'cache / WAL',
      event: 'async event',
    };
    return (legendKeys || ['request', 'response'])
      .map(
        (k) => `
        <span class="legend-item">
          <span class="legend-dot ${escapeHtml(k)}"></span>
          <span>${escapeHtml(labels[k] || k)}</span>
        </span>
      `
      )
      .join('');
  }

  function mountDiagram(containerId, spec, opts) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const diag = new SD.IsometricDiagram(el, opts);
    diag.render(spec, opts && opts.selectedNodeId);
    state.diagramInstance = diag;

    const playBtn = document.getElementById('btn-play-pause');
    const replayBtn = document.getElementById('btn-replay');

    function syncPlayBtn() {
      if (!playBtn) return;
      playBtn.classList.toggle('is-playing', diag.playing);
      playBtn.innerHTML = diag.playing
        ? `<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><rect x="2" y="2" width="3" height="8" rx="0.8"/><rect x="7" y="2" width="3" height="8" rx="0.8"/></svg><span>Pause</span>`
        : `<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M3 2l7 4-7 4V2z"/></svg><span>Play</span>`;
    }

    if (playBtn) {
      syncPlayBtn();
      playBtn.onclick = () => {
        diag.setPlaying(!diag.playing);
        syncPlayBtn();
      };
    }
    if (replayBtn) {
      replayBtn.onclick = () => {
        diag.replay();
        syncPlayBtn();
      };
    }
  }

  // ==================== LEARN MODE ====================
  function renderLearnView(route) {
    const lesson = SD.LESSONS.find((l) => l.id === route.lessonId) || SD.LESSONS[0];
    const stepIdx = Math.min(Math.max(0, route.stepNum - 1), lesson.steps.length - 1);
    const step = lesson.steps[stepIdx];
    const mod = SD.MODULES.find((m) => m.id === lesson.moduleId) || SD.MODULES[0];
    const modLessons = SD.LESSONS.filter((l) => l.moduleId === mod.id);
    const lessonPosInMod = modLessons.findIndex((l) => l.id === lesson.id) + 1;

    // Ensure active module is open in accordion
    state.openModules = { [mod.id]: true };

    // Mark completed when reaching last step
    if (stepIdx === lesson.steps.length - 1 && !state.completedLessons[lesson.id]) {
      state.completedLessons[lesson.id] = true;
      saveState();
    }

    document.title = `${lesson.title} · System Design`;

    const totalLessons = SD.LESSONS.length;
    const completedCount = SD.LESSONS.filter((l) => state.completedLessons[l.id]).length;
    const pct = Math.round((completedCount / totalLessons) * 100);

    const sidebarHtml = `
      <aside class="sidebar" id="learn-sidebar">
        <div class="sidebar-scroll">
          <div class="sidebar-header">
            <span>Course</span>
            <span class="sidebar-header-sub">${totalLessons} interactive lessons</span>
          </div>
          ${SD.MODULES.map((m) => {
            const list = SD.LESSONS.filter((l) => l.moduleId === m.id);
            const doneInMod = list.filter((l) => state.completedLessons[l.id]).length;
            const isOpen = Boolean(state.openModules[m.id]);
            return `
              <div class="module-group ${isOpen ? 'open' : ''}" data-module="${m.id}">
                <button class="module-btn" type="button" data-toggle-module="${m.id}">
                  <span class="module-btn-left">
                    <span class="module-chevron">›</span>
                    <span class="folder-dot" style="background:${m.color}"></span>
                    <span class="module-title">${escapeHtml(m.title)}</span>
                  </span>
                  <span class="module-count">${doneInMod}/${list.length}</span>
                </button>
                <div class="lesson-list">
                  ${list
                    .map((l) => {
                      const active = l.id === lesson.id;
                      const done = Boolean(state.completedLessons[l.id]);
                      return `
                        <a href="#/${l.id}/1" class="lesson-link ${active ? 'active' : ''}">
                          <span class="lesson-link-left">
                            <span class="lesson-link-text">${escapeHtml(l.title)}</span>
                          </span>
                          ${done ? '<span class="lesson-done-dot" title="Completed">✓</span>' : ''}
                        </a>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <div class="sidebar-footer">
          <button class="progress-toggle" type="button" id="progress-toggle-btn">
            <span>PROGRESS</span>
            <span>${completedCount} / ${totalLessons} ▾</span>
          </button>
          <div class="progress-bar-track">
            <div class="progress-bar-fill" style="width: ${pct}%"></div>
          </div>
          ${
            state.showProgressPanel
              ? `<div style="margin-top:10px;display:flex;flex-direction:column;gap:5px;font-size:11px;color:var(--muted)">
                  ${SD.MODULES.map((m) => {
                    const list = SD.LESSONS.filter((l) => l.moduleId === m.id);
                    const d = list.filter((l) => state.completedLessons[l.id]).length;
                    return `<div style="display:flex;justify-content:space-between"><span>${escapeHtml(m.title)}</span><span>${d}/${list.length}</span></div>`;
                  }).join('')}
                </div>`
              : ''
          }
        </div>
      </aside>
    `;

    const levelTone = lesson.level === 'Beginner' ? 'green' : 'violet';
    const nextStep = lesson.steps[stepIdx + 1];
    const nextLessonIdx = SD.LESSONS.findIndex((l) => l.id === lesson.id) + 1;
    const nextLesson = SD.LESSONS[nextLessonIdx];

    const unlockedCount = typeof step.unlockLearn === 'number' ? step.unlockLearn : stepIdx + 1;

    const root = document.getElementById('main-root');
    root.innerHTML = `
      <div class="learn-layout">
        ${sidebarHtml}
        <section class="stage-col">
          <div class="stage-header">
            <div>
              <div class="breadcrumb">${escapeHtml(mod.title)} / Lesson ${lessonPosInMod} of ${modLessons.length}</div>
              <h1 class="stage-title">${escapeHtml(lesson.title)}</h1>
              <p class="stage-subtitle">${escapeHtml(lesson.subtitle)}</p>
            </div>
            <div class="badge-row">
              <span class="pill pill-amber">◷ ${escapeHtml(lesson.duration)}</span>
              <span class="pill pill-${levelTone}">▄▆ ${escapeHtml(lesson.level)}</span>
              <span class="pill pill-violet">☷ ${lesson.steps.length} steps</span>
            </div>
          </div>

          <div class="canvas-card">
            <div class="canvas-overlay-top">
              <div class="metrics-strip">${renderMetricsHtml(step.metrics)}</div>
              <div class="canvas-controls">
                <button id="btn-replay" class="ctrl-btn" type="button" title="Replay animation (R)">
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9L2.5 5.7"/>
                    <path d="M2.5 2.5v3.2h3.2"/>
                  </svg>
                  <span>Replay</span>
                </button>
                <button id="btn-play-pause" class="ctrl-btn is-playing" type="button" title="Pause / Play (Space)"></button>
              </div>
            </div>

            <div class="diagram-viewport" id="lesson-diagram"></div>

            <div class="canvas-overlay-bottom">
              <div class="legend-strip">${renderLegendHtml(step.legend)}</div>
            </div>
          </div>

          <div class="stepper-card">
            <div class="stepper-head">
              <span>IN THIS LESSON</span>
              <span>Step ${stepIdx + 1} of ${lesson.steps.length}</span>
            </div>
            <div class="stepper-track">
              ${lesson.steps
                .map((s, idx) => {
                  const cls = idx === stepIdx ? 'active' : idx < stepIdx ? 'passed' : '';
                  return `
                    <button class="step-node-btn ${cls}" type="button" data-goto-step="${idx + 1}">
                      <span class="step-circle">${idx + 1}</span>
                      <span class="step-short-label">${escapeHtml(s.shortTitle)}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        </section>

        <aside class="inspector-col">
          <div class="inspector-card inspector-step-card">
            <div>
              <div class="step-meta-row">
                <span class="step-counter">STEP ${stepIdx + 1} / ${lesson.steps.length}</span>
                <span class="pill pill-${escapeHtml(step.tagTone || 'blue')}">${escapeHtml(step.tag || 'CONCEPT')}</span>
              </div>
              <h2 class="step-heading">${escapeHtml(step.heading)}</h2>
              <p class="step-body">${formatProse(step.body)}</p>

              ${
                step.callout
                  ? `<div class="callout-box ${step.callout.tone === 'warn' ? 'warn' : ''}">
                      <div class="callout-title">${escapeHtml(step.callout.title)}</div>
                      <div>${formatProse(step.callout.text)}</div>
                    </div>`
                  : ''
              }

              ${
                step.changes && step.changes.length
                  ? `<div class="what-changed">
                      <div class="section-micro-label">WHAT CHANGED</div>
                      ${step.changes
                        .map(
                          (c) => `
                          <div class="diff-row">
                            <span class="diff-badge ${c.warn ? 'warn' : ''}">${c.warn ? '!' : '+'}</span>
                            <span>${formatProse(c.text)}</span>
                          </div>
                        `
                        )
                        .join('')}
                    </div>`
                  : ''
              }
            </div>

            <div>
              <div class="step-nav-actions">
                <button class="btn" id="btn-prev-step" type="button" ${stepIdx === 0 ? 'disabled' : ''}>← Back</button>
                ${
                  nextStep
                    ? `<button class="btn btn-primary" id="btn-next-step" type="button">Next: ${escapeHtml(nextStep.shortTitle)} →</button>`
                    : nextLesson
                    ? `<a class="btn btn-primary" href="#/${nextLesson.id}/1">Next lesson: ${escapeHtml(nextLesson.title)} →</a>`
                    : `<a class="btn btn-primary" href="#/practice">Try Practice Exercises →</a>`
                }
              </div>
              <div class="shortcut-hints">
                <kbd class="kbd-chip">←</kbd> <kbd class="kbd-chip">→</kbd> step · <kbd class="kbd-chip">R</kbd> replay · <kbd class="kbd-chip">Space</kbd> pause
              </div>
            </div>
          </div>

          <div class="inspector-card">
            <div class="section-micro-label" style="margin:0">YOU'LL LEARN</div>
            <div class="checklist-list">
              ${(lesson.objectives || [])
                .map((obj, idx) => {
                  const checked = idx < unlockedCount;
                  return `
                    <div class="check-item ${checked ? 'checked' : ''}">
                      <span class="check-box">${checked ? '✓' : ''}</span>
                      <span>${escapeHtml(obj)}</span>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        </aside>
      </div>
    `;

    // Wire events
    document.querySelectorAll('[data-toggle-module]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mId = btn.getAttribute('data-toggle-module');
        const group = btn.closest('.module-group');
        const willOpen = !group.classList.contains('open');
        document.querySelectorAll('.module-group').forEach((g) => g.classList.remove('open'));
        if (willOpen) {
          group.classList.add('open');
          state.openModules = { [mId]: true };
        } else {
          state.openModules = {};
        }
      });
    });

    const progBtn = document.getElementById('progress-toggle-btn');
    if (progBtn) {
      progBtn.addEventListener('click', () => {
        state.showProgressPanel = !state.showProgressPanel;
        renderLearnView(route);
      });
    }

    document.querySelectorAll('[data-goto-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = btn.getAttribute('data-goto-step');
        window.location.hash = `#/${lesson.id}/${s}`;
      });
    });

    const activeStepBtn = document.querySelector('.step-node-btn.active');
    if (activeStepBtn && activeStepBtn.scrollIntoView) {
      activeStepBtn.scrollIntoView({ inline: 'nearest', block: 'nearest' });
    }

    const prevBtn = document.getElementById('btn-prev-step');
    if (prevBtn && stepIdx > 0) {
      prevBtn.onclick = () => {
        window.location.hash = `#/${lesson.id}/${stepIdx}`;
      };
    }

    const nextBtn = document.getElementById('btn-next-step');
    if (nextBtn && nextStep) {
      nextBtn.onclick = () => {
        window.location.hash = `#/${lesson.id}/${stepIdx + 2}`;
      };
    }

    mountDiagram('lesson-diagram', step.diagram);
  }

  // ==================== PRACTICE MODE ====================
  function renderPracticeView(route) {
    const root = document.getElementById('main-root');

    if (!route.id) {
      document.title = 'Practice · System Design';
      const cats = ['All', 'Fix the incident', 'Spot the weak point', 'Do the math', 'Quick check'];
      const items = SD.PRACTICE.filter((p) => state.practiceFilter === 'All' || p.category === state.practiceFilter);

      root.innerHTML = `
        <div class="page-container">
          <div class="page-hero">
            <h1>Practice &amp; Incident Simulators</h1>
            <p>Diagnose live production outages, spot architectural weak points, run napkin math, and watch the topology react in real time.</p>
          </div>
          <div class="filter-tabs">
            ${cats
              .map(
                (c) => `<button class="filter-tab ${state.practiceFilter === c ? 'active' : ''}" data-pcat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
              )
              .join('')}
          </div>
          <div class="card-grid">
            ${items
              .map((p) => {
                const solved = Boolean(state.solvedPractice[p.id]);
                return `
                  <a href="#/practice/${p.id}" class="index-card">
                    <div>
                      <div class="badge-row" style="justify-content:space-between">
                        <span class="pill pill-orange">${escapeHtml(p.category)}</span>
                        ${solved ? '<span class="pill pill-green">✓ Solved</span>' : `<span class="pill pill-amber">${escapeHtml(p.duration)}</span>`}
                      </div>
                      <h3 class="index-card-title">${escapeHtml(p.title)}</h3>
                      <p class="index-card-desc">${escapeHtml(p.summary)}</p>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;color:var(--muted)">
                      <span>Topic: ${escapeHtml(p.topic)}</span>
                      <span style="font-weight:700;color:var(--ink)">Open →</span>
                    </div>
                  </a>
                `;
              })
              .join('')}
          </div>
        </div>
      `;

      document.querySelectorAll('[data-pcat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.practiceFilter = btn.getAttribute('data-pcat');
          renderPracticeView(route);
        });
      });
      return;
    }

    const item = SD.PRACTICE.find((p) => p.id === route.id) || SD.PRACTICE[0];
    const itemIdx = SD.PRACTICE.findIndex((p) => p.id === item.id);
    const nextItem = SD.PRACTICE[(itemIdx + 1) % SD.PRACTICE.length];
    const pickedKey = state.practiceSelection[item.id] || null;
    const pickedOpt = pickedKey ? item.options.find((o) => o.key === pickedKey) : null;

    if (pickedOpt && pickedOpt.correct && !state.solvedPractice[item.id]) {
      state.solvedPractice[item.id] = true;
      saveState();
    }

    document.title = `${item.title} · Practice`;

    const activeMetrics = pickedOpt && pickedOpt.afterMetrics ? pickedOpt.afterMetrics : item.beforeMetrics;
    const activeDiagram = pickedOpt && pickedOpt.afterDiagram ? pickedOpt.afterDiagram : item.beforeDiagram;

    root.innerHTML = `
      <div class="detail-layout">
        <section class="stage-col">
          <div class="stage-header">
            <div>
              <div class="breadcrumb"><a href="#/practice" style="text-decoration:underline">← Practice</a> / ${escapeHtml(item.category)}</div>
              <h1 class="stage-title">${escapeHtml(item.title)}</h1>
            </div>
            <div class="badge-row">
              <span class="pill pill-amber">${escapeHtml(item.topic)}</span>
              <span class="pill pill-green">${escapeHtml(item.level)}</span>
              <span class="pill pill-violet">${escapeHtml(item.duration)}</span>
            </div>
          </div>

          <div class="canvas-card">
            <div class="canvas-overlay-top">
              <div class="metrics-strip">${renderMetricsHtml(activeMetrics)}</div>
              <div class="canvas-controls">
                <button id="btn-replay" class="ctrl-btn" type="button">Replay</button>
                <button id="btn-play-pause" class="ctrl-btn is-playing" type="button"></button>
              </div>
            </div>
            <div class="diagram-viewport" id="practice-diagram"></div>
            <div class="canvas-overlay-bottom">
              <div class="legend-strip">${renderLegendHtml(item.legend)}</div>
            </div>
          </div>
        </section>

        <aside class="inspector-col">
          <div class="inspector-card inspector-step-card">
            <div>
              <div class="section-micro-label">${escapeHtml(item.category.toUpperCase())}</div>
              <p class="step-body">${formatProse(item.prompt)}</p>
              <div style="font-weight:800;margin:14px 0 10px">${escapeHtml(item.question)}</div>

              <div class="option-list">
                ${item.options
                  .map((o) => {
                    const isPicked = pickedKey === o.key;
                    const cls = isPicked ? (o.correct ? 'selected-correct' : 'selected-wrong') : '';
                    return `
                      <button class="option-btn ${cls}" type="button" data-pick-opt="${o.key}">
                        <span style="display:flex;gap:9px;align-items:flex-start">
                          <span class="option-key">${o.key}</span>
                          <span>${escapeHtml(o.text)}</span>
                        </span>
                        ${isPicked ? `<span>${o.correct ? '✓' : '✕'}</span>` : ''}
                      </button>
                    `;
                  })
                  .join('')}
              </div>

              ${
                pickedOpt
                  ? `<div class="feedback-box ${pickedOpt.correct ? '' : 'wrong'}" style="margin-top:12px">
                      <div style="font-weight:800;margin-bottom:6px">${pickedOpt.correct ? '✓ That’s the fix' : '✕ Not quite'}</div>
                      <div style="white-space:pre-line">${formatProse(pickedOpt.why)}</div>
                      ${
                        pickedOpt.takeaway
                          ? `<div style="margin-top:10px;padding-top:8px;border-top:1px dashed var(--line-strong)">
                              <strong>TAKE AWAY:</strong> ${escapeHtml(pickedOpt.takeaway)}
                            </div>`
                          : ''
                      }
                      ${
                        item.lessonLink
                          ? `<div style="margin-top:10px">
                              <a href="${item.lessonLink}" class="step-chip">▶ ${escapeHtml(item.lessonLabel || 'See the lesson')}</a>
                            </div>`
                          : ''
                      }
                    </div>`
                  : ''
              }
            </div>

            <div class="step-nav-actions" style="margin-top:14px">
              <button class="btn" id="btn-undo-practice" type="button" ${pickedOpt ? '' : 'disabled'}>↺ Undo</button>
              <a class="btn btn-primary" href="#/practice/${nextItem.id}">Next exercise →</a>
            </div>
          </div>
        </aside>
      </div>
    `;

    document.querySelectorAll('[data-pick-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.practiceSelection[item.id] = btn.getAttribute('data-pick-opt');
        renderPracticeView(route);
      });
    });

    const undoBtn = document.getElementById('btn-undo-practice');
    if (undoBtn) {
      undoBtn.onclick = () => {
        delete state.practiceSelection[item.id];
        renderPracticeView(route);
      };
    }

    mountDiagram('practice-diagram', activeDiagram);
  }

  // ==================== BLUEPRINTS MODE ====================
  function renderBlueprintsView(route) {
    const root = document.getElementById('main-root');

    if (!route.id) {
      document.title = 'Blueprints · System Design';
      root.innerHTML = `
        <div class="page-container">
          <div class="page-hero">
            <h1>System Scale Blueprints</h1>
            <p>Drag any real-world application from 100 users to 10 million and watch what changes, what stays boring, and when to add each layer.</p>
          </div>
          <div class="card-grid">
            ${SD.BLUEPRINTS.map(
              (bp) => `
              <a href="#/blueprints/${bp.id}/1" class="index-card">
                <div>
                  <div class="badge-row">
                    ${bp.tags.map((t) => `<span class="pill pill-amber">${escapeHtml(t)}</span>`).join('')}
                  </div>
                  <h3 class="index-card-title">${escapeHtml(bp.title)}</h3>
                  <p class="index-card-desc">${escapeHtml(bp.subtitle)}</p>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--muted)">
                  <span>${bp.stages.length} scale stages</span>
                  <span style="font-weight:700;color:var(--ink)">Explore →</span>
                </div>
              </a>
            `
            ).join('')}
          </div>
        </div>
      `;
      return;
    }

    const bp = SD.BLUEPRINTS.find((b) => b.id === route.id) || SD.BLUEPRINTS[0];
    const stageIdx = Math.min(Math.max(0, (route.stage || 1) - 1), bp.stages.length - 1);
    const stage = bp.stages[stageIdx];
    const selectedNode = state.selectedBlueprintNode
      ? (stage.diagram.nodes || []).find((n) => n.id === state.selectedBlueprintNode)
      : null;

    document.title = `${bp.title} (${stage.scale}) · Blueprints`;

    root.innerHTML = `
      <div class="detail-layout">
        <section class="stage-col">
          <div class="stage-header">
            <div>
              <div class="breadcrumb"><a href="#/blueprints" style="text-decoration:underline">← Blueprints</a></div>
              <h1 class="stage-title">${escapeHtml(bp.title)}</h1>
              <p class="stage-subtitle">${escapeHtml(bp.subtitle)}</p>
            </div>
            <div class="badge-row">
              ${bp.tags.map((t) => `<span class="pill pill-amber">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>

          <div class="canvas-card">
            <div class="canvas-overlay-top">
              <div class="metrics-strip">${renderMetricsHtml(stage.metrics)}</div>
              <div class="canvas-controls">
                <button id="btn-replay" class="ctrl-btn" type="button">Replay</button>
                <button id="btn-play-pause" class="ctrl-btn is-playing" type="button"></button>
              </div>
            </div>
            <div class="diagram-viewport" id="blueprint-diagram"></div>
            <div class="canvas-overlay-bottom">
              <div class="legend-strip">${renderLegendHtml(stage.legend)}</div>
              <span style="font-size:11px;color:var(--muted)">Click any node in the diagram to inspect it</span>
            </div>
          </div>

          <div class="scale-slider-card">
            <span style="font-size:11px;font-weight:800;color:var(--muted)">USERS</span>
            <div class="scale-stops">
              ${bp.stages
                .map(
                  (st, i) => `
                  <button class="scale-stop-btn ${i === stageIdx ? 'active' : ''}" type="button" data-bp-stage="${i + 1}">
                    <span class="scale-stop-dot"></span>
                    <span class="scale-stop-label">${escapeHtml(st.scale)}</span>
                  </button>
                `
                )
                .join('')}
            </div>
            <div style="display:flex;gap:6px">
              <button class="btn" id="bp-smaller" type="button" style="height:30px;padding:0 10px" ${stageIdx === 0 ? 'disabled' : ''}>←</button>
              <button class="btn" id="bp-larger" type="button" style="height:30px;padding:0 10px" ${stageIdx === bp.stages.length - 1 ? 'disabled' : ''}>→</button>
            </div>
          </div>
        </section>

        <aside class="inspector-col">
          <div class="inspector-card inspector-step-card">
            <div>
              <div class="step-counter">STAGE ${stageIdx + 1} OF ${bp.stages.length} · ${escapeHtml(stage.label)}</div>
              <h2 class="step-heading">${escapeHtml(stage.heading)}</h2>
              <p class="step-body">${formatProse(stage.body)}</p>

              ${
                selectedNode
                  ? `<div class="bp-info-card highlighted" style="margin-top:14px">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                        <strong>Selected: ${escapeHtml(selectedNode.label.replace(/\n/g, ' '))}</strong>
                        ${selectedNode.lesson ? `<a href="${selectedNode.lesson}" class="step-chip">▶ Open lesson</a>` : ''}
                      </div>
                      <div style="font-size:12px">${escapeHtml(selectedNode.desc || 'Core component at this scale.')}</div>
                    </div>`
                  : ''
              }

              <div class="section-micro-label" style="margin-top:16px">NEW AT THIS SIZE</div>
              ${stage.newItems
                .map(
                  (ni) => `
                  <div class="bp-info-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px">
                      <strong>${escapeHtml(ni.title)}</strong>
                      ${ni.lesson ? `<a href="${ni.lesson}" class="step-chip">▶ ${escapeHtml(ni.badge)}</a>` : ''}
                    </div>
                    <div style="font-size:12px;color:var(--ink-2)">${escapeHtml(ni.text)}</div>
                  </div>
                `
                )
                .join('')}

              ${
                stage.notYet && stage.notYet.length
                  ? `<div class="section-micro-label" style="margin-top:14px">NOT YET</div>
                     ${stage.notYet
                       .map(
                         (ny) => `<div style="font-size:12px;color:var(--muted);margin-bottom:6px">✕ ${escapeHtml(ny)}</div>`
                       )
                       .join('')}`
                  : ''
              }
            </div>

            <div class="step-nav-actions" style="margin-top:14px">
              <button class="btn" id="bp-prev-btn" type="button" ${stageIdx === 0 ? 'disabled' : ''}>← Smaller</button>
              ${
                stageIdx < bp.stages.length - 1
                  ? `<button class="btn btn-primary" id="bp-next-btn" type="button">Larger: ${escapeHtml(bp.stages[stageIdx + 1].scale)} →</button>`
                  : `<a class="btn btn-primary" href="#/blueprints">All blueprints →</a>`
              }
            </div>
          </div>
        </aside>
      </div>
    `;

    document.querySelectorAll('[data-bp-stage]').forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedBlueprintNode = null;
        window.location.hash = `#/blueprints/${bp.id}/${b.getAttribute('data-bp-stage')}`;
      });
    });

    const goStage = (idx) => {
      state.selectedBlueprintNode = null;
      window.location.hash = `#/blueprints/${bp.id}/${idx + 1}`;
    };

    const smaller = document.getElementById('bp-smaller');
    const larger = document.getElementById('bp-larger');
    const prev = document.getElementById('bp-prev-btn');
    const next = document.getElementById('bp-next-btn');
    if (smaller && stageIdx > 0) smaller.onclick = () => goStage(stageIdx - 1);
    if (prev && stageIdx > 0) prev.onclick = () => goStage(stageIdx - 1);
    if (larger && stageIdx < bp.stages.length - 1) larger.onclick = () => goStage(stageIdx + 1);
    if (next && stageIdx < bp.stages.length - 1) next.onclick = () => goStage(stageIdx + 1);

    mountDiagram('blueprint-diagram', stage.diagram, {
      selectedNodeId: state.selectedBlueprintNode,
      onNodeClick: (node) => {
        state.selectedBlueprintNode = node.id;
        renderBlueprintsView(route);
      },
    });
  }

  // ==================== CHEATSHEETS MODE ====================
  function renderCheatsheetsView() {
    document.title = 'Cheatsheets · System Design';
    const root = document.getElementById('main-root');

    root.innerHTML = `
      <div class="page-container">
        <div class="page-hero">
          <h1>System Design Cheatsheets</h1>
          <p>Quick-reference cards, latency numbers, and failure-mode diagnostics. Click any step chip to jump right back to the animated diagram.</p>
        </div>

        ${SD.CHEATSHEETS.map((section) => {
          if (section.isTableGuide) {
            return `
              <section style="margin-top:26px">
                <h2 style="margin:0 0 4px;font-size:19px">${escapeHtml(section.title)}</h2>
                <p style="margin:0 0 12px;color:var(--muted)">${escapeHtml(section.subtitle)}</p>
                <div class="cs-card" style="overflow-x:auto">
                  <table class="cs-table">
                    <thead>
                      <tr>
                        <th>If you see this</th>
                        <th>Likely cause</th>
                        <th>Reach for</th>
                        <th>Interactive</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${section.rows
                        .map(
                          (r) => `
                          <tr>
                            <td><strong>${escapeHtml(r.symptom)}</strong></td>
                            <td>${escapeHtml(r.cause)}</td>
                            <td>${escapeHtml(r.fix)}</td>
                            <td><a href="${r.link}" class="step-chip">▶ Open</a></td>
                          </tr>
                        `
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>
              </section>
            `;
          }

          return `
            <section style="margin-top:24px">
              <h2 style="margin:0 0 4px;font-size:19px">${escapeHtml(section.title)}</h2>
              <p style="margin:0 0 12px;color:var(--muted)">${escapeHtml(section.subtitle)}</p>
              <div class="cs-grid">
                ${section.cards
                  .map(
                    (c) => `
                    <div class="cs-card">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                        <strong style="font-size:15px">${escapeHtml(c.title)}</strong>
                        <a href="${c.lesson}" class="step-chip">▶ Open lesson</a>
                      </div>

                      ${
                        c.timeline
                          ? `<div style="display:flex;flex-wrap:wrap;gap:6px">
                              ${c.timeline.map((t) => `<span class="pill pill-amber">${escapeHtml(t)}</span>`).join('')}
                            </div>`
                          : ''
                      }

                      <div style="display:flex;flex-direction:column;gap:6px">
                        ${c.kv
                          .map(
                            (row) => `
                            <div class="cs-kv-row">
                              <span style="color:var(--muted)">${escapeHtml(row.k)}</span>
                              <strong style="text-align:right">${escapeHtml(row.v)}</strong>
                            </div>
                          `
                          )
                          .join('')}
                      </div>

                      ${
                        c.tip
                          ? `<div class="callout-box" style="margin-top:2px">
                              <div class="callout-title">KEY TAKEAWAY</div>
                              <div>${escapeHtml(c.tip)}</div>
                            </div>`
                          : ''
                      }

                      ${
                        c.stepChips
                          ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:2px">
                              ${c.stepChips.map((sc) => `<a href="${sc.link}" class="step-chip">▶ ${escapeHtml(sc.label)}</a>`).join('')}
                            </div>`
                          : ''
                      }
                    </div>
                  `
                  )
                  .join('')}
              </div>
            </section>
          `;
        }).join('')}
      </div>
    `;
  }

  // ==================== SEARCH MODAL ====================
  function buildSearchIndex() {
    const items = [];
    for (const l of SD.LESSONS) {
      items.push({
        kind: 'Lesson',
        title: l.title,
        sub: l.subtitle,
        href: `#/${l.id}/1`,
        done: Boolean(state.completedLessons[l.id]),
      });
      l.steps.forEach((s, i) => {
        items.push({
          kind: `Step ${i + 1}`,
          title: `${l.title} — ${s.heading}`,
          sub: s.shortTitle,
          href: `#/${l.id}/${i + 1}`,
          done: Boolean(state.completedLessons[l.id]),
        });
      });
    }
    for (const p of SD.PRACTICE) {
      items.push({
        kind: 'Practice',
        title: p.title,
        sub: `${p.category} · ${p.topic}`,
        href: `#/practice/${p.id}`,
        done: Boolean(state.solvedPractice[p.id]),
      });
    }
    for (const bp of SD.BLUEPRINTS) {
      items.push({
        kind: 'Blueprint',
        title: bp.title,
        sub: bp.subtitle,
        href: `#/blueprints/${bp.id}/1`,
      });
    }
    return items;
  }

  function renderSearchModal() {
    const modal = document.getElementById('search-modal');
    const resultsEl = document.getElementById('search-results');
    const statsEl = document.getElementById('search-stats');
    const input = document.getElementById('search-input');
    if (!modal || modal.classList.contains('hidden')) return;

    const all = buildSearchIndex();
    const q = (state.searchQuery || '').trim().toLowerCase();
    const matches = q
      ? all.filter((it) => it.title.toLowerCase().includes(q) || it.sub.toLowerCase().includes(q) || it.kind.toLowerCase().includes(q))
      : all.slice(0, 14);

    if (state.searchFocusIdx >= matches.length) state.searchFocusIdx = 0;

    const totalSteps = SD.LESSONS.reduce((acc, l) => acc + l.steps.length, 0);
    statsEl.textContent = `${SD.LESSONS.length} lessons · ${totalSteps} steps · ${SD.PRACTICE.length} practice · ${SD.BLUEPRINTS.length} blueprints`;

    if (!matches.length) {
      resultsEl.innerHTML = `<div style="padding:18px;text-align:center;color:var(--muted)">No matching topics for "${escapeHtml(q)}"</div>`;
      return;
    }

    resultsEl.innerHTML = matches
      .slice(0, 18)
      .map(
        (m, idx) => `
        <button class="search-result-item ${idx === state.searchFocusIdx ? 'focused' : ''}" type="button" data-search-href="${m.href}">
          <div style="min-width:0">
            <div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(m.title)}</div>
            <div style="font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(m.sub)}</div>
          </div>
          <span class="pill ${m.done ? 'pill-green' : 'pill-amber'}">${m.done ? '✓ ' : ''}${escapeHtml(m.kind)}</span>
        </button>
      `
      )
      .join('');

    resultsEl.querySelectorAll('[data-search-href]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const href = btn.getAttribute('data-search-href');
        closeSearch();
        window.location.hash = href;
      });
    });

    if (input && document.activeElement !== input) input.focus();
  }

  function openSearch() {
    const modal = document.getElementById('search-modal');
    const input = document.getElementById('search-input');
    state.searchQuery = '';
    state.searchFocusIdx = 0;
    if (input) input.value = '';
    modal.classList.remove('hidden');
    renderSearchModal();
    if (input) input.focus();
  }

  function closeSearch() {
    document.getElementById('search-modal').classList.add('hidden');
  }

  // ==================== ROUTING & GLOBAL EVENTS ====================
  function closeMobileSidebar() {
    const sb = document.getElementById('learn-sidebar');
    const bd = document.getElementById('sidebar-backdrop');
    if (sb) sb.classList.remove('mobile-open');
    if (bd) bd.classList.add('hidden');
  }

  function renderCurrentRoute() {
    destroyDiagram();
    closeMobileSidebar();
    const route = parseRoute();
    updateNavHighlight(route.mode);

    if (route.mode === 'practice') {
      renderPracticeView(route);
    } else if (route.mode === 'blueprints') {
      renderBlueprintsView(route);
    } else if (route.mode === 'cheatsheets') {
      renderCheatsheetsView();
    } else {
      renderLearnView(route);
    }
  }

  function init() {
    loadState();
    applyTheme();

    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('search-trigger').addEventListener('click', openSearch);
    document.getElementById('search-close').addEventListener('click', closeSearch);

    document.getElementById('search-modal').addEventListener('click', (e) => {
      if (e.target.id === 'search-modal') closeSearch();
    });

    document.getElementById('search-input').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      state.searchFocusIdx = 0;
      renderSearchModal();
    });

    document.getElementById('reset-progress-btn').addEventListener('click', () => {
      if (confirm('Reset all completed lessons and solved practice progress?')) {
        state.completedLessons = {};
        state.solvedPractice = {};
        state.practiceSelection = {};
        saveState();
        renderCurrentRoute();
      }
    });

    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
      const sb = document.getElementById('learn-sidebar');
      const bd = document.getElementById('sidebar-backdrop');
      if (!sb) return;
      const open = sb.classList.toggle('mobile-open');
      bd.classList.toggle('hidden', !open);
    });

    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
        return;
      }

      const modal = document.getElementById('search-modal');
      if (!modal.classList.contains('hidden')) {
        const items = modal.querySelectorAll('[data-search-href]');
        if (e.key === 'Escape') {
          closeSearch();
        } else if (e.key === 'ArrowDown' && items.length) {
          e.preventDefault();
          state.searchFocusIdx = (state.searchFocusIdx + 1) % items.length;
          renderSearchModal();
        } else if (e.key === 'ArrowUp' && items.length) {
          e.preventDefault();
          state.searchFocusIdx = (state.searchFocusIdx - 1 + items.length) % items.length;
          renderSearchModal();
        } else if (e.key === 'Enter' && items[state.searchFocusIdx]) {
          e.preventDefault();
          const href = items[state.searchFocusIdx].getAttribute('data-search-href');
          closeSearch();
          window.location.hash = href;
        }
        return;
      }

      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      const route = parseRoute();
      if (route.mode === 'learn') {
        const lesson = SD.LESSONS.find((l) => l.id === route.lessonId) || SD.LESSONS[0];
        if (e.key === 'ArrowLeft' && route.stepNum > 1) {
          window.location.hash = `#/${lesson.id}/${route.stepNum - 1}`;
        } else if (e.key === 'ArrowRight' && route.stepNum < lesson.steps.length) {
          window.location.hash = `#/${lesson.id}/${route.stepNum + 1}`;
        }
      }

      if (e.key.toLowerCase() === 'r' && state.diagramInstance) {
        const btn = document.getElementById('btn-replay');
        if (btn) btn.click();
      } else if (e.key === ' ' && state.diagramInstance) {
        e.preventDefault();
        const btn = document.getElementById('btn-play-pause');
        if (btn) btn.click();
      }
    });

    window.addEventListener('hashchange', renderCurrentRoute);
    renderCurrentRoute();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
