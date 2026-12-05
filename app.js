/* Buildless, GitHub Pages compatible. Shared mode calls one Supabase database function. */
(() => {
  'use strict';
  const config = window.WORKOUT_CONFIG;
  const ids = config.goals.map(g => g.id);
  const shared = Boolean(config.supabaseUrl && config.supabaseKey);
  const $ = id => document.getElementById(id);
  const localKey = 'little-stronger-preview-v2';
  const sessionKey = 'little-stronger-password';
  const previewPasswordHash = '8859e810abb5328a448f209fb8c6fa486a440741cd6355775aac57fb7224a22f';
  const empty = () => ({ checks: Object.fromEntries(ids.map(id => [id, false])), confirmed: false, revision: 0 });
  let state = empty(), password = '', unlocked = false, busy = false, reading = false;
  let finishMode = false;
  let bonusTimer;
  const treats = ['a booty pic', 'an ab pic', 'a backrub', 'a matcha', '5 compliments today'];
  const storage = {
    get(store, key) { try { return store.getItem(key); } catch { return null; } },
    set(store, key, value) { store.setItem(key, value); },
    remove(store, key) { try { store.removeItem(key); } catch { /* Optional session storage. */ } }
  };

  // A single anatomical contour supplies the skin and the fitted garments.
  // Leg growth follows both sides of each thigh almost to the knee; the waist stays fixed.
  function anatomy(view, levels = {}) {
    const b = levels.biceps ? 3 : 0;
    const upperGrowth = view === 'back' ? levels.upper_back : levels.chest;
    const u = upperGrowth ? 0.9 : 0;
    const waist = 18.5;
    const hip = 29.7 + (levels.glutes || 0) * 1.05;
    const thigh = (levels.glutes || 0) * 0.625;
    const chest = 23 + u;
    const leftUpper = `C${100-chest} 172 ${100-chest} 181 79 188`;
    const rightUpper = `C${100+chest} 181 ${100+chest} 172 ${127+u} 160`;
    const leftWaist = `C81 194 ${100-waist} 200 ${100-waist} 207`;
    const rightWaist = `C${100+waist} 200 119 194 121 188`;
    const lowerOutline = `C${100-waist} 219 ${100-hip} 237 ${100-hip} 253C${99-hip} 269 ${73-thigh} 279 ${78-thigh*.3} 303C${81-thigh*.2} 314 ${78-thigh*.25} 327 ${79-thigh*.15} 342C79 358 81 374 82 386Q88 389 94 386C94 370 92 357 94 342C96 327 94 317 95 305C${96+thigh*.55} 285 ${97+thigh*.55} 272 100 259C${103-thigh*.55} 272 ${104-thigh*.55} 285 105 305C106 317 104 327 106 342C108 357 106 370 106 386Q112 389 118 386C119 374 121 358 ${121+thigh*.15} 342C${122+thigh*.25} 327 ${119+thigh*.2} 314 ${122+thigh*.3} 303C${127+thigh} 279 ${101+hip} 269 ${100+hip} 253C${100+hip} 237 ${100+waist} 219 ${100+waist} 207`;
    const torso = `M88 120Q81 128 ${75-u} 133L${73-u} 160${leftUpper}${leftWaist}L${100+waist} 207${rightWaist}${rightUpper}L${125+u} 133Q119 128 112 120Z`;
    const lowerBody = `M${100-waist} 207${lowerOutline}Q100 214 ${100-waist} 207Z`;
    return {
      body: `M88 120Q81 128 ${75-u} 133C${63-u} 134 60 147 59 163Q57 184 52 205L47 240Q44 250 48 253Q53 256 54 244L57 237Q60 243 61 240L57 231Q62 211 65 196C${71+b} 184 ${74+b} 174 ${73-u} 160${leftUpper}${leftWaist}${lowerOutline}${rightWaist}${rightUpper}C${126-b} 174 ${129-b} 184 135 196Q138 211 143 231L139 240Q140 243 143 237L146 244Q147 256 152 253Q156 250 153 240L148 205Q143 184 141 163C140 147 ${137+u} 134 ${125+u} 133Q119 128 112 120Z`,
      top: torso,
      bottom: lowerBody,
      leggings: lowerBody,
      breast: `M${100-chest+3} 168Q86 177 97 172M103 172Q114 177 ${100+chest-3} 168`,
      butt: `M${102-hip} 253C${103-hip} 262 89 267 98 258M102 258C111 267 ${97+hip} 262 ${98+hip} 253`,
      backDefinition: 'M89 138Q90 144 94 148M111 138Q110 144 106 148M93 191Q96 199 95 210M107 191Q104 199 105 210',
      smile: levels.smile ? 'M91 107Q100 122 109 107' : 'M96 109Q100 112 104 109'
    };
  }

  function character(view, suffix = '') {
    const uid = `${view}-${suffix}`;
    const back = view === 'back';
    const shapes = anatomy(view);
    const path = (name, fill) => `<path data-shape="${name}" class="body-curve" d="${shapes[name]}" fill="${fill}"${name === 'body' ? '' : ` clip-path="url(#${name}-clip-${uid})"`}/>`;
    return `<svg class="figure" data-view="${view}" viewBox="0 0 200 440" role="img" aria-labelledby="title-${uid}">
      <title id="title-${uid}">${view[0].toUpperCase()+view.slice(1)} view of an adult woman. Goals change her muscles and smile.</title>
      <defs>
        <linearGradient id="leggings-${uid}" x1="0" x2="1"><stop stop-color="#2545b8"/><stop offset=".5" stop-color="#4169e1"/><stop offset="1" stop-color="#2c4fc7"/></linearGradient>
        <linearGradient id="abs-${uid}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ba8874" stop-opacity="0"/><stop offset=".5" stop-color="#ba8874" stop-opacity=".4"/><stop offset="1" stop-color="#ba8874" stop-opacity="0"/></linearGradient>
        <clipPath id="top-clip-${uid}"><path d="M80 130L87 127L87 146Q100 155 113 146L113 127L120 130Q116 147 200 158V184H0V158Q84 147 80 130Z"/></clipPath>
        <clipPath id="bottom-clip-${uid}"><rect x="0" y="218" width="200" height="50"/></clipPath>
        <clipPath id="leggings-clip-${uid}"><rect x="0" y="218" width="200" height="169"/></clipPath>
      </defs>
      <ellipse cx="100" cy="420" rx="62" ry="7" fill="#d9cde9" opacity=".6"/>
      ${path('body', '#f2c8b5')}
      ${back ? '' : `<g class="abs-definition" opacity="0" fill="none" stroke="url(#abs-${uid})" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M89 188Q87 199 91 212M111 188Q113 199 109 212"/></g><path class="belly-button" d="M99 202q1 2 2 0" fill="none" stroke="#b78070" stroke-width="1.3" stroke-linecap="round"/>`}
      ${path('top', '#512349')}
      ${back ? `<path class="back-definition definition-line body-curve" data-shape="backDefinition" d="${shapes.backDefinition}" fill="none" stroke="#c4917e" stroke-width="1" opacity="0"/>` : `<path class="definition-line body-curve" data-shape="breast" d="${shapes.breast}" fill="none" stroke="#a8799e" stroke-width="1.2" opacity=".45"/>`}
      <g class="shorts">${path('bottom', '#252b4d')}</g>
      <g class="leggings" opacity="0">${path('leggings', `url(#leggings-${uid})`)}</g>
      ${back ? `<path class="glute-definition definition-line body-curve" data-shape="butt" d="${shapes.butt}" fill="none" stroke="#a8a2c3" stroke-width="1.1" opacity=".42"/>` : ''}
      <g fill="#f3eff4" stroke="#aaa0b5" stroke-width="1.2"><path d="M80 384L94 385 96 401Q98 408 91 410L66 410Q60 406 66 402L80 394Z"/><path d="M106 385L120 384 120 394 134 402Q140 406 134 410L109 410Q102 408 104 401Z"/></g>
        <g stroke="#c7bacf" stroke-width="1.5" fill="none"><path d="M64 405H94M106 405H136M79 396L88 399M112 399L121 396"/></g>
        <path d="M75 63Q66 88 70 116Q82 132 100 124Q120 130 131 114L129 75Z" fill="#47312e"/>
        <path d="M88 106V125Q100 134 112 125V106" fill="#f2c8b5"/>
        ${back ? `<path d="M73 73Q77 53 100 54Q126 55 130 80L129 110Q118 128 99 121Q80 129 71 111Z" fill="#47312e"/><g fill="none" stroke="#67463c" stroke-width="2" stroke-linecap="round"><path d="M81 75Q71 89 81 101T83 119M96 66Q86 82 95 94T93 118M111 68Q120 82 111 96T116 117M124 82Q131 97 122 105"/></g>`
        : `<ellipse cx="76" cy="91" rx="5" ry="8" fill="#f2c8b5"/><ellipse cx="124" cy="91" rx="5" ry="8" fill="#f2c8b5"/><path d="M77 73Q100 52 123 73L122 98Q119 117 100 122Q81 117 78 98Z" fill="#f2c8b5"/><path d="M75 83Q68 63 82 58Q87 47 99 54Q113 48 120 59Q132 63 128 85L121 91 119 76Q111 85 108 72Q98 86 94 72Q85 85 81 75L80 91Z" fill="#47312e"/><g stroke="#64453b" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M80 67q6-9 13-4M101 62q7-7 12 1M75 91q-7 12 1 20M125 92q7 11-1 20"/></g><g fill="#47312e"><ellipse cx="89" cy="93" rx="2" ry="2.5"/><ellipse cx="111" cy="93" rx="2" ry="2.5"/></g><g stroke="#65433b" fill="none" stroke-linecap="round" stroke-width="1.5"><path d="M85 86q4-3 8 0M107 86q4-3 8 0M99 95l-2 7h4"/><path class="body-curve" data-shape="smile" d="${shapes.smile}"/></g><ellipse cx="86" cy="103" rx="5" ry="2.5" fill="#e6a6a0" opacity=".45"/><ellipse cx="114" cy="103" rx="5" ry="2.5" fill="#e6a6a0" opacity=".45"/>`}
    </svg>`;
  }

  $('figures').innerHTML = character('front', 'workout') + character('back', 'workout');
  config.goals.forEach(goal => {
    const row = document.createElement('label');
    row.className = 'goal-row';
    const input = document.createElement('input');
    input.type = 'checkbox'; input.dataset.goal = goal.id;
    const box = document.createElement('span'); box.className = 'check-box'; box.textContent = '✓'; box.setAttribute('aria-hidden', 'true');
    const copy = document.createElement('span'); copy.className = 'goal-copy';
    const name = document.createElement('span'); name.className = 'goal-name'; name.textContent = goal.label;
    const target = document.createElement('span'); target.className = 'goal-target'; target.textContent = goal.target;
    copy.append(name, target); row.append(input, box, copy); $('goals').append(row);
    input.addEventListener('change', () => mutate('toggle', { p_goal: goal.id, p_checked: input.checked }));
  });
  $('preview-note').hidden = shared;

  const rewardGoalCount = 5;
  const complete = () => ids.filter(id => state.checks[id]).length >= rewardGoalCount;
  function validate(value) {
    // Existing six-goal data remains usable while the bonus-goal migration is applied.
    if (value?.checks && !Object.hasOwn(value.checks, 'hip_thrust_bonus')) value.checks.hip_thrust_bonus = false;
    if (!value || !value.checks || ids.some(id => typeof value.checks[id] !== 'boolean') ||
        typeof value.confirmed !== 'boolean' || !Number.isSafeInteger(value.revision)) throw new Error('Invalid checklist data.');
    return value;
  }
  async function rpc(action, fields = {}) {
    const response = await fetch(`${config.supabaseUrl.replace(/\/$/, '')}/rest/v1/rpc/workout`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: config.supabaseKey },
      body: JSON.stringify({ p_password: password, p_action: action, ...fields }),
      signal: AbortSignal.timeout(12000), cache: 'no-store'
    });
    if (!response.ok) {
      let detail = {}; try { detail = await response.json(); } catch { /* Proxy may return HTML. */ }
      if (detail.message === 'Wrong password') throw new Error('Wrong password. Try again.');
      throw new Error('Couldn’t reach the shared list. Check your connection and Supabase setup.');
    }
    return validate(await response.json());
  }
  function readLocal() {
    const saved = storage.get(localStorage, localKey);
    return saved ? validate(JSON.parse(saved)) : empty();
  }
  function apply(next) {
    // A read started before a write must never undo newer data in this tab.
    if (next.revision < state.revision) return;
    state = next;
    const wasComplete = document.querySelector('.shell').classList.contains('has-leggings');
    if (!complete()) finishMode = false;
    else if (!wasComplete) finishMode = true;
    render();
    if (complete() && !wasComplete && unlocked) {
      $('figures').classList.remove('reward-flash');
      void $('figures').offsetWidth;
      $('figures').classList.add('reward-flash');
    }
  }
  function render() {
    const count = ids.filter(id => state.checks[id]).length;
    document.querySelectorAll('[data-goal]').forEach(input => { input.checked = state.checks[input.dataset.goal]; input.disabled = busy; });
    $('count').textContent = `${count} / ${rewardGoalCount}`;
    $('progress-fill').style.width = `${Math.min(count / rewardGoalCount, 1) * 100}%`;
    document.querySelector('[role=progressbar]').setAttribute('aria-valuenow', Math.min(count, rewardGoalCount));
    document.querySelector('[role=progressbar]').setAttribute('aria-valuemax', rewardGoalCount);
    const muscles = {};
    config.goals.forEach(goal => { if (state.checks[goal.id]) goal.muscles.forEach(muscle => { muscles[muscle] = (muscles[muscle] || 0) + (goal.growthScale ?? 1); }); });
    document.querySelectorAll('.figure').forEach(figure => {
      const shapes = anatomy(figure.dataset.view, muscles);
      figure.querySelector('.abs-definition')?.setAttribute('opacity', muscles.abs ? '0.55' : '0');
      figure.querySelector('.back-definition')?.setAttribute('opacity', muscles.back_definition ? '0.45' : '0');
      figure.querySelectorAll('[data-shape]').forEach(path => path.setAttribute('d', shapes[path.dataset.shape]));
    });
    document.querySelector('.shell').classList.toggle('has-leggings', complete());
    document.querySelector('.shell').classList.toggle('is-finished', unlocked && finishMode);
    document.querySelectorAll('.leggings').forEach(group => group.setAttribute('opacity', complete() ? '1' : '0'));
    document.querySelectorAll('.shorts').forEach(group => group.setAttribute('opacity', complete() ? '0' : '1'));
    $('completion-message').hidden = !finishMode;
    $('return-to-goals').hidden = !finishMode;
    $('goals-section').hidden = finishMode;
    $('lock').disabled = busy;
    $('landing').hidden = unlocked;
    document.querySelector('header').hidden = !unlocked;
    $('workout').hidden = !unlocked;
    $('lock').hidden = !unlocked;
  }
  function note(message, failed = false) {
    $('save-note').textContent = message; $('save-note').classList.toggle('failed', failed);
    $('connection').textContent = shared ? (failed ? 'Connection issue' : busy ? 'Saving…' : 'Shared list') : 'Local preview';
  }
  function hideBonus() {
    window.clearTimeout(bonusTimer);
    $('bonus-message').hidden = true;
  }
  function showBonus() {
    hideBonus();
    const treat = treats[Math.floor(Math.random() * treats.length)];
    $('bonus-message').textContent = `Nice! Derek owes you ${treat} for your good work`;
    $('bonus-message').hidden = false;
    bonusTimer = window.setTimeout(hideBonus, 7000);
  }
  async function unlock(event) {
    event?.preventDefault();
    password = $('password').value;
    $('unlock').disabled = true; $('login-error').textContent = '';
    try {
      if (!shared) {
        const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
        const enteredHash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
        if (enteredHash !== previewPasswordHash) throw new Error('Wrong password. Try again.');
      }
      const next = shared ? await rpc('read') : readLocal();
      unlocked = true;
      try { storage.set(sessionStorage, sessionKey, password); } catch { /* Unlock still works without remembering it. */ }
      note(shared ? 'Changes are shared between you both.' : 'Saved on this browser only.');
      apply(next);
    } catch (error) { $('login-error').textContent = error.message; }
    finally { $('unlock').disabled = false; }
  }
  async function mutate(action, fields = {}) {
    if (busy || !unlocked) { render(); return; }
    busy = true; render(); note('Saving…');
    try {
      let next;
      if (shared) next = await rpc(action, fields);
      else {
        next = readLocal();
        if (action === 'toggle') { next.checks[fields.p_goal] = fields.p_checked; if (!fields.p_checked) next.confirmed = false; }
        next.confirmed = ids.filter(id => next.checks[id]).length >= rewardGoalCount;
        next.revision++;
        storage.set(localStorage, localKey, JSON.stringify(next));
      }
      apply(next);
      if (finishMode) window.scrollTo(0, 0);
      note(shared ? 'Saved for both of you.' : 'Saved on this browser only.');
      if (action === 'toggle' && fields.p_checked && next.checks[fields.p_goal]) showBonus();
      else if (action === 'toggle') hideBonus();
    } catch (error) {
      render();
      note('Not saved. ' + error.message + ' Please try again.', true);
    } finally { busy = false; render(); }
  }
  async function refresh() {
    if (!shared || !unlocked || busy || reading || document.hidden) return;
    reading = true;
    try { const next = await rpc('read'); if (!busy && unlocked) { apply(next); note('Changes are shared between you both.'); } }
    catch { if (unlocked) note('Couldn’t sync. Check your connection; changes won’t be saved offline.', true); }
    finally { reading = false; }
  }
  $('unlock-form').addEventListener('submit', unlock);
  $('return-to-goals').addEventListener('click', () => { finishMode = false; render(); });
  $('figures').addEventListener('animationend', event => {
    if (event.animationName === 'leggings-reveal') $('figures').classList.remove('reward-flash');
  });
  $('lock').addEventListener('click', () => {
    hideBonus();
    unlocked = false; password = ''; finishMode = false;
    state = empty(); storage.remove(sessionStorage, sessionKey); $('password').value = '';
    render(); $('password').focus();
  });
  window.addEventListener('storage', event => {
    if (!shared && unlocked && event.key === localKey && !busy) {
      try { apply(readLocal()); } catch { note('Couldn’t read saved progress.', true); }
    }
  });
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('online', refresh);
  window.setInterval(refresh, 4000);
  render();
  const remembered = storage.get(sessionStorage, sessionKey);
  if (remembered) { $('password').value = remembered; unlock(); }
})();
