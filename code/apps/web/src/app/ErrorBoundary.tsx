import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { ErrorPanel } from '../components/states/ErrorPanel';

interface State {
  hasError: boolean;
  error: Error | null;
}

function isChunkOrOfflineError(error: Error | null): boolean {
  if (!navigator.onLine) return true;
  if (!error) return false;
  const msg = `${error.name} ${error.message}`.toLowerCase();
  return (
    msg.includes('chunk') ||
    msg.includes('dynamically imported module') ||
    msg.includes('failed to fetch') ||
    msg.includes('networkerror')
  );
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error details are rendered in the recoverable UI panel.
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const offline = isChunkOrOfflineError(this.state.error);
      return offline ? (
        <div className="pt-20">
          <ErrorPanel
            variant="offline"
            badge="OFFLINE / KONEKSI TERPUTUS"
            title="Modul Gagal Dimuat Sementara"
            description="Koneksi ke server statis terputus atau berkas halaman baru telah diperbarui. Periksa jaringan lalu muat ulang halaman."
            detailText={this.state.error?.message}
            primaryAction={{ label: 'Muat Ulang Halaman', onClick: this.handleReload }}
            secondaryAction={{ label: 'Kembali ke Beranda', to: '/' }}
          />
        </div>
      ) : (
        <div className="pt-20">
          <ErrorPanel
            variant="crash"
            badge="KESALAHAN RUNTIME"
            title="Terjadi Kendala pada Tampilan"
            description="Komponen mengalami gangguan tak terduga. Data kuis dan progres lokal Anda tetap aman tersimpan di browser."
            detailText={this.state.error?.stack || this.state.error?.message}
            primaryAction={{ label: 'Muat Ulang Portal', onClick: this.handleReload }}
            secondaryAction={{ label: 'Kembali ke Beranda', to: '/' }}
          />
        </div>
      );
    }

    return this.props.children;
  }
}
