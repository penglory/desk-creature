import { questions, states, disclaimer } from './data.js';
import { scoreAnswers } from './score.js';

const app = document.querySelector('#app');
const catalog = document.querySelector('#catalog-dialog');
const shareDialog = document.querySelector('#share-dialog');
const storageKey = 'desk-creature:v1';
const letters = 'ABCD';
const lowConcentration = '浓度不高，说明你最近还在伪装正常';
const total = questions.length;

const sprites = {
  malou: ['..1111..', '.122221.', '11222211', '12244221', '12333321', '.134431.', '..1111..'],
  npc: ['..1111..', '.122221.', '.124421.', '.122221.', '..1111..', '.133331.', '11111111'],
  printer: ['..1111..', '..1221..', '.112211.', '13333331', '13433331', '11111111', '..1221..'],
  plant: ['...2.2..', '..2222..', '.22222..', '...22...', '.111111.', '..3333..', '..1111..'],
  tailor: ['......2.', '.....22.', '....22..', '...22...', '.112....', '132311..', '.1111...'],
  submarine: ['...11...', '...13...', '..1111..', '.122221.', '12424221', '.122221.', '..1111..'],
  robot: ['...2....', '...1....', '.111111.', '13433431', '13433431', '.333333.', '..1111..'],
  hamster: ['.11..11.', '.121121.', '.133331.', '13433431', '13222231', '.132231.', '..1111..'],
};

const palettes = {
  malou: ['#542e30', '#ab693f', '#f6bd84', '#351f27'],
  npc: ['#332961', '#ad9ae7', '#7861bb', '#332961'],
  printer: ['#502843', '#fff4ed', '#ef776d', '#fff0aa'],
  plant: ['#394f2e', '#6ba23f', '#df8858'],
  tailor: ['#522451', '#7943a7', '#ef91bd'],
  submarine: ['#203955', '#60a8df', '#91c7e5', '#ffffd4'],
  robot: ['#342f68', '#b989ec', '#7790da', '#eafa9e'],
  hamster: ['#62362b', '#ffe2a7', '#df8b54', '#39252a'],
};

const spriteUrls = Object.fromEntries(Object.entries(sprites).map(([id, rows]) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((pixel, x) => {
    if (pixel === '.') return;
    ctx.fillStyle = palettes[id][Number(pixel) - 1];
    ctx.fillRect(x * 4, y * 4 + 2, 4, 4);
  }));
  return [id, canvas.toDataURL()];
}));

function validAnswers(values) {
  if (!Array.isArray(values) || values.length > total) return [];
  return values.every((value, index) => Number.isInteger(value) && questions[index].options[value])
    ? values
    : [];
}

function readSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const progress = validAnswers(saved?.answers);
    const last = validAnswers(saved?.lastAnswers);
    return {
      answers: progress.length < total ? progress : [],
      lastAnswers: progress.length === total ? progress : last.length === total ? last : [],
    };
  } catch {
    return { answers: [], lastAnswers: [] };
  }
}

const session = readSession();
let view = 'intro';
let timer;
let picking = false;
let result;
let shareFile;
let shareUrl;
let shareRequest = 0;
let captureLibrary;

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(session));
  } catch {
    // The current attempt still works with browser storage turned off.
  }
}

function sprite(id) {
  return `<span class="sprite" style="background:${states[id].color}" aria-hidden="true"><img src="${spriteUrls[id]}" width="32" height="32" alt=""></span>`;
}

function switchView(next, html, moveFocus = true) {
  clearTimeout(timer);
  picking = false;
  view = next;
  app.innerHTML = html;
  if (moveFocus) {
    window.scrollTo(0, 0);
    app.querySelector('h1')?.focus({ preventScroll: true });
  }
}

function showIntro(moveFocus = true) {
  switchView('intro', document.querySelector('#intro-template').innerHTML, moveFocus);
  document.querySelector('#intro-actions').innerHTML = session.answers.length
    ? `<button class="button lime" type="button" data-action="continue">继续上次 · 第 ${session.answers.length + 1} 题</button>
       <button class="text-button" type="button" data-action="start">重新开始</button>`
    : `<button class="button lime" type="button" data-action="start">开始检测</button>
       ${session.lastAnswers.length ? '<button class="text-button" type="button" data-action="last">查看上次结果</button>' : ''}`;
  document.querySelector('#species-grid').innerHTML = Object.entries(states).map(([id, state]) =>
    `<button class="species" type="button" data-action="catalog" data-species="${id}">${sprite(id)}<span>${state.name}</span></button>`
  ).join('');
}

