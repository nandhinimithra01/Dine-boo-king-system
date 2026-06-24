import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getReservations, cancelReservation, updateLocalReservationStatus } from '../redux/slices/reservationSlice';
import { getWaitlists, cancelWaitlist, promoteWaitlistLocal } from '../redux/slices/waitlistSlice';
import { useSocket } from '../context/SocketContext';
import { Calendar, Clock, MapPin, XCircle, AlertCircle, RefreshCw, Bookmark } from 'lucide-react';

const Dashboard = () => {
  const dispatch = useDispatch();
  const socket = useSocket();

  const { reservations, isLoading: isResLoading } = useSelector((state) => state.reservations);
  const { waitlistEntries, isLoading: isWaitLoading } = useSelector((state) => state.waitlist);
  const { user } = useSelector((state) => state.auth);

  const fetchData = () => {
    dispatch(getReservations());
    dispatch(getWaitlists());
  };

  useEffect(() => {
    fetchData();
  }, [dispatch]);

  // Real-Time Socket promotion listeners
  useEffect(() => {
    if (!socket || !user) return;

    socket.on('waitlistPromoted', (data) => {
      // If the promoted waitlist entry belongs to this user
      if (data.userId === user._id) {
        alert(`Good news! You've been promoted from the waitlist for restaurant on ${data.date} at ${data.slot}!`);
        // Refresh local listings
        fetchData();
      }
    });

    socket.on('reservationStatusChanged', (data) => {
      // Dispatch locally to update list status in real time
      dispatch(updateLocalReservationStatus({ 
        reservationId: data.reservationId, 
        status: data.status 
      }));
    });

    return () => {
      socket.off('waitlistPromoted');
      socket.off('reservationStatusChanged');
    };
  }, [socket, user]);

  const handleCancelBooking = async (id) => {
    if (window.confirm('Are you sure you want to cancel this reservation? Refund of deposit will be initiated.')) {
      try {
        await dispatch(cancelReservation(id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleCancelWaitlist = async (id) => {
    if (window.confirm('Are you sure you want to leave the waitlist queue?')) {
      try {
        await dispatch(cancelWaitlist(id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-10 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100">Your Portal</h1>
          <p className="text-slate-400 text-sm mt-1">Manage reservations, deposits, and active waitlist queues</p>
        </div>
        <button
          onClick={fetchData}
          className="p-2.5 rounded-lg border border-slate-800 text-slate-400 hover:text-amber-400 hover:bg-slate-800/40 transition-all"
          title="Refresh Data"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Reservations (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold text-slate-200 flex items-center gap-2">
            <Bookmark className="text-amber-400" size={20} />
            Active Reservations
          </h2>

          {isResLoading ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div key={n} className="h-32 bg-slate-900/40 border border-slate-800 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : reservations.length === 0 ? (
            <div className="glass-panel p-10 rounded-2xl border border-slate-800 text-center text-slate-500">
              No active reservations found. Select a restaurant to book.
            </div>
          ) : (
            <div className="space-y-4">
              {reservations.map((resv) => (
                <div
                  key={resv._id}
                  className="p-6 rounded-xl glass-panel border border-slate-800 flex flex-col md:flex-row justify-between md:items-center gap-4 transition-all hover:border-slate-700"
                >
                  <div className="space-y-2">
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

                    <h3 className="text-lg font-bold text-slate-200 mt-1">
                      {resv.restaurant?.name || 'Restaurant Royale'}
                    </h3>

                    <div className="flex flex-wrap gap-4 text-xs font-light text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} className="text-slate-500" />
                        {resv.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} className="text-slate-500" />
                        {resv.slot}
                      </span>
                      <span className="text-amber-400 font-medium">
                        Table {resv.table?.tableNumber || 'N/A'} ({resv.guestCount} guests)
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-light pt-1">
                      <MapPin size={12} />
                      <span>{resv.restaurant?.address}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end justify-between gap-4">
                    <div className="text-right">
                      <span className="block text-[10px] text-slate-500 font-medium">DEPOSIT PAID</span>
                      <span className="text-amber-400 font-extrabold text-sm">₹500.00</span>
                      {resv.paymentStatus === 'refunded' && (
                        <span className="block text-[9px] text-rose-400 font-semibold">(Refunded)</span>
                      )}
                    </div>

                    {(resv.status === 'confirmed' || resv.status === 'pending') && (
                      <button
                        onClick={() => handleCancelBooking(resv._id)}
                        className="px-4 py-2 rounded-lg bg-rose-950/20 border border-rose-900/50 hover:bg-rose-950/40 text-rose-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
                      >
                        <XCircle size={14} />
                        Cancel Reservation
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Waitlist Position Panel (1 col) */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-200 flex items-center gap-2">
            <AlertCircle className="text-amber-400" size={20} />
            Queue Standby
          </h2>

          {isWaitLoading ? (
            <div className="h-32 bg-slate-900/40 border border-slate-800 rounded-xl animate-pulse"></div>
          ) : waitlistEntries.length === 0 ? (
            <div className="glass-panel p-8 rounded-2xl border border-slate-800 text-center text-slate-500 text-sm">
              Not currently queued on any restaurant waitlist.
            </div>
          ) : (
            <div className="space-y-4">
              {waitlistEntries.map((wait) => (
                <div
                  key={wait._id}
                  className="p-5 rounded-xl glass-panel border border-slate-800 space-y-4 transition-all hover:border-slate-700"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-slate-200 text-sm">{wait.restaurant?.name}</h3>
                      <span className="text-[10px] text-amber-400 font-semibold">{wait.slot} - {wait.date}</span>
                    </div>
                    
                    <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-center min-w-[50px] shadow-sm">
                      <span className="block text-[8px] text-slate-400 uppercase font-bold tracking-tight">Queue</span>
                      <span className="text-amber-400 font-black text-lg">#{wait.queuePosition}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed font-light">
                    *Queue positions update automatically when front-line table reservations are cancelled.
                  </p>

                  <button
                    onClick={() => handleCancelWaitlist(wait._id)}
                    className="w-full py-2 bg-rose-950/20 border border-rose-900/50 hover:bg-rose-950/40 text-rose-300 rounded-lg text-xs font-bold flex justify-center items-center gap-1.5 transition-colors"
                  >
                    <XCircle size={14} />
                    Leave Queue
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
