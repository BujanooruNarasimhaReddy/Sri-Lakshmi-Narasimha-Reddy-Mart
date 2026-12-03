import React from 'react';
import { Printer, Download, X } from 'lucide-react';
import BarcodeRenderer from './BarcodeRenderer';
import QrCodeRenderer from './QrCodeRenderer';

export default function ThermalReceipt({ data, onClose }) {
  if (!data) return null;

  const handlePrint = () => {
    window.print();
  };

  const invoiceNumber = data.invoiceNumber || 'INV-1001';
  const cashierName = data.cashier || data.cashierName || 'K. Rajesh Kumar (POS 01)';
  const customerName = data.customer || data.customerName || 'Walk-in Shopper';
  const customerPhone = data.phone || data.customerPhone || '9988776655';
  const items = data.items || [];
  const subtotal = Number(data.subtotal || 0);
  const discount = Number(data.discount || 0);
  const gst = Number(data.gst || data.taxAmount || 0);
  const grandTotal = Number(data.grandTotal || data.totalAmount || 0);
  const paymentMode = data.paymentMode || 'UPI';
  const cashTendered = Number(data.cashTendered || grandTotal);
  const changeDue = Number(data.changeDue || 0);

  // Dynamic UPI string for bill payment
  const upiUri = `upi://pay?pa=slnmart@okhdfcbank&pn=SRI+LAKSHMI+NARASIMHA+MART&am=${grandTotal}&cu=INR&tn=Invoice+${invoiceNumber}`;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-4 relative text-gray-900 border border-gray-200">
        {/* Actions Bar */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-200 print:hidden">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2874f0] text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition shadow"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print 80mm</span>
            </button>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Thermal Slip Content (Print Area) */}
        <div id="thermal-receipt-print" className="font-mono text-xs text-gray-800 leading-tight">
          {/* Header */}
          <div className="text-center space-y-0.5">
            <h2 className="font-extrabold text-sm uppercase tracking-wide text-gray-900">
              SRI LAKSHMI NARASIMHA MART
            </h2>
            <p className="text-[11px] font-semibold text-gray-600">
              Fresh Groceries & Supermarket
            </p>
            <p className="text-[10px] text-gray-500">
              Road No. 1, KPHB Phase 1, Kukatpally, Hyd-72
            </p>
            <p className="text-[10px] text-gray-500">
              Phone: 040-23058899 / 98480 12345
            </p>
            <p className="text-[10px] font-bold text-gray-700">
              GSTIN: 36AAACT9823P1Z9 • FSSAI: 13624011000842
            </p>
          </div>

          <div className="my-2 border-b border-dashed border-gray-400" />

          {/* Meta Details */}
          <div className="text-[11px] space-y-0.5">
            <div className="flex justify-between">
              <span>Bill No: <strong>{invoiceNumber}</strong></span>
              <span>POS: 01</span>
            </div>
            <div className="flex justify-between">
              <span>Date: {new Date().toLocaleDateString('en-IN')}</span>
              <span>Time: {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="flex justify-between">
              <span>Cashier: {cashierName}</span>
            </div>
            <div className="flex justify-between">
              <span>Customer: {customerName}</span>
              <span>{customerPhone}</span>
            </div>
          </div>

          <div className="my-2 border-b border-dashed border-gray-400" />

          {/* Items Table */}
          <table className="w-full text-left text-[11px]">
            <thead>
              <tr className="border-b border-gray-300">
                <th className="py-1">ITEM</th>
                <th className="py-1 text-center">QTY</th>
                <th className="py-1 text-right">RATE</th>
                <th className="py-1 text-right">AMT</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, idx) => (
                <tr key={idx} className="border-b border-dotted border-gray-200">
                  <td className="py-1 pr-1 font-medium leading-tight">
                    {it.name || it.productName}
                  </td>
                  <td className="py-1 text-center whitespace-nowrap">{it.quantity}</td>
                  <td className="py-1 text-right whitespace-nowrap">₹{it.unitPrice}</td>
                  <td className="py-1 text-right font-semibold whitespace-nowrap">₹{it.totalPrice || (it.unitPrice * it.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="my-2 border-b border-dashed border-gray-400" />

          {/* Calculations */}
          <div className="text-[11px] space-y-1">
            <div className="flex justify-between">
              <span>Item Count:</span>
              <span>{items.reduce((s, it) => s + Number(it.quantity), 0)} items</span>
            </div>
            <div className="flex justify-between">
              <span>Sub Total:</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount / Savings:</span>
                <span>- ₹{discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Total GST (CGST+SGST):</span>
              <span>+ ₹{gst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs font-extrabold text-gray-900 pt-1 border-t border-gray-400">
              <span>NET PAYABLE:</span>
              <span>₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="my-2 border-b border-dashed border-gray-400" />

          {/* Payment info */}
          <div className="text-[11px] space-y-0.5">
            <div className="flex justify-between">
              <span>Payment Mode:</span>
              <span className="font-bold">{paymentMode}</span>
            </div>
            {paymentMode === 'CASH' && (
              <>
                <div className="flex justify-between">
                  <span>Cash Tendered:</span>
                  <span>₹{cashTendered.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900">
                  <span>Change Return:</span>
                  <span>₹{changeDue.toFixed(2)}</span>
                </div>
              </>
            )}
          </div>

          {/* QR Code and Barcode */}
          <div className="mt-3 flex flex-col items-center justify-center space-y-2">
            <QrCodeRenderer value={upiUri} size={110} label="UPI QR - Scan To Pay" />
            <BarcodeRenderer value={invoiceNumber} width={170} height={32} showText={true} />
          </div>

          {/* Footer Note */}
          <div className="mt-3 text-center text-[10px] text-gray-500 space-y-0.5 border-t border-dotted border-gray-300 pt-2">
            <p className="font-semibold text-gray-700">Thank You For Shopping at SLN Mart!</p>
            <p>Exchange valid within 24 hours with original bill</p>
            <p>Save Water • Save Nature • Go Digital</p>
          </div>
        </div>
      </div>
    </div>
  );
}
