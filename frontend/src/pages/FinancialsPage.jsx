import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  FileSpreadsheet,
  Download,
  Plus,
  Receipt,
  PieChart as PieIcon,
  X,
  Calendar,
  Layers,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { getExpenses, createExpense, getDashboardStats, getDailyCashClosing, getReportData } from '../services/api';

export default function FinancialsPage() {
  const [expenses, setExpenses] = useState([]);
  const [stats, setStats] = useState(null);
  const [closing, setClosing] = useState(null);
  const [loading, setLoading] = useState(true);

  // Add Expense Modal
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [form, setForm] = useState({
    category: 'ELECTRICITY',
    title: '',
    amount: '',
    paymentMode: 'BANK_TRANSFER',
    notes: '',
  });

  const loadData = () => {
    setLoading(true);
    Promise.all([getExpenses(), getDashboardStats(), getDailyCashClosing()])
      .then(([expRes, statsRes, closeRes]) => {
        if (expRes.data.success) setExpenses(expRes.data.expenses);
        if (statsRes.data.success) setStats(statsRes.data);
        if (closeRes.data.success) setClosing(closeRes.data);
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddExpenseSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await createExpense(form);
      if (res.data.success) {
        alert('Expense recorded successfully!');
        setShowAddExpense(false);
        setForm({ category: 'ELECTRICITY', title: '', amount: '', paymentMode: 'BANK_TRANSFER', notes: '' });
        loadData();
      }
    } catch (e) {
      alert('Error recording expense');
    }
  };

  // Export to Excel (.xlsx)
  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();

    // Expenses Sheet
    const expenseRows = expenses.map((e) => ({
      Category: e.category,
      Title: e.title,
      Amount: Number(e.amount),
      Mode: e.paymentMode,
      Date: e.date,
      ApprovedBy: e.approvedBy,
      Notes: e.notes,
    }));
    const expSheet = XLSX.utils.json_to_sheet(expenseRows);
    XLSX.utils.book_append_sheet(wb, expSheet, 'Store Expenses');

    // Financial KPI Summary Sheet
    if (stats?.stats) {
      const s = stats.stats;
      const kpiRows = [
        { Metric: "Today's Sales", Value: s.todaySales },
        { Metric: "Month's Sales", Value: s.monthSales },
        { Metric: 'Annual Sales Projection', Value: s.annualSales },
        { Metric: 'Gross Profit', Value: s.grossProfit },
        { Metric: 'Net Profit', Value: s.netProfit },
        { Metric: 'Total Store Purchases', Value: s.totalPurchases },
        { Metric: 'Total Store Expenses', Value: s.totalExpenses },
        { Metric: 'Stock Asset Valuation', Value: s.inventoryValuation },
      ];
      const kpiSheet = XLSX.utils.json_to_sheet(kpiRows);
      XLSX.utils.book_append_sheet(wb, kpiSheet, 'P&L Summary');
    }

    XLSX.writeFile(wb, `SLN_MART_FINANCIAL_REPORT_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Export to CSV
  const handleExportCsv = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['Category,Title,Amount,Date,Mode,ApprovedBy']
        .concat(
          expenses.map(
            (e) => `"${e.category}","${e.title}",${e.amount},"${e.date}","${e.paymentMode}","${e.approvedBy}"`
          )
        )
        .join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SLN_MART_EXPENSES_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to PDF
  const handleExportPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.setTextColor(40, 116, 240);
    doc.text('SRI LAKSHMI NARASIMHA MART - FINANCIAL P&L STATEMENT', 14, 20);

    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${new Date().toLocaleString('en-IN')}`, 14, 26);
    doc.text('Branch: KPHB Phase 1, Kukatpally, Hyderabad | GSTIN: 36AAACT9823P1Z9', 14, 31);

    const s = stats?.stats || {};
    const summaryData = [
      ['Gross Sales Revenue', `INR ${s.totalRevenue || 0}`],
      ['Estimated Cost of Goods Sold (72%)', `INR ${Math.round((s.totalRevenue || 0) * 0.72)}`],
      ['Gross Operating Profit', `INR ${s.grossProfit || 0}`],
      ['Total Store Expenses (Rent/Power/Wages)', `INR ${s.totalExpenses || 0}`],
      ['Net Store Profit', `INR ${s.netProfit || 0}`],
    ];

    doc.autoTable({
      startY: 38,
      head: [['Financial KPI', 'Value (INR)']],
      body: summaryData,
      theme: 'grid',
      headStyles: { fillColor: [40, 116, 240] },
    });

    const expenseTable = expenses.map((e) => [
      e.category,
      e.title,
      `INR ${e.amount}`,
      e.date,
      e.paymentMode,
    ]);

    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 10,
      head: [['Category', 'Expense Description', 'Amount', 'Date', 'Payment Mode']],
      body: expenseTable,
      theme: 'striped',
      headStyles: { fillColor: [22, 163, 74] },
    });

    doc.save(`SLN_MART_FINANCIAL_SUMMARY_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const s = stats?.stats || {};

  return (
    <div className="min-h-screen bg-gray-100 py-6 font-sans">
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              <FileSpreadsheet className="w-6 h-6 text-[#2874f0]" />
              Supermarket Financials, P&L & GST Analytics
            </h1>
            <p className="text-xs text-gray-500">
              Profit & Loss statement, operational expenses, GST tax collected vs input credits, and daily cash reconciliation.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowAddExpense(true)}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Record Expense</span>
            </button>
            <button
              onClick={handleExportExcel}
              className="px-3.5 py-2 bg-green-700 hover:bg-green-800 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Export Excel</span>
            </button>
            <button
              onClick={handleExportPdf}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Export PDF</span>
            </button>
            <button
              onClick={handleExportCsv}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>CSV</span>
            </button>
          </div>
        </div>

        {/* P&L Statement Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
            <span className="text-xs text-gray-500 font-semibold">Gross Sales Revenue</span>
            <div className="text-2xl font-black text-gray-900 font-mono">
              ₹{(s.totalRevenue || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-gray-400">Total in-store + online sales</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
            <span className="text-xs text-gray-500 font-semibold">Gross Profit (COGS ~72%)</span>
            <div className="text-2xl font-black text-emerald-600 font-mono">
              ₹{(s.grossProfit || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-emerald-600 font-medium">Margin: ~28% on groceries</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
            <span className="text-xs text-gray-500 font-semibold">Store Operating Expenses</span>
            <div className="text-2xl font-black text-red-600 font-mono">
              ₹{(s.totalExpenses || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-gray-400">Rent, power, salaries, maintenance</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
            <span className="text-xs text-gray-500 font-semibold">Net Store Profit</span>
            <div className="text-2xl font-black text-[#2874f0] font-mono">
              ₹{(s.netProfit || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-blue-600 font-medium">Bottom-line net cash generation</span>
          </div>
        </div>

        {/* Cash Register Daily Closing & Reconciliation Box */}
        {closing && (
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-3">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-600" />
                POS Cash Register Daily Reconciliation ({closing.date})
              </h3>
              <span className="text-xs font-bold text-gray-500">
                Processed {closing.billCount} retail bills today
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
              <div className="p-3 bg-gray-50 rounded-lg border">
                <span className="text-gray-500 block text-[10px] font-semibold">Turnover Today</span>
                <span className="text-base font-bold text-gray-900 font-mono">₹{closing.totalSales}</span>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <span className="text-blue-800 block text-[10px] font-semibold">UPI Collection</span>
                <span className="text-base font-bold text-blue-900 font-mono">₹{closing.upiSales}</span>
              </div>
              <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                <span className="text-emerald-800 block text-[10px] font-semibold">Cash Collection</span>
                <span className="text-base font-bold text-emerald-900 font-mono">₹{closing.cashSales}</span>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                <span className="text-purple-800 block text-[10px] font-semibold">Card Collection</span>
                <span className="text-base font-bold text-purple-900 font-mono">₹{closing.cardSales}</span>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <span className="text-yellow-800 block text-[10px] font-semibold">Expected In Drawer</span>
                <span className="text-base font-bold text-yellow-900 font-mono">₹{closing.expectedCashInDrawer}</span>
              </div>
            </div>
          </div>
        )}

        {/* Expenses Table */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-3">
          <div className="flex justify-between items-center pb-2 border-b">
            <h3 className="font-extrabold text-sm text-gray-900">Store Operational Expenses Ledger</h3>
            <span className="text-xs text-gray-500">
              Total Expenses: <strong>₹{expenses.reduce((s, e) => s + Number(e.amount), 0).toLocaleString('en-IN')}</strong>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Expense Title / Description</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Payment Mode</th>
                  <th className="py-2.5 px-3">Approved By</th>
                  <th className="py-2.5 px-3 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-gray-50">
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded font-extrabold text-[10px] bg-slate-100 text-slate-800">
                        {exp.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-gray-800">{exp.title}</td>
                    <td className="py-2.5 px-3 text-gray-500">{exp.date}</td>
                    <td className="py-2.5 px-3 text-gray-600">{exp.paymentMode}</td>
                    <td className="py-2.5 px-3 text-gray-500">{exp.approvedBy}</td>
                    <td className="py-2.5 px-3 text-right font-black text-red-600 font-mono">
                      ₹{Number(exp.amount).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Record Expense Modal */}
      {showAddExpense && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddExpenseSubmit}
            className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full text-gray-900 space-y-3"
          >
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-extrabold text-base">Record Supermarket Expense</h3>
              <button onClick={() => setShowAddExpense(false)} type="button" className="text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-0.5">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full border rounded-lg p-2 text-xs"
              >
                <option value="RENT">Store Rent & Property Lease</option>
                <option value="ELECTRICITY">Electricity & Commercial Power</option>
                <option value="SALARY">Staff Salaries & Advances</option>
                <option value="MAINTENANCE">Equipment & Scanner Servicing</option>
                <option value="TRANSPORT">Transit & Vehicle Fuel</option>
                <option value="MISC">Miscellaneous Consumables</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-0.5">Expense Title</label>
              <input
                type="text"
                required
                placeholder="e.g. November Store Lease Payment"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full border rounded-lg p-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">Amount (₹)</label>
                <input
                  type="number"
                  required
                  placeholder="₹ Amount"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">Payment Mode</label>
                <select
                  value={form.paymentMode}
                  onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs"
                >
                  <option value="BANK_TRANSFER">Bank Transfer (NEFT/RTGS)</option>
                  <option value="UPI">UPI Digital Payment</option>
                  <option value="CASH">Cash Drawer Payout</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddExpense(false)}
                className="flex-1 py-2 bg-gray-200 rounded-lg text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold"
              >
                Save Expense
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
