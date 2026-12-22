const element = id => document.getElementById(id);
const screens = ['home', 'quiz', 'result'];
const options = element('options');
const dialog = element('info');
const byId = new Map(rulers.map(person => [person.id, person]));
const featured = ['qin', 'taizong', 'kublai', 'hongwu', 'kangxi'].map(id => byId.get(id));
const galleryOrder = [...featured, ...rulers.filter(person => !featured.includes(person))];
const eras = ['全部', ...new Set(rulers.map(person => person.era))];
const answerInputs = [];

let current = 0;
let answers = [];
let result;
let era = '全部';
let expanded = false;

function node(tag, value = '', className = '') {
  const item = document.createElement(tag);
  item.textContent = value;
  if (className) item.className = className;
  return item;
}

function show(screen) {
  screens.forEach(id => { element(id).hidden = id !== screen; });
  document.body.dataset.screen = screen;
  if (screen === 'home') element('home-nav').setAttribute('aria-current', 'page');
  else element('home-nav').removeAttribute('aria-current');
  const label = result ? '查看报告' : answers.some(Number.isInteger) ? '继续测评' : '开始测评';
  element('start').firstElementChild.textContent = label;
  element('nav-start').firstElementChild.textContent = screen === 'quiz' ? '返回答题' : label;
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function choiceValue(slot) {
  return current % 2 === 0 ? slot : 3 - slot;
}

function drawQuestion() {
  const [question, ...choices] = questions[current];
  element('dimension').textContent = dimensions[Math.floor(current / 2)][0];
  element('counter').textContent = `第 ${current + 1} / ${questions.length} 题`;
  const progress = element('progress');
  progress.max = questions.length;
  progress.value = current + 1;
  element('question').textContent = question;
  answerInputs.forEach(({ radio, text }, slot) => {
    const value = choiceValue(slot);
    text.textContent = choices[value];
    radio.checked = answers[current] === value;
  });
  element('back').textContent = current === 0 ? '返回首页' : '上一题';
  element('next').textContent = current === questions.length - 1 ? '查看报告' : '下一题 ⟶';
  element('next').disabled = answers[current] === undefined;
  window.scrollTo({ top: 0, behavior: 'instant' });
  element('question').focus({ preventScroll: true });
}

for (let slot = 0; slot < 4; slot++) {
  const label = node('label', '', 'option');
  const radio = node('input');
  const marker = node('b', 'ABCD'[slot]);
  const text = node('span');
  radio.type = 'radio';
  radio.name = 'answer';
  marker.setAttribute('aria-hidden', 'true');
  radio.addEventListener('change', () => {
    answers[current] = choiceValue(slot);
    element('next').disabled = false;
  });
  label.append(radio, marker, text);
  options.append(label);
  answerInputs.push({ radio, text });
}

function start() {
  if (result) {
    show('result');
    element('result-title').focus({ preventScroll: true });
    return;
  }
  show('quiz');
  drawQuestion();
}

function goHome(event) {
  event.preventDefault();
  show('home');
  element('hero-title').focus({ preventScroll: true });
}

[element('home-link'), element('home-nav')].forEach(item => item.addEventListener('click', goHome));
[element('start'), element('nav-start')].forEach(item => item.addEventListener('click', start));
element('restart').addEventListener('click', () => {
  current = 0;
  answers = [];
  result = undefined;
  start();
});
element('back').addEventListener('click', () => {
  if (current === 0) {
    show('home');
    element('start').focus({ preventScroll: true });
    return;
  }
  current--;
  drawQuestion();
});
element('next').addEventListener('click', () => {
  if (answers[current] === undefined) return;
  if (current === questions.length - 1) {
    renderResult();
    return;
  }
  current++;
  drawQuestion();
});

function portrait(person, eager = false) {
  const asset = portraits[person.id];
  if (!asset) {
    const seal = node('span', '', 'portrait-fallback');
    seal.setAttribute('aria-hidden', 'true');
    seal.append(node('span', person.dynasty));
    return seal;
  }
  const item = node('img', '', 'portrait');
  item.src = `./portraits/${asset.file}`;
  item.alt = '';
  item.loading = eager ? 'eager' : 'lazy';
  item.decoding = 'async';
  if (asset.position) item.style.setProperty('--position', asset.position);
  if (asset.mobile) item.style.setProperty('--mobile-position', asset.mobile);
  return item;
}

function archiveCard(person, order) {
  const button = node('button', '', 'card');
  button.type = 'button';
  const frame = node('span', '', 'card-image');
  const caption = node('span', '', 'card-caption');
  const arrow = node('span', '↗', 'archive-arrow');
  arrow.setAttribute('aria-hidden', 'true');
  frame.append(portrait(person));
  caption.append(node('small', person.dynasty), node('strong', person.title), arrow, node('span', person.style, 'card-style'));
  button.append(frame, caption);
  button.addEventListener('click', () => readStory(person, order));
  return button;
}

function showDialog(...items) {
  element('info-content').replaceChildren(...items);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  element('info-title').focus({ preventScroll: true });
}

function dialogTitle(value) {
  const title = node('h2', value);
  title.id = 'info-title';
  title.tabIndex = -1;
  return title;
}

function readStory(person, order = galleryOrder) {
  const head = node('div', '', 'story-head');
  const bio = node('div');
  const photo = node('div', '', 'story-picture');
  photo.append(portrait(person, true));
  bio.append(node('small', `${person.dynasty} · ${person.years}`), dialogTitle(person.title), node('p', `${person.name} · ${person.style}`));
  head.append(photo, bio);
  const more = node('button', '下一位 ⟶', 'button outline story-nav');
  const index = order.findIndex(item => item.id === person.id);
  more.addEventListener('click', () => readStory(order[(index + 1) % order.length], order));
  const items = [
    head, node('h3', '代表史事'), node('p', person.fact), node('p', `史料 ${person.source}`, 'source'),
    node('h3', '做事方式'), node('p', person.reading),
  ];
  const asset = portraits[person.id];
  if (asset?.source) {
    const source = node('p', '图像来源 ', 'source');
    const link = node('a', asset.credit);
    link.href = asset.source;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    source.append(link);
    items.push(source);
  }
  if (order.length > 1) items.push(more);
  showDialog(...items);
}

function renderGallery() {
  const archive = era === '全部' ? galleryOrder : rulers.filter(person => person.era === era);
  const visible = era === '全部' && !expanded ? featured : archive;
  element('cards').replaceChildren(...visible.map(person => archiveCard(person, archive)));
  const expand = element('expand');
  expand.hidden = era !== '全部';
  expand.textContent = expanded ? '收起档案 ↑' : `查看全部 ${rulers.length} 位帝王 ↓`;
  expand.setAttribute('aria-expanded', expanded);
  [...element('filters').children].forEach(button => {
    button.setAttribute('aria-pressed', button.textContent === era);
  });
}

function openGallery(event) {
  event.preventDefault();
  if (element('home').hidden) {
    const list = node('div', '', 'card-grid directory');
    list.append(...galleryOrder.map(person => archiveCard(person, galleryOrder)));
    showDialog(dialogTitle('帝王档案'), list);
    return;
  }
  element('gallery-title').focus({ preventScroll: true });
  element('gallery').scrollIntoView();
}

[element('gallery-link'), element('hero-gallery')].forEach(item => item.addEventListener('click', openGallery));
eras.forEach(label => {
  const filter = node('button', label);
  filter.type = 'button';
  filter.addEventListener('click', () => {
    era = label;
    renderGallery();
  });
  element('filters').append(filter);
});
element('expand').addEventListener('click', () => {
  expanded = !expanded;
  renderGallery();
  if (!expanded) element('gallery').scrollIntoView();
});
element('help').addEventListener('click', () => showDialog(
  dialogTitle('测评说明'),
  node('h3', '怎么答题？'),
  node('p', `共 ${questions.length} 道情境题，大约需要 5 分钟。每题选择最接近你平时做法的一项，答题期间可以返回修改。`),
  node('h3', '怎么匹配？'),
  node('p', `每两题对应一个维度。网站比较你的十维做事选择与 ${rulers.length} 位帝王的档案设定，找出最接近的三位。历史人物的做事风格是根据史事作出的编辑解读，分数仅供娱乐参考。`),
  node('h3', '报告包括什么？'),
  node('p', '报告包括十维对照、你的具体答题依据、人物史事和现实建议。计算在浏览器内完成，答题记录会一并写入你主动下载的报告和 AI 提示词。'),
));
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
    dialog.close();
  }
});

