const STORAGE_KEY = 'graphicPricingCalculatorState.v2';
const LEGACY_STORAGE_KEY = 'graphicPricingCalculatorState.v1';
const ARCHIVE_KEY = 'graphicPricingCalculatorArchive.v2';
const LEGACY_ARCHIVE_KEY = 'graphicPricingCalculatorArchive.v1';

const defaultExpenses = [
  { title: 'اشتراک AI', amount: 0, enabled: false },
  { title: 'تولید تصویر / ویدیو', amount: 0, enabled: false },
  { title: 'Adobe / نرم‌افزار', amount: 0, enabled: false },
  { title: 'فونت یا Asset', amount: 0, enabled: false },
  { title: 'پلاگین وردپرس', amount: 0, enabled: false },
  { title: 'دامنه / هاست', amount: 0, enabled: false },
  { title: 'چاپ نمونه / پروتوتایپ', amount: 0, enabled: false },
  { title: 'سایر', amount: 0, enabled: false },
];

let state = {
  clientName: '',
  projectName: '',
  category: 'همه',
  serviceSearch: '',
  serviceCode: 'UI-001',
  quantity: 1,
  services: [{ code: 'UI-001', quantity: 1 }],
  currentDollar: SETTINGS.currentDollar,
  discount: 0,
  coefficients: {
    customerType: 'small',
    complexity: 'medium',
    urgency: 'normal',
    designerLevel: 'standard',
    rights: 'limited',
    revisions: '2',
    risk: 'medium',
    mode: 'igds',
  },
  expenses: structuredCloneSafe(defaultExpenses),
};

let latestCalculation = null;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function structuredCloneSafe(value) {
  return JSON.parse(JSON.stringify(value));
}

function formatMoney(value) {
  const n = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 }).format(Math.round(n)) + ' تومان';
}

function formatNumber(value, digits = 2) {
  return new Intl.NumberFormat('fa-IR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(value || 0);
}

function todayFa() {
  return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date());
}

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[ي]/g, 'ی')
    .replace(/[ك]/g, 'ک')
    .trim();
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY));
    if (saved) {
      state = {
        ...state,
        ...saved,
        coefficients: { ...state.coefficients, ...(saved.coefficients || {}) },
        expenses: Array.isArray(saved.expenses) ? saved.expenses : structuredCloneSafe(defaultExpenses),
      };

      if (!Array.isArray(state.services) || !state.services.length) {
        const code = saved.serviceCode || state.serviceCode || 'UI-001';
        const quantity = clampNumber(saved.quantity, 0.1, 99999, 1);
        state.services = [{ code, quantity }];
      }
      state.services = normalizeServiceLines(state.services);
    }
  } catch (error) {
    console.warn('Could not load saved state', error);
  }
}

