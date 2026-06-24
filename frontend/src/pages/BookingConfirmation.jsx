import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Sparkles, Calendar, Clock, Users, ArrowRight, Printer, AlertTriangle } from 'lucide-react';

const BookingConfirmation = () => {
  const location = useLocation();
  const booking = location.state?.booking;

  const handlePrint = () => {
    window.print();
  };

  if (!booking) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <AlertTriangle size={40} className="text-amber-400 mx-auto" />
        <h2 className="text-xl font-bold text-slate-200">No booking state found</h2>
        <p className="text-slate-400 text-sm">Please book a table from the details page.</p>
        <Link to="/" className="inline-block px-5 py-2.5 bg-slate-900 border border-slate-800 text-amber-400 hover:border-amber-400 text-sm font-semibold rounded-lg">
          Go Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12 space-y-8 print:p-0 print:my-0">
      <div className="text-center space-y-3 print:hidden">
        <div className="inline-flex p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full animate-bounce">
          <Sparkles size={24} />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-100">Reservation Confirmed</h1>
        <p className="text-slate-400 text-sm font-light">Your table booking has been locked. Here is your luxury dining pass:</p>
      </div>

      {/* Printable Pass Ticket */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 shadow-xl overflow-hidden print:border-slate-300 print:text-slate-900">
        <div className="bg-gradient-to-r from-amber-500 to-yellow-600 px-8 py-5 flex justify-between items-center text-slate-900 print:from-slate-200 print:to-slate-200">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest opacity-80">Dining Pass</span>
            <h2 className="text-lg font-black tracking-tight">{booking.restaurant?.name || 'Restaurant Royale'}</h2>
          </div>
          <span className="font-mono text-xs font-bold opacity-80">REF: {booking.paymentId}</span>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-6 text-sm">
            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-medium">TABLE ALLOCATION</span>
              <p className="text-slate-200 font-extrabold text-lg flex items-center gap-1.5 print:text-slate-900">
                Table {booking.table?.tableNumber || 'N/A'}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-medium">GUEST COUNT</span>
              <p className="text-slate-200 font-extrabold text-lg flex items-center gap-1.5 print:text-slate-900">
                <Users size={16} className="text-slate-400" />
                {booking.guestCount} Guests
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-medium">DATE</span>
              <p className="text-slate-200 font-extrabold text-lg flex items-center gap-1.5 print:text-slate-900">
                <Calendar size={16} className="text-slate-400" />
                {booking.date}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-medium">TIME SLOT</span>
              <p className="text-slate-200 font-extrabold text-lg flex items-center gap-1.5 print:text-slate-900">
                <Clock size={16} className="text-slate-400" />
                {booking.slot}
              </p>
            </div>
          </div>

          <div className="h-px bg-slate-800 print:bg-slate-300"></div>

          <div className="flex flex-col items-center space-y-4">
            {/* Mock Barcode */}
            <div className="flex flex-col items-center space-y-2">
              <div className="flex gap-0.5 items-end h-12 w-64 bg-transparent border-slate-700">
                {Array.from({ length: 48 }).map((_, i) => (
                  <div
                    key={i}
                    style={{ width: `${(i % 3 === 0 ? 3 : i % 2 === 0 ? 1.5 : 2)}px` }}
                    className="h-full bg-slate-400 print:bg-slate-800"
                  ></div>
                ))}
              </div>
              <span className="font-mono text-[10px] text-slate-500 tracking-[0.4em] uppercase">
                {booking._id?.substring(0, 18) || 'DINE_BOOKING'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Button Controls */}
      <div className="flex gap-4 justify-center print:hidden">
        <button
          onClick={handlePrint}
          className="px-6 py-3 rounded-lg border border-slate-800 hover:border-slate-700 text-slate-300 text-sm font-semibold flex items-center gap-2 bg-slate-900/60 transition-colors"
        >
          <Printer size={16} />
          Print Pass
        </button>
        <Link
          to="/dashboard"
          className="px-6 py-3 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-slate-900 font-bold transition-all box-gold-glow flex items-center gap-1.5 hover:scale-105"
        >
          Manage Bookings
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
};

export default BookingConfirmation;
