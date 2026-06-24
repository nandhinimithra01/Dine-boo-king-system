import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { Shield, Sparkles, TrendingUp, Users, DollarSign, Calendar, BarChart3, AlertCircle, Check, Trash2, ArrowUpRight } from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const socket = useSocket();

  // Redirect if not staff/admin
  useEffect(() => {
    if (!user || (user.role !== 'admin' && user.role !== 'staff')) {
      navigate('/');
    }
  }, [user, navigate]);

  const [metrics, setMetrics] = useState({
    totalReservations: 0,
    pendingReservations: 0,
    checkedInReservations: 0,
    waitlistCount: 0,
    totalRevenue: 0,
    occupancyRate: 0
  });

  const [reservations, setReservations] = useState([]);
  const [waitlist, setWaitlist] = useState([]);
  const [analytics, setAnalytics] = useState({ peakHours: [], cuisineRevenue: [] });
  const [activeTab, setActiveTab] = useState('reservations'); // 'reservations', 'waitlist', 'analytics'
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    if (!user) return;
    try {
      const token = user.token;
      
      // Fetch Metrics & Lists
      const res1 = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/metrics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data1 = await res1.json();
      if (res1.ok) {
        setMetrics(data1.metrics);
        setReservations(data1.liveReservations);
        setWaitlist(data1.liveWaitlist);
      }

      // Fetch Analytics
      const res2 = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/analytics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data2 = await res2.json();
      if (res2.ok) {
        setAnalytics(data2);
      }
      
      setIsLoading(false);
    } catch (err) {
      console.error(err);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  // Listen for socket events to update counts/lists dynamically
  useEffect(() => {
    if (!socket) return;

    socket.on('tableBooked', () => fetchDashboardData());
    socket.on('tableReleased', () => fetchDashboardData());
    socket.on('waitlistUpdated', () => fetchDashboardData());
    socket.on('waitlistPromoted', () => fetchDashboardData());

    return () => {
      socket.off('tableBooked');
      socket.off('tableReleased');
      socket.off('waitlistUpdated');
      socket.off('waitlistPromoted');
    };
  }, [socket]);

  const handleStatusChange = async (id, status) => {
    try {
      const token = user.token;
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/reservations/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        fetchDashboardData();
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Status update failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-20 text-center text-slate-400">
        Loading management system...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-10 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
            <Shield size={16} />
            <span>Management Console</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-100 mt-1">Reception Board</h1>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="p-6 rounded-xl glass-card border border-slate-800 flex justify-between items-center">
          <div>
            <span className="text-xs text-slate-500 font-medium">TOTAL RESERVED</span>
            <p className="text-2xl font-black text-slate-200 mt-1">{metrics.totalReservations}</p>
          </div>
          <Calendar className="text-amber-500" size={24} />
        </div>

        <div className="p-6 rounded-xl glass-card border border-slate-800 flex justify-between items-center">
          <div>
            <span className="text-xs text-slate-500 font-medium">OCCUPANCY RATE</span>
            <p className="text-2xl font-black text-slate-200 mt-1">{metrics.occupancyRate}%</p>
          </div>
          <TrendingUp className="text-amber-500" size={24} />
        </div>

        <div className="p-6 rounded-xl glass-card border border-slate-800 flex justify-between items-center">
          <div>
            <span className="text-xs text-slate-500 font-medium">WAITLIST QUEUE</span>
            <p className="text-2xl font-black text-slate-200 mt-1">{metrics.waitlistCount}</p>
          </div>
          <Users className="text-amber-500" size={24} />
        </div>

        <div className="p-6 rounded-xl glass-card border border-slate-800 flex justify-between items-center">
          <div>
            <span className="text-xs text-slate-500 font-medium">TOTAL REVENUE</span>
            <p className="text-2xl font-black text-amber-400 mt-1">₹{metrics.totalRevenue}</p>
          </div>
          <DollarSign className="text-amber-500" size={24} />
        </div>
      </div>

      {/* Tab Selectors */}
      <div className="flex border-b border-slate-800/80">
        <button
          onClick={() => setActiveTab('reservations')}
          className={`pb-4 px-6 text-sm font-semibold tracking-wider transition-all ${
            activeTab === 'reservations'
              ? 'border-b-2 border-amber-500 text-amber-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Bookings ({reservations.length})
        </button>
        <button
          onClick={() => setActiveTab('waitlist')}
          className={`pb-4 px-6 text-sm font-semibold tracking-wider transition-all ${
            activeTab === 'waitlist'
              ? 'border-b-2 border-amber-500 text-amber-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Waitlist Queue ({waitlist.length})
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`pb-4 px-6 text-sm font-semibold tracking-wider transition-all ${
            activeTab === 'analytics'
              ? 'border-b-2 border-amber-500 text-amber-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Analytics Charts
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === 'reservations' && (
        <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/80 border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                <tr>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Venue</th>
                  <th className="px-6 py-4">Slot Details</th>
                  <th className="px-6 py-4">Seat Allocation</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {reservations.map((resv) => (
                  <tr key={resv._id} className="hover:bg-slate-900/25 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-200">{resv.user?.name}</div>
                      <div className="text-[11px] text-slate-500">{resv.user?.phone || 'No Phone'}</div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-200">
                      {resv.restaurant?.name || 'Restaurant Royale'}
                    </td>
                    <td className="px-6 py-4">
                      <div>{resv.date}</div>
                      <div className="text-xs text-amber-400/80 font-mono mt-0.5">{resv.slot}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-slate-300">Table {resv.table?.tableNumber || 'N/A'}</span>
                      <span className="text-[11px] text-slate-500 block">({resv.guestCount} guests max)</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] uppercase font-extrabold px-2.5 py-1 rounded-full border ${
                        resv.status === 'confirmed'
                          ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                          : resv.status === 'checked-in'
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          : resv.status === 'completed'
                          ? 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                          : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                      }`}>
                        {resv.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {resv.status === 'confirmed' && (
                        <button
                          onClick={() => handleStatusChange(resv._id, 'checked-in')}
                          className="p-1.5 rounded bg-emerald-950/20 border border-emerald-900/60 hover:bg-emerald-950/40 text-emerald-300"
                          title="Check In Guest"
                        >
                          <Check size={14} />
                        </button>
                      )}
                      {resv.status === 'checked-in' && (
                        <button
                          onClick={() => handleStatusChange(resv._id, 'completed')}
                          className="p-1.5 rounded bg-blue-950/20 border border-blue-900/60 hover:bg-blue-950/40 text-blue-300"
                          title="Checkout/Complete Booking"
                        >
                          Checkout
                        </button>
                      )}
                      {(resv.status === 'confirmed' || resv.status === 'checked-in') && (
                        <button
                          onClick={() => handleStatusChange(resv._id, 'cancelled')}
                          className="p-1.5 rounded bg-rose-950/20 border border-rose-900/60 hover:bg-rose-950/40 text-rose-300"
                          title="Cancel/Release Booking"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'waitlist' && (
        <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/80 border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                <tr>
                  <th className="px-6 py-4">Position</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Restaurant</th>
                  <th className="px-6 py-4">Date / Slot</th>
                  <th className="px-6 py-4">Guest Size</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {waitlist.map((wait) => (
                  <tr key={wait._id} className="hover:bg-slate-900/25 transition-colors">
                    <td className="px-6 py-4 font-black text-amber-400 text-lg">
                      #{wait.queuePosition}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-200">{wait.user?.name}</div>
                      <div className="text-[11px] text-slate-500">{wait.user?.phone}</div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-200">
                      {wait.restaurant?.name}
                    </td>
                    <td className="px-6 py-4 text-xs font-light">
                      <div>{wait.date}</div>
                      <div className="text-amber-400 font-mono mt-0.5">{wait.slot}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-300 font-semibold">
                      {wait.guestCount} Guests
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 text-[10px] uppercase font-extrabold rounded-full bg-slate-800 border border-slate-700 text-slate-400">
                        {wait.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Peak Booking Hours */}
          <div className="p-6 rounded-2xl glass-panel border border-slate-800/80 space-y-6">
            <h3 className="text-lg font-bold text-slate-200 flex items-center gap-1.5">
              <BarChart3 size={18} className="text-amber-400" />
              Peak Booking Slots
            </h3>
            
            <div className="space-y-4 pt-4">
              {analytics.peakHours.map((pk, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">{pk.slot}</span>
                    <span className="text-amber-400">{pk.bookings} bookings</span>
                  </div>
                  <div className="h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div 
                      className="h-full bg-gradient-to-r from-amber-500 to-yellow-600 rounded-full"
                      style={{ width: `${Math.min(100, (pk.bookings / (metrics.totalReservations || 1)) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
              {analytics.peakHours.length === 0 && (
                <div className="text-center text-slate-500 text-sm py-10">
                  No active slot reservations.
                </div>
              )}
            </div>
          </div>

          {/* Cuisine Revenue Distribution */}
          <div className="p-6 rounded-2xl glass-panel border border-slate-800/80 space-y-6">
            <h3 className="text-lg font-bold text-slate-200 flex items-center gap-1.5">
              <TrendingUp size={18} className="text-amber-400" />
              Cuisine Revenue Share
            </h3>

            <div className="space-y-4 pt-4">
              {analytics.cuisineRevenue.map((cs, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">{cs.cuisine}</span>
                    <span className="text-amber-400">₹{cs.revenue}</span>
                  </div>
                  <div className="h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full"
                      style={{ width: `${Math.min(100, (cs.revenue / (metrics.totalRevenue || 1)) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
              {analytics.cuisineRevenue.length === 0 && (
                <div className="text-center text-slate-500 text-sm py-10">
                  No registered revenue records yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
