import React from 'react';
import { AlertTriangle, RotateCcw, ShieldAlert } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  isFirestorePermissionError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  declare props: Readonly<{ children: React.ReactNode }>;
  declare state: ErrorBoundaryState;
  declare setState: (state: Partial<ErrorBoundaryState>) => void;

  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      isFirestorePermissionError: false,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let parsedMsg = error?.message || 'An unexpected application error occurred.';
    let isPerm = false;
    try {
      const obj = JSON.parse(parsedMsg);
      if (obj && obj.operationType && obj.error) {
        isPerm = String(obj.error).toLowerCase().includes('permission');
        parsedMsg = `Database ${obj.operationType} blocked (${obj.path || 'unknown path'}): ${obj.error}`;
      }
    } catch {
      // Plain error string
    }
    return {
      hasError: true,
      errorMessage: parsedMsg,
      isFirestorePermissionError: isPerm,
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('GOVAI NEXUS ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#050B1A] text-slate-100">
          <div className="max-w-lg w-full rounded-2xl border border-rose-500/30 bg-slate-900/90 p-7 shadow-2xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                {this.state.isFirestorePermissionError ? <ShieldAlert className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">
                  {this.state.isFirestorePermissionError ? 'Authorization Required' : 'GOVAI NEXUS Recovery'}
                </h2>
                <p className="text-xs text-slate-400">
                  The workspace paused safely to protect your session data.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-rose-200 font-mono-data break-words">
              {this.state.errorMessage}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => this.setState({ hasError: false, errorMessage: '', isFirestorePermissionError: false })}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Resume Workspace
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                Reload Application
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