function startNew() {
  session.answers = [];
  persist();
  if (view !== 'intro') {
    showQuiz();
    return;
  }

  const status = document.querySelector('#ready-text');
  document.querySelector('#intro-actions').querySelectorAll('button').forEach(button => {
    button.disabled = true;
  });
  let remaining = 3;
  const tick = () => {
    status.textContent = `检测仪启动中 · ${remaining} 秒`;
    timer = setTimeout(() => {
      if (--remaining) tick();
      else showQuiz();
    }, 1000);
  };
  tick();
}

function showQuiz() {
  const index = session.answers.length;
  const { text, options } = questions[index];
  switchView('quiz', `
    <div class="stage"><section class="sheet">
      <div class="quiz-top">
        <strong aria-label="第 ${index + 1} 题，共 ${total} 题">${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</strong>
        <button type="button" class="text-button" data-action="start">重测</button>
      </div>
      <div class="segments" aria-hidden="true">${questions.map((_, i) =>
        `<span class="segment ${i < index ? 'past' : i === index ? 'current' : ''}"></span>`).join('')}</div>
      <h1 class="question" tabindex="-1">${text}</h1>
      <div class="options">${options.map((option, i) => `
        <button class="option" type="button" data-action="answer" data-choice="${i}">
          <span class="option-letter" aria-hidden="true">${letters[i]}</span><span>${option.text}</span>
        </button>`).join('')}</div>
    </section></div>`);
}

function chooseAnswer(button) {
  if (picking || view !== 'quiz') return;
  picking = true;
  session.answers.push(Number(button.dataset.choice));
  const finished = session.answers.length === total;
  if (finished) {
    session.lastAnswers = session.answers;
    session.answers = [];
  }
  persist();
  button.classList.add('picked');
  app.querySelectorAll('.option').forEach(option => { option.disabled = true; });
  timer = setTimeout(finished ? showLoading : showQuiz, 150);
}

function showLoading() {
  switchView('loading', `
    <div class="stage"><section class="sheet scanner-sheet">
      <div class="scan-screen" aria-hidden="true"><b>[••]</b></div>
      <h1 tabindex="-1">正在诊断你的工位成分</h1>
    </section></div>`);
  timer = setTimeout(showResult, 1350);
}

function showResult() {
  result = scoreAnswers(session.lastAnswers);
  const { stateId, percentage, secondaryState } = result;
  const state = states[stateId];
  const list = entries => entries.map(entry => `<li>${entry}</li>`).join('');
  switchView('result', `
    <article class="result-stage">
      <div class="result-head">
        <div>${sprite(stateId)}<p class="result-label">当前状态</p>
          <h1 tabindex="-1">${state.name}</h1>
          <p class="result-diagnosis">${state.diagnosis}</p>
        </div>
        <div class="ring" style="--pct:${percentage}%" aria-label="今日浓度 ${percentage}%">
          <div class="ring-inner"><strong>${percentage}%</strong><small>今日浓度</small></div>
        </div>
      </div>
      <div class="report">
        <div class="readout">
          <p><strong>${state.short}浓度 ${percentage}%</strong> · ${state.concentration}</p>
          ${secondaryState ? `<p>你还有 ${secondaryState.percentage}% 的「${states[secondaryState.stateId].name}」状态。</p>` : ''}
          ${percentage < 30 ? `<p>${lowConcentration}。</p>` : ''}
        </div>
        <section><h2>今日症状</h2><ul>${list(state.symptoms)}</ul></section>
        <section class="advice"><h2>生存建议</h2><ul>${list(state.advice)}</ul></section>
        <section class="colleague"><h2>同事眼中的你</h2><p>${state.colleagueView}</p></section>
        <div class="result-actions">
          <button class="button lime" type="button" data-action="share">发给我的同事</button>
          <button class="button secondary" type="button" data-action="start">再测一次</button>
          <button class="text-button" type="button" data-action="catalog">看全部状态</button>
        </div>
        <p class="disclaimer">${disclaimer}</p>
      </div>
    </article>`);
}

