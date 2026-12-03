import React, { useState, useEffect } from 'react';
import { ShieldCheck, Plus, DollarSign, FileText, Phone, Mail, MapPin, X, RefreshCw } from 'lucide-react';
import { getSuppliers, createSupplier, getPurchases, createPurchase, paySupplier, getProducts } from '../services/api';

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [showAddPo, setShowAddPo] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  // Form states
  const [supForm, setSupForm] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    gstin: '',
    address: '',
    paymentTerms: 'Net 30',
  });

  const [poForm, setPoForm] = useState({
    supplierId: '',
    productId: '',
    quantity: '100',
    unitPrice: '50',
    gstRate: '5',
    notes: 'Regular replenishment',
  });

  const [payAmount, setPayAmount] = useState('');

  const loadData = () => {
    setLoading(true);
    Promise.all([getSuppliers(), getPurchases(), getProducts({ limit: 50 })])
      .then(([supRes, purRes, prodRes]) => {
        if (supRes.data.success) setSuppliers(supRes.data.suppliers);
        if (purRes.data.success) setPurchases(purRes.data.purchases);
        if (prodRes.data.success) setProducts(prodRes.data.products);
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddSupplierSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await createSupplier(supForm);
      if (res.data.success) {
        alert('Supplier registered successfully!');
        setShowAddSupplier(false);
        setSupForm({ name: '', contactPerson: '', phone: '', email: '', gstin: '', address: '', paymentTerms: 'Net 30' });
        loadData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error registering supplier');
    }
  };

  const handleCreatePoSubmit = async (e) => {
    e.preventDefault();
    if (!poForm.supplierId || !poForm.productId) {
      alert('Please select supplier and product');
      return;
    }

    try {
      const res = await createPurchase({
        supplierId: poForm.supplierId,
        notes: poForm.notes,
        items: [
          {
            productId: poForm.productId,
            quantity: parseFloat(poForm.quantity),
            unitPrice: parseFloat(poForm.unitPrice),
            gstRate: parseFloat(poForm.gstRate),
          },
        ],
      });

      if (res.data.success) {
        alert('Purchase Order created and stock inwarded successfully!');
        setShowAddPo(false);
        loadData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating PO');
    }
  };

  const handlePaySupplierSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSupplier || !payAmount) return;

    try {
      const res = await paySupplier(selectedSupplier.id, { amount: parseFloat(payAmount) });
      if (res.data.success) {
        alert(res.data.message);
        setShowPaymentModal(false);
        setPayAmount('');
        loadData();
      }
    } catch (err) {
      alert('Error clearing payment');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-6 font-sans">
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-[#2874f0]" />
              Supplier & Procurement Management
            </h1>
            <p className="text-xs text-gray-500">
              Vendor directory, GSTIN records, purchase invoices, stock inwarding and payment ledgers.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddSupplier(true)}
              className="px-3.5 py-2 bg-[#2874f0] hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Supplier</span>
            </button>
            <button
              onClick={() => setShowAddPo(true)}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              <span>Inward Purchase (PO)</span>
            </button>
          </div>
        </div>

        {/* Suppliers List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {suppliers.map((sup) => (
            <div
              key={sup.id}
              className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex justify-between items-start">
                  <h3 className="font-extrabold text-sm text-gray-900 line-clamp-1">{sup.name}</h3>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">
                    {sup.paymentTerms}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Contact: {sup.contactPerson}</p>

                <div className="mt-2 space-y-1 text-xs text-gray-600">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    <span>{sup.phone}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[11px]">
                    <span className="font-bold text-gray-700">GSTIN:</span>
                    <span>{sup.gstin}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-500 text-[11px] line-clamp-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span>{sup.address}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 block font-semibold">Balance Due</span>
                  <span className="font-extrabold text-sm text-red-600 font-mono">
                    ₹{Number(sup.balanceDue).toLocaleString('en-IN')}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setSelectedSupplier(sup);
                    setPayAmount(sup.balanceDue);
                    setShowPaymentModal(true);
                  }}
                  className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs rounded-lg"
                >
                  Pay Vendor
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Purchase Orders Table */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-3">
          <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#2874f0]" />
            Purchase Invoices & Inward Receipts History
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">PO Number</th>
                  <th className="py-2.5 px-3">Supplier Name</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Payment</th>
                  <th className="py-2.5 px-3 text-right">Tax (GST)</th>
                  <th className="py-2.5 px-3 text-right">Total Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {purchases.map((po) => (
                  <tr key={po.id} className="hover:bg-gray-50">
                    <td className="py-2.5 px-3 font-mono font-bold text-gray-900">{po.poNumber}</td>
                    <td className="py-2.5 px-3 font-semibold text-gray-800">{po.supplier?.name}</td>
                    <td className="py-2.5 px-3 text-gray-500">{po.purchaseDate}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {po.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                        {po.paymentStatus}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right text-gray-500">₹{po.gstAmount}</td>
                    <td className="py-2.5 px-3 text-right font-black text-gray-900 font-mono">
                      ₹{Number(po.totalAmount).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Supplier Modal */}
      {showAddSupplier && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddSupplierSubmit}
            className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full text-gray-900 space-y-3"
          >
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-extrabold text-base">Register Grocery Supplier</h3>
              <button onClick={() => setShowAddSupplier(false)} type="button" className="text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-0.5">Supplier / Company Name</label>
              <input
                type="text"
                required
                value={supForm.name}
                onChange={(e) => setSupForm({ ...supForm, name: e.target.value })}
                className="w-full border rounded-lg p-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">Contact Person</label>
                <input
                  type="text"
                  required
                  value={supForm.contactPerson}
                  onChange={(e) => setSupForm({ ...supForm, contactPerson: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">Phone Number</label>
                <input
                  type="text"
                  required
                  value={supForm.phone}
                  onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">GSTIN Number</label>
                <input
                  type="text"
                  required
                  value={supForm.gstin}
                  onChange={(e) => setSupForm({ ...supForm, gstin: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs font-mono uppercase"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">Payment Terms</label>
                <input
                  type="text"
                  value={supForm.paymentTerms}
                  onChange={(e) => setSupForm({ ...supForm, paymentTerms: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-0.5">Warehouse / Mill Address</label>
              <input
                type="text"
                value={supForm.address}
                onChange={(e) => setSupForm({ ...supForm, address: e.target.value })}
                className="w-full border rounded-lg p-2 text-xs"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddSupplier(false)}
                className="flex-1 py-2 bg-gray-200 rounded-lg text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-[#2874f0] text-white rounded-lg text-xs font-bold"
              >
                Register
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Inward Purchase Order Modal */}
      {showAddPo && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePoSubmit}
            className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full text-gray-900 space-y-3"
          >
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-extrabold text-base">Inward Purchase Order</h3>
              <button onClick={() => setShowAddPo(false)} type="button" className="text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-0.5">Select Supplier</label>
              <select
                value={poForm.supplierId}
                onChange={(e) => setPoForm({ ...poForm, supplierId: e.target.value })}
                required
                className="w-full border rounded-lg p-2 text-xs"
              >
                <option value="">-- Choose Supplier --</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.gstin})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-0.5">Select Grocery Commodity</label>
              <select
                value={poForm.productId}
                onChange={(e) => setPoForm({ ...poForm, productId: e.target.value })}
                required
                className="w-full border rounded-lg p-2 text-xs"
              >
                <option value="">-- Choose Product --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} (SKU: {p.sku})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">Qty (Units)</label>
                <input
                  type="number"
                  value={poForm.quantity}
                  onChange={(e) => setPoForm({ ...poForm, quantity: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">Unit Cost (₹)</label>
                <input
                  type="number"
                  value={poForm.unitPrice}
                  onChange={(e) => setPoForm({ ...poForm, unitPrice: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">GST %</label>
                <input
                  type="number"
                  value={poForm.gstRate}
                  onChange={(e) => setPoForm({ ...poForm, gstRate: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddPo(false)}
                className="flex-1 py-2 bg-gray-200 rounded-lg text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold"
              >
                Receive & Inward
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Settle Vendor Payment Modal */}
      {showPaymentModal && selectedSupplier && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handlePaySupplierSubmit}
            className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full text-gray-900 space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-extrabold text-base">Clear Supplier Payment</h3>
              <button onClick={() => setShowPaymentModal(false)} type="button" className="text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs space-y-1">
              <p>Supplier: <strong>{selectedSupplier.name}</strong></p>
              <p>Outstanding Balance: <strong className="text-red-600">₹{selectedSupplier.balanceDue}</strong></p>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Payment Amount (₹)</label>
              <input
                type="number"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                required
                className="w-full border-2 border-emerald-500 rounded-lg p-2 font-mono text-base font-bold focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 py-2 bg-gray-200 rounded-lg text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold"
              >
                Record Payment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
