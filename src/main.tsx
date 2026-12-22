import { Component, StrictMode, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  declare props: ErrorBoundaryProps;
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App crashed:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            width: '100vw',
            height: '100vh',
            background: '#0b1942',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            fontFamily: 'Inter, system-ui, sans-serif',
            textAlign: 'center',
            padding: '24px',
          }}
        >
          <div style={{ fontSize: '20px', fontWeight: 800 }}>Ekran yeniden yükleniyor</div>
          <div style={{ fontSize: '14px', opacity: 0.85, maxWidth: '280px' }}>
            Güncelleme sonrası küçük bir hata oluştu. Tekrar başlatmak için aşağıdaki düğmeye dokun.
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              background: 'linear-gradient(180deg, #ffb319 0%, #f07b00 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '14px',
              padding: '12px 28px',
              fontSize: '15px',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            YENİDEN YÜKLE
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
);

