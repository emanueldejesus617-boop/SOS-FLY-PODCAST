import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = 'Ocorreu um erro inesperado ao apresentar esta secção.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed.error && parsed.error.toLowerCase().includes('permission')) {
        readable = 'Não tem permissão para aceder ou modificar este recurso.';
      }
    } catch {
      if (error.message) readable = error.message;
    }
    return { hasError: true, message: readable };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-6 py-12">
          <div className="max-w-md w-full bg-white border border-zinc-200 p-8">
            <p className="text-xs font-medium tracking-wide text-red-700 mb-2">SOS FLY</p>
            <h1 className="text-xl font-bold text-zinc-950 mb-3">
              Não foi possível concluir a operação
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-zinc-950 hover:bg-zinc-800 transition-colors"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
