import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getRestaurantDetails } from '../redux/slices/restaurantSlice';
import { createReservation } from '../redux/slices/reservationSlice';
import { joinWaitlist } from '../redux/slices/waitlistSlice';
import { useSocket } from '../context/SocketContext';
import confetti from 'canvas-confetti';
import { Star, MapPin, Calendar, Clock, AlertCircle, CreditCard, CheckCircle, Info } from 'lucide-react';

const RestaurantDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const socket = useSocket();

  const { currentRestaurant, currentTables, isLoading, isError } = useSelector((state) => state.restaurants);
  const { user } = useSelector((state) => state.auth);

  // Booking Flow States
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [selectedTable, setSelectedTable] = useState(null);
  const [occupiedTables, setOccupiedTables] = useState([]);
  const [guestCount, setGuestCount] = useState(2);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Fetch initial details
  useEffect(() => {
    dispatch(getRestaurantDetails(id));
  }, [dispatch, id]);

  // Set default date to today
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setSelectedDate(today);
  }, []);

  // Fetch occupied tables when date/slot changes
  useEffect(() => {
    if (id && selectedDate && selectedSlot) {
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reservations/restaurant/${id}/occupied?date=${selectedDate}&slot=${selectedSlot}`)
        .then((res) => res.json())
        .then((data) => {
          setOccupiedTables(data);
          setSelectedTable(null); // Reset selection when slot changes
        })
        .catch((err) => console.error(err));
    }
  }, [id, selectedDate, selectedSlot]);

  // Real-Time Socket.io Updates
  useEffect(() => {
    if (!socket || !id) return;

    // Join room for this restaurant
    socket.emit('joinRestaurant', { restaurantId: id });

    // Listen to real-time table booking
    socket.on('tableBooked', (data) => {
      if (data.restaurantId === id && data.date === selectedDate && data.slot === selectedSlot) {
        setOccupiedTables((prev) => {
          if (!prev.includes(data.tableId)) {
            return [...prev, data.tableId];
          }
          return prev;
        });
        // Deselect table if it was booked by someone else
        if (selectedTable && selectedTable._id === data.tableId) {
          setSelectedTable(null);
        }
      }
    });

    // Listen to real-time table release
    socket.on('tableReleased', (data) => {
      if (data.restaurantId === id && data.date === selectedDate && data.slot === selectedSlot) {
        setOccupiedTables((prev) => prev.filter((tid) => tid !== data.tableId));
      }
    });

    // Cleanup
    return () => {
      socket.emit('leaveRestaurant', { restaurantId: id });
      socket.off('tableBooked');
      socket.off('tableReleased');
    };
  }, [socket, id, selectedDate, selectedSlot, selectedTable]);

  if (isLoading || !currentRestaurant) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-20 text-center text-slate-400">
        Loading restaurant details...
      </div>
    );
  }

  const isSlotFullyBooked = currentTables.length > 0 && occupiedTables.length === currentTables.length;

  const handleTableSelect = (table) => {
    if (occupiedTables.includes(table._id)) return;
    setSelectedTable(table);
    setGuestCount(Math.min(2, table.capacity)); // Default guest count
  };

  const handleJoinWaitlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const waitlistData = {
      restaurant: id,
      date: selectedDate,
      slot: selectedSlot,
      guestCount: 2
    };
    try {
      const resultAction = await dispatch(joinWaitlist(waitlistData));
      if (joinWaitlist.fulfilled.match(resultAction)) {
        confetti({ particleCount: 60, spread: 40 });
        alert('Joined waitlist successfully! You will be notified in real-time if a table opens up.');
        navigate('/dashboard');
      } else {
        alert(resultAction.payload || 'Failed to join waitlist');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (guestCount > selectedTable.capacity) {
      alert(`Guest count exceeds table capacity of ${selectedTable.capacity} guests.`);
      return;
    }
    setShowPaymentModal(true);
  };

  const handleCompleteMockPayment = async () => {
    setIsProcessingPayment(true);
    // Simulate payment transaction
    setTimeout(async () => {
      const bookingData = {
        restaurant: id,
        table: selectedTable._id,
        date: selectedDate,
        slot: selectedSlot,
        guestCount: parseInt(guestCount),
        paymentId: `MOCK_PAY_${Math.floor(100000 + Math.random() * 900000)}`
      };

      try {
        const resultAction = await dispatch(createReservation(bookingData));
        setIsProcessingPayment(false);
        setShowPaymentModal(false);

        if (createReservation.fulfilled.match(resultAction)) {
          // Burst confetti!
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 }
          });
          navigate('/booking-confirmation', { state: { booking: resultAction.payload } });
        } else {
          alert(resultAction.payload || 'Booking failed');
        }
      } catch (err) {
        setIsProcessingPayment(false);
        console.error(err);
      }
    }, 1500);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-12 pb-24">
      {/* Restaurant Title & Info */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="w-full lg:w-1/2 h-72 rounded-2xl overflow-hidden bg-slate-900 border border-slate-800">
          <img src={currentRestaurant.image} alt={currentRestaurant.name} className="w-full h-full object-cover" />
        </div>
        
        <div className="w-full lg:w-1/2 space-y-4">
          <span className="px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold uppercase tracking-wider">
            {currentRestaurant.cuisine}
          </span>
          <h1 className="text-4xl font-extrabold text-slate-100">{currentRestaurant.name}</h1>
          <div className="flex items-center gap-1.5 text-amber-400 text-sm font-semibold">
            <Star size={16} fill="currentColor" />
            <span>{currentRestaurant.rating.toFixed(1)} Rating</span>
            <span className="text-slate-500 mx-2">|</span>
            <span className="text-slate-400 font-normal">Pricing: {currentRestaurant.priceRange}</span>
          </div>
          <p className="text-slate-400 font-light text-sm leading-relaxed">{currentRestaurant.description}</p>
          <div className="pt-2 border-t border-slate-800 flex items-center gap-1.5 text-slate-400 text-xs font-light">
            <MapPin size={14} className="text-slate-500" />
            <span>{currentRestaurant.address}</span>
          </div>
        </div>
      </div>

      {/* Date & Time Slot Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <div>
          <label className="text-slate-300 text-sm font-semibold mb-2 flex items-center gap-1.5">
            <Calendar size={16} className="text-amber-400" />
            Select Date
          </label>
          <input
            type="date"
            value={selectedDate}
            min={new Date().toISOString().split('T')[0]}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg py-2.5 px-4 text-slate-200 outline-none transition-all"
          />
        </div>
        <div>
          <label className="text-slate-300 text-sm font-semibold mb-2 flex items-center gap-1.5">
            <Clock size={16} className="text-amber-400" />
            Select Time Slot
          </label>
          <div className="flex flex-wrap gap-2">
            {currentRestaurant.slots.map((slot) => (
              <button
                key={slot}
                onClick={() => setSelectedSlot(slot)}
                className={`px-4 py-2.5 rounded-lg text-xs font-semibold border transition-all ${
                  selectedSlot === slot
                    ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-md'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Table Selection Map / Waitlist Panel */}
      {selectedDate && selectedSlot ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Table Map Grid */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-200">Interactive Seating Layout</h2>
              <div className="flex gap-4 text-xs">
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-3 h-3 rounded-full bg-slate-800 border border-slate-700"></span> Available
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-3 h-3 rounded-full bg-red-950/70 border border-red-800"></span> Occupied
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-3 h-3 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(191,160,37,0.5)] border border-amber-400"></span> Selected
                </span>
              </div>
            </div>

            {isSlotFullyBooked ? (
              <div className="relative w-full aspect-square md:aspect-[4/3] bg-slate-950/80 rounded-2xl border border-slate-800 flex flex-col justify-center items-center p-8 text-center space-y-4">
                <AlertCircle size={40} className="text-amber-400" />
                <h3 className="text-lg font-bold text-slate-200">Time Slot Fully Occupied</h3>
                <p className="text-slate-400 text-sm max-w-sm">
                  All tables are fully booked for this time slot. You can queue on our premium waitlist to receive auto-promotion upon table cancellations.
                </p>
                <button
                  onClick={handleJoinWaitlist}
                  className="px-6 py-3 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-slate-900 font-bold transition-all box-gold-glow"
                >
                  Join Waitlist Queue
                </button>
              </div>
            ) : (
              <div className="relative w-full aspect-square md:aspect-[4/3] bg-slate-950/80 rounded-2xl border border-slate-800 table-map-container p-6 overflow-hidden">
                {currentTables.map((table) => {
                  const isOccupied = occupiedTables.includes(table._id);
                  const isSelected = selectedTable && selectedTable._id === table._id;
                  
                  return (
                    <button
                      key={table._id}
                      onClick={() => handleTableSelect(table)}
                      disabled={isOccupied}
                      style={{
                        position: 'absolute',
                        left: `${table.position.x}%`,
                        top: `${table.position.y}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className={`w-14 h-14 rounded-full flex flex-col items-center justify-center border transition-all ${
                        isOccupied
                          ? 'bg-red-950/30 border-red-800 text-red-500 cursor-not-allowed'
                          : isSelected
                          ? 'bg-amber-500 border-amber-400 text-slate-950 font-bold shadow-[0_0_15px_rgba(245,158,11,0.6)]'
                          : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300 hover:border-amber-400/40'
                      }`}
                    >
                      <span className="text-[10px] uppercase font-bold tracking-tight">
                        {table.tableNumber}
                      </span>
                      <span className="text-[9px] opacity-80">
                        {table.capacity} Pax
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Booking Summary & Guest Count Setup */}
          <div className="w-full">
            {selectedTable ? (
              <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-6 box-gold-glow">
                <h3 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-3">Booking Details</h3>
                
                <div className="space-y-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Establishment:</span>
                    <span className="text-slate-200 font-semibold">{currentRestaurant.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Date & Slot:</span>
                    <span className="text-slate-200 font-semibold">{selectedDate} at {selectedSlot}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Table Selected:</span>
                    <span className="text-amber-400 font-semibold">{selectedTable.tableNumber} (Max {selectedTable.capacity} guests)</span>
                  </div>
                </div>

                <form onSubmit={handleCheckoutSubmit} className="space-y-4 pt-2">
                  <div>
                    <label className="block text-slate-300 text-xs font-semibold mb-2">Guest Counts</label>
                    <input
                      type="number"
                      min={1}
                      max={selectedTable.capacity}
                      required
                      value={guestCount}
                      onChange={(e) => setGuestCount(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg py-2 px-3 text-slate-200 outline-none"
                    />
                  </div>

                  <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 text-xs space-y-2 text-slate-400">
                    <div className="flex justify-between text-slate-300">
                      <span>Seat Booking Deposit:</span>
                      <span>₹500.00</span>
                    </div>
                    <p className="font-light leading-relaxed">
                      *A refundable deposit of ₹500 is collected to prevent empty seat reservations. Fully credited upon table check-in.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-slate-900 font-bold transition-all box-gold-glow flex justify-center items-center"
                  >
                    Confirm & Proceed
                  </button>
                </form>
              </div>
            ) : (
              <div className="glass-panel p-8 rounded-2xl border border-slate-800/80 text-center text-slate-400 flex flex-col justify-center items-center h-64">
                <Info size={30} className="text-slate-600 mb-3" />
                <h4 className="text-sm font-semibold text-slate-300">Select Seating</h4>
                <p className="text-xs text-slate-500 max-w-[200px] mt-1">
                  Choose an available table from the visual layout map to view options.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-16 glass-panel rounded-2xl border border-slate-800/80 text-slate-400">
          Please select a booking date and time slot above to view interactive seating layouts.
        </div>
      )}

      {/* Mock Payment Modal (Stripe / Razorpay Overlay) */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 rounded-2xl glass-panel box-gold-glow border border-slate-800 space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <CreditCard className="text-amber-400" />
                Secure Checkout
              </h3>
              <button 
                onClick={() => setShowPaymentModal(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex justify-between items-center text-sm">
                <div>
                  <h4 className="text-slate-300 font-semibold">Table Reservation Deposit</h4>
                  <span className="text-xs text-slate-500">{currentRestaurant.name} - {selectedTable.tableNumber}</span>
                </div>
                <span className="text-amber-400 font-extrabold text-lg">₹500.00</span>
              </div>

              <div className="space-y-3">
                <label className="block text-slate-300 text-xs font-semibold">Card Information</label>
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg flex items-center gap-3">
                  <CreditCard size={18} className="text-slate-500" />
                  <input
                    type="text"
                    disabled
                    value="4242 •••• •••• 4242"
                    className="bg-transparent text-slate-300 text-sm outline-none w-full"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg text-slate-500 text-xs">
                    Exp: <span className="text-slate-300 font-mono ml-2">12/28</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg text-slate-500 text-xs">
                    CVC: <span className="text-slate-300 font-mono ml-2">•••</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleCompleteMockPayment}
              disabled={isProcessingPayment}
              className="w-full py-3.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-slate-900 font-bold transition-all box-gold-glow flex justify-center items-center gap-2"
            >
              {isProcessingPayment ? (
                <span>Authorizing Transaction...</span>
              ) : (
                <>
                  <CheckCircle size={16} />
                  <span>Pay & Secure Reservation</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantDetails;
