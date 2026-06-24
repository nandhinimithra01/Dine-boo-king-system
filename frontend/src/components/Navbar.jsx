import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import { Compass, Calendar, LogOut, Shield, User } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 glass-panel border-b border-slate-800 px-6 py-4 flex justify-between items-center shadow-lg">
      <Link to="/" className="flex items-center gap-2">
        <span className="text-xl font-extrabold tracking-widest bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-500 bg-clip-text text-transparent gold-glow">
          DINE ROYALE
        </span>
      </Link>

      <div className="flex items-center gap-6">
        <Link to="/" className="flex items-center gap-1.5 text-slate-300 hover:text-amber-400 transition-colors">
          <Compass size={18} />
          <span>Explore</span>
        </Link>
        <Link to="/search" className="text-slate-300 hover:text-amber-400 transition-colors">
          Search
        </Link>

        {user ? (
          <>
            <Link to="/dashboard" className="flex items-center gap-1.5 text-slate-300 hover:text-amber-400 transition-colors">
              <Calendar size={18} />
              <span>Reservations</span>
            </Link>

            {(user.role === 'admin' || user.role === 'staff') && (
              <Link to="/admin" className="flex items-center gap-1.5 text-amber-400 hover:text-amber-300 transition-colors">
                <Shield size={18} />
                <span>Admin Dashboard</span>
              </Link>
            )}

            <div className="h-4 w-px bg-slate-800"></div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-300 flex items-center gap-1 bg-slate-800/60 px-3 py-1.5 rounded-full border border-slate-700">
                <User size={14} className="text-amber-400" />
                {user.name}
              </span>
              <button 
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-400 transition-colors hover:bg-slate-800/50 rounded-lg"
                title="Sign Out"
              >
                <LogOut size={18} />
              </button>
            </div>
          </>
        ) : (
          <Link 
            to="/login"
            className="px-5 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-slate-900 font-bold transition-all box-gold-glow hover:scale-105"
          >
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