function normalizeServiceLines(services) {
  const validCodes = new Set(TARIFFS.map((item) => item.code));
  const cleaned = (Array.isArray(services) ? services : [])
    .filter((line) => validCodes.has(line.code))
    .map((line) => ({ code: line.code, quantity: clampNumber(line.quantity, 0.1, 99999, 1) }));
  return cleaned.length ? cleaned : [{ code: 'UI-001', quantity: 1 }];
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function init() {
  loadState();
  initCategories();
  initFormValues();
  renderCoefficientControls();
  renderExpenses();
  renderSelectedServices();
  bindEvents();
  updateServiceOptions();
  calculateAndRender();
  renderArchive();
}

function initCategories() {
  const categories = ['همه', ...new Set(TARIFFS.map((item) => item.category))];
  const select = $('#categorySelect');
  select.innerHTML = categories.map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join('');
}

function initFormValues() {
  $('#clientName').value = state.clientName;
  $('#projectName').value = state.projectName;
  $('#categorySelect').value = state.category;
  $('#serviceSearch').value = state.serviceSearch;
  $('#quantity').value = state.quantity;
  $('#currentDollar').value = state.currentDollar;
  $('#discount').value = state.discount;
  $('#discountLabel').textContent = `${formatNumber(state.discount, 0)}٪`;
}

function bindEvents() {
  $('#clientName').addEventListener('input', (event) => updateState('clientName', event.target.value));
  $('#projectName').addEventListener('input', (event) => updateState('projectName', event.target.value));
  $('#quantity').addEventListener('input', (event) => {
    state.quantity = clampNumber(event.target.value, 0.1, 9999, 1);
    saveState();
  });
  $('#currentDollar').addEventListener('input', (event) => updateState('currentDollar', clampNumber(event.target.value, 1, 999999999, SETTINGS.currentDollar)));
  $('#discount').addEventListener('input', (event) => {
    state.discount = clampNumber(event.target.value, 0, 30, 0);
    $('#discountLabel').textContent = `${formatNumber(state.discount, 0)}٪`;
    persistAndCalculate();
  });
  $('#categorySelect').addEventListener('change', (event) => {
    state.category = event.target.value;
    updateServiceOptions(true);
    saveState();
  });
  $('#serviceSearch').addEventListener('input', (event) => {
    state.serviceSearch = event.target.value;
    updateServiceOptions(true);
    saveState();
  });
  $('#serviceSelect').addEventListener('change', (event) => {
    state.serviceCode = event.target.value;
    renderServiceNote();
    saveState();
  });
  $('#addServiceBtn').addEventListener('click', addSelectedService);
  $('#addExpenseBtn').addEventListener('click', addExpense);
  $('#saveEstimateBtn').addEventListener('click', archiveCurrentEstimate);
  $('#exportCsvBtn').addEventListener('click', exportArchiveCsv);
  $('#clearArchiveBtn').addEventListener('click', clearArchive);
  $('#copyInvoiceBtn').addEventListener('click', copyInvoiceText);
  $('#printBtn').addEventListener('click', () => window.print());
}

function updateState(key, value) {
  state[key] = value;
  persistAndCalculate();
}

function persistAndCalculate() {
  saveState();
  calculateAndRender();
}

function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(Math.max(n, min), max);
}

function updateServiceOptions(selectFirst = false) {
  const select = $('#serviceSelect');
  const search = normalize(state.serviceSearch);
  let options = TARIFFS.filter((item) => state.category === 'همه' || item.category === state.category);
  if (search) {
    options = options.filter((item) => normalize(`${item.service} ${item.category} ${item.code}`).includes(search));
  }
  if (!options.length) {
    select.innerHTML = '<option value="">خدمتی پیدا نشد</option>';
    $('#serviceNote').textContent = 'عبارت جست‌وجو یا دسته‌بندی را تغییر بده.';
    return;
  }
  const grouped = options.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});
  select.innerHTML = Object.entries(grouped)
    .map(([category, items]) => {
      const optionHtml = items
        .map((item) => `<option value="${item.code}">${escapeHtml(item.service)} — ${formatNumber(item.baseMillion)} م</option>`)
        .join('');
      return `<optgroup label="${escapeHtml(category)}">${optionHtml}</optgroup>`;
    })
    .join('');
  const currentExists = options.some((item) => item.code === state.serviceCode);
  if (selectFirst || !currentExists) state.serviceCode = options[0].code;
  select.value = state.serviceCode;
  renderServiceNote();
}

function renderServiceNote() {
  const tariff = TARIFFS.find((item) => item.code === state.serviceCode);
  if (!tariff) return;
  $('#serviceNote').textContent = tariff.note
    ? `${tariff.code} — ${tariff.note}`
    : `${tariff.code} — واحد: ${tariff.unit}`;
}

function renderSelectedServices() {
  const host = $('#selectedServicesList');
  state.services = normalizeServiceLines(state.services);
  const lines = getServiceLines();

  host.innerHTML = lines
    .map(
      (line, index) => `
        <div class="service-line" data-service-index="${index}">
          <div class="service-line-main">
            <strong>${escapeHtml(line.tariff.service)}</strong>
            <span>${escapeHtml(line.tariff.category)} · ${escapeHtml(line.tariff.code)} · ${formatNumber(line.tariff.baseMillion)} م / ${escapeHtml(line.tariff.unit)}</span>
          </div>
          <label class="service-line-qty">
            <span>تعداد</span>
            <input type="number" min="0.1" step="0.1" value="${line.quantity}" data-service-quantity />
          </label>
          <div class="service-line-total">${formatMoney(line.basePrice)}</div>
          <button class="icon-btn" type="button" title="حذف خدمت" data-remove-service>×</button>
        </div>`
    )
    .join('');

  host.querySelectorAll('.service-line').forEach((row) => {
    const index = Number(row.dataset.serviceIndex);
    row.querySelector('[data-service-quantity]').addEventListener('input', (event) => updateServiceQuantity(index, event.target.value));
    row.querySelector('[data-remove-service]').addEventListener('click', () => removeSelectedService(index));
  });

  const total = lines.reduce((sum, line) => sum + line.basePrice, 0);
  $('#servicesTotalLabel').textContent = formatMoney(total);
}