function drawChart(first, values) {
  element('key').replaceChildren(node('span', '你的选择'), node('span', `${first.title}的档案`));
  const rows = dimensions.map(([name, , , , low, high], index) => {
    const row = node('div', '', 'axis');
    const line = node('div', '', 'scale');
    const mine = node('i');
    const theirs = node('i');
    mine.style.left = `${values[index] / 3 * 100}%`;
    theirs.style.left = `${first.vector[index] / 3 * 100}%`;
    line.append(mine, theirs);
    row.append(node('b', name), node('span', low), line, node('span', high));
    row.setAttribute('role', 'img');
    row.setAttribute('aria-label', `${name}。你的落点为${describe(index, values[index])}。${first.title}的档案落点为${describe(index, first.vector[index])}。`);
    return row;
  });
  element('chart-rows').replaceChildren(...rows);
}

function renderResult() {
  result = buildReport(answers);
  const { first, summary, sections, matches, tied } = result;
  element('result-title').textContent = first.title;
  element('result-type').textContent = `${first.dynasty} · ${first.name} · ${first.style}`;
  element('result-score').textContent = `做事风格匹配分 ${first.score} / 100`;
  element('result-summary').textContent = summary;
  element('feedback').textContent = '';
  element('result-picture').replaceChildren(portrait(first, true));
  element('match-cards').replaceChildren(...matches.map((person, index) => {
    const card = node('button', '', 'match');
    card.type = 'button';
    const label = tied.length > 1 && person.distance === first.distance ? '并列首位 · ' : `第 ${index + 1} 位 · `;
    card.append(node('strong', person.title), node('small', `${label}${person.style}`), node('span', `${person.score} / 100`, 'match-score'));
    card.addEventListener('click', () => readStory(person, matches));
    return card;
  }));
  drawChart(first, result.values);
  element('report').replaceChildren(...sections.map(({ title, entries }, index) => {
    const details = node('details');
    details.open = index === 1 || index === 2;
    details.append(node('summary', title));
    entries.forEach(([label, text]) => {
      if (label) details.append(node('h3', label));
      details.append(node('p', text));
    });
    return details;
  }));
  show('result');
  element('result-title').focus({ preventScroll: true });
}

