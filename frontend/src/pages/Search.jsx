import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams, Link } from 'react-router-dom';
import { getRestaurants } from '../redux/slices/restaurantSlice';
import { Star, MapPin, Search as SearchIcon, Filter, X } from 'lucide-react';

const cuisines = ['French-Italian', 'Global Buffet', 'Steakhouse & Rooftop', 'Cafe & Pastries'];

const Search = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCuisine, setSelectedCuisine] = useState(searchParams.get('cuisine') || '');

  const { restaurants, isLoading } = useSelector((state) => state.restaurants);

  useEffect(() => {
    dispatch(getRestaurants({ cuisine: selectedCuisine, search: searchTerm }));
  }, [dispatch, selectedCuisine, searchTerm]);

  const handleCuisineSelect = (cuisine) => {
    const nextCuisine = selectedCuisine === cuisine ? '' : cuisine;
    setSelectedCuisine(nextCuisine);
    
    // Update URL Params
    const nextParams = {};
    if (searchTerm) nextParams.search = searchTerm;
    if (nextCuisine) nextParams.cuisine = nextCuisine;
    setSearchParams(nextParams);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    const nextParams = {};
    if (value) nextParams.search = value;
    if (selectedCuisine) nextParams.cuisine = selectedCuisine;
    setSearchParams(nextParams);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCuisine('');
    setSearchParams({});
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100">Browse Restaurants</h1>
        <p className="text-slate-400 text-sm mt-1">Search or filter tables available inside premium dining establishments</p>
      </div>

      {/* Search Bar & Filters Controls */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
            <SearchIcon size={18} />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full bg-slate-900/60 border border-slate-800 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 rounded-lg py-3 pl-10 pr-4 text-slate-200 placeholder-slate-500 transition-all outline-none"
            placeholder="Search by restaurant name..."
          />
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          {cuisines.map((cuisine) => (
            <button
              key={cuisine}
              onClick={() => handleCuisineSelect(cuisine)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-all ${
                selectedCuisine === cuisine
                  ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-md'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              {cuisine}
            </button>
          ))}

          {(searchTerm || selectedCuisine) && (
            <button
              onClick={clearFilters}
              className="px-3 py-2 rounded-lg text-xs font-semibold bg-rose-950/30 hover:bg-rose-950/60 text-rose-300 border border-rose-900/50 flex items-center gap-1 transition-colors"
            >
              <X size={12} />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Results Section */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 w-full bg-slate-900/40 rounded-xl border border-slate-800 animate-pulse"></div>
          ))}
        </div>
      ) : restaurants.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-2xl border border-slate-800/80">
          <Filter size={40} className="mx-auto text-slate-600 mb-4" />
          <h3 className="text-lg font-bold text-slate-300">No restaurants match your filters</h3>
          <p className="text-slate-500 text-sm mt-1">Try refining your keywords or clearing the search terms</p>
          <button
            onClick={clearFilters}
            className="mt-6 px-5 py-2.5 rounded-lg border border-slate-700 hover:border-amber-400 text-slate-300 text-sm font-semibold transition-colors"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {restaurants.map((restaurant) => (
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
    </div>
  );
};

export default Search;