function addSelectedService() {
  const code = state.serviceCode;
  if (!TARIFFS.some((item) => item.code === code)) {
    showToast('اول یک خدمت معتبر انتخاب کن.');
    return;
  }
  const quantity = clampNumber($('#quantity').value, 0.1, 99999, 1);
  state.quantity = quantity;
  const existing = state.services.find((line) => line.code === code);
  if (existing) {
    existing.quantity = clampNumber(Number(existing.quantity) + quantity, 0.1, 99999, 1);
  } else {
    state.services.push({ code, quantity });
  }
  renderSelectedServices();
  persistAndCalculate();
  showToast('خدمت به پروژه اضافه شد.');
}

function updateServiceQuantity(index, value) {
  if (!state.services[index]) return;
  state.services[index].quantity = clampNumber(value, 0.1, 99999, 1);
  renderSelectedServices();
  persistAndCalculate();
}

function removeSelectedService(index) {
  if (state.services.length <= 1) {
    showToast('حداقل یک خدمت باید در پروژه بماند.');
    return;
  }
  state.services.splice(index, 1);
  renderSelectedServices();
  persistAndCalculate();
}

function renderCoefficientControls() {
  const host = $('#coefficientsHost');
  host.innerHTML = Object.entries(COEFFICIENTS)
    .map(([key, group]) => {
      const selected = group.options.find((option) => option.value === state.coefficients[key]) || group.options[0];
      const gridClass = group.options.length === 2 ? 'two' : group.options.length === 3 ? 'three' : 'four';
      return `
        <div class="control-card" data-group="${key}">
          <div class="control-top">
            <span class="control-title">${escapeHtml(group.label)}</span>
            <span class="factor-chip" data-factor-chip="${key}">×${selected.factor.toFixed(2)}</span>
          </div>
          <div class="segmented ${gridClass}">
            ${group.options
              .map(
                (option) => `
                  <button type="button" class="option-btn ${option.value === selected.value ? 'active' : ''}" data-control-key="${key}" data-control-value="${option.value}">
                    ${escapeHtml(option.label)}
                  </button>`
              )
              .join('')}
          </div>
          <small class="control-hint" data-control-hint="${key}">${escapeHtml(selected.hint)}</small>
        </div>`;
    })
    .join('');

  $$('[data-control-key]').forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.controlKey;
      const value = button.dataset.controlValue;
      state.coefficients[key] = value;
      updateCoefficientControl(key);
      persistAndCalculate();
    });
  });
}

function updateCoefficientControl(key) {
  const group = COEFFICIENTS[key];
  const selected = group.options.find((option) => option.value === state.coefficients[key]) || group.options[0];
  $$(`[data-control-key="${key}"]`).forEach((button) => {
    button.classList.toggle('active', button.dataset.controlValue === selected.value);
  });
  const chip = $(`[data-factor-chip="${key}"]`);
  const hint = $(`[data-control-hint="${key}"]`);
  if (chip) chip.textContent = `×${selected.factor.toFixed(2)}`;
  if (hint) hint.textContent = selected.hint;
}

function renderExpenses() {
  const host = $('#expenseList');
  host.innerHTML = state.expenses
    .map(
      (expense, index) => `
        <div class="expense-row ${expense.enabled ? 'enabled' : ''}" data-expense-index="${index}">
          <label class="checkbox-wrap" title="محاسبه شود؟">
            <input type="checkbox" ${expense.enabled ? 'checked' : ''} data-expense-field="enabled" />
          </label>
          <input type="text" value="${escapeHtml(expense.title)}" placeholder="عنوان هزینه" data-expense-field="title" />
          <input type="number" value="${Number(expense.amount) || 0}" min="0" step="100000" placeholder="مبلغ" data-expense-field="amount" />
          <button class="icon-btn" type="button" title="حذف" data-remove-expense>×</button>
        </div>`
    )
    .join('');

  host.querySelectorAll('.expense-row').forEach((row) => {
    const index = Number(row.dataset.expenseIndex);
    row.querySelectorAll('[data-expense-field]').forEach((input) => {
      input.addEventListener('input', () => updateExpense(index, input));
      input.addEventListener('change', () => updateExpense(index, input));
    });
    row.querySelector('[data-remove-expense]').addEventListener('click', () => removeExpense(index));
  });
}

