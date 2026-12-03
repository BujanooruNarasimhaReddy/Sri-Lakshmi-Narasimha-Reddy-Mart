import React from 'react';
import { Printer, Download, X } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import BarcodeRenderer from './BarcodeRenderer';

export default function A4Invoice({ data, onClose }) {
  if (!data) return null;

  const invoiceNumber = data.invoiceNumber || 'INV-1001';
  const customerName = data.customer || data.customerName || 'Valued Customer';
  const customerPhone = data.phone || data.customerPhone || '9988776655';
  const cashierName = data.cashier || data.cashierName || 'K. Rajesh Kumar (POS 01)';
  const items = data.items || [];
  const subtotal = Number(data.subtotal || 0);
  const discount = Number(data.discount || 0);
  const gst = Number(data.gst || data.taxAmount || 0);
  const grandTotal = Number(data.grandTotal || data.totalAmount || 0);
  const paymentMode = data.paymentMode || 'UPI';

  const cgst = Math.round((gst / 2) * 100) / 100;
  const sgst = cgst;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF();

    // Store Header
    doc.setFontSize(16);
    doc.setTextColor(40, 116, 240); // Flipkart Blue
    doc.text('SRI LAKSHMI NARASIMHA MART', 14, 20);

    doc.setFontSize(9);
    doc.setTextColor(80, 80, 80);
    doc.text('Road No. 1, Phase 1, KPHB Colony, Kukatpally, Hyderabad - 500072', 14, 26);
    doc.text('GSTIN: 36AAACT9823P1Z9 | FSSAI: 13624011000842 | Phone: 040-23058899', 14, 31);

    doc.setDrawColor(200, 200, 200);
    doc.line(14, 36, 196, 36);

    // Invoice Meta
    doc.setFontSize(10);
    doc.setTextColor(20, 20, 20);
    doc.text(`TAX INVOICE: ${invoiceNumber}`, 14, 43);
    doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, 140, 43);
    doc.text(`Billed To: ${customerName} (${customerPhone})`, 14, 50);
    doc.text(`Payment Mode: ${paymentMode}`, 140, 50);

    // Table Data
    const tableData = items.map((it, idx) => [
      idx + 1,
      it.name || it.productName,
      '2106', // General grocery HSN
      it.quantity,
      `INR ${Number(it.unitPrice).toFixed(2)}`,
      `${it.gstRate || 5}%`,
      `INR ${(Number(it.unitPrice) * Number(it.quantity)).toFixed(2)}`
    ]);

    doc.autoTable({
      startY: 56,
      head: [['#', 'Item Description', 'HSN', 'Qty', 'Unit Rate', 'GST %', 'Total Amount']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [40, 116, 240] },
      styles: { fontSize: 8 },
    });

    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(9);
    doc.text(`Subtotal: INR ${subtotal.toFixed(2)}`, 140, finalY);
    if (discount > 0) doc.text(`Discount: - INR ${discount.toFixed(2)}`, 140, finalY + 6);
    doc.text(`CGST (2.5%): INR ${cgst.toFixed(2)}`, 140, finalY + 12);
    doc.text(`SGST (2.5%): INR ${sgst.toFixed(2)}`, 140, finalY + 18);
    doc.setFontSize(11);
    doc.setTextColor(16, 163, 74); // Green
    doc.text(`Grand Total: INR ${grandTotal.toFixed(2)}`, 140, finalY + 26);

    doc.save(`SLN_MART_INVOICE_${invoiceNumber}.pdf`);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full p-6 text-gray-900 border border-gray-200">
        {/* Actions Bar */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-200 print:hidden">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2874f0] text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition shadow"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print A4 Invoice</span>
            </button>
            <button
              onClick={handleDownloadPdf}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition shadow"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* A4 Tax Invoice Content */}
        <div id="a4-tax-invoice" className="border border-gray-300 p-6 rounded-lg bg-white text-xs text-gray-800">
          {/* Header */}
          <div className="flex justify-between items-start pb-4 border-b border-gray-200">
            <div>
              <h1 className="text-xl font-black text-[#2874f0] tracking-tight">
                SRI LAKSHMI NARASIMHA MART
              </h1>
              <p className="text-xs font-semibold text-gray-600">
                Premium Supermarket & E-Commerce Retail Outlet
              </p>
              <p className="text-[11px] text-gray-500 mt-1">
                Road No. 1, Phase 1, KPHB Colony, Kukatpally, Hyderabad - 500072
              </p>
              <p className="text-[11px] text-gray-500">
                Phone: 040-23058899, +91 98480 12345 • Email: billing@slnmart.com
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block bg-blue-100 text-[#2874f0] font-extrabold text-xs px-2.5 py-1 rounded">
                GST TAX INVOICE
              </span>
              <p className="text-xs font-bold text-gray-900 mt-2">Invoice #: {invoiceNumber}</p>
              <p className="text-[11px] text-gray-500">Date: {new Date().toLocaleDateString('en-IN')}</p>
              <p className="text-[11px] text-gray-500">Cashier: {cashierName}</p>
            </div>
          </div>

          {/* Tax Registration Details */}
          <div className="grid grid-cols-2 gap-4 py-3 border-b border-gray-200 text-[11px]">
            <div>
              <p className="font-bold text-gray-700 uppercase">Supplier Details</p>
              <p><strong>GSTIN:</strong> 36AAACT9823P1Z9</p>
              <p><strong>FSSAI License:</strong> 13624011000842</p>
              <p><strong>State / Code:</strong> Telangana / 36</p>
            </div>
            <div>
              <p className="font-bold text-gray-700 uppercase">Customer Details</p>
              <p><strong>Name:</strong> {customerName}</p>
              <p><strong>Contact:</strong> {customerPhone}</p>
              <p><strong>Payment Mode:</strong> {paymentMode}</p>
            </div>
          </div>

          {/* Table */}
          <table className="w-full text-left my-4 border border-gray-200 text-xs">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-2 border">#</th>
                <th className="p-2 border">Item Name & SKU</th>
                <th className="p-2 border text-center">HSN</th>
                <th className="p-2 border text-center">Qty</th>
                <th className="p-2 border text-right">Rate</th>
                <th className="p-2 border text-right">GST %</th>
                <th className="p-2 border text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, idx) => (
                <tr key={idx} className="border-b">
                  <td className="p-2 border text-center">{idx + 1}</td>
                  <td className="p-2 border font-medium">{it.name || it.productName}</td>
                  <td className="p-2 border text-center text-gray-500">2106</td>
                  <td className="p-2 border text-center font-bold">{it.quantity}</td>
                  <td className="p-2 border text-right">₹{Number(it.unitPrice).toFixed(2)}</td>
                  <td className="p-2 border text-right">{it.gstRate || 5}%</td>
                  <td className="p-2 border text-right font-bold">
                    ₹{(Number(it.unitPrice) * Number(it.quantity)).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Tax Breakdown & Totals */}
          <div className="grid grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <div className="p-2.5 bg-gray-50 rounded border text-[11px] space-y-1">
                <p className="font-bold text-gray-700">GST Breakdown (Intra-state Supply)</p>
                <div className="flex justify-between">
                  <span>CGST @ 2.5%:</span>
                  <span>₹{cgst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>SGST @ 2.5%:</span>
                  <span>₹{sgst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold border-t pt-1">
                  <span>Total Tax Assessed:</span>
                  <span>₹{gst.toFixed(2)}</span>
                </div>
              </div>
              <BarcodeRenderer value={invoiceNumber} width={180} height={35} showText={true} />
            </div>

            <div className="space-y-1.5 text-xs text-right">
              <div className="flex justify-between text-gray-600">
                <span>Sub Total:</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Promotional Discount:</span>
                  <span>- ₹{discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Total GST:</span>
                <span>+ ₹{gst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-gray-900 border-t-2 border-gray-400 pt-2">
                <span>Grand Total:</span>
                <span className="text-[#2874f0]">₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Signoff */}
          <div className="flex justify-between items-end pt-8 mt-4 border-t border-gray-200 text-[10px] text-gray-500">
            <div>
              <p>Terms & Conditions:</p>
              <p>1. Goods once sold can be returned within 24 hours in sealed condition.</p>
              <p>2. This is a computer generated tax invoice per GST Act, 2017.</p>
            </div>
            <div className="text-center">
              <div className="w-36 border-b border-gray-400 pb-1 mb-1">
                <span className="font-serif italic text-gray-600 font-bold">V. Ramana Rao</span>
              </div>
              <span>Authorized Store Signatory</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
