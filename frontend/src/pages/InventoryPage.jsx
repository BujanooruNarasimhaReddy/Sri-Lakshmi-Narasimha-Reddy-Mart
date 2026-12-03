import React, { useState, useEffect } from 'react';
import {
  Package,
  AlertTriangle,
  RefreshCw,
  Plus,
  ArrowUpDown,
  Barcode,
  Search,
  CheckCircle2,
  Printer,
  X,
  History,
  Camera,
} from 'lucide-react';
import { getInventorySummary, adjustStock, getStockMovements } from '../services/api';
import BarcodeRenderer from '../components/BarcodeRenderer';
import ImageUploadModal from '../components/ImageUploadModal';

export default function InventoryPage() {
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [loading, setLoading] = useState(true);

  // Stock Adjustment Modal
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [adjType, setAdjType] = useState('ADD'); // ADD, SUBTRACT, SET
  const [adjQty, setAdjQty] = useState('');
  const [adjReason, setAdjReason] = useState('Physical Stock Audit Count');

  // Barcode Sheet Modal
  const [showBarcodeSheet, setShowBarcodeSheet] = useState(false);
  const [barcodeItem, setBarcodeItem] = useState(null);

  // Image Upload Modal
  const [showImageModal, setShowImageModal] = useState(false);
  const [imageProduct, setImageProduct] = useState(null);

  const loadData = () => {
    setLoading(true);
    Promise.all([getInventorySummary(), getStockMovements()])
      .then(([invRes, movRes]) => {
        if (invRes.data.success) {
          setSummary(invRes.data.summary);
          setProducts(invRes.data.products);
        }
        if (movRes.data.success) {
          setMovements(movRes.data.movements);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProduct || !adjQty) return;

    try {
      const res = await adjustStock({
        productId: selectedProduct.id,
        adjustmentType: adjType,
        quantity: parseFloat(adjQty),
        reason: adjReason,
      });

      if (res.data.success) {
        alert(res.data.message);
        setShowAdjustModal(false);
        setAdjQty('');
        loadData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error adjusting stock');
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search);

    if (!matchesSearch) return false;

    if (filterStatus === 'LOW') return p.stock > 0 && p.stock <= 25;
    if (filterStatus === 'OUT') return p.stock === 0;
    if (filterStatus === 'NORMAL') return p.stock > 25;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-100 py-6 font-sans">
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              <Package className="w-6 h-6 text-[#2874f0]" />
              Inventory & Warehouse Management
            </h1>
            <p className="text-xs text-gray-500">
              Live batch tracking, expiry alerts, shelf quantities, stock valuation and printable barcode labels.
            </p>
          </div>
          <button
            onClick={loadData}
            className="px-3.5 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-1.5 shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Inventory</span>
          </button>
        </div>

        {/* Inventory Summary KPI Cards */}
        {summary && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
              <span className="text-xs text-gray-500 font-semibold">Total Stock Units</span>
              <div className="text-2xl font-black text-gray-900 font-mono">
                {summary.totalStockUnits.toLocaleString()} units
              </div>
              <span className="text-[10px] text-gray-400">Across 100+ active grocery SKUs</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
              <span className="text-xs text-gray-500 font-semibold">Total Stock Valuation</span>
              <div className="text-2xl font-black text-[#2874f0] font-mono">
                ₹{summary.totalValuation.toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-gray-400">At current wholesale purchase cost</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
              <span className="text-xs text-gray-500 font-semibold">Low Stock Items</span>
              <div className="text-2xl font-black text-amber-600 font-mono">
                {summary.lowStockCount} items
              </div>
              <span className="text-[10px] text-amber-600 font-medium">Re-order required (&lt;25 units)</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
              <span className="text-xs text-gray-500 font-semibold">Out of Stock Items</span>
              <div className="text-2xl font-black text-red-600 font-mono">
                {summary.outOfStockCount} items
              </div>
              <span className="text-[10px] text-red-600 font-medium">0 units on shelf</span>
            </div>
          </div>
        )}

        {/* Stock Filter Bar */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search product, barcode, SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold">
            {['ALL', 'NORMAL', 'LOW', 'OUT'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 rounded-lg border transition ${
                  filterStatus === st
                    ? 'bg-[#2874f0] border-[#2874f0] text-white'
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {st === 'ALL' ? 'All Items' : st === 'LOW' ? 'Low Stock' : st === 'OUT' ? 'Out of Stock' : 'Normal'}
              </button>
            ))}
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider border-b">
                <tr>
                  <th className="py-3 px-3 text-center">Photo</th>
                  <th className="py-3 px-4">Item & SKU</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Barcode</th>
                  <th className="py-3 px-4 text-right">Cost</th>
                  <th className="py-3 px-4 text-right">Selling Price</th>
                  <th className="py-3 px-4 text-center">Available Stock</th>
                  <th className="py-3 px-4">Batch & Expiry</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProducts.map((p) => {
                  const isLow = p.stock > 0 && p.stock <= 25;
                  const isOut = p.stock === 0;

                  return (
                    <tr key={p.id} className="hover:bg-blue-50/40 transition">
                      <td className="py-2.5 px-3 text-center">
                        <button
                          onClick={() => {
                            setImageProduct(p);
                            setShowImageModal(true);
                          }}
                          className="relative group block mx-auto"
                          title="Click to Upload / Change Real Photo"
                        >
                          {p.image ? (
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-10 h-10 object-cover rounded-lg border border-gray-200 shadow-sm group-hover:opacity-80 transition"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 font-bold text-xs">
                              {p.name.charAt(0)}
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/40 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                            <Camera className="w-4 h-4 text-white" />
                          </div>
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-gray-900">{p.name}</div>
                        <div className="text-[10px] text-gray-400 font-mono">{p.sku}</div>
                      </td>
                      <td className="py-3 px-4 font-semibold text-gray-600">
                        {p.category?.name || 'Grocery'}
                      </td>
                      <td className="py-3 px-4 font-mono font-medium text-gray-700">
                        {p.barcode}
                      </td>
                      <td className="py-3 px-4 text-right text-gray-500">
                        ₹{p.purchasePrice}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-gray-900">
                        ₹{p.sellingPrice}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="font-black text-sm text-gray-900">{p.stock}</span>{' '}
                        <span className="text-[10px] text-gray-400">{p.unit}</span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        <div className="font-mono text-[11px]">{p.batchNumber}</div>
                        <div className="text-[10px] text-gray-400">Exp: {p.expiryDate || '2027-12-31'}</div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded font-extrabold text-[10px] ${
                            isOut
                              ? 'bg-red-100 text-red-800'
                              : isLow
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {isOut ? 'OUT OF STOCK' : isLow ? 'LOW STOCK' : 'NORMAL'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedProduct(p);
                              setShowAdjustModal(true);
                            }}
                            className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-[#2874f0] font-bold rounded text-[11px]"
                          >
                            Adjust
                          </button>
                          <button
                            onClick={() => {
                              setImageProduct(p);
                              setShowImageModal(true);
                            }}
                            className="p-1 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded"
                            title="Upload / Change Photo"
                          >
                            <Camera className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setBarcodeItem(p);
                              setShowBarcodeSheet(true);
                            }}
                            className="p-1 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded"
                            title="Generate Barcode Labels"
                          >
                            <Barcode className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stock Movements Audit History */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-3">
          <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
            <History className="w-4 h-4 text-[#2874f0]" />
            Recent Stock Movement Audit Ledger
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase">
                <tr>
                  <th className="py-2 px-3">Date</th>
                  <th className="py-2 px-3">Product Name</th>
                  <th className="py-2 px-3">Type</th>
                  <th className="py-2 px-3 text-right">Quantity</th>
                  <th className="py-2 px-3">Reason / Reference</th>
                  <th className="py-2 px-3">Logged By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {movements.slice(0, 15).map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="py-2 px-3 text-gray-400">
                      {new Date(m.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-2 px-3 font-semibold text-gray-800">
                      {m.product?.name || `Product #${m.productId}`}
                    </td>
                    <td className="py-2 px-3">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          m.movementType === 'IN'
                            ? 'bg-emerald-100 text-emerald-800'
                            : m.movementType === 'RETURN'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {m.movementType}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right font-bold text-gray-900">
                      {m.quantity}
                    </td>
                    <td className="py-2 px-3 text-gray-600">{m.reason}</td>
                    <td className="py-2 px-3 text-gray-500">{m.createdBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      {showAdjustModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAdjustSubmit}
            className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full text-gray-900 space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-extrabold text-base">Adjust Stock: {selectedProduct.name}</h3>
              <button onClick={() => setShowAdjustModal(false)} type="button" className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-500">
              Current shelf stock: <strong>{selectedProduct.stock} {selectedProduct.unit}</strong>
            </p>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Adjustment Mode</label>
              <select
                value={adjType}
                onChange={(e) => setAdjType(e.target.value)}
                className="w-full bg-gray-50 border rounded-lg p-2 text-xs"
              >
                <option value="ADD">Add Stock (+) - Inward Delivery</option>
                <option value="SUBTRACT">Deduct Stock (-) - Damaged / Expired</option>
                <option value="SET">Set Exact Stock - Physical Count</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Quantity</label>
              <input
                type="number"
                step="1"
                placeholder="Enter units"
                value={adjQty}
                onChange={(e) => setAdjQty(e.target.value)}
                required
                className="w-full border rounded-lg p-2 text-sm font-bold focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Audit Reason</label>
              <input
                type="text"
                value={adjReason}
                onChange={(e) => setAdjReason(e.target.value)}
                className="w-full border rounded-lg p-2 text-xs focus:outline-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdjustModal(false)}
                className="flex-1 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-[#2874f0] hover:bg-blue-700 text-white rounded-lg text-xs font-bold"
              >
                Save Adjustment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Barcode Print Sheet Modal */}
      {showBarcodeSheet && barcodeItem && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-2xl w-full text-gray-900 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b print:hidden">
              <h3 className="font-extrabold text-base flex items-center gap-2">
                <Barcode className="w-5 h-5 text-[#2874f0]" />
                Printable Shelf Barcode Labels ({barcodeItem.name})
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-[#2874f0] text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Sheet</span>
                </button>
                <button onClick={() => setShowBarcodeSheet(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Grid of Printable Labels */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 border rounded-xl bg-gray-50">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div key={idx} className="p-3 bg-white border border-gray-300 rounded-lg flex flex-col items-center text-center shadow-sm">
                  <span className="text-[10px] font-black tracking-tight text-gray-900 line-clamp-1">
                    SRI LAKSHMI NARASIMHA MART
                  </span>
                  <span className="text-xs font-bold text-gray-800 line-clamp-1 mt-0.5">
                    {barcodeItem.name}
                  </span>
                  <div className="my-1.5">
                    <BarcodeRenderer value={barcodeItem.barcode} width={150} height={32} showText={true} />
                  </div>
                  <div className="flex justify-between w-full text-[10px] font-bold text-gray-700 px-1">
                    <span>MRP: ₹{barcodeItem.mrp}</span>
                    <span className="text-emerald-700 font-extrabold">SALE: ₹{barcodeItem.sellingPrice}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Product Image Upload Modal */}
      {showImageModal && imageProduct && (
        <ImageUploadModal
          productId={imageProduct.id}
          currentImage={imageProduct.image}
          onSuccess={(newImg) => {
            setShowImageModal(false);
            loadData();
          }}
          onClose={() => setShowImageModal(false)}
        />
      )}
    </div>
  );
}
