import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LogOut, Star, Search, MapPin } from 'lucide-react';
import api from '../services/api';

const UserDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const { showToast } = useToast();
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [addressSearch, setAddressSearch] = useState('');
  const [animatingStar, setAnimatingStar] = useState({ storeId: null, star: null });

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      const res = await api.get('/stores');
      setStores(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRatingSubmit = async (storeId, rating) => {
    try {
      setAnimatingStar({ storeId, star: rating });
      await api.post('/ratings', { store_id: storeId, rating });
      fetchStores(); // Refresh to get updated ratings
      showToast(`Successfully rated store with ${rating} stars!`, 'success');
      setTimeout(() => setAnimatingStar({ storeId: null, star: null }), 400);
    } catch (err) {
      console.error(err);
      showToast('Error submitting rating', 'error');
      setAnimatingStar({ storeId: null, star: null });
    }
  };

  const filteredStores = stores.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) && 
    (s.address || '').toLowerCase().includes(addressSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-transparent text-slate-100">
      {/* Top Nav */}
      <nav className="glass-panel px-6 py-4 flex justify-between items-center sticky top-0 z-50 rounded-b-2xl mx-4 mt-2">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(192,38,211,0.3)] border border-white/10 overflow-hidden backdrop-blur-sm">
            <img src="/app-logo.png" alt="Logo" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-200 to-fuchsia-200">RateMate User</h1>
        </div>
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-full overflow-hidden border border-white/20">
              <img src="/user-avatar.png" alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <span className="text-slate-300">Welcome, {user.name}</span>
          </div>
          <button onClick={logout} className="flex items-center space-x-2 text-red-400 hover:text-red-300 transition-colors">
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 space-y-4 md:space-y-0">
          <h2 className="text-2xl font-bold">Store Directory</h2>
          <div className="flex space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search by name..." 
                className="glass-input pl-10 pr-4 py-2 w-64"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search by address..." 
                className="glass-input pl-10 pr-4 py-2 w-64"
                value={addressSearch}
                onChange={e => setAddressSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStores.map((store, index) => (
            <div 
              key={store.id} 
              className="glass-card p-6 group overflow-hidden relative animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="h-32 -mx-6 -mt-6 mb-4 relative overflow-hidden">
                <img src="/store-thumb.png" alt="Store Thumbnail" className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>
              </div>
              <h3 className="text-xl font-bold mb-2 group-hover:text-fuchsia-400 transition-colors relative z-10">{store.name}</h3>
              <p className="text-slate-400 text-sm mb-4 flex items-start space-x-2">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>{store.address || 'No address provided'}</span>
              </p>
              
              <div className="bg-slate-900/50 border border-white/5 rounded-xl p-4 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-slate-400">Overall Rating</span>
                  <span className="font-bold flex items-center space-x-1 text-yellow-400">
                    <Star className="h-4 w-4 fill-current" />
                    <span>{Number(store.overall_rating).toFixed(1)}</span>
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-400">Your Rating</span>
                  <span className="font-bold">{store.user_rating ? store.user_rating + ' / 5' : 'Not rated'}</span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs text-slate-400 mb-1">{store.user_rating ? 'Modify your rating' : 'Submit a rating'}</p>
                <div className="flex justify-between">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      onClick={() => handleRatingSubmit(store.id, star)}
                      className={`p-2 rounded-full transition-all duration-300 ${
                        store.user_rating === star 
                          ? 'text-yellow-400 bg-yellow-400/20 shadow-[0_0_10px_rgba(250,204,21,0.3)]' 
                          : 'text-slate-500 hover:bg-slate-700/50 hover:text-yellow-200'
                      } ${animatingStar.storeId === store.id && animatingStar.star === star ? 'animate-star-burst' : ''}`}
                    >
                      <Star className={`h-6 w-6 ${store.user_rating >= star ? 'fill-current text-yellow-400' : ''} ${animatingStar.storeId === store.id && animatingStar.star === star ? 'fill-current' : ''}`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
          {filteredStores.length === 0 && (
            <div className="col-span-full text-center py-12 text-slate-500">
              No stores found matching your search.
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default UserDashboard;
