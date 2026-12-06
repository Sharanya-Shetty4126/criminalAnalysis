import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export function ToastContainer({ toasts, onRemove }) {
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-12 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none no-print">
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
          warning: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
          info: <Info className="w-4 h-4 text-cyan-400 shrink-0" />,
        };
        const borderMap = {
          success: 'border-emerald-500/40',
          warning: 'border-amber-500/40',
          info: 'border-cyan-500/40',
        };

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 bg-navy-850/95 backdrop-blur-md border ${
              borderMap[toast.type] || borderMap.info
            } rounded-lg px-4 py-3 shadow-xl shadow-black/40 text-sm text-slate-100 animate-fade-in`}
          >
            {iconMap[toast.type] || iconMap.info}
            <div className="flex-1 leading-snug">{toast.message}</div>
            <button
              onClick={() => onRemove(toast.id)}
              className="text-slate-400 hover:text-slate-200 transition-colors"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
