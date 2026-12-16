import {presets, pulseAt, classScores} from './lab.mjs';

const byId = id => document.getElementById(id);
const controls = ['base', 'target', 'duration', 'rate'];
const classNames = ['Default', 'Pressure', 'Pulse + BMI', 'BMI + sleep'];
const featureNames = ['Age', 'BMI', 'Pulse', 'Activity level', 'Sleep', 'Systolic pressure'];
const activityNames = ['Rest', 'Moderate', 'Intense'];
let cases = [];
let selection = [];
let selected = 0;

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function route() {
  const name = location.hash.slice(1);
  const current = ['recovery', 'classifier', 'method'].includes(name) ? name : 'recovery';
  for (const area of document.querySelectorAll('.experiment')) area.hidden = area.id !== current;
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash.slice(1) === current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (current === 'recovery') drawTrace();
}

function drawTrace() {
  const p = Object.fromEntries(controls.map(k => [k, Number(byId(k).value)]));
  const end = p.duration + 10;
  const width = Math.max(255, Math.round(byId('plot').clientWidth || 650));
  const height = width < 480 ? 230 : 268;
  const left = 48, right = width - 22, top = 32, bottom = height - 38;
  const x = t => left + t / end * (right - left);
  const y = bpm => bottom - (bpm - 40) / 160 * (bottom - top);
  function segment(start, stop) {
    const points = [];
    for (let i = 0; i <= 100; i++) {
      const t = start + (stop - start) * i / 100;
      points.push((i ? 'L' : 'M') + x(t).toFixed(2) + ',' + y(pulseAt(t, p)).toFixed(2));
    }
    return points.join(' ');
  }
  const grid = [];
  for (const bpm of [60, 100, 140, 180]) {
    grid.push('<line x1="' + left + '" x2="' + right + '" y1="' + y(bpm) + '" y2="' + y(bpm) + '" stroke="#395567"/>',
      '<text x="' + (left-8) + '" y="' + (y(bpm)+4) + '" text-anchor="end">' + bpm + '</text>');
  }
  const tickStep = width < 390 ? 5 : 2;
  const ticks = Array.from({length: Math.floor(end/tickStep)+1}, (_, i) => i*tickStep);
  if (ticks.at(-1) !== end) {
    if (end - ticks.at(-1) < tickStep/2) ticks.pop();
    ticks.push(end);
  }
  for (const t of ticks) {
    grid.push('<line x1="' + x(t) + '" x2="' + x(t) + '" y1="' + top + '" y2="' + bottom + '" stroke="#2c495a" stroke-dasharray="2 5"/>',
      '<text x="' + x(t) + '" y="' + (bottom+17) + '" text-anchor="middle">' + t + '</text>');
  }
  const warm = segment(0, p.duration), cool = segment(p.duration, end);
  const peak = pulseAt(p.duration, p);
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-labelledby="plot-title plot-desc">',
    '<title id="plot-title">Simulated heart rate over time</title><desc id="plot-desc">Starting at ' + p.base + ' bpm, peaking at ' + peak.toFixed(1) + ' bpm after ' + p.duration + ' minutes, then returning toward rest for ten minutes.</desc>',
    '<defs><linearGradient id="warm" x2="0%" y2="100%"><stop stop-color="#ffa37b" stop-opacity=".27"/><stop offset="1" stop-color="#ffa37b" stop-opacity=".02"/></linearGradient><linearGradient id="cool" x2="0%" y2="100%"><stop stop-color="#78e4cc" stop-opacity=".28"/><stop offset="1" stop-color="#78e4cc" stop-opacity=".02"/></linearGradient></defs>',
    ...grid, '<text x="' + left + '" y="19">bpm</text>',
    '<text x="' + (right+1) + '" y="' + (height-2) + '" text-anchor="end">minutes</text>',
    '<path fill="url(#warm)" d="' + warm + ' L' + x(p.duration) + ',' + bottom + ' L' + left + ',' + bottom + 'Z"/>',
    '<path fill="url(#cool)" d="' + cool + ' L' + right + ',' + bottom + ' L' + x(p.duration) + ',' + bottom + 'Z"/>',
    '<line x1="' + x(p.duration) + '" x2="' + x(p.duration) + '" y1="' + (top-3) + '" y2="' + bottom + '" stroke="#acc6c7" stroke-dasharray="4 4"/>',
    '<text x="' + x(p.duration) + '" y="19" text-anchor="middle">switch</text>',
    '<path d="' + warm + '" fill="none" stroke="#ffa37b" stroke-width="3.3" stroke-linecap="round"/>',
    '<path d="' + cool + '" fill="none" stroke="#78e4cc" stroke-width="3.3" stroke-linecap="round"/>',
    '<circle cx="' + x(p.duration) + '" cy="' + y(peak) + '" r="4.3" fill="#ffffff" stroke="#142e40" stroke-width="2"/>',
    '</svg>'
  ];
  byId('plot').innerHTML = svg.join('');
  for (const [id, value] of [['peak', peak], ['one', pulseAt(p.duration+1,p)], ['end', pulseAt(end,p)]]) {
    byId(id).textContent = value.toFixed(1);
  }
  const units = {base: ' bpm', target: ' bpm', duration: ' min', rate: ' /min'};
  for (const key of controls) {
    const display = (key === 'rate' ? p[key].toFixed(2) : p[key]) + units[key];
    byId(key + '-out').value = display;
    byId(key).setAttribute('aria-valuetext', display);
  }
  for (const btn of document.querySelectorAll('[data-preset]')) {
    const same = controls.every(key => presets[btn.dataset.preset][key] === p[key]);
    btn.setAttribute('aria-pressed', String(same));
  }
  const rows = [];
  for (let t = 0; t <= end; t++) {
    const row = document.createElement('tr');
    for (const value of [t, t < p.duration ? 'Activity' : t === p.duration ? 'Activity ends' : 'Recovery', pulseAt(t,p).toFixed(1)]) row.append(element('td',value));
    rows.push(row);
  }
  byId('trace-rows').replaceChildren(...rows);
}

