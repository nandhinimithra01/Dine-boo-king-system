import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { getRestaurants } from '../redux/slices/restaurantSlice';
import { Star, MapPin, Coffee, Utensils, Flame, Sparkles } from 'lucide-react';

const categories = [
  { name: 'Fine Dining', icon: Sparkles, query: 'French-Italian' },
  { name: 'Global Buffet', icon: Utensils, query: 'Global Buffet' },
  { name: 'Sky Rooftop', icon: Flame, query: 'Steakhouse & Rooftop' },
  { name: 'Cafe & Bistro', icon: Coffee, query: 'Cafe & Pastries' }
];

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { restaurants, isLoading } = useSelector((state) => state.restaurants);

  useEffect(() => {
    dispatch(getRestaurants());
  }, [dispatch]);

  const selectCategory = (cuisine) => {
    navigate(`/search?cuisine=${encodeURIComponent(cuisine)}`);
  };

  return (
    <div className="space-y-16 pb-20">
      {/* Premium Hero Section */}
      <section className="relative min-h-[50vh] flex flex-col items-center justify-center text-center px-4 pt-16 overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[250px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="relative space-y-6 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-amber-500/20 text-amber-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles size={12} className="animate-spin" />
            <span>The Art of Premium Seating</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight">
            Reserve Your Table in <br />
            <span className="bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-500 bg-clip-text text-transparent gold-glow">
              Opulent Dining
            </span>
          </h1>

          <p className="text-slate-400 text-lg max-w-2xl mx-auto font-light">
            Skip the queue. Browse gourmet establishments, view real-time table maps, and secure your dining experience instantly.
          </p>

          <div className="pt-4 flex flex-wrap justify-center gap-4">
            <Link
              to="/search"
              className="px-8 py-3.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-slate-900 font-bold transition-all box-gold-glow hover:scale-105"
            >
              Explore Restaurants
            </Link>
          </div>
        </div>
      </section>

      {/* Category Icons Grid */}
      <section className="max-w-6xl mx-auto px-6">
        <h2 className="text-center text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-8">
          Curated Experiences
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {categories.map((cat, i) => {
            const Icon = cat.icon;
            return (
              <button
                key={i}
                onClick={() => selectCategory(cat.query)}
                className="p-6 rounded-xl glass-card flex flex-col items-center gap-4 text-center group border border-slate-900/60"
              >
                <div className="p-4 rounded-full bg-slate-900 border border-slate-800 text-amber-400 group-hover:text-amber-300 group-hover:border-amber-400/40 transition-colors">
                  <Icon size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-200 group-hover:text-amber-400 transition-colors text-sm">
                    {cat.name}
                  </h3>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Restaurants List */}
      <section className="max-w-6xl mx-auto px-6 space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-200">Featured Restaurants</h2>
            <p className="text-slate-400 text-sm font-light mt-1">Handpicked venues with live waitlists and layouts</p>
          </div>
          <Link to="/search" className="text-amber-400 hover:text-amber-300 text-sm font-semibold hover:underline">
            View All
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 w-full bg-slate-900/40 rounded-xl border border-slate-800 animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {restaurants.slice(0, 3).map((restaurant) => (
              <Link
                key={restaurant._id}
                to={`/restaurant/${restaurant._id}`}
                className="group flex flex-col rounded-xl overflow-hidden glass-card border border-slate-800/80 hover:border-amber-400/30"
              >
                <div className="relative h-48 overflow-hidden bg-slate-950">
                  <img
                    src={restaurant.image}
                    alt={restaurant.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-slate-950/90 backdrop-blur px-2.5 py-1 rounded-md flex items-center gap-1 text-amber-400 border border-slate-800 font-bold text-xs">
                    <Star size={12} fill="currentColor" />
                    <span>{restaurant.rating.toFixed(1)}</span>
                  </div>
                  <div className="absolute bottom-3 left-3 bg-amber-500 text-slate-900 text-xs px-2.5 py-0.5 rounded-full font-extrabold uppercase">
                    {restaurant.priceRange}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-xs text-amber-400/80 font-bold tracking-wide uppercase">
                      {restaurant.cuisine}
                    </span>
                    <h3 className="text-lg font-bold text-slate-200 mt-1 group-hover:text-amber-400 transition-colors">
                      {restaurant.name}
                    </h3>
                    <p className="text-slate-400 text-xs line-clamp-2 mt-2 font-light">
                      {restaurant.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center gap-1.5 text-slate-400 text-xs font-light">
                    <MapPin size={12} className="text-slate-500" />
                    <span className="truncate">{restaurant.address}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
