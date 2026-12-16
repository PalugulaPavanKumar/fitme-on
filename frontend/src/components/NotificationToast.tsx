import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle, Info, X, KeyRound, ExternalLink } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'error' | 'warning' | 'info' | 'success' | 'setup_required';
  title: string;
  message: string;
  setupInstructions?: string[];
}

interface NotificationToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-md w-full px-4 pointer-events-none">
      {toasts.map(toast => {
        const isSetup = toast.type === 'setup_required';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-2xl p-4 shadow-xl border animate-fade-in transition-all ${
              isSetup
                ? 'bg-amber-50/95 border-amber-300 text-amber-900'
                : toast.type === 'error'
                ? 'bg-rose-50/95 border-rose-300 text-rose-900'
                : toast.type === 'success'
                ? 'bg-emerald-50/95 border-emerald-300 text-emerald-900'
                : 'bg-zinc-900/95 text-white border-zinc-800'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="shrink-0 mt-0.5">
                {isSetup ? (
                  <KeyRound className="w-5 h-5 text-amber-700" />
                ) : toast.type === 'error' ? (
                  <AlertCircle className="w-5 h-5 text-rose-600" />
                ) : toast.type === 'success' ? (
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                ) : toast.type === 'warning' ? (
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                ) : (
                  <Info className="w-5 h-5 text-brand-400" />
                )}
              </div>

              <div className="flex-1 space-y-1">
                <h4 className="text-xs font-bold">{toast.title}</h4>
                <p className="text-xs opacity-90 leading-relaxed">{toast.message}</p>

                {isSetup && (
                  <div className="mt-2.5 pt-2 border-t border-amber-200/80 text-[11px] space-y-1.5 text-amber-800">
                    <p className="font-semibold">Quick Setup Steps:</p>
                    <ol className="list-decimal list-inside space-y-0.5">
                      <li>
                        Get a virtual try-on API key from{' '}
                        <a
                          href="https://fashn.ai"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline font-semibold hover:text-amber-950 inline-flex items-center gap-0.5"
                        >
                          Fashn.ai <ExternalLink className="w-2.5 h-2.5" />
                        </a>{' '}
                        or{' '}
                        <a
                          href="https://replicate.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline font-semibold hover:text-amber-950 inline-flex items-center gap-0.5"
                        >
                          Replicate <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </li>
                      <li>Open <code className="bg-amber-100 px-1 rounded">backend/.env</code> in VS Code</li>
                      <li>
                        Add: <code className="bg-amber-100 px-1 rounded">FASHN_API_KEY=your_key</code>
                      </li>
                      <li>Save the file and restart the backend</li>
                    </ol>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="shrink-0 p-1 rounded-md opacity-60 hover:opacity-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
