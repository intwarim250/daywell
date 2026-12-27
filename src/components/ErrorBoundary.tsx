import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Daywell ErrorBoundary:', error, info.componentStack);
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F8F7] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#DFE6E2] rounded-2xl p-8">
            <h1 className="text-xl font-semibold text-[#14211D] tracking-tight">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#485953] leading-relaxed">
              Daywell ran into an issue loading your workspace. Reloading the page usually resolves it.
            </p>
            <div className="mt-4 p-3 bg-[#EFF3F1] rounded-lg text-xs font-mono text-[#485953] break-words max-h-28 overflow-auto">
              {this.state.message}
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 w-full py-2.5 px-4 bg-[#176B5B] hover:bg-[#115246] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              Reload Daywell
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
