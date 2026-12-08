import { useState } from 'react';
import FormLetterhead from './FormLetterhead.jsx';
import {
  downloadInvoicePdf,
  downloadReceiptPdf,
  formatBillingDate,
  formatPaymentMode,
  numberToIndianWords,
} from '../utils/billingPdf.js';

function printElementHtml(elementId, title) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const printWindow = window.open('', '_blank', 'width=900,height=700');
  if (!printWindow) {
    window.print();
    return;
  }
  printWindow.opener = null;
  printWindow.addEventListener('afterprint', () => printWindow.close(), { once: true });
  printWindow.document.open();
  printWindow.document.write(`<!doctype html>
    <html>
      <head>
        <title>${title}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>
          @page { size: A4 portrait; margin: 12mm; }
          * { box-sizing: border-box; }
          html, body { margin: 0; padding: 0; width: 100%; color: #000; background: #fff; font-family: Inter, "Helvetica Neue", Helvetica, Arial, sans-serif; }
          .vsr-sheet { padding: 10mm 8mm; position: relative; background: #fff; }
          .vsr-watermark { position: absolute; top: 75%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 96px; font-weight: 900; color: rgba(0, 0, 0, 0.04); pointer-events: none; letter-spacing: 10px; z-index: 0; }
          .vsr-content { position: relative; z-index: 1; }
          .vsr-header { margin-bottom: 14px; }
          .snp-letterhead { border-bottom: 2px solid #1e293b; padding-bottom: 6px; margin-bottom: 10px; background: #fff; }
          .snp-lh-spiritual { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 2px; }
          .snp-lh-bless { font-size: 13px; font-weight: 800; letter-spacing: 0.4px; color: #991b1b; }
          .snp-lh-soul { display: inline-flex; flex-direction: column; align-items: center; line-height: 1.05; color: #1e293b; font-size: 9px; font-weight: 700; }
          .snp-lh-soul-text { border-bottom: 1.5px solid #1e293b; padding: 0 3px 1px; }
          .snp-lh-sun-svg { width: 24px; height: 30px; display: block; }
          .snp-lh-brand-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
          .snp-lh-car-wrap, .snp-lh-hands-wrap { flex: 0 0 auto; }
          .snp-lh-car-img { width: 92px; height: auto; display: block; object-fit: contain; }
          .snp-lh-hands-img { width: 68px; height: auto; display: block; object-fit: contain; mix-blend-mode: multiply; }
          .snp-lh-title-block { flex: 1 1 auto; text-align: center; min-width: 0; }
          .snp-lh-company { margin: 0; font-family: Georgia, "Times New Roman", serif; font-size: 17px; font-weight: 800; letter-spacing: 0.2px; color: #1d4ed8; line-height: 1.15; text-transform: uppercase; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .snp-lh-company-prefix { font-weight: 900; color: #1e3a8a; }
          .snp-lh-office { margin-top: 2px; font-size: 8.5px; font-weight: 700; color: #1e293b; line-height: 1.2; white-space: nowrap; }
          .snp-lh-cities { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 3px 7px; margin-top: 4px; font-size: 9.5px; font-weight: 800; letter-spacing: 0.2px; text-transform: uppercase; line-height: 1.2; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .snp-lh-tagline { margin-top: 3px; text-align: center; font-family: "Arial Black", Inter, Arial, sans-serif; font-variant-numeric: lining-nums; font-size: 16px; font-weight: 900; color: #111827; letter-spacing: 0.6px; line-height: 1.2; text-transform: uppercase; text-shadow: 1px 1px 0 #fff, 2px 2px 0 #64748b; }
          .snp-lh-footer-line { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 10px; margin-top: 4px; font-size: 9.5px; font-weight: 700; color: #0f172a; }
          .snp-lh-web { font-size: 12px; font-weight: 800; color: #0f172a; }
          .vsr-doc-title { text-align: center; font-family: "Times New Roman", serif; font-size: 17px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase; margin: 12px 0 18px; }
          .vsr-meta-split { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; padding: 0 6px; }
          .vsr-meta-col { display: flex; flex-direction: column; gap: 6px; }
          .vsr-meta-line { font-size: 13px; color: #222; }
          .vsr-meta-label { font-family: "Times New Roman", serif; font-size: 14px; font-weight: 700; color: #000; margin-right: 6px; }
          .vsr-side-by-side { display: flex; gap: 24px; margin-bottom: 24px; }
          .vsr-col-half { flex: 1; min-width: 0; }
          .vsr-col-heading { font-size: 11px; font-weight: 700; color: #555; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 6px; }
          .vsr-person-name { font-size: 17px; font-weight: 700; color: #000; margin-bottom: 8px; }
          .vsr-detail-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
          .vsr-detail-table th { padding: 5px 8px 5px 0; border-bottom: 1px solid #ccc; color: #555; font-size: 10.5px; text-align: left; text-transform: uppercase; }
          .vsr-detail-table td { padding: 5px 8px 5px 0; }
          .vsr-detail-table td:last-child { font-weight: 600; padding-right: 0; }
          .vsr-fee-table { width: 100%; border-collapse: collapse; border: 1px solid #000; }
          .vsr-fee-table th, .vsr-fee-table td { border: 1px solid #000; padding: 8px 10px; font-size: 13px; }
          .vsr-fee-table th { background: #f5f5f5; font-size: 11.5px; text-transform: uppercase; font-weight: 700; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .vsr-fee-total-row { background: #f5f5f5; font-weight: 800; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .vsr-words { margin-top: 10px; font-size: 12px; color: #333; }
          .vsr-footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 40px; border-top: 1px solid #ccc; padding-top: 14px; font-size: 12px; color: #555; }
          .vsr-sign { text-align: center; min-width: 160px; color: #000; font-weight: 700; }
          .vsr-sign-line { border-top: 1px solid #333; margin-bottom: 5px; }
          .no-print { display: none !important; }
        </style>
      </head>
      <body>${el.outerHTML}</body>
    </html>`);
  printWindow.document.close();
  window.setTimeout(() => {
    if (!printWindow.closed) {
      printWindow.focus();
      printWindow.print();
    }
  }, 250);
}

