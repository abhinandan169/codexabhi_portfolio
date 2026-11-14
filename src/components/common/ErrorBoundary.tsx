import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Unhandled application error:', error, info.componentStack);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex items-center justify-center p-6">
        <div className="max-w-md w-full p-8 rounded-2xl bg-[var(--bg-alt)] border border-[var(--border)] text-center shadow-lg space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
            <AlertTriangle size={24} />
          </div>
          <h1 className="font-heading font-extrabold text-xl text-[var(--text)]">
            Something went wrong
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {this.state.errorMessage || 'A display error interrupted this page. Reload to try again.'}
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="btn-primary text-xs !py-2.5 !px-5 inline-flex items-center gap-2"
          >
            <RotateCcw size={14} />
            <span>Reload Page</span>
          </button>
        </div>
      </div>
    );
  }
}