function applyPreset(name) {
  for (const key of controls) byId(key).value = presets[name][key];
  drawTrace();
}

function refreshSelection() {
  const filter = byId('filter').value;
  selection = cases.filter(c => filter === 'all' || (filter === 'agree') === (c.predicted === c.label));
  byId('pick').replaceChildren(...selection.map((c, i) => new Option('Record ' + String(c.id).padStart(4, '0'), String(i))));
  selected = 0;
  showCase();
}

function showCase() {
  const c = selection[selected];
  if (!c) return;
  byId('pick').value = String(selected);
  byId('prev').disabled = selected === 0;
  byId('next').disabled = selected === selection.length-1;
  byId('case-num').textContent = (selected+1) + ' of ' + selection.length;
  byId('case-id').textContent = '#' + String(c.id).padStart(4, '0');
  const [age,bmi,pulse,activity,sleep,pressure] = c.v;
  const values = [age + ' years', bmi.toFixed(1) + ' kg/m²', pulse.toFixed(1) + ' bpm', activityNames[activity], sleep.toFixed(1) + ' hours', pressure.toFixed(1) + ' mmHg'];
  byId('features').replaceChildren(...values.map((val,i) => {
    const pair = document.createElement('div');
    pair.append(element('dt',featureNames[i]), element('dd',val));
    return pair;
  }));
  byId('scores').replaceChildren(...c.scores.map((value,i) => {
    const row = document.createElement('div'), line = document.createElement('div');
    line.className = 'score-line';
    line.append(element('span',classNames[i]),element('strong',(100*value).toFixed(1) + '%'));
    const track = document.createElement('div'), fill = document.createElement('div');
    track.className = 'score-track'; fill.className = 'score-fill' + (i===c.predicted ? ' winning' : '');
    fill.style.width = (100*value) + '%'; track.append(fill); row.append(line,track);
    return row;
  }));
  byId('truth').textContent = classNames[c.label];
  byId('pred').textContent = classNames[c.predicted];
}

async function loadExperiment() {
  try {
    const response = await fetch('model.json');
    if (!response.ok) throw new Error('Unavailable data');
    const model = await response.json();
    cases = model.cases.map(c => {
      const scores = classScores(c.v,model);
      return {...c,scores,predicted:model.classes[scores.indexOf(Math.max(...scores))]};
    });
    refreshSelection();
    byId('class-work').hidden = false;
    byId('model-status').hidden = true;
    byId('evaluation-status').textContent = model.correct + ' of ' + model.test + ' held-out records matched their generator labels (' + (100*model.correct/model.test).toFixed(1) + '%). Rows show the dataset rule. Columns show the model choice.';
    const table = document.createElement('table');
    const head = table.createTHead().insertRow();
    for (const label of ['Dataset rule',...classNames]) {
      const th = element('th',label); th.scope = 'col'; head.append(th);
    }
    const body = table.createTBody();
    model.matrix.forEach((row,i) => {
      const tr = body.insertRow(), th = element('th',classNames[i]); th.scope = 'row'; tr.append(th);
      row.forEach(v=>tr.append(element('td',v)));
    });
    byId('matrix').replaceChildren(table);
  } catch {
    for (const id of ['model-status','evaluation-status']) byId(id).textContent = 'The saved model could not be loaded. Refresh to try again.';
  }
}

controls.forEach(key => byId(key).addEventListener('input',drawTrace));
document.querySelectorAll('[data-preset]').forEach(btn => btn.addEventListener('click', () => applyPreset(btn.dataset.preset)));
byId('reset').addEventListener('click', () => applyPreset('steady'));
byId('pick').addEventListener('change', () => {selected = Number(byId('pick').value); showCase()});
byId('filter').addEventListener('change',refreshSelection);
byId('next').addEventListener('click',()=>{selected++; showCase()});
byId('prev').addEventListener('click',()=>{selected--; showCase()});
window.addEventListener('hashchange',route);
let lastWidth = 0;
new ResizeObserver(entries=>{
  const width = Math.round(entries[0].contentRect.width);
  if (width > 0 && width !== lastWidth) { lastWidth = width; drawTrace(); }
}).observe(byId('plot'));
route();
loadExperiment();