export function InvoiceModal({ invoice, onClose }) {
  const [downloading, setDownloading] = useState(false);
  if (!invoice) return null;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadInvoicePdf(invoice);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="vsr-receipt-overlay" onClick={onClose}>
      <div
        className="vsr-receipt-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="invoice-modal-title"
      >
        <div className="vsr-receipt-pad">
          <div id="vsr-invoice-printable" className="vsr-sheet">
            <div className="vsr-watermark">{invoice.paymentStatus}</div>

            <div className="vsr-content">
              <div className="vsr-header">
                <FormLetterhead />
              </div>

              <div id="invoice-modal-title" className="vsr-doc-title">REGISTRATION INVOICE</div>

              <div className="vsr-meta-split">
                <div className="vsr-meta-col">
                  <div className="vsr-meta-line">
                    <span className="vsr-meta-label">Invoice No:</span>
                    <strong>{invoice.invoiceNumber}</strong>
                  </div>
                  <div className="vsr-meta-line">
                    <span className="vsr-meta-label">Reg. Ref:</span>
                    <span>{invoice.registrationRef}</span>
                  </div>
                </div>
                <div className="vsr-meta-col" style={{ textAlign: 'right' }}>
                  <div className="vsr-meta-line">
                    <span className="vsr-meta-label">Date:</span>
                    <strong>{formatBillingDate(invoice.invoiceDate)}</strong>
                  </div>
                </div>
              </div>

              <div className="vsr-side-by-side">
                <div className="vsr-col-half">
                  <h3 className="vsr-col-heading">Candidate Details</h3>
                  <div className="vsr-person-name">{invoice.candidateName}</div>
                  <table className="vsr-detail-table">
                    <tbody>
                      <tr><td>Mobile</td><td>+91 {invoice.candidateMobile}</td></tr>
                      <tr><td>Role</td><td>{invoice.designation || 'General Staff'}</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <table className="vsr-fee-table">
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', width: '70%' }}>Description</th>
                    <th style={{ textAlign: 'right', width: '30%' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Registration Fee</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                      ₹{Number(invoice.totalFee || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>Amount Paid</td>
                    <td style={{ textAlign: 'right', fontWeight: 600, color: '#16a34a' }}>
                      ₹{Number(invoice.amountPaid || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                  <tr className="vsr-fee-total-row">
                    <td style={{ textAlign: 'right', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                      Balance Due
                    </td>
                    <td style={{ textAlign: 'right', fontSize: '16px' }}>
                      ₹{Number(invoice.pendingBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="vsr-words">
                <strong>Total Fee in Words:</strong> {numberToIndianWords(invoice.totalFee)}
              </div>

              <div className="vsr-footer" style={{ justifyContent: 'center', textAlign: 'center' }}>
                <div>
                  This is a computer generated invoice. No signature is required.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="vsr-action-bar no-print">
          <button type="button" className="vsr-action-btn vsr-btn-close" onClick={onClose}>
            <i className="bi bi-x-lg"></i> Close
          </button>
          <button
            type="button"
            className="vsr-action-btn vsr-btn-download"
            onClick={handleDownload}
            disabled={downloading}
          >
            <i className="bi bi-download"></i> {downloading ? 'Preparing PDF...' : 'Download Invoice'}
          </button>
          <button
            type="button"
            className="vsr-action-btn vsr-btn-print"
            onClick={() => printElementHtml('vsr-invoice-printable', `Invoice ${invoice.invoiceNumber}`)}
          >
            <i className="bi bi-printer"></i> Print Document
          </button>
        </div>
      </div>
    </div>
  );
}

export function ReceiptModal({ receipt, onClose }) {
  const [downloading, setDownloading] = useState(false);
  if (!receipt) return null;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadReceiptPdf(receipt);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="vsr-receipt-overlay" onClick={onClose}>
      <div
        className="vsr-receipt-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-modal-title"
      >
        <div className="vsr-receipt-pad">
          <div id="vsr-receipt-printable" className="vsr-sheet">
            <div className="vsr-watermark">{receipt.paymentStatus || 'PAID'}</div>

            <div className="vsr-content">
              <div className="vsr-header">
                <FormLetterhead />
              </div>

              <div id="receipt-modal-title" className="vsr-doc-title">FEES RECEIPT</div>

              <div className="vsr-meta-split">
                <div className="vsr-meta-col">
                  <div className="vsr-meta-line">
                    <span className="vsr-meta-label">Receipt No:</span>
                    <strong>{receipt.receiptNumber}</strong>
                  </div>
                  <div className="vsr-meta-line">
                    <span className="vsr-meta-label">Reg. Ref:</span>
                    <span>{receipt.registrationRef}</span>
                  </div>
                </div>
                <div className="vsr-meta-col" style={{ textAlign: 'right' }}>
                  <div className="vsr-meta-line">
                    <span className="vsr-meta-label">Date:</span>
                    <strong>{formatBillingDate(receipt.receiptDate, true)}</strong>
                  </div>
                </div>
              </div>

              <div className="vsr-side-by-side">
                <div className="vsr-col-half">
                  <h3 className="vsr-col-heading">Candidate Details</h3>
                  <div className="vsr-person-name">{receipt.candidateName}</div>
                  <table className="vsr-detail-table">
                    <tbody>
                      {receipt.candidateMobile && <tr><td>Mobile</td><td>+91 {receipt.candidateMobile}</td></tr>}
                      {receipt.designation && <tr><td>Role</td><td>{receipt.designation}</td></tr>}
                    </tbody>
                  </table>
                </div>

                <div className="vsr-col-half">
                  <h3 className="vsr-col-heading">Payment Details</h3>
                  <table className="vsr-detail-table">
                    <tbody>
                      <tr><td>Payment Mode</td><td>{formatPaymentMode(receipt.paymentMode)}</td></tr>
                      {receipt.transactionReference && (
                        <tr><td>Transaction Ref</td><td>{receipt.transactionReference}</td></tr>
                      )}
                      <tr>
                        <td>Status</td>
                        <td style={{ color: receipt.paymentStatus === 'PAID' ? '#16a34a' : '#0369a1' }}>{receipt.paymentStatus}</td>
                      </tr>
                      <tr><td>Received By</td><td>{receipt.recordedBy || 'Administrator'}</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <table className="vsr-fee-table">
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', width: '70%' }}>Description</th>
                    <th style={{ textAlign: 'right', width: '30%' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Registration Fee Payment</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                      ₹{Number(receipt.amountReceivedNow || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                  <tr className="vsr-fee-total-row">
                    <td style={{ textAlign: 'right', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                      Amount Received
                    </td>
                    <td style={{ textAlign: 'right', fontSize: '16px', color: '#16a34a' }}>
                      ₹{Number(receipt.amountReceivedNow || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="vsr-words">
                <strong>Amount in Words:</strong> {numberToIndianWords(receipt.amountReceivedNow)}
              </div>
              <div className="vsr-words" style={{ marginTop: 6, fontSize: 13, color: '#000' }}>
                <strong>Pending Balance:</strong> ₹{Number(receipt.remainingBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>

              <div className="vsr-footer" style={{ justifyContent: 'center', textAlign: 'center' }}>
                <div>
                  This is a computer generated receipt. No signature is required.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="vsr-action-bar no-print">
          <button type="button" className="vsr-action-btn vsr-btn-close" onClick={onClose}>
            <i className="bi bi-x-lg"></i> Close
          </button>
          <button
            type="button"
            className="vsr-action-btn vsr-btn-download"
            onClick={handleDownload}
            disabled={downloading}
          >
            <i className="bi bi-download"></i> {downloading ? 'Preparing PDF...' : 'Download Receipt'}
          </button>
          <button
            type="button"
            className="vsr-action-btn vsr-btn-print"
            onClick={() => printElementHtml('vsr-receipt-printable', `Receipt ${receipt.receiptNumber}`)}
          >
            <i className="bi bi-printer"></i> Print Document
          </button>
        </div>
      </div>
    </div>
  );
}

export function PaymentHistoryModal({ history, onClose, onViewReceipt }) {
  const [downloadingRef, setDownloadingRef] = useState('');
  if (!history) return null;

  const handleDownload = async (receipt) => {
    setDownloadingRef(receipt.receiptNumber);
    try {
      await downloadReceiptPdf(receipt);
    } finally {
      setDownloadingRef('');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: 760 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-history-title"
      >
        <div className="modal-head billing-history-head">
          <div className="add-user-icon" aria-hidden="true">
            <i className="bi bi-clock-history"></i>
          </div>
          <div className="billing-history-title-wrap">
            <h4 id="payment-history-title">Payment History</h4>
            <div className="billing-history-meta">
              <span><strong>{history.candidateName}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Ref: {history.registrationRef}</span>
              <span aria-hidden="true">·</span>
              <span>Invoice: {history.invoiceNumber}</span>
            </div>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="modal-body billing-history-body">
          <div className="billing-history-summary">
            <div>
              <span>Total Fee</span>
              <strong>₹{Number(history.totalFee || 0).toLocaleString('en-IN')}</strong>
            </div>
            <div>
              <span>Total Paid</span>
              <strong>₹{Number(history.feesPaid || 0).toLocaleString('en-IN')}</strong>
            </div>
            <div>
              <span>Pending Balance</span>
              <strong>₹{Number(history.feesPending || 0).toLocaleString('en-IN')}</strong>
            </div>
            <div>
              <span>Status</span>
              <span className={`billing-status-pill ${String(history.paymentStatus || '').toLowerCase()}`}>
                {history.paymentStatus}
              </span>
            </div>
          </div>

          {history.payments.length === 0 ? (
            <div className="track-result" role="status" style={{ marginTop: 12 }}>
              <i className="bi bi-info-circle-fill"></i>
              <div>
                {history.feesPaid > 0
                  ? `₹${Number(history.feesPaid).toLocaleString('en-IN')} was recorded prior to individual receipt tracking. Subsequent payments will generate itemized receipts here.`
                  : 'No payment transactions have been recorded for this candidate yet.'}
              </div>
            </div>
          ) : (
            <div className="admin-table-wrap" style={{ marginTop: 12 }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Receipt No.</th>
                    <th>Date &amp; Time</th>
                    <th>Mode</th>
                    <th>Amount</th>
                    <th>Balance After</th>
                    <th style={{ textAlign: 'right' }}>Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {history.payments.map((payment) => (
                    <tr key={payment.receiptNumber}>
                      <td className="mono-cell"><strong>{payment.receiptNumber}</strong></td>
                      <td style={{ whiteSpace: 'nowrap' }}>{formatBillingDate(payment.receiptDate, true)}</td>
                      <td>
                        {formatPaymentMode(payment.paymentMode)}
                        {payment.transactionReference && (
                          <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>
                            Ref: {payment.transactionReference}
                          </div>
                        )}
                      </td>
                      <td><strong>₹{Number(payment.amountReceivedNow || 0).toLocaleString('en-IN')}</strong></td>
                      <td>₹{Number(payment.remainingBalance || 0).toLocaleString('en-IN')}</td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div className="billing-row-actions">
                          <button
                            type="button"
                            className="icon-btn view-receipt"
                            title="View Receipt"
                            onClick={() => onViewReceipt(payment)}
                          >
                            <i className="bi bi-eye"></i>
                          </button>
                          <button
                            type="button"
                            className="icon-btn download-receipt"
                            title="Download Receipt"
                            disabled={downloadingRef === payment.receiptNumber}
                            onClick={() => handleDownload(payment)}
                          >
                            <i className="bi bi-download"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="modal-foot">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
