import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  Sparkles, 
  CheckCircle,
  HelpCircle
} from 'lucide-react';

const Footer = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    venue: '',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const venues = [
    { name: "La Table d'Or", cuisine: "French Fine Dining" },
    { name: "L'Ambroisie", cuisine: "Italian Gourmet" },
    { name: "Horizon Rooftop", cuisine: "Steakhouse & Bar" },
    { name: "Gourmet Garden", cuisine: "Organic & Vegan" },
    { name: "Orangerie Bistro", cuisine: "Cafe & Pastries" }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      alert("Please fill in your name and email.");
      return;
    }

    setIsSubmitting(true);

    // Simulate sending inquiry to concierge API
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      
      // Trigger canvas-confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.9 }
      });

      // Reset form after a delay or keep success screen
      setFormData({
        name: '',
        email: '',
        venue: '',
        message: ''
      });
    }, 1000);
  };

  return (
    <footer className="bg-slate-950 border-t border-slate-900/80 pt-16 pb-8 px-6 text-slate-400 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
        {/* Brand Column */}
        <div className="space-y-6">
          <div className="space-y-2">
            <span className="text-xl font-extrabold tracking-widest bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-500 bg-clip-text text-transparent gold-glow block">
              DINE ROYALE
            </span>
            <span className="text-[10px] uppercase font-bold tracking-widest text-amber-500/80 block">
              The Art of Premium Seating
            </span>
          </div>
          <p className="text-sm font-light leading-relaxed text-slate-400">
            Dine Royale connects selective gourmands with the city's most prestigious culinary establishments. Experience interactive real-time seating reservation and prioritized waitlist management.
          </p>
          <div className="flex gap-4 pt-2">
            <a href="#" aria-label="Instagram" className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-amber-400 hover:border-amber-400/40 transition-colors">
              <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
            </a>
            <a href="#" aria-label="Facebook" className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-amber-400 hover:border-amber-400/40 transition-colors">
              <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
              </svg>
            </a>
            <a href="#" aria-label="Twitter" className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-amber-400 hover:border-amber-400/40 transition-colors">
              <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path>
              </svg>
            </a>
          </div>
        </div>

        {/* Dining Venues Column */}
        <div className="space-y-6">
          <h3 className="text-sm font-extrabold uppercase tracking-[0.2em] text-slate-200 flex items-center gap-2">
            <Sparkles size={14} className="text-amber-400" />
            Dining Venues
          </h3>
          <ul className="space-y-3.5 text-sm">
            {venues.map((venue, i) => (
              <li key={i} className="group flex flex-col">
                <Link 
                  to={`/search?query=${encodeURIComponent(venue.name)}`}
                  className="text-slate-400 hover:text-amber-400 font-medium transition-colors duration-200 flex justify-between items-center"
                >
                  <span>{venue.name}</span>
                  <span className="text-[10px] text-slate-600 group-hover:text-amber-500/60 font-light italic transition-colors">
                    {venue.cuisine}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Info Column */}
        <div className="space-y-6">
          <h3 className="text-sm font-extrabold uppercase tracking-[0.2em] text-slate-200 flex items-center gap-2">
            <Mail size={14} className="text-amber-400" />
            Contact Info
          </h3>
          <ul className="space-y-4 text-sm font-light">
            <li className="flex gap-3 items-start">
              <MapPin size={18} className="text-amber-500 shrink-0 mt-0.5" />
              <span>
                12 Royale Boulevard, <br />
                Luxury District, Mumbai, <br />
                MH 400001, India
              </span>
            </li>
            <li className="flex gap-3 items-center">
              <Phone size={18} className="text-amber-500 shrink-0" />
              <a href="tel:+912288889999" className="hover:text-amber-400 transition-colors">
                +91 22 8888 9999
              </a>
            </li>
            <li className="flex gap-3 items-center">
              <Mail size={18} className="text-amber-500 shrink-0" />
              <a href="mailto:concierge@dineroyale.com" className="hover:text-amber-400 transition-colors">
                concierge@dineroyale.com
              </a>
            </li>
            <li className="flex gap-3 items-start">
              <Clock size={18} className="text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="block font-medium text-slate-300">Concierge Desk Hours:</span>
                <span className="text-xs text-slate-500">Mon - Sun: 12:00 PM - 11:30 PM</span>
              </div>
            </li>
          </ul>
        </div>

        {/* UI Inquiry Form Column */}
        <div className="space-y-6">
          <h3 className="text-sm font-extrabold uppercase tracking-[0.2em] text-slate-200 flex items-center gap-2">
            <Send size={14} className="text-amber-400" />
            VIP Concierge Inquiry
          </h3>

          {isSubmitted ? (
            <div className="glass-panel p-6 rounded-xl border border-amber-500/20 text-center space-y-4 box-gold-glow animate-pulse-slow">
              <div className="flex justify-center text-amber-400">
                <CheckCircle size={36} />
              </div>
              <h4 className="text-sm font-bold text-slate-200">Inquiry Received</h4>
              <p className="text-xs text-slate-400 font-light leading-relaxed">
                Thank you! Our dedicated VIP concierge agent will contact you shortly to coordinate your opulent dining details.
              </p>
              <button 
                onClick={() => setIsSubmitted(false)}
                className="text-xs text-amber-400 hover:text-amber-300 underline font-medium"
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <input 
                  type="text" 
                  name="name" 
                  placeholder="Your Name" 
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-slate-900 border border-slate-800 focus:border-amber-400/50 rounded-lg py-2 px-3 text-xs text-slate-200 placeholder:text-slate-600 outline-none transition-all"
                />
              </div>
              <div>
                <input 
                  type="email" 
                  name="email" 
                  placeholder="Email Address" 
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-slate-900 border border-slate-800 focus:border-amber-400/50 rounded-lg py-2 px-3 text-xs text-slate-200 placeholder:text-slate-600 outline-none transition-all"
                />
              </div>
              <div>
                <select
                  name="venue"
                  value={formData.venue}
                  onChange={handleInputChange}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-amber-400/50 rounded-lg py-2 px-3 text-xs text-slate-400 outline-none transition-all"
                >
                  <option value="">Select Dining Venue (Optional)</option>
                  {venues.map((v, idx) => (
                    <option key={idx} value={v.name} className="bg-slate-950 text-slate-200">
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <textarea 
                  name="message" 
                  placeholder="Special requests or inquiries..." 
                  value={formData.message}
                  onChange={handleInputChange}
                  rows="2"
                  className="w-full bg-slate-900 border border-slate-800 focus:border-amber-400/50 rounded-lg py-2 px-3 text-xs text-slate-200 placeholder:text-slate-600 outline-none transition-all resize-none"
                ></textarea>
              </div>
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-slate-900 text-xs font-bold transition-all box-gold-glow flex justify-center items-center gap-1.5"
              >
                {isSubmitting ? (
                  <span>Submitting...</span>
                ) : (
                  <>
                    <Send size={12} />
                    <span>Submit VIP Inquiry</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 border-t border-slate-900/60 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-light text-slate-500">
        <div>
          <span>&copy; {new Date().getFullYear()} Dine Royale. All rights reserved.</span>
        </div>
        <div className="flex gap-6">
          <a href="#" className="hover:text-amber-500/80 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-amber-500/80 transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-amber-500/80 transition-colors">Sitemap</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