function openCatalog(id) {
  catalog.setAttribute('aria-labelledby', 'catalog-dialog-title');
  catalog.querySelector('#catalog-content').innerHTML = Object.entries(states).map(([stateId, state]) =>
    `<article class="catalog-item" id="catalog-${stateId}">
      ${sprite(stateId)}<div><h3>${state.name}</h3><p>${state.diagnosis}</p><p class="tags">${state.tags}</p></div>
    </article>`
  ).join('');
  catalog.showModal();
  catalog.scrollTop = 0;
  if (id) document.querySelector('#catalog-' + id).scrollIntoView({ block: 'nearest' });
}

function publicTestUrl() {
  if (!['https:', 'http:'].includes(location.protocol)) return '';
  if (/^(localhost|127(?:\.\d+){3}|\[::1\]|0\.0\.0\.0)$/i.test(location.hostname)) return '';
  return location.origin + location.pathname;
}

function loadCapture() {
  if (captureLibrary) return captureLibrary;
  captureLibrary = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const deadline = setTimeout(fail, 2200);
    function fail() {
      clearTimeout(deadline);
      script.remove();
      reject(new Error('截图组件暂不可用'));
    }
    script.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
    script.referrerPolicy = 'no-referrer';
    script.onload = () => {
      clearTimeout(deadline);
      if (window.html2canvas) resolve(window.html2canvas);
      else fail();
    };
    script.onerror = fail;
    document.head.append(script);
  }).catch(error => {
    captureLibrary = undefined;
    throw error;
  });
  return captureLibrary;
}

function fallbackCard(reading, link, spriteImage) {
  const { stateId, percentage } = reading;
  const state = states[stateId];
  const canvas = document.createElement('canvas');
  canvas.width = 840;
  canvas.height = 624;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#aa91f0';
  ctx.fillRect(0, 0, 840, 624);
  ctx.fillStyle = '#211546';
  ctx.fillRect(7, 7, 826, 610);
  const font = '"PingFang SC", "Microsoft YaHei", sans-serif';
  const text = (value, x, y, size, color = '#ffffff', weight = 400) => {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.fillText(value, x, y);
  };
  function wrap(value, y, size, color, weight, lineHeight) {
    ctx.font = `${weight} ${size}px ${font}`;
    let line = '';
    for (const character of value) {
      if (ctx.measureText(line + character).width > 728) {
        text(line, 56, y, size, color, weight);
        y += lineHeight;
        line = '';
      }
      line += character;
    }
    if (line) text(line, 56, y, size, color, weight);
  }
  text('工位生物检测站', 56, 76, 26, '#e4d6ff', 700);
  ctx.fillStyle = state.color;
  ctx.fillRect(56, 112, 92, 82);
  ctx.imageSmoothingEnabled = false;
  if (spriteImage?.naturalWidth) ctx.drawImage(spriteImage, 70, 120, 64, 64);
  text(state.name, 56, 250, 45, '#ffffff', 900);
  ctx.textAlign = 'right';
  text('浓度 ' + percentage + '%', 784, 250, 41, '#e0fa71', 900);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#59477d';
  ctx.fillRect(56, 274, 728, 13);
  ctx.fillStyle = '#e0fa71';
  ctx.fillRect(56, 274, 728 * percentage / 100, 13);
  wrap(state.diagnosis, 352, 43, '#ffffff', 900, 57);
  ctx.fillStyle = '#7865a0';
  ctx.fillRect(56, 453, 728, 2);
  text('你是哪种工位生物？测测你最近像什么。', 56, 500, 29);
  if (link) wrap(link, 542, 22, '#e4d6ff', 400, 25);
  return canvas;
}

