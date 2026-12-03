import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShoppingBag,
  Shield,
  User,
  Lock,
  Mail,
  Phone,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { register, forgotPassword, verifyOtp, resetPassword } from '../services/api';

export default function LoginPage() {
  const { loginUser, demoSwitchRole, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('login'); // 'login', 'register', 'forgot'

  // Login form
  const [loginCreds, setLoginCreds] = useState({ username: 'superadmin', password: 'password123' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Register form
  const [regForm, setRegForm] = useState({
    fullName: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    address: '',
    city: 'Hyderabad',
    pincode: '500072',
  });

  // Forgot password flow
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState(1); // 1: Email, 2: OTP, 3: Reset
  const [enteredOtp, setEnteredOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await loginUser(loginCreds);
    setLoading(false);
    if (res.success) {
      if (res.user.role === 'Customer') {
        navigate('/');
      } else if (res.user.role === 'Billing Staff' || res.user.role === 'Cashier') {
        navigate('/pos');
      } else {
        navigate('/admin');
      }
    } else {
      setError(res.message);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await register(regForm);
      if (res.data.success) {
        setSuccess('Registration successful! 100 Bonus Loyalty Points added.');
        setTimeout(() => {
          setActiveTab('login');
          setLoginCreds({ username: regForm.username, password: regForm.password });
          setSuccess('');
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotEmail = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await forgotPassword({ email: forgotEmail });
      if (res.data.success) {
        setGeneratedOtp(res.data.demoOtp);
        setForgotStep(2);
        setSuccess(`OTP generated and sent to email! (Demo OTP: ${res.data.demoOtp})`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Email not found');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await verifyOtp({ email: forgotEmail, otp: enteredOtp });
      if (res.data.success) {
        setForgotStep(3);
        setSuccess('OTP verified. Please enter your new password.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await resetPassword({ email: forgotEmail, otp: enteredOtp, newPassword });
      if (res.data.success) {
        alert('Password reset successfully! You can now log in.');
        setActiveTab('login');
        setForgotStep(1);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    }
  };

  const handleQuickDemo = async (roleName, targetPath) => {
    const res = await demoSwitchRole(roleName);
    if (res.success) {
      navigate(targetPath);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-950 py-12 px-4 font-sans flex flex-col justify-center items-center">
      <div className="max-w-md w-full space-y-6">
        {/* Brand Header */}
        <div className="text-center text-white space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-12 h-12 rounded-2xl bg-yellow-400 text-slate-950 flex items-center justify-center font-black shadow-lg">
              <ShoppingBag className="w-7 h-7" />
            </div>
          </Link>
          <h1 className="text-2xl font-black tracking-tight text-white">
            SRI LAKSHMI NARASIMHA <span className="text-yellow-400">MART</span>
          </h1>
          <p className="text-xs text-blue-200">
            Secure Authentication & Role-Based Supermarket Access
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
          {/* Tabs */}
          <div className="flex border-b border-gray-200 text-xs font-bold text-center bg-gray-50">
            <button
              onClick={() => {
                setActiveTab('login');
                setError('');
                setSuccess('');
              }}
              className={`flex-1 py-3 transition ${
                activeTab === 'login'
                  ? 'bg-white text-[#2874f0] border-b-2 border-[#2874f0]'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setActiveTab('register');
                setError('');
                setSuccess('');
              }}
              className={`flex-1 py-3 transition ${
                activeTab === 'register'
                  ? 'bg-white text-[#2874f0] border-b-2 border-[#2874f0]'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              Customer Sign Up
            </button>
            <button
              onClick={() => {
                setActiveTab('forgot');
                setError('');
                setSuccess('');
              }}
              className={`flex-1 py-3 transition ${
                activeTab === 'forgot'
                  ? 'bg-white text-[#2874f0] border-b-2 border-[#2874f0]'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              Forgot Password
            </button>
          </div>

          <div className="p-6">
            {error && (
              <div className="mb-4 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="mb-4 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* LOGIN FORM */}
            {activeTab === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">
                    Username or Email
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. superadmin, cashier, customer"
                      value={loginCreds.username}
                      onChange={(e) => setLoginCreds({ ...loginCreds, username: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 border rounded-xl text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      placeholder="Enter password"
                      value={loginCreds.password}
                      onChange={(e) => setLoginCreds({ ...loginCreds, password: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 border rounded-xl text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-400">Default: password123</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('forgot')}
                    className="text-blue-600 hover:underline font-semibold"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-[#2874f0] hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md transition"
                >
                  {loading ? 'Authenticating...' : 'Sign In'}
                </button>
              </form>
            )}

            {/* REGISTER FORM */}
            {activeTab === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-0.5">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. R. Ananth Reddy"
                    value={regForm.fullName}
                    onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                    className="w-full border rounded-lg p-2 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-bold text-gray-700 block mb-0.5">Username</label>
                    <input
                      type="text"
                      required
                      value={regForm.username}
                      onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                      className="w-full border rounded-lg p-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-700 block mb-0.5">Phone Number</label>
                    <input
                      type="text"
                      required
                      placeholder="9988776655"
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      className="w-full border rounded-lg p-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-bold text-gray-700 block mb-0.5">Email</label>
                    <input
                      type="email"
                      required
                      placeholder="user@gmail.com"
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      className="w-full border rounded-lg p-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-700 block mb-0.5">Password</label>
                    <input
                      type="password"
                      required
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                      className="w-full border rounded-lg p-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-0.5">Delivery Address</label>
                  <input
                    type="text"
                    required
                    placeholder="House/Plot No, Street, Landmark, Area"
                    value={regForm.address}
                    onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                    className="w-full border rounded-lg p-2 text-xs"
                  />
                </div>

                <div className="p-2 bg-emerald-50 rounded-lg text-emerald-800 text-[11px] font-semibold text-center border border-emerald-200">
                  🎁 Welcome Gift: Instant 100 Loyalty Points + ₹50 Wallet Money!
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md transition"
                >
                  {loading ? 'Creating Account...' : 'Complete Registration'}
                </button>
              </form>
            )}

            {/* FORGOT PASSWORD OTP FLOW */}
            {activeTab === 'forgot' && (
              <div className="space-y-4">
                {forgotStep === 1 && (
                  <form onSubmit={handleForgotEmail} className="space-y-3">
                    <p className="text-xs text-gray-500">
                      Enter your registered email address to receive a secure 6-digit verification OTP.
                    </p>
                    <div>
                      <label className="text-xs font-bold text-gray-700 block mb-1">Registered Email</label>
                      <input
                        type="email"
                        required
                        placeholder="customer@gmail.com"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full border rounded-xl p-2.5 text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2 bg-[#2874f0] text-white font-bold text-xs rounded-xl shadow"
                    >
                      Send 6-Digit OTP
                    </button>
                  </form>
                )}

                {forgotStep === 2 && (
                  <form onSubmit={handleVerifyOtp} className="space-y-3">
                    <p className="text-xs text-gray-500">
                      Enter the 6-digit OTP code sent to <strong>{forgotEmail}</strong>.
                    </p>
                    {generatedOtp && (
                      <div className="p-2 bg-yellow-50 rounded border border-yellow-200 text-xs font-mono font-bold text-center text-yellow-900">
                        Demo OTP: {generatedOtp}
                      </div>
                    )}
                    <div>
                      <input
                        type="text"
                        required
                        placeholder="Enter 6-Digit OTP"
                        value={enteredOtp}
                        onChange={(e) => setEnteredOtp(e.target.value)}
                        maxLength={6}
                        className="w-full border-2 border-emerald-500 rounded-xl p-2.5 text-center font-mono font-bold text-lg tracking-widest"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow"
                    >
                      Verify OTP
                    </button>
                  </form>
                )}

                {forgotStep === 3 && (
                  <form onSubmit={handleResetPassword} className="space-y-3">
                    <p className="text-xs text-gray-500">Set a new secure password for your account.</p>
                    <div>
                      <label className="text-xs font-bold text-gray-700 block mb-1">New Password</label>
                      <input
                        type="password"
                        required
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full border rounded-xl p-2.5 text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow"
                    >
                      Update Password & Sign In
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 1-Click Fast Persona Switcher for Instant Testing */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 text-white space-y-3">
          <div className="text-xs font-extrabold uppercase tracking-wider text-yellow-300 flex items-center gap-1.5">
            <Shield className="w-4 h-4" />
            1-Click Demo Evaluation Login
          </div>
          <p className="text-[11px] text-blue-200">
            Click any persona to log in instantly with real credentials and access their dedicated portal:
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { role: 'Super Admin', path: '/admin', color: 'bg-blue-600' },
              { role: 'Store Owner', path: '/admin', color: 'bg-indigo-600' },
              { role: 'Billing Staff', path: '/pos', color: 'bg-emerald-600' },
              { role: 'Inventory Manager', path: '/admin/inventory', color: 'bg-amber-600' },
              { role: 'Delivery Staff', path: '/admin/orders', color: 'bg-teal-600' },
              { role: 'Customer', path: '/', color: 'bg-purple-600' },
            ].map((p) => (
              <button
                key={p.role}
                onClick={() => handleQuickDemo(p.role, p.path)}
                className={`p-2 rounded-lg ${p.color} hover:brightness-110 font-bold text-xs shadow transition text-center truncate`}
              >
                {p.role}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
