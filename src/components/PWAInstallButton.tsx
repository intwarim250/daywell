import { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useI18n } from '@/src/hooks/useI18n';
import { useOnlineStatus, usePWAInstall } from '@/src/hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { t } = useI18n();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          compact
            ? 'w-full min-h-[38px] px-3 rounded-lg flex items-center gap-2.5 text-xs font-medium text-[#176B5B] hover:bg-[#E8F2EF] transition-colors cursor-pointer'
            : 'inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#176B5B] hover:bg-[#115246] text-white transition-colors whitespace-nowrap cursor-pointer'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{t.common.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            compact
              ? 'w-full min-h-[38px] px-3 rounded-lg flex items-center gap-2.5 text-xs font-medium text-[#176B5B] hover:bg-[#E8F2EF] transition-colors cursor-pointer'
              : 'inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#DFE6E2] bg-white hover:bg-[#EFF3F1] text-[#14211D] transition-colors whitespace-nowrap cursor-pointer'
          }
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{t.common.installIos}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm bg-white border border-[#DFE6E2] rounded-2xl p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-semibold text-[#14211D]">
                  Install Daywell on iPhone or iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="p-1 text-[#65766F] hover:text-[#14211D] rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="space-y-2 text-sm text-[#485953] list-decimal list-inside leading-relaxed">
                <li>Tap the <strong>Share</strong> button in Safari&apos;s toolbar.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> to launch Daywell like a native app.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2 text-sm font-medium bg-[#176B5B] hover:bg-[#115246] text-white rounded-lg cursor-pointer"
              >
                {t.common.gotIt}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const { t } = useI18n();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="print:hidden fixed bottom-16 md:bottom-5 left-4 z-50 inline-flex items-center gap-2 px-3.5 py-2 bg-[#14211D] text-white text-xs font-medium rounded-lg shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#FBBF24]" />
      <span>{t.common.offlineViewing}</span>
    </div>
  );
}