async function openShare() {
  const reading = result;
  const request = ++shareRequest;
  const state = states[reading.stateId];
  const container = document.querySelector('#share-card');
  const status = document.querySelector('#share-status');
  const save = shareDialog.querySelector('[data-action="save-card"]');
  const native = shareDialog.querySelector('[data-action="native-share"]');
  const copy = shareDialog.querySelector('[data-action="copy-link"]');
  const link = publicTestUrl();
  if (shareUrl) URL.revokeObjectURL(shareUrl);
  shareFile = undefined;
  shareUrl = undefined;
  save.disabled = true;
  native.hidden = true;
  copy.hidden = !link;
  container.innerHTML = `
    <div class="card-sheet">
      <p class="card-brand">工位生物检测站</p>
      <div class="card-readout"><div>${sprite(reading.stateId)}<h3>${state.name}</h3></div>
        <strong class="card-score">浓度 ${reading.percentage}%</strong></div>
      <div class="card-meter" aria-hidden="true"><div style="width:${reading.percentage}%"></div></div>
      <p class="card-diagnosis">${state.diagnosis}</p>
      <p class="card-invite">你是哪种工位生物？测测你最近像什么。</p>
      <p class="card-link" hidden></p>
    </div>`;
  if (link) {
    const linkLine = container.querySelector('.card-link');
    linkLine.textContent = link;
    linkLine.hidden = false;
  }
  status.textContent = '正在生成分享卡…';
  shareDialog.showModal();
  const sheet = container.querySelector('.card-sheet');
  const spriteImage = sheet.querySelector('img');
  await spriteImage.decode().catch(() => {});
  let canvas;
  try {
    const capture = await loadCapture();
    if (request !== shareRequest || !shareDialog.open) return;
    canvas = await capture(sheet, { backgroundColor: null, scale: 3, logging: false });
  } catch {
    if (request !== shareRequest || !shareDialog.open) return;
    canvas = fallbackCard(reading, link, spriteImage);
  }
  const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (request !== shareRequest || !shareDialog.open) return;
  if (!png) {
    status.textContent = '图片生成失败，关闭后可重新生成。';
    return;
  }
  shareFile = new File([png], '工位生物-' + state.name + '.png', { type: 'image/png' });
  shareUrl = URL.createObjectURL(shareFile);
  const preview = new Image(canvas.width, canvas.height);
  preview.className = 'card-image';
  preview.alt = `${state.name}，浓度 ${reading.percentage}%。${state.diagnosis}你是哪种工位生物？`;
  preview.src = shareUrl;
  if (link) {
    const linkLine = container.querySelector('.card-link');
    linkLine.className = 'card-link-selectable';
    container.replaceChildren(preview, linkLine);
  } else {
    container.replaceChildren(preview);
  }
  save.disabled = false;
  native.hidden = !navigator.canShare?.({ files: [shareFile] });
  status.textContent = link ? '分享卡已生成' : '分享卡已生成。部署后会自动附上测试链接。';
}

function saveCard() {
  if (!shareFile) return;
  const download = document.createElement('a');
  download.href = shareUrl;
  download.download = shareFile.name;
  download.click();
}

async function nativeShare() {
  if (!shareFile) return;
  try {
    await navigator.share({ files: [shareFile], title: '工位生物检测站' });
  } catch (error) {
    if (error.name !== 'AbortError') {
      document.querySelector('#share-status').textContent = '系统分享未完成，可以保存图片后发送。';
    }
  }
}

async function copyLink() {
  const status = document.querySelector('#share-status');
  try {
    await navigator.clipboard.writeText(publicTestUrl());
    status.textContent = '测试链接已复制';
  } catch {
    status.textContent = '可手动复制分享卡上的测试链接。';
  }
}

shareDialog.addEventListener('close', () => {
  if (shareDialog.open) return;
  ++shareRequest;
  if (shareUrl) URL.revokeObjectURL(shareUrl);
  shareFile = undefined;
  shareUrl = undefined;
});

const actions = {
  home: () => showIntro(),
  catalog: button => openCatalog(button.dataset.species),
  'close-catalog': () => catalog.close(),
  start: startNew,
  continue: showQuiz,
  last: showResult,
  answer: chooseAnswer,
  share: openShare,
  'close-share': () => shareDialog.close(),
  'save-card': saveCard,
  'native-share': nativeShare,
  'copy-link': copyLink,
};

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (button) actions[button.dataset.action](button);
});

showIntro(false);
