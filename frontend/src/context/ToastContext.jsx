import React, { createContext, useState, useContext, useCallback } from 'react';
import { CheckCircle2, XCircle, X } from 'lucide-react';

export const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {/* Toast Container */}
      <div className="fixed top-4 right-4 z-[100] flex flex-col space-y-2 pointer-events-none">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            className={`pointer-events-auto flex items-center p-4 rounded-xl shadow-2xl border backdrop-blur-md animate-slide-left transition-all duration-300 ${
              toast.type === 'success' 
                ? 'bg-slate-900/80 border-green-500/50 text-green-100' 
                : 'bg-slate-900/80 border-red-500/50 text-red-100'
            }`}
            style={{ minWidth: '300px' }}
          >
            <div className="mr-3 flex-shrink-0">
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-6 w-6 text-green-400" />
              ) : (
                <XCircle className="h-6 w-6 text-red-400" />
              )}
            </div>
            <div className="flex-1 font-medium">{toast.message}</div>
            <button 
              onClick={() => removeToast(toast.id)}
              className="ml-4 text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
