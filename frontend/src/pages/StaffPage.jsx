import React, { useState, useEffect } from 'react';
import { Users, Plus, CheckCircle2, XCircle, Clock, Shield, Calendar, Phone, Mail, X } from 'lucide-react';
import { getStaff, createStaff, getAttendance, punchAttendance } from '../services/api';

export default function StaffPage() {
  const [employees, setEmployees] = useState([]);
  const [attendanceData, setAttendanceData] = useState(null);
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  // Add Employee Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    designation: 'Billing Operator',
    department: 'POS Billing & Cash Desk',
    phone: '',
    email: '',
    salary: '25000',
    shiftTiming: 'Morning (07:00 AM - 03:30 PM)',
    bankAccount: '••••••••4829',
    bankIfsc: 'SBIN0001234',
  });

  const staffRoles = [
    'Store Manager',
    'Billing Operator',
    'Cashier',
    'Sales Executive',
    'Stock Manager',
    'Inventory Assistant',
    'Purchase Executive',
    'Accountant',
    'Delivery Executive',
    'Packing Staff',
    'Customer Support',
    'Security Staff',
    'Cleaning Staff',
  ];

  const loadData = () => {
    setLoading(true);
    Promise.all([getStaff(), getAttendance()])
      .then(([staffRes, attRes]) => {
        if (staffRes.data.success) setEmployees(staffRes.data.employees);
        if (attRes.data.success) setAttendanceData(attRes.data);
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePunch = async (employeeId, status) => {
    try {
      const res = await punchAttendance({ employeeId, status });
      if (res.data.success) {
        alert(`Attendance updated to ${status}!`);
        loadData();
      }
    } catch (e) {
      alert('Error updating attendance');
    }
  };

  const handleCreateEmployee = async (e) => {
    e.preventDefault();
    try {
      const res = await createStaff(form);
      if (res.data.success) {
        alert('Employee registered successfully!');
        setShowAddModal(false);
        setForm({
          fullName: '',
          designation: 'Billing Operator',
          department: 'POS Billing & Cash Desk',
          phone: '',
          email: '',
          salary: '25000',
          shiftTiming: 'Morning (07:00 AM - 03:30 PM)',
          bankAccount: '••••••••4829',
          bankIfsc: 'SBIN0001234',
        });
        loadData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error registering staff');
    }
  };

  const filteredEmployees = employees.filter((emp) =>
    selectedRoleFilter === 'ALL' ? true : emp.designation === selectedRoleFilter
  );

  return (
    <div className="min-h-screen bg-gray-100 py-6 font-sans">
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              <Users className="w-6 h-6 text-[#2874f0]" />
              Staff & 13 Supermarket Roles Management
            </h1>
            <p className="text-xs text-gray-500">
              Employee roster, daily biometric attendance punch, salary disbursement & shift timing controls.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#2874f0] hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Employee</span>
          </button>
        </div>

        {/* Daily Attendance Summary Cards */}
        {attendanceData && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
              <span className="text-xs text-gray-500 font-semibold">Total Staff Roster</span>
              <div className="text-2xl font-black text-gray-900 font-mono">
                {attendanceData.totalStaff} staff
              </div>
              <span className="text-[10px] text-gray-400">All 13 supermarket job functions</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
              <span className="text-xs text-gray-500 font-semibold">Present Today</span>
              <div className="text-2xl font-black text-emerald-600 font-mono">
                {attendanceData.presentCount} on duty
              </div>
              <span className="text-[10px] text-emerald-600 font-medium">Checked-in on morning shifts</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
              <span className="text-xs text-gray-500 font-semibold">Absent / On Leave</span>
              <div className="text-2xl font-black text-red-600 font-mono">
                {attendanceData.absentCount}
              </div>
              <span className="text-[10px] text-gray-400">Weekly off or sanctioned leave</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
              <span className="text-xs text-gray-500 font-semibold">Monthly Payroll</span>
              <div className="text-2xl font-black text-[#2874f0] font-mono">
                ₹{employees.reduce((s, e) => s + Number(e.salary || 0), 0).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-gray-400">Base salary budget</span>
            </div>
          </div>
        )}

        {/* Roles Filter Strip */}
        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex items-center gap-1.5 overflow-x-auto scrollbar-none text-xs font-semibold">
          <button
            onClick={() => setSelectedRoleFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg shrink-0 transition ${
              selectedRoleFilter === 'ALL' ? 'bg-[#2874f0] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Roles ({employees.length})
          </button>
          {staffRoles.map((role) => {
            const count = employees.filter((e) => e.designation === role).length;
            return (
              <button
                key={role}
                onClick={() => setSelectedRoleFilter(role)}
                className={`px-3 py-1.5 rounded-lg shrink-0 transition ${
                  selectedRoleFilter === role
                    ? 'bg-[#2874f0] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {role} ({count})
              </button>
            );
          })}
        </div>

        {/* Staff Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider border-b">
                <tr>
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Designation</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Shift Timings</th>
                  <th className="py-3 px-4 text-right">Monthly Salary</th>
                  <th className="py-3 px-4">Bank IFSC</th>
                  <th className="py-3 px-4 text-center">Today's Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredEmployees.map((emp) => {
                  const todayAtt = emp.attendances && emp.attendances.length > 0 ? emp.attendances[0] : null;
                  const isPresent = todayAtt ? todayAtt.status === 'PRESENT' : true;

                  return (
                    <tr key={emp.id} className="hover:bg-blue-50/40 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-[#2874f0] font-black flex items-center justify-center shrink-0">
                            {emp.fullName.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900">{emp.fullName}</div>
                            <div className="text-[10px] text-gray-400 font-mono">{emp.employeeCode}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded text-[11px]">
                          {emp.designation}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-gray-600 font-medium">{emp.department}</td>

                      <td className="py-3 px-4 text-gray-700">
                        <div>{emp.phone}</div>
                        <div className="text-[10px] text-gray-400">{emp.email || 'N/A'}</div>
                      </td>

                      <td className="py-3 px-4 text-gray-600">
                        <div className="font-medium text-[11px]">{emp.shiftTiming}</div>
                      </td>

                      <td className="py-3 px-4 text-right font-black text-gray-900 font-mono">
                        ₹{Number(emp.salary).toLocaleString('en-IN')}
                      </td>

                      <td className="py-3 px-4 text-gray-600 font-mono text-[11px]">
                        <div>{emp.bankAccount}</div>
                        <div className="text-[10px] text-gray-400">{emp.bankIfsc}</div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handlePunch(emp.id, 'PRESENT')}
                            className={`px-2 py-0.5 rounded text-[10px] font-extrabold transition ${
                              isPresent
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'bg-gray-100 text-gray-600 hover:bg-emerald-100'
                            }`}
                          >
                            Present
                          </button>
                          <button
                            onClick={() => handlePunch(emp.id, 'ABSENT')}
                            className={`px-2 py-0.5 rounded text-[10px] font-extrabold transition ${
                              !isPresent
                                ? 'bg-red-600 text-white shadow-sm'
                                : 'bg-gray-100 text-gray-600 hover:bg-red-100'
                            }`}
                          >
                            Absent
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
      </div>

      {/* Add Employee Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateEmployee}
            className="bg-white rounded-xl shadow-2xl p-6 max-w-lg w-full text-gray-900 space-y-3"
          >
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-extrabold text-base">Register Supermarket Employee</h3>
              <button onClick={() => setShowAddModal(false)} type="button" className="text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-0.5">Full Name</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full border rounded-lg p-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">Designation</label>
                <select
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs"
                >
                  {staffRoles.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">Department</label>
                <input
                  type="text"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">Phone Number</label>
                <input
                  type="text"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">Email (Optional)</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">Monthly Salary (₹)</label>
                <input
                  type="number"
                  value={form.salary}
                  onChange={(e) => setForm({ ...form, salary: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-0.5">Shift Timing</label>
                <select
                  value={form.shiftTiming}
                  onChange={(e) => setForm({ ...form, shiftTiming: e.target.value })}
                  className="w-full border rounded-lg p-2 text-xs"
                >
                  <option value="Morning (07:00 AM - 03:30 PM)">Morning (07:00 AM - 03:30 PM)</option>
                  <option value="General (09:00 AM - 06:00 PM)">General (09:00 AM - 06:00 PM)</option>
                  <option value="Evening (02:30 PM - 11:00 PM)">Evening (02:30 PM - 11:00 PM)</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2 bg-gray-200 rounded-lg text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-[#2874f0] text-white rounded-lg text-xs font-bold"
              >
                Register Employee
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
