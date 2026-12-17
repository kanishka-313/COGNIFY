import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const tone =
          toast.type === 'success'
            ? {
                box: 'bg-white border-emerald-200 text-slate-800',
                icon: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
              }
            : toast.type === 'warning'
            ? {
                box: 'bg-white border-amber-200 text-slate-800',
                icon: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
              }
            : {
                box: 'bg-white border-violet-200 text-slate-800',
                icon: <Info className="w-5 h-5 text-violet-600 shrink-0" />,
              };

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-fade-in flex items-start gap-3 p-3.5 rounded-2xl border shadow-card ${tone.box}`}
          >
            {tone.icon}
            <div className="flex-1 min-w-0">
              {toast.title && (
                <p className="text-xs font-semibold text-slate-900 mb-0.5">{toast.title}</p>
              )}
              <p className="text-xs text-slate-600 leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => onDismiss(toast.id)}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded-lg"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
