const $ = (id) => document.getElementById(id);
const modal = $('entryModal');
const form = $('entryForm');
const tbody = $('transactionRows');
const toast = $('toast');
let toastTimer;

function notify(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function openModal() {
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  $('entryAmount').focus();
}
function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}
$('quickAddBtn').addEventListener('click', openModal);
$('closeModal').addEventListener('click', closeModal);
$('cancelModal').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') { e.preventDefault(); openModal(); }
  if (e.key === 'Escape') closeModal();
});

document.querySelectorAll('.nav-item').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(x => x.classList.remove('active'));
    button.classList.add('active');
    const page = button.dataset.page;
    const label = button.textContent.trim();
    $('breadcrumb').textContent = label;
    $('pageTitle').innerHTML = `${label} <span>✦</span>`;
    $('pageSubtitle').textContent = page === 'dashboard' ? 'Here’s what’s happening with your office finances today.' : `Manage and review ${label.toLowerCase()} for your selected workspace.`;
    if (window.innerWidth <= 900) $('sidebar').classList.remove('open');
    if (page !== 'dashboard') notify(`${label} section selected — connect the backend to enable full records.`);
  });
});
document.querySelectorAll('[data-page-link]').forEach(b => b.addEventListener('click', () => {
  document.querySelector('[data-page="transactions"]').click();
}));
$('mobileMenu').addEventListener('click', () => $('sidebar').classList.toggle('open'));
$('orgMenu').addEventListener('click', () => notify('Organization switcher: add your organization memberships in Settings.'));
$('switchOrg').addEventListener('click', () => notify('Multi-organization switching is ready for backend integration.'));
$('exportBtn').addEventListener('click', () => {
  const rows = [...tbody.querySelectorAll('tr')].map(tr => [...tr.children].slice(0,6).map(td => td.innerText.replace(/\s+/g,' ').trim()));
  const csv = [['Transaction','Date','Category','Payment mode','Amount','Status'], ...rows]
    .map(row => row.map(v => `"${String(v).replaceAll('"','""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'office-daybook-transactions.csv'; a.click();
  URL.revokeObjectURL(url);
  notify('Visible transactions exported as CSV.');
});
$('filterBtn').addEventListener('click', () => notify('Use the type selector and search field to filter this demo list.'));
function filterRows() {
  const query = $('searchInput').value.toLowerCase();
  const type = $('typeFilter').value;
  let visible = 0;
  [...tbody.querySelectorAll('tr')].forEach(row => {
    const matchesText = row.innerText.toLowerCase().includes(query);
    const matchesType = type === 'all' || row.dataset.type === type;
    row.style.display = matchesText && matchesType ? '' : 'none';
    if (matchesText && matchesType) visible++;
  });
  $('rowCount').textContent = `Showing ${visible} of 128 transactions (demo rows)`;
}
$('searchInput').addEventListener('input', filterRows);
$('typeFilter').addEventListener('change', filterRows);
$('chartRange').addEventListener('change', e => notify(`${e.target.value} chart selected. Connect reporting API for live data.`));

function money(value) {
  return new Intl.NumberFormat('en-IN', {minimumFractionDigits:2, maximumFractionDigits:2}).format(value);
}
form.addEventListener('submit', e => {
  e.preventDefault();
  const type = $('entryType').value;
  const amount = Number($('entryAmount').value);
  if (!Number.isFinite(amount) || amount <= 0) { notify('Enter a valid amount.'); return; }
  const category = $('entryCategory').value;
  const party = $('entryParty').value.trim() || 'Not specified';
  const mode = $('entryMode').value;
  const date = new Date($('entryDate').value + 'T00:00:00');
  const dateText = date.toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'});
  const file = $('entryReceipt').files[0];
  const id = `TRX-DEMO-${String(Date.now()).slice(-6)}`;
  const isIncome = type === 'Income';
  const symbol = isIncome ? '+' : '−';
  const tr = document.createElement('tr');
  tr.dataset.type = type;
  const iconClass = isIncome ? 'income-icon' : type === 'Advance' ? 'advance-icon' : 'expense-icon';
  const icon = isIncome ? '↙' : type === 'Advance' ? '◷' : '↗';
  const amountClass = isIncome ? 'positive-amount' : 'negative-amount';
  tr.innerHTML = `
    <td><div class="transaction-name"><span class="tx-icon ${iconClass}">${icon}</span><span><b></b><small></small></span></div></td>
    <td>${dateText}</td><td>${category}</td><td><span class="mode-pill">${mode}</span></td>
    <td class="amount ${amountClass}">${symbol} रु ${money(amount)}</td>
    <td><span class="status status-pending">Pending Sync</span></td><td><button class="row-menu" aria-label="More">···</button></td>`;
  tr.querySelector('.transaction-name b').textContent = category;
  tr.querySelector('.transaction-name small').textContent = `${id} · ${party}${file ? ' · ' + file.name : ''}`;
  tbody.prepend(tr);
  closeModal();
  form.reset();
  $('entryDate').value = '2026-12-11';
  filterRows();
  notify('Demo entry added locally · Pending Sync');
});