function updateExpense(index, input) {
  const field = input.dataset.expenseField;
  if (!state.expenses[index]) return;
  if (field === 'enabled') state.expenses[index][field] = input.checked;
  if (field === 'title') state.expenses[index][field] = input.value;
  if (field === 'amount') state.expenses[index][field] = clampNumber(input.value, 0, 999999999999, 0);
  const row = input.closest('.expense-row');
  if (row) row.classList.toggle('enabled', Boolean(state.expenses[index].enabled));
  persistAndCalculate();
}

function addExpense() {
  state.expenses.push({ title: 'هزینه جدید', amount: 0, enabled: false });
  saveState();
  renderExpenses();
  calculateAndRender();
}

function removeExpense(index) {
  state.expenses.splice(index, 1);
  saveState();
  renderExpenses();
  calculateAndRender();
}

function getServiceLines() {
  state.services = normalizeServiceLines(state.services);
  return state.services.map((line) => {
    const tariff = TARIFFS.find((item) => item.code === line.code) || TARIFFS[0];
    const quantity = clampNumber(line.quantity, 0.1, 99999, 1);
    return {
      code: tariff.code,
      tariff,
      quantity,
      basePrice: tariff.baseMillion * 1000000 * quantity,
    };
  });
}

function getSelectedOption(key) {
  const group = COEFFICIENTS[key];
  return group.options.find((option) => option.value === state.coefficients[key]) || group.options[0];
}

function calculate() {
  const serviceLines = getServiceLines();
  const basePrice = serviceLines.reduce((sum, line) => sum + line.basePrice, 0);
  const dollarFactor = clampNumber(state.currentDollar, 1, 999999999, SETTINGS.currentDollar) / SETTINGS.referenceDollar;
  const selected = Object.fromEntries(Object.keys(COEFFICIENTS).map((key) => [key, getSelectedOption(key)]));
  const coefficientProduct = Object.values(selected).reduce((total, option) => total * option.factor, dollarFactor);
  const designBeforeDiscount = basePrice * coefficientProduct;
  const discountPercent = clampNumber(state.discount, 0, 30, 0) / 100;
  const discountAmount = designBeforeDiscount * discountPercent;
  const designAfterDiscount = designBeforeDiscount - discountAmount;
  const expensesTotal = state.expenses.reduce((sum, expense) => sum + (expense.enabled ? Number(expense.amount) || 0 : 0), 0);
  const beforeMinimum = designAfterDiscount + expensesTotal;
  const minimumApplied = beforeMinimum < SETTINGS.minProjectFee;
  const beforeRounding = Math.max(beforeMinimum, SETTINGS.minProjectFee);
  const finalPrice = Math.round(beforeRounding / SETTINGS.roundTo) * SETTINGS.roundTo;
  const payments = {
    advance: finalPrice * SETTINGS.payments.advance,
    mid: finalPrice * SETTINGS.payments.mid,
    final: finalPrice * SETTINGS.payments.final,
  };

  const serviceSummary = serviceLines.length === 1
    ? serviceLines[0].tariff.service
    : `${formatNumber(serviceLines.length, 0)} خدمت انتخاب‌شده`;

  return {
    serviceLines,
    serviceSummary,
    basePrice,
    dollarFactor,
    selected,
    coefficientProduct,
    designBeforeDiscount,
    discountAmount,
    designAfterDiscount,
    expensesTotal,
    beforeMinimum,
    minimumApplied,
    beforeRounding,
    finalPrice,
    payments,
  };
}

function calculateAndRender() {
  latestCalculation = calculate();
  renderResults(latestCalculation);
  renderInvoice(latestCalculation);
  saveState();
}

