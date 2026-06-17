import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LogOut, LayoutDashboard, Users, Store, Plus, Search, ChevronUp, ChevronDown, Star } from 'lucide-react';
import api from '../services/api';

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  
  // Modals / Forms
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddStore, setShowAddStore] = useState(false);
  const [formData, setFormData] = useState({});

  // Filtering & Sorting
  const [userSearch, setUserSearch] = useState('');
  const [userSortField, setUserSortField] = useState('name');
  const [userSortOrder, setUserSortOrder] = useState('asc');

  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchStores();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/users/stats');
      setStats(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchStores = async () => {
    try {
      const res = await api.get('/stores');
      setStores(res.data);
    } catch (err) { console.error(err); }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users', formData);
      setShowAddUser(false);
      fetchUsers();
      fetchStats();
      setFormData({});
      showToast('User created successfully!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Error adding user', 'error');
    }
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    try {
      await api.post('/stores', formData);
      setShowAddStore(false);
      fetchStores();
      fetchStats();
      setFormData({});
      showToast('Store created successfully!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Error adding store', 'error');
    }
  };

  const handleUserSort = (field) => {
    if (userSortField === field) {
      setUserSortOrder(userSortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setUserSortField(field);
      setUserSortOrder('asc');
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    (u.address || '').toLowerCase().includes(userSearch.toLowerCase()) ||
    u.role.toLowerCase().includes(userSearch.toLowerCase())
  ).sort((a, b) => {
    const valA = a[userSortField] || '';
    const valB = b[userSortField] || '';
    if (valA < valB) return userSortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return userSortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="min-h-screen bg-transparent text-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 glass-panel border-r border-white/5 flex flex-col fixed h-[calc(100vh-32px)] top-4 left-4 rounded-2xl z-20 overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-white/5 flex items-center space-x-3">
          <div className="h-10 w-10 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(192,38,211,0.3)] border border-white/10 overflow-hidden backdrop-blur-sm">
            <img src="/app-logo.png" alt="Logo" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-200 to-fuchsia-200">Admin Portal</h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === 'dashboard' ? 'bg-white/10 text-fuchsia-400 font-bold border border-white/10 shadow-lg' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
            <LayoutDashboard className="h-5 w-5" />
            <span>Dashboard</span>
          </button>
          <button onClick={() => setActiveTab('users')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === 'users' ? 'bg-white/10 text-fuchsia-400 font-bold border border-white/10 shadow-lg' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
            <Users className="h-5 w-5" />
            <span>Manage Users</span>
          </button>
          <button onClick={() => setActiveTab('stores')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === 'stores' ? 'bg-white/10 text-fuchsia-400 font-bold border border-white/10 shadow-lg' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
            <Store className="h-5 w-5" />
            <span>Manage Stores</span>
          </button>
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="mb-4 px-4 flex items-center space-x-3">
            <div className="h-8 w-8 rounded-full overflow-hidden border border-white/20">
              <img src="/user-avatar.png" alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <div className="text-sm text-slate-300 font-medium truncate">{user.name}</div>
          </div>
          <button onClick={logout} className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors border border-transparent hover:border-red-500/30">
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-72 p-8 overflow-y-auto">
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-3xl font-bold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">System Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-card p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 text-violet-400 group-hover:scale-110 transition-transform duration-500"><Users className="h-24 w-24" /></div>
                <h3 className="text-fuchsia-400 text-sm font-bold uppercase tracking-wider mb-2">Total Users</h3>
                <p className="text-5xl font-bold text-white">{stats.totalUsers}</p>
              </div>
              <div className="glass-card p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 text-cyan-400 group-hover:scale-110 transition-transform duration-500"><Store className="h-24 w-24" /></div>
                <h3 className="text-violet-400 text-sm font-bold uppercase tracking-wider mb-2">Total Stores</h3>
                <p className="text-5xl font-bold text-white">{stats.totalStores}</p>
              </div>
              <div className="glass-card p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 text-yellow-400 group-hover:scale-110 transition-transform duration-500"><Star className="h-24 w-24" /></div>
                <h3 className="text-yellow-400/80 text-sm font-bold uppercase tracking-wider mb-2">Total Ratings</h3>
                <p className="text-5xl font-bold text-white">{stats.totalRatings}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
              <div className="lg:col-span-2 glass-card p-6 flex flex-col">
                <h3 className="text-xl font-bold mb-4 text-white">System Growth Analytics</h3>
                <div className="flex-1 rounded-xl overflow-hidden border border-white/5 bg-slate-900/50 min-h-[300px]">
                  <img src="/analytics-chart.png" alt="Analytics Chart" className="w-full h-full object-cover opacity-90 mix-blend-screen" />
                </div>
              </div>
              <div className="glass-card p-6 flex flex-col">
                <h3 className="text-xl font-bold mb-4 text-white">Recent Activity</h3>
                <div className="flex-1 space-y-4">
                  {users.slice(0, 3).map(u => (
                    <div key={`u-${u.id}`} className="flex items-center space-x-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/5">
                      <div className="bg-fuchsia-500/20 p-2 rounded-full"><Users className="h-4 w-4 text-fuchsia-400" /></div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-bold text-white truncate w-40">{u.name}</p>
                        <p className="text-xs text-slate-400 capitalize">New {u.role.replace('_', ' ').toLowerCase()}</p>
                      </div>
                    </div>
                  ))}
                  {stores.slice(0, 2).map(s => (
                    <div key={`s-${s.id}`} className="flex items-center space-x-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/5">
                      <div className="bg-violet-500/20 p-2 rounded-full"><Store className="h-4 w-4 text-violet-400" /></div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-bold text-white truncate w-40">{s.name}</p>
                        <p className="text-xs text-slate-400">New store added</p>
                      </div>
                    </div>
                  ))}
                  {users.length === 0 && stores.length === 0 && (
                     <div className="text-center py-12 text-slate-500 text-sm">No recent activity</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">Manage Users</h2>
              <button onClick={() => setShowAddUser(true)} className="glass-button flex items-center space-x-2">
                <Plus className="h-5 w-5" />
                <span>Add User</span>
              </button>
            </div>
            
            <div className="glass-panel overflow-hidden">
              <div className="p-4 border-b border-white/10 bg-black/10">
                <div className="relative w-72">
                  <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                  <input type="text" placeholder="Search users..." value={userSearch} onChange={e => setUserSearch(e.target.value)} className="glass-input pl-10" />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-900/60">
                    <tr>
                      {['name', 'email', 'role', 'address'].map(field => (
                        <th key={field} onClick={() => handleUserSort(field)} className="px-6 py-4 text-sm font-medium text-slate-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors">
                          <div className="flex items-center space-x-1">
                            <span>{field}</span>
                            {userSortField === field && (userSortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />)}
                          </div>
                        </th>
                      ))}
                      <th className="px-6 py-4 text-sm font-medium text-slate-400 uppercase tracking-wider">Store Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.map(u => (
                      <tr key={u.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-medium">{u.name}</td>
                        <td className="px-6 py-4 text-slate-400">{u.email}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${u.role === 'SYSTEM_ADMIN' ? 'bg-red-500/20 text-red-400' : u.role === 'STORE_OWNER' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-400 text-sm max-w-xs truncate">{u.address}</td>
                        <td className="px-6 py-4">
                          {u.role === 'STORE_OWNER' ? (
                            <span className="flex items-center space-x-1 text-yellow-400 font-bold">
                              <Star className="h-4 w-4 fill-current" />
                              <span>{Number(u.store_rating).toFixed(1)}</span>
                            </span>
                          ) : <span className="text-slate-600">-</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Add User Modal */}
        {showAddUser && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 px-4">
            <div className="glass-panel max-w-md w-full rounded-2xl p-8 border border-white/20 shadow-2xl relative">
              <h3 className="text-2xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-violet-200 to-fuchsia-200">Add New User</h3>
              <form onSubmit={handleAddUser} className="space-y-4">
                <input required type="text" placeholder="Name (Min 20 chars)" minLength={20} maxLength={60} className="glass-input" onChange={e => setFormData({...formData, name: e.target.value})} />
                <input required type="email" placeholder="Email" className="glass-input" onChange={e => setFormData({...formData, email: e.target.value})} />
                <input required type="password" placeholder="Password" className="glass-input" onChange={e => setFormData({...formData, password: e.target.value})} />
                <input type="text" placeholder="Address" className="glass-input" onChange={e => setFormData({...formData, address: e.target.value})} />
                <select required className="glass-input" onChange={e => setFormData({...formData, role: e.target.value})}>
                  <option value="" className="bg-slate-900">Select Role...</option>
                  <option value="NORMAL_USER" className="bg-slate-900">Normal User</option>
                  <option value="STORE_OWNER" className="bg-slate-900">Store Owner</option>
                  <option value="SYSTEM_ADMIN" className="bg-slate-900">System Admin</option>
                </select>
                <div className="flex space-x-4 mt-8">
                  <button type="button" onClick={() => setShowAddUser(false)} className="flex-1 py-3 px-4 glass-panel border border-white/10 hover:bg-white/10 rounded-xl font-bold transition-all">Cancel</button>
                  <button type="submit" className="flex-1 glass-button">Create User</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Similar sections for Manage Stores and Add Store... simplified for brevity, following the same pattern */}
        {activeTab === 'stores' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">Manage Stores</h2>
              <button onClick={() => setShowAddStore(true)} className="glass-button flex items-center space-x-2">
                <Plus className="h-5 w-5" />
                <span>Add Store</span>
              </button>
            </div>
            
            <div className="glass-panel overflow-hidden">
               <table className="w-full text-left">
                  <thead className="bg-slate-900/60">
                    <tr>
                      <th className="px-6 py-4 text-sm font-medium text-slate-400 uppercase">Name</th>
                      <th className="px-6 py-4 text-sm font-medium text-slate-400 uppercase">Email</th>
                      <th className="px-6 py-4 text-sm font-medium text-slate-400 uppercase">Address</th>
                      <th className="px-6 py-4 text-sm font-medium text-slate-400 uppercase">Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {stores.map(s => (
                      <tr key={s.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-medium">{s.name}</td>
                        <td className="px-6 py-4 text-slate-400">{s.email}</td>
                        <td className="px-6 py-4 text-slate-400">{s.address}</td>
                        <td className="px-6 py-4 font-bold text-yellow-400 flex items-center space-x-1"><Star className="h-4 w-4 fill-current"/><span>{Number(s.overall_rating).toFixed(1)}</span></td>
                      </tr>
                    ))}
                  </tbody>
               </table>
            </div>
          </div>
        )}

        {showAddStore && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 px-4">
            <div className="glass-panel max-w-md w-full rounded-2xl p-8 border border-white/20 shadow-2xl relative">
              <h3 className="text-2xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-violet-200 to-fuchsia-200">Add New Store</h3>
              <form onSubmit={handleAddStore} className="space-y-4">
                <input required type="text" placeholder="Store Name" className="glass-input" onChange={e => setFormData({...formData, name: e.target.value})} />
                <input required type="email" placeholder="Store Email" className="glass-input" onChange={e => setFormData({...formData, email: e.target.value})} />
                <input required type="text" placeholder="Address" className="glass-input" onChange={e => setFormData({...formData, address: e.target.value})} />
                <select required className="glass-input" onChange={e => setFormData({...formData, owner_id: parseInt(e.target.value)})}>
                  <option value="" className="bg-slate-900">Select Store Owner...</option>
                  {users.filter(u => u.role === 'STORE_OWNER').map(owner => (
                    <option key={owner.id} value={owner.id} className="bg-slate-900">{owner.name} ({owner.email})</option>
                  ))}
                </select>
                <div className="flex space-x-4 mt-8">
                  <button type="button" onClick={() => setShowAddStore(false)} className="flex-1 py-3 px-4 glass-panel border border-white/10 hover:bg-white/10 rounded-xl font-bold transition-all">Cancel</button>
                  <button type="submit" className="flex-1 glass-button">Create Store</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default AdminDashboard;
