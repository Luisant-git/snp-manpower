import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitWords(n) {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`;
}

function threeDigitWords(n) {
  if (n < 100) return twoDigitWords(n);
  return `${ONES[Math.floor(n / 100)]} Hundred${n % 100 ? ` ${twoDigitWords(n % 100)}` : ''}`;
}

export function numberToIndianWords(amount) {
  const num = Math.floor(Math.abs(Number(amount) || 0));
  if (num === 0) return 'Rupees Zero Only';

  const parts = [];
  const crores = Math.floor(num / 10000000);
  const lakhs = Math.floor((num % 10000000) / 100000);
  const thousands = Math.floor((num % 100000) / 1000);
  const remainder = num % 1000;

  if (crores) parts.push(`${threeDigitWords(crores)} Crore`);
  if (lakhs) parts.push(`${twoDigitWords(lakhs)} Lakh`);
  if (thousands) parts.push(`${twoDigitWords(thousands)} Thousand`);
  if (remainder) parts.push(threeDigitWords(remainder));

  return `Rupees ${parts.join(' ')} Only`;
}

export function formatPaymentMode(mode) {
  switch (String(mode || '').toUpperCase()) {
    case 'UPI':
      return 'UPI';
    case 'BANK_TRANSFER':
      return 'Bank Transfer';
    default:
      return 'Cash';
  }
}

export function formatBillingDate(iso, withTime = false) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  if (!withTime) {
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatMoney(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
}

async function captureElementToPdf(element, fileName) {
  const images = Array.from(element.querySelectorAll('img'));
  await Promise.all(
    images.map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          }),
    ),
  );

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    scrollY: 0,
  });

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 12;
  const printableWidth = pageWidth - margin * 2;
  const imgHeight = (canvas.height * printableWidth) / canvas.width;

  if (imgHeight <= pageHeight - margin * 2) {
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', margin, margin, printableWidth, imgHeight);
  } else {
    const pageHeightPx = Math.floor(((pageHeight - margin * 2) * canvas.width) / printableWidth);
    let offsetY = 0;
    while (offsetY < canvas.height) {
      const sliceHeight = Math.min(pageHeightPx, canvas.height - offsetY);
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceHeight;
      const ctx = pageCanvas.getContext('2d');
      ctx.drawImage(canvas, 0, offsetY, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);
      if (offsetY > 0) pdf.addPage();
      pdf.addImage(
        pageCanvas.toDataURL('image/png'),
        'PNG',
        margin,
        margin,
        printableWidth,
        (sliceHeight * printableWidth) / canvas.width,
      );
      offsetY += sliceHeight;
    }
  }

  pdf.save(fileName);
}

function buildOffscreenReceiptElement(receipt) {
  const wrapper = document.createElement('div');
  wrapper.style.position = 'fixed';
  wrapper.style.left = '-9999px';
  wrapper.style.top = '0';
  wrapper.style.width = '780px';
  wrapper.style.padding = '30px 38px';
  wrapper.style.background = '#ffffff';
  wrapper.style.fontFamily = 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif';

  const statusColor = receipt.paymentStatus === 'PAID' ? '#16a34a' : '#0369a1';
  wrapper.innerHTML = `
    <div class="vsr-sheet">
      <div class="vsr-watermark">${escapeHtml(receipt.paymentStatus || 'PAID')}</div>
      <div class="vsr-content">
        <div class="vsr-header">
          <div class="spiritual-banner">
            <span>SAIRAM</span>
            <span class="spiritual-sun">☀</span>
            <span>OM SHANTHI</span>
          </div>
          <div class="sheet-main-header">
            <div class="sheet-title-row">
              <img src="${escapeHtml(receipt.company?.logoPath || '/assets/brand-logo.png')}" alt="SNP Manpower" class="sheet-brand-logo" />
            </div>
            <div class="sheet-contact-line">
              BANGALORE KARNATAKA - 560079 | MOB : 98175 08855, 9449847768 | WWW.MAKECALLSNP.COM
            </div>
          </div>
        </div>
        <div class="vsr-doc-title">FEES RECEIPT</div>
        <div class="vsr-meta-split">
          <div class="vsr-meta-col">
            <div class="vsr-meta-line"><span class="vsr-meta-label">Receipt No:</span><strong>${escapeHtml(receipt.receiptNumber)}</strong></div>
            <div class="vsr-meta-line"><span class="vsr-meta-label">Reg. Ref:</span><span>${escapeHtml(receipt.registrationRef)}</span></div>
          </div>
          <div class="vsr-meta-col" style="text-align: right;">
            <div class="vsr-meta-line"><span class="vsr-meta-label">Date:</span><strong>${escapeHtml(formatBillingDate(receipt.receiptDate, true))}</strong></div>
          </div>
        </div>
        <div class="vsr-side-by-side">
          <div class="vsr-col-half">
            <h3 class="vsr-col-heading">Candidate Details</h3>
            <div class="vsr-person-name">${escapeHtml(receipt.candidateName)}</div>
            <table class="vsr-detail-table">
              <tbody>
                ${receipt.candidateMobile ? `<tr><td>Mobile</td><td>+91 ${escapeHtml(receipt.candidateMobile)}</td></tr>` : ''}
                ${receipt.designation ? `<tr><td>Role</td><td>${escapeHtml(receipt.designation)}</td></tr>` : ''}
              </tbody>
            </table>
          </div>
          <div class="vsr-col-half">
            <h3 class="vsr-col-heading">Payment Details</h3>
            <table class="vsr-detail-table">
              <tbody>
                <tr><td>Payment Mode</td><td>${escapeHtml(formatPaymentMode(receipt.paymentMode))}</td></tr>
                ${receipt.transactionReference ? `<tr><td>Transaction Ref</td><td>${escapeHtml(receipt.transactionReference)}</td></tr>` : ''}
                <tr><td>Status</td><td style="color: ${statusColor};">${escapeHtml(receipt.paymentStatus)}</td></tr>
                <tr><td>Received By</td><td>${escapeHtml(receipt.recordedBy || 'Administrator')}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <table class="vsr-fee-table">
          <thead>
            <tr>
              <th style="text-align: left; width: 70%;">Description</th>
              <th style="text-align: right; width: 30%;">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Registration Fee Payment</td>
              <td style="text-align: right; font-weight: 600;">${formatMoney(receipt.amountReceivedNow)}</td>
            </tr>
            <tr class="vsr-fee-total-row">
              <td style="text-align: right; text-transform: uppercase; letter-spacing: 0.8px;">Amount Received</td>
              <td style="text-align: right; font-size: 16px; color: #16a34a;">${formatMoney(receipt.amountReceivedNow)}</td>
            </tr>
          </tbody>
        </table>
        <div class="vsr-words"><strong>Amount in Words:</strong> ${escapeHtml(numberToIndianWords(receipt.amountReceivedNow))}</div>
        <div class="vsr-words" style="margin-top: 6px; font-size: 13px; color: #000;">
          <strong>Pending Balance:</strong> ${formatMoney(receipt.remainingBalance)}
        </div>
        <div class="vsr-footer" style="justify-content: center; text-align: center;">
          <div>This is a computer generated receipt. No signature is required.</div>
        </div>
      </div>
    </div>
  `;
  return wrapper;
}

export async function downloadInvoicePdf(invoice, elementId = 'vsr-invoice-printable') {
  const el = document.getElementById(elementId);
  if (el) {
    await captureElementToPdf(el, `SNP-Invoice-${invoice.invoiceNumber}.pdf`);
  }
}

export async function downloadReceiptPdf(receipt, elementId = 'vsr-receipt-printable') {
  const existing = document.getElementById(elementId);
  if (existing) {
    await captureElementToPdf(existing, `SNP-Receipt-${receipt.receiptNumber}.pdf`);
    return;
  }

  const offscreen = buildOffscreenReceiptElement(receipt);
  document.body.appendChild(offscreen);
  try {
    await captureElementToPdf(offscreen.querySelector('.vsr-sheet'), `SNP-Receipt-${receipt.receiptNumber}.pdf`);
  } finally {
    document.body.removeChild(offscreen);
  }
}
