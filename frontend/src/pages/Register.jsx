import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { register, reset } from '../redux/slices/authSlice';
import { User, Mail, KeyRound, Phone, Shield, ShieldCheck, AlertTriangle } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'customer',
  });
  
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, isLoading, isError, isSuccess, message } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (user) {
      navigate('/');
    }
    dispatch(reset());
  }, [user, isSuccess, navigate, dispatch]);

  const onChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setOtpError('');
    setShowOtpScreen(true); // Trigger OTP Verification state
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otpCode !== '123456') {
      setOtpError('Invalid OTP code. Use standard mock code: 123456');
      return;
    }
    dispatch(register({ ...formData, otp: otpCode }));
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md p-8 rounded-2xl glass-panel box-gold-glow border border-slate-800">
        {!showOtpScreen ? (
          <>
            <div className="text-center mb-8">
              <h2 className="text-3xl font-extrabold bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-500 bg-clip-text text-transparent mb-2">
                Create Account
              </h2>
              <p className="text-slate-400 text-sm">Join Dine Royale luxury reservations</p>
            </div>

            {isError && (
              <div className="mb-6 p-4 bg-rose-950/40 border border-rose-800 text-rose-300 rounded-lg flex items-center gap-2 text-sm">
                <AlertTriangle size={18} className="flex-shrink-0" />
                <span>{message || 'Registration failed'}</span>
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-300 text-sm font-semibold mb-1">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <User size={18} />
                  </span>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={onChange}
                    className="w-full bg-slate-900/60 border border-slate-800 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 rounded-lg py-2 pl-10 pr-4 text-slate-200 placeholder-slate-500 transition-all outline-none"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-semibold mb-1">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <Mail size={18} />
                  </span>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={onChange}
                    className="w-full bg-slate-900/60 border border-slate-800 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 rounded-lg py-2 pl-10 pr-4 text-slate-200 placeholder-slate-500 transition-all outline-none"
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-semibold mb-1">Phone Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <Phone size={18} />
                  </span>
                  <input
                    type="text"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={onChange}
                    className="w-full bg-slate-900/60 border border-slate-800 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 rounded-lg py-2 pl-10 pr-4 text-slate-200 placeholder-slate-500 transition-all outline-none"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-semibold mb-1">Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <KeyRound size={18} />
                  </span>
                  <input
                    type="password"
                    name="password"
                    required
                    value={formData.password}
                    onChange={onChange}
                    className="w-full bg-slate-900/60 border border-slate-800 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 rounded-lg py-2 pl-10 pr-4 text-slate-200 placeholder-slate-500 transition-all outline-none"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-semibold mb-1">Account Role</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <Shield size={18} />
                  </span>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={onChange}
                    className="w-full bg-slate-900/60 border border-slate-800 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 rounded-lg py-2 pl-10 pr-4 text-slate-200 outline-none transition-all appearance-none cursor-pointer"
                  >
                    <option value="customer" className="bg-slate-950 text-slate-200">Customer Mode</option>
                    <option value="staff" className="bg-slate-950 text-slate-200">Staff Mode</option>
                    <option value="admin" className="bg-slate-950 text-slate-200">Admin Mode</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-4 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-slate-900 font-bold transition-all box-gold-glow flex justify-center items-center"
              >
                Register
              </button>
            </form>

            <p className="mt-6 text-center text-slate-400 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-amber-400 hover:text-amber-300 font-semibold underline">
                Sign In
              </Link>
            </p>
          </>
        ) : (
          <>
            <div className="text-center mb-8">
              <ShieldCheck size={48} className="mx-auto text-amber-400 mb-4 animate-pulse" />
              <h2 className="text-2xl font-bold text-slate-200 mb-2">Verify Mobile</h2>
              <p className="text-slate-400 text-sm">
                We've simulated an OTP code to your phone number <span className="text-slate-200 font-medium">{formData.phone}</span>.
              </p>
              <div className="mt-3 inline-block bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded text-amber-300 font-mono text-xs">
                Mock Code: 123456
              </div>
            </div>

            {otpError && (
              <div className="mb-6 p-4 bg-rose-950/40 border border-rose-800 text-rose-300 rounded-lg flex items-center gap-2 text-sm">
                <AlertTriangle size={18} className="flex-shrink-0" />
                <span>{otpError}</span>
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div>
                <label className="block text-slate-300 text-sm font-semibold mb-2 text-center">
                  Enter 6-Digit OTP
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full tracking-[1.5em] text-center bg-slate-900/60 border border-slate-800 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 rounded-lg py-3 text-slate-200 placeholder-slate-500 font-mono text-xl outline-none"
                  placeholder="000000"
                />
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setShowOtpScreen(false)}
                  className="w-1/2 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-1/2 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-slate-900 font-bold transition-all box-gold-glow flex justify-center items-center"
                >
                  {isLoading ? 'Verifying...' : 'Verify & Setup'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default Register;