function renderResults(calc) {
  $('#finalPrice').textContent = formatMoney(calc.finalPrice);
  $('#heroFinalPrice').textContent = formatMoney(calc.finalPrice);
  $('#heroSubtitle').textContent = `${calc.serviceSummary} / جمع پایه: ${formatMoney(calc.basePrice)}`;
  $('#minFeeBadge').textContent = calc.minimumApplied ? 'حداقل قیمت پروژه اعمال شده' : 'حداقل قیمت اعمال نشده';
  $('#minFeeBadge').style.color = calc.minimumApplied ? 'var(--accent)' : 'var(--muted)';

  $('#advancePayment').textContent = formatMoney(calc.payments.advance);
  $('#midPayment').textContent = formatMoney(calc.payments.mid);
  $('#finalPayment').textContent = formatMoney(calc.payments.final);

  renderServiceNote();
  $('#servicesTotalLabel').textContent = formatMoney(calc.basePrice);

  const serviceRows = calc.serviceLines.map((line) => [
    `تعرفه پایه: ${line.tariff.service}`,
    `${formatMoney(line.basePrice)} / ${formatNumber(line.quantity)} ${line.tariff.unit}`,
  ]);

  const rows = [
    ...serviceRows,
    ['جمع تعرفه پایه خدمات', formatMoney(calc.basePrice)],
    ['ضریب دلار', `×${formatNumber(calc.dollarFactor, 2)}`],
    ...Object.entries(COEFFICIENTS).map(([key, group]) => [group.label, `×${formatNumber(calc.selected[key].factor, 2)} — ${calc.selected[key].label}`]),
    ['هزینه طراحی قبل از تخفیف', formatMoney(calc.designBeforeDiscount)],
    ['تخفیف', formatMoney(calc.discountAmount)],
    ['هزینه طراحی بعد از تخفیف', formatMoney(calc.designAfterDiscount)],
    ['هزینه ابزار و ملزومات', formatMoney(calc.expensesTotal)],
    ['جمع قبل از گرد کردن', formatMoney(calc.beforeRounding)],
  ];

  $('#breakdown').innerHTML = rows
    .map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`)
    .join('');
}

function renderInvoice(calc) {
  $('#invoiceTotal').textContent = formatMoney(calc.finalPrice);
  $('#invoiceClient').textContent = state.clientName || '—';
  $('#invoiceProject').textContent = state.projectName || '—';
  $('#invoiceDate').textContent = todayFa();

  const serviceRows = calc.serviceLines
    .map(
      (line) => `
        <tr>
          <td>${escapeHtml(line.tariff.service)}</td>
          <td>${escapeHtml(line.tariff.unit)}</td>
          <td>${formatNumber(line.quantity)}</td>
          <td>${formatMoney(line.basePrice)}</td>
        </tr>`
    )
    .join('');

  $('#invoiceServicesBody').innerHTML = `
    ${serviceRows}
    <tr>
      <td>جمع طراحی پس از اعمال ضرایب و تخفیف</td>
      <td>محاسبه</td>
      <td>—</td>
      <td>${formatMoney(calc.designAfterDiscount)}</td>
    </tr>
    <tr>
      <td>ابزار و ملزومات پروژه</td>
      <td>جمع هزینه مستقیم</td>
      <td>—</td>
      <td>${formatMoney(calc.expensesTotal)}</td>
    </tr>`;

  $('#invoiceFinal').textContent = formatMoney(calc.finalPrice);
  $('#invoiceAdvance').textContent = formatMoney(calc.payments.advance);
  $('#invoiceMid').textContent = formatMoney(calc.payments.mid);
  $('#invoicePayFinal').textContent = formatMoney(calc.payments.final);
}

function archiveCurrentEstimate() {
  const calc = latestCalculation || calculate();
  const archive = getArchive();
  archive.unshift({
    id: cryptoRandomId(),
    date: new Date().toISOString(),
    clientName: state.clientName,
    projectName: state.projectName,
    service: calc.serviceSummary,
    services: calc.serviceLines.map((line) => ({
      code: line.code,
      service: line.tariff.service,
      quantity: line.quantity,
      basePrice: Math.round(line.basePrice),
    })),
    customerType: calc.selected.customerType.label,
    complexity: calc.selected.complexity.label,
    urgency: calc.selected.urgency.label,
    mode: calc.selected.mode.label,
    designFee: Math.round(calc.designAfterDiscount),
    expenses: Math.round(calc.expensesTotal),
    finalPrice: Math.round(calc.finalPrice),
  });
  localStorage.setItem(ARCHIVE_KEY, JSON.stringify(archive.slice(0, 100)));
  renderArchive();
  showToast('قیمت در آرشیو ذخیره شد.');
}

function getArchive() {
  try {
    return JSON.parse(localStorage.getItem(ARCHIVE_KEY) || localStorage.getItem(LEGACY_ARCHIVE_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function renderArchive() {
  const archive = getArchive();
  const body = $('#archiveBody');
  if (!archive.length) {
    body.innerHTML = '<tr><td colspan="5">هنوز چیزی در آرشیو ثبت نشده است.</td></tr>';
    return;
  }
  body.innerHTML = archive
    .map(
      (item) => `
        <tr>
          <td>${new Intl.DateTimeFormat('fa-IR').format(new Date(item.date))}</td>
          <td>${escapeHtml(item.clientName || '—')}</td>
          <td>${escapeHtml(item.projectName || '—')}</td>
          <td>${escapeHtml(item.service)}</td>
          <td><strong>${formatMoney(item.finalPrice)}</strong></td>
        </tr>`
    )
    .join('');
}

function clearArchive() {
  if (!confirm('آرشیو قیمت‌ها پاک شود؟')) return;
  localStorage.removeItem(ARCHIVE_KEY);
  localStorage.removeItem(LEGACY_ARCHIVE_KEY);
  renderArchive();
  showToast('آرشیو پاک شد.');
}

function exportArchiveCsv() {
  const archive = getArchive();
  if (!archive.length) {
    showToast('آرشیو خالی است.');
    return;
  }
  const headers = ['date', 'clientName', 'projectName', 'services', 'customerType', 'complexity', 'urgency', 'mode', 'designFee', 'expenses', 'finalPrice'];
  const rows = archive.map((row) => ({
    ...row,
    services: Array.isArray(row.services)
      ? row.services.map((service) => `${service.service} × ${service.quantity}`).join(' | ')
      : row.service,
  }));
  const csv = [headers.join(','), ...rows.map((row) => headers.map((key) => csvCell(row[key])).join(','))].join('\n');
  downloadTextFile(`pricing-archive-${new Date().toISOString().slice(0, 10)}.csv`, csv, 'text/csv;charset=utf-8');
  showToast('خروجی CSV آماده شد.');
}

function copyInvoiceText() {
  const calc = latestCalculation || calculate();
  const serviceText = calc.serviceLines
    .map((line) => `- ${line.tariff.service} × ${formatNumber(line.quantity)} ${line.tariff.unit}: ${formatMoney(line.basePrice)}`)
    .join('\n');
  const text = `پیش‌فاکتور خدمات طراحی گرافیک\n\nمشتری: ${state.clientName || '—'}\nپروژه: ${state.projectName || '—'}\n\nخدمات:\n${serviceText}\n\nجمع تعرفه پایه: ${formatMoney(calc.basePrice)}\nهزینه طراحی پس از ضرایب و تخفیف: ${formatMoney(calc.designAfterDiscount)}\nهزینه ابزار و ملزومات: ${formatMoney(calc.expensesTotal)}\nقیمت نهایی: ${formatMoney(calc.finalPrice)}\n\nبرنامه پرداخت:\nپیش‌پرداخت ۵۰٪: ${formatMoney(calc.payments.advance)}\nپرداخت میانی ۳۰٪: ${formatMoney(calc.payments.mid)}\nتسویه نهایی ۲۰٪: ${formatMoney(calc.payments.final)}\n\nتوضیح: این مبلغ بر اساس تعرفه پایه، ضرایب پروژه و هزینه‌های مستقیم محاسبه شده است.`;
  navigator.clipboard
    .writeText(text)
    .then(() => showToast('متن پیش‌فاکتور کپی شد.'))
    .catch(() => showToast('کپی خودکار انجام نشد.'));
}

function csvCell(value) {
  const safe = String(value ?? '').replace(/"/g, '""');
  return `"${safe}"`;
}

function downloadTextFile(filename, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function cryptoRandomId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2300);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

window.addEventListener('DOMContentLoaded', init);
