import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-12 min-h-[400px] flex flex-col items-center justify-center bg-slate-900/50 border border-slate-800 rounded-[2.5rem] text-center">
          <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mb-6">
            <AlertTriangle className="w-8 h-8 text-rose-500" />
          </div>
          <h2 className="text-2xl font-black text-white mb-2">Something went wrong</h2>
          <p className="text-slate-500 max-w-md mx-auto mb-8 font-medium">
            The intelligent subsystem encountered an unexpected state. This might be due to a network interruption or service timeout.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-indigo-600/20"
          >
            <RefreshCcw className="w-4 h-4" />
            RELOAD COMPONENT
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
