import { X } from 'lucide-react';
import { useI18n } from '@/src/hooks/useI18n';

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyModal({ open, onClose }: PrivacyModalProps) {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-modal-title"
        className="w-full max-w-lg max-h-[85vh] overflow-y-auto bg-white border border-[#DFE6E2] rounded-2xl p-6 lg:p-7 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="privacy-modal-title" className="text-lg font-semibold text-[#14211D]">
            {t.privacy.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.privacy.closeAria}
            className="p-1 text-[#65766F] hover:text-[#14211D] rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-[#485953] leading-relaxed">
          <section>
            <h3 className="text-xs font-semibold text-[#14211D] uppercase tracking-wider mb-1">
              {t.privacy.recordsTitle}
            </h3>
            <p>{t.privacy.recordsBody}</p>
          </section>

          <section>
            <h3 className="text-xs font-semibold text-[#14211D] uppercase tracking-wider mb-1">
              {t.privacy.aiTitle}
            </h3>
            <p>{t.privacy.aiBody}</p>
          </section>

          <section>
            <h3 className="text-xs font-semibold text-[#14211D] uppercase tracking-wider mb-1">
              {t.privacy.disclaimerTitle}
            </h3>
            <p>{t.privacy.disclaimerBody}</p>
          </section>

          <section>
            <h3 className="text-xs font-semibold text-[#14211D] uppercase tracking-wider mb-1">
              {t.privacy.controlsTitle}
            </h3>
            <p>{t.privacy.controlsBody}</p>
          </section>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 bg-[#176B5B] hover:bg-[#115246] text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          {t.common.close}
        </button>
      </div>
    </div>
  );
}
