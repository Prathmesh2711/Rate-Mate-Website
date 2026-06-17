import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LogOut, Store, Star, Users } from 'lucide-react';
import api from '../services/api';

const StoreOwnerDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const { showToast } = useToast();
  const [storeData, setStoreData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyStore = async () => {
      try {
        const res = await api.get('/stores/my-store');
        setStoreData(res.data);
      } catch (err) {
        if (err.response && err.response.status !== 404) {
          showToast('Error fetching store details', 'error');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchMyStore();
  }, []);

  return (
    <div className="min-h-screen bg-transparent text-slate-100">
      <nav className="glass-panel px-6 py-4 flex justify-between items-center sticky top-0 z-50 rounded-b-2xl mx-4 mt-2">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(192,38,211,0.3)] border border-white/10 overflow-hidden backdrop-blur-sm">
            <img src="/app-logo.png" alt="Logo" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-200 to-fuchsia-200">Owner Portal</h1>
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

      <main className="max-w-4xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12 text-slate-400">Loading your store data...</div>
        ) : !storeData ? (
          <div className="text-center py-12 text-slate-400">No store assigned to you yet. Please contact system admin.</div>
        ) : (
          <>
            <div 
              className="glass-card p-8 mb-8 border-t-fuchsia-500/50 bg-cover bg-center bg-no-repeat relative overflow-hidden"
              style={{ backgroundImage: 'linear-gradient(to right, rgba(15, 23, 42, 0.95), rgba(139, 92, 246, 0.4)), url(/store-banner.png)' }}
            >
              <h2 className="text-3xl font-bold text-white mb-2">{storeData.store.name}</h2>
              <p className="text-slate-400 mb-6">{storeData.store.address}</p>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="glass-panel bg-slate-900/40 rounded-xl p-6 flex items-center space-x-4 hover:border-fuchsia-500/30 transition-colors group">
                  <div className="bg-yellow-500/20 p-4 rounded-full">
                    <Star className="h-8 w-8 text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400 font-medium uppercase tracking-wider">Average Rating</p>
                    <p className="text-3xl font-bold text-white">{Number(storeData.averageRating).toFixed(1)} / 5</p>
                  </div>
                </div>
                <div className="glass-panel bg-slate-900/40 rounded-xl p-6 flex items-center space-x-4 hover:border-violet-500/30 transition-colors group">
                  <div className="bg-blue-500/20 p-4 rounded-full">
                    <Users className="h-8 w-8 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400 font-medium uppercase tracking-wider">Total Reviews</p>
                    <p className="text-3xl font-bold text-white">{storeData.ratings.length}</p>
                  </div>
                </div>
              </div>
            </div>

            <h3 className="text-xl font-bold mb-4 flex items-center space-x-2 text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-fuchsia-300">
              <Users className="h-5 w-5 text-fuchsia-400" />
              <span>User Ratings</span>
            </h3>
            
            <div className="glass-panel overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/60 text-sm uppercase tracking-wider text-slate-300">
                    <th className="px-6 py-4 font-medium border-b border-slate-700">User Name</th>
                    <th className="px-6 py-4 font-medium border-b border-slate-700">Email</th>
                    <th className="px-6 py-4 font-medium border-b border-slate-700 text-right">Rating Given</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {storeData.ratings.map(rating => (
                    <tr key={rating.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4">{rating.user_name}</td>
                      <td className="px-6 py-4 text-slate-400">{rating.user_email}</td>
                      <td className="px-6 py-4 text-right">
                        <span className="inline-flex items-center space-x-1 bg-yellow-500/10 text-yellow-400 px-3 py-1 rounded-full font-bold">
                          <Star className="h-4 w-4 fill-current" />
                          <span>{rating.rating}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                  {storeData.ratings.length === 0 && (
                    <tr>
                      <td colSpan="3" className="px-6 py-8 text-center text-slate-500">No ratings received yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default StoreOwnerDashboard;
