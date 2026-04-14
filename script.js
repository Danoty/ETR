const form = document.getElementById('etrForm');
const printBtn = document.getElementById('printBtn');
const loadSampleBtn = document.getElementById('loadSampleBtn');
const downloadJsonBtn = document.getElementById('downloadJsonBtn');

const ids = [
  'businessName','receiptNo','receiptDate','kraPin','businessAddress','customerName','preparedBy',
  'itemDescription','quantity','itemSpecs','unitPrice','vatRate','paymentMethod','paymentStatus','notes'
];

const fields = Object.fromEntries(ids.map(id => [id, document.getElementById(id)]));

function todayIso() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

if (!fields.receiptDate.value) {
  fields.receiptDate.value = todayIso();
}

function formatMoney(value) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 2
  }).format(value);
}

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
}

function getData() {
  const quantity = Number(fields.quantity.value || 0);
  const unitPrice = Number(fields.unitPrice.value || 0);
  const vatRate = Number(fields.vatRate.value || 0);
  const gross = quantity * unitPrice;
  const net = vatRate === 0 ? gross : gross / (1 + vatRate / 100);
  const vat = gross - net;

  return {
    businessName: fields.businessName.value.trim(),
    receiptNo: fields.receiptNo.value.trim(),
    receiptDate: fields.receiptDate.value,
    kraPin: fields.kraPin.value.trim(),
    businessAddress: fields.businessAddress.value.trim(),
    customerName: fields.customerName.value.trim(),
    preparedBy: fields.preparedBy.value.trim(),
    itemDescription: fields.itemDescription.value.trim(),
    quantity,
    itemSpecs: fields.itemSpecs.value.trim(),
    unitPrice,
    vatRate,
    paymentMethod: fields.paymentMethod.value.trim(),
    paymentStatus: fields.paymentStatus.value,
    notes: fields.notes.value.trim(),
    gross,
    net,
    vat
  };
}

function renderReceipt() {
  const data = getData();

  document.getElementById('previewBusinessName').textContent = data.businessName || '-';
  document.getElementById('previewBusinessAddress').textContent = data.businessAddress || '-';
  document.getElementById('previewReceiptNo').textContent = data.receiptNo || '-';
  document.getElementById('previewDate').textContent = formatDate(data.receiptDate) || '-';
  document.getElementById('previewPin').textContent = data.kraPin || '-';
  document.getElementById('previewCustomer').textContent = data.customerName || '-';
  document.getElementById('previewPreparedBy').textContent = data.preparedBy || '-';
  document.getElementById('previewItem').textContent = data.itemDescription || '-';
  document.getElementById('previewSpecs').textContent = data.itemSpecs || '-';
  document.getElementById('previewQty').textContent = data.quantity || '0';
  document.getElementById('previewUnitPrice').textContent = formatMoney(data.unitPrice);
  document.getElementById('previewGross').textContent = formatMoney(data.gross);
  document.getElementById('previewNet').textContent = formatMoney(data.net);
  document.getElementById('previewVat').textContent = `${formatMoney(data.vat)} (${data.vatRate}%)`;
  document.getElementById('previewTotal').textContent = formatMoney(data.gross);
  document.getElementById('previewPaymentMethod').textContent = data.paymentMethod || '-';
  document.getElementById('previewPaymentStatus').textContent = data.paymentStatus || '-';
  document.getElementById('previewNotes').textContent = data.notes || '-';

  localStorage.setItem('etr-generator-data', JSON.stringify(data));
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  renderReceipt();
});

printBtn.addEventListener('click', () => {
  renderReceipt();
  window.print();
});

loadSampleBtn.addEventListener('click', () => {
  fields.businessName.value = 'GEROTECH ENTERPRISE SOLUTIONS LIMITED';
  fields.receiptNo.value = 'ETR-058';
  fields.receiptDate.value = '2026-04-08';
  fields.kraPin.value = 'P052368033E';
  fields.businessAddress.value = 'P.O. Box 9478 - 40100, Kisumu\nTelephone: +254 717 678055\nEmail: info@gerotech.co.ke';
  fields.customerName.value = 'Stawisha Africa Initiative';
  fields.preparedBy.value = 'Daniel Otieno';
  fields.itemDescription.value = 'HY260 Pro Mini Portable Projector';
  fields.quantity.value = '1';
  fields.itemSpecs.value = 'Native support for 4K resolution, Bluetooth 5.4, WiFi 6, 300 ANSI lumens';
  fields.unitPrice.value = '120000';
  fields.vatRate.value = '16';
  fields.paymentMethod.value = 'Cash';
  fields.paymentStatus.value = 'PAID IN FULL';
  fields.notes.value = 'This is a system-generated Electronic Tax Receipt.';
  renderReceipt();
});

downloadJsonBtn.addEventListener('click', () => {
  renderReceipt();
  const data = getData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${data.receiptNo || 'etr-receipt'}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

ids.forEach(id => fields[id].addEventListener('input', renderReceipt));

const saved = localStorage.getItem('etr-generator-data');
if (saved) {
  try {
    const data = JSON.parse(saved);
    Object.entries(data).forEach(([key, value]) => {
      if (fields[key] && value !== undefined && value !== null) fields[key].value = value;
    });
  } catch (e) {
    console.warn('Could not restore saved data');
  }
}

renderReceipt();
