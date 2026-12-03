import React, { useState, useEffect } from 'react';
import { Users, Search, Wallet, Award, CreditCard, Plus, ArrowUpRight, History, CheckCircle2, X } from 'lucide-react';
import { getCustomers, updateCustomerWallet, updateCustomerCredit } from '../services/api';

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Modals
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showCreditModal, setShowCreditModal] = useState(false);
  const [amountInput, setAmountInput] = useState('200');

  const loadData = () => {
    setLoading(true);
    getCustomers({ search })
      .then((res) => {
        if (res.data.success) {
          setCustomers(res.data.customers);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [search]);

  const handleWalletSubmit = async (action) => {
    if (!selectedCustomer || !amountInput) return;
    try {
      const res = await updateCustomerWallet(selectedCustomer.id, {
        amount: parseFloat(amountInput),
        action,
      });
      if (res.data.success) {
        alert(res.data.message);
        setShowWalletModal(false);
        loadData();
      }
    } catch (e) {
      alert('Error updating wallet');
    }
  };

  const handleCreditSubmit = async (action) => {
    if (!selectedCustomer || !amountInput) return;
    try {
      const res = await updateCustomerCredit(selectedCustomer.id, {
        amount: parseFloat(amountInput),
        action,
      });
      if (res.data.success) {
        alert(res.data.message);
        setShowCreditModal(false);
        loadData();
      }
    } catch (e) {
      alert('Error updating customer credit');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-6 font-sans">
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              <Users className="w-6 h-6 text-[#2874f0]" />
              Customer Management & Loyalty Program
            </h1>
            <p className="text-xs text-gray-500">
              Customer profiles, loyalty reward balances, in-store wallet balance, and customer credit ledger (Khata / Udhar).
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by name, phone, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs focus:outline-none focus:border-blue-500 shadow-sm"
            />
          </div>
        </div>

        {/* Customer Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-extrabold text-sm text-gray-900">{c.name}</h3>
                    <p className="text-xs text-gray-500">{c.phone}</p>
                    <p className="text-[11px] text-gray-400 line-clamp-1">{c.email || 'No email'}</p>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${
                      c.membershipTier === 'Platinum'
                        ? 'bg-purple-100 text-purple-800'
                        : c.membershipTier === 'Gold'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {c.membershipTier} Member
                  </span>
                </div>

                <div className="mt-2 text-xs text-gray-500 line-clamp-2">
                  Address: {c.address || 'Hyderabad'}
                </div>

                {/* Loyalty & Wallet Balance Pills */}
                <div className="grid grid-cols-3 gap-2 mt-3 text-center text-xs">
                  <div className="bg-amber-50 p-2 rounded-lg border border-amber-200">
                    <span className="text-[10px] text-amber-800 font-semibold block">Loyalty Points</span>
                    <span className="font-black text-amber-900 text-sm">{c.loyaltyPoints}</span>
                  </div>
                  <div className="bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                    <span className="text-[10px] text-emerald-800 font-semibold block">Wallet Cash</span>
                    <span className="font-black text-emerald-900 text-sm">₹{c.walletBalance}</span>
                  </div>
                  <div className="bg-red-50 p-2 rounded-lg border border-red-200">
                    <span className="text-[10px] text-red-800 font-semibold block">Credit Udhar</span>
                    <span className="font-black text-red-900 text-sm">₹{c.creditBalance}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    setSelectedCustomer(c);
                    setShowWalletModal(true);
                  }}
                  className="flex-1 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs rounded-lg flex items-center justify-center gap-1"
                >
                  <Wallet className="w-3.5 h-3.5" />
                  <span>Wallet</span>
                </button>
                <button
                  onClick={() => {
                    setSelectedCustomer(c);
                    setShowCreditModal(true);
                  }}
                  className="flex-1 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs rounded-lg flex items-center justify-center gap-1"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Credit Khata</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Wallet Modal */}
      {showWalletModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full text-gray-900 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-extrabold text-base flex items-center gap-1.5">
                <Wallet className="w-5 h-5 text-emerald-600" />
                Customer Wallet Management
              </h3>
              <button onClick={() => setShowWalletModal(false)} className="text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-600">
              Customer: <strong>{selectedCustomer.name}</strong> • Current Balance: <strong className="text-emerald-700">₹{selectedCustomer.walletBalance}</strong>
            </p>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Amount (₹)</label>
              <input
                type="number"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full border-2 border-emerald-500 rounded-lg p-2 font-mono text-base font-bold focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => handleWalletSubmit('CREDIT')}
                className="py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700"
              >
                + Top-up Cash
              </button>
              <button
                onClick={() => handleWalletSubmit('DEBIT')}
                className="py-2 bg-gray-200 text-gray-800 rounded-lg text-xs font-bold hover:bg-gray-300"
              >
                - Deduct Money
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Credit Khata Modal */}
      {showCreditModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full text-gray-900 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-extrabold text-base flex items-center gap-1.5">
                <CreditCard className="w-5 h-5 text-red-600" />
                Customer Credit (Khata / Udhar)
              </h3>
              <button onClick={() => setShowCreditModal(false)} className="text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-600">
              Customer: <strong>{selectedCustomer.name}</strong> • Current Outstanding: <strong className="text-red-600">₹{selectedCustomer.creditBalance}</strong>
            </p>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Amount (₹)</label>
              <input
                type="number"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full border-2 border-red-500 rounded-lg p-2 font-mono text-base font-bold focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => handleCreditSubmit('BORROW')}
                className="py-2 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700"
              >
                Record Khata Credit
              </button>
              <button
                onClick={() => handleCreditSubmit('SETTLE')}
                className="py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700"
              >
                Settle Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