function download(name, content) {
  const url = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/plain;charset=utf-8' }));
  const link = node('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

element('download').addEventListener('click', () => {
  const { first, values, sections } = result;
  const chart = dimensions.map(([name], index) =>
    `${name}｜你的落点为${describe(index, values[index])}，${first.title}的档案落点为${describe(index, first.vector[index])}。`).join('\n');
  const text = sections.map(({ title, entries }) =>
    [title, ...entries.map(([label, content]) => label ? `${label}\n${content}` : content)].join('\n\n')).join('\n\n');
  download(`帝王镜-${first.title}-做事风格报告.txt`, `《帝王镜 · 你的做事风格》\n\n${text}\n\n十维做事风格对照\n${chart}`);
  element('feedback').textContent = '已生成可下载的文字报告。';
});

element('prompt').addEventListener('click', () => {
  const list = rulers.map(person => person.title).join('、');
  const prompt = `请根据以下答题记录撰写《帝王镜 · 你的做事风格》娱乐报告。候选帝王为${list}。选出最接近的三位，重点分析用户的日常取舍，为判断引用题目及具体选择，并区分史实和你对史事的解读。对同一维度中不同的取舍说明场景差异。请提供史料线索、相近之处、差别和可执行的日常建议。\n\n`;
  download('帝王镜-做事风格-AI分析提示词.txt', prompt + answerRecord(answers).join('\n'));
  element('feedback').textContent = '已生成提示词文件，其中包含本次答题记录。';
});

element('share').addEventListener('click', async () => {
  const site = location.protocol === 'file:' ? '' : `\n${new URL('./', location.href)}`;
  const text = `我在《帝王镜》里匹配到${result.first.title}（${result.first.style}）。${result.quote}${site}`;
  try {
    await navigator.clipboard.writeText(text);
    element('feedback').textContent = '已复制分享文案。';
  } catch {
    download('帝王镜-做事风格-分享文案.txt', text);
    element('feedback').textContent = '已生成可下载的分享文案。';
  }
});

const hero = byId.get(heroPortrait);
element('hero-portrait').append(portrait(hero, true));
element('hero-person').textContent = hero.title;
element('hero-years').textContent = `${hero.dynasty} · ${hero.years}`;
element('question-total').textContent = questions.length;
element('ruler-total').textContent = rulers.length;
renderGallery();
