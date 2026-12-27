import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
let pending: InstallEvent | undefined;
export function prepareInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    pending = e as InstallEvent;
    window.dispatchEvent(new Event('install-ready'));
  });
  if ('serviceWorker' in navigator && window.isSecureContext) {
    const start = () =>
      void navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(() => {});
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
  }
}
export function Install() {
  const [can, enable] = useState(false),
    [installed, done] = useState(false),
    [apple, ios] = useState(false);
  useEffect(() => {
    const ready = () => enable(!!pending);
    const complete = () => {
      pending = undefined;
      done(true);
    };
    ready();
    ios(
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
    );
    if (
      matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone
    )
      complete();
    window.addEventListener('install-ready', ready);
    window.addEventListener('appinstalled', complete);
    return () => {
      window.removeEventListener('install-ready', ready);
      window.removeEventListener('appinstalled', complete);
    };
  }, []);
  if (installed) return <p>Mama MUBS is installed.</p>;
  return (
    <details className="install">
      <summary>
        <Download size={18} />
        Add to home screen
      </summary>
      {can && (
        <button
          className="btn"
          onClick={async () => {
            if (!pending) return;
            const request = pending;
            pending = undefined;
            enable(false);
            try {
              await request.prompt();
              if ((await request.userChoice).outcome === 'accepted') done(true);
            } catch {
              enable(false);
            }
          }}
        >
          Install Mama MUBS
        </button>
      )}
      <p>
        {apple
          ? 'In Safari, tap Share, choose Add to Home Screen, then Add.'
          : 'On Android, open the browser menu and choose Install app or Add to Home screen. On iPhone, use Share in Safari and choose Add to Home Screen.'}
      </p>
      <p>On desktop use the install icon in the address bar, or press Ctrl+D or ⌘D to bookmark.</p>
    </details>
  );
}
