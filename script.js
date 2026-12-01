const $ = (id) => document.getElementById(id);
const state = { gate: 32, field: 54, role: 'driver', alerts: [] };
const roles = {
  driver: { icon: '🚙', normal: ['지정 하차 구역을 이용하세요', '정문 진입이 원활합니다. 보행 학생을 살피며 서행하세요.'], busy: ['임시 하차 구역으로 우회하세요', '정문 또는 운동장이 혼잡합니다. 학교 밖 임시 하차 구역을 이용하고 교내 진입을 피하세요.'] },
  student: { icon: '🚶', normal: ['안전 보행로로 이동하세요', '차량 진입로를 피해 표시된 보행 동선으로 이동하세요.'], busy: ['차량 접근에 주의하세요', '차량이 접근 중입니다. 멈춰서 좌우를 살피고 지도 담당자의 안내를 따르세요.'] },
  guide: { icon: '🦺', normal: ['차량 진입로를 확인하세요', '정문과 운동장 상황을 확인하며 학생 보행 동선을 안내하세요.'], busy: ['차량 진입 · 보행 동선 확인', '접근 차량을 확인하고 학생이 차량 동선에 들어가지 않도록 안내하세요.'] }
};
function level(n) { return n >= 75 ? 'high' : n >= 45 ? 'mid' : 'low'; }
function paintArea(name, value) {
  const type = level(value), labels = { low: '원활', mid: '보통', high: '혼잡' };
  const captions = { low: '여유 있게 진입 가능', mid: '서행하며 진입하세요', high: '진입 자제 · 우회 권장' };
  $(name + '-value').textContent = value + '%';
  $(name + '-output').textContent = value + '%';
  $(name + '-slider').value = value;
  $(name + '-number').value = value;
  $(name + '-badge').textContent = labels[type];
  $(name + '-badge').className = 'status-badge ' + type;
  $(name + '-caption').textContent = captions[type];
  $(name + '-fill').style.width = value + '%';
  $(name + '-fill').style.background = type === 'high' ? '#e77b5c' : type === 'mid' ? '#eab14f' : '#38a477';
  $(name + '-meter').setAttribute('aria-valuenow', value);
}
function render() {
  paintArea('gate', state.gate); paintArea('field', state.field);
  const busy = state.gate >= 75 || state.field >= 75;
  $('summary-icon').textContent = busy ? '↪' : '↗';
  $('summary-title').textContent = busy ? '임시 하차 구역으로 우회하세요' : '정문 진입이 원활해요';
  $('summary-desc').textContent = busy ? '학교 밖 임시 하차 구역에 내려 안전 보행로로 이동하세요.' : '운전자는 정문 하차 구역을 이용할 수 있습니다.';
  $('route-tag').textContent = busy ? '우회 하차 권장' : '정문 이용';
  $('route-tag').style.cssText = busy ? 'background:#fff1dc;color:#a9661e' : '';
  $('drop-title').textContent = busy ? '학교 밖 임시 하차 구역 이용' : '정문 하차 구역 이용';
  $('drop-desc').textContent = busy ? '교내에 진입하지 말고 학교 밖 지정 구역에서 하차하세요.' : '정문 앞 지정 구역에서 하차하세요.';
  $('route-line').className = 'route-line ' + (busy ? 'detour-route' : 'default-route');
  const [title, desc] = roles[state.role][busy ? 'busy' : 'normal'];
  $('role-title').textContent = title; $('role-desc').textContent = desc;
  $('role-message').classList.toggle('warning', busy && (state.role !== 'driver' || state.alerts.length > 0));
  $('role-message').querySelector('.message-icon').textContent = roles[state.role].icon;
  $('alert-count').textContent = state.alerts.length + '건';
  $('log-list').innerHTML = state.alerts.length ? state.alerts.map(a => `<li><time>${a.time}</time> · ${a.text}</li>`).join('') : '<li class="empty-log">차량 진입 시연을 누르면 경고가 표시됩니다.</li>';
  $('updated').textContent = '방금 업데이트';
}
function time() { return new Intl.DateTimeFormat('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()); }
function tick() { $('clock').textContent = time() + ' 기준'; }
function updateCongestion(name, raw) {
  if (raw.trim() === '') return;
  const value = Number(raw);
  if (!Number.isFinite(value)) return;
  state[name] = Math.max(0, Math.min(100, Math.round(value)));
  render();
}
['gate', 'field'].forEach(name => {
  $(name + '-slider').addEventListener('input', e => updateCongestion(name, e.target.value));
  $(name + '-number').addEventListener('input', e => updateCongestion(name, e.target.value));
  $(name + '-number').addEventListener('change', () => paintArea(name, state[name]));
});
document.querySelectorAll('.role-tab').forEach(tab => tab.addEventListener('click', () => { state.role = tab.dataset.role; document.querySelectorAll('.role-tab').forEach(t => { const active = t === tab; t.classList.toggle('active', active); t.setAttribute('aria-selected', String(active)); }); render(); }));
function simulateEntry() {
  state.alerts.unshift({ time: time(), text: `정문 차량 진입 · 정문 ${state.gate}% / 운동장 ${state.field}% · 학생과 지도 담당자 주의` });
  state.alerts = state.alerts.slice(0, 5);
  render();
}
$('simulate').addEventListener('click', simulateEntry);
$('simulate-custom').addEventListener('click', simulateEntry);
$('reset').addEventListener('click', () => { state.gate = 32; state.field = 54; state.alerts = []; $('gate-slider').value = 32; $('field-slider').value = 54; render(); });
tick(); setInterval(tick, 30000); render();
