import { ShieldCheck } from 'lucide-react';

interface ConsentSectionProps {
  consent: boolean;
  onConsentChange: (value: boolean) => void;
}

export const ConsentSection: React.FC<ConsentSectionProps> = ({
  consent,
  onConsentChange,
}) => {
  return (
    <div className="rounded-2xl border border-brand-200/80 bg-brand-50/40 p-5 backdrop-blur-sm shadow-xs">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center shrink-0 mt-0.5">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="flex-1 space-y-2">
          <h4 className="text-sm font-semibold text-zinc-900">
            Privacy & Explicit AI Processing Consent
          </h4>
          <p className="text-xs text-zinc-600 leading-relaxed">
            By proceeding, you grant explicit consent for FitMe AI to transmit and process your uploaded photos using our secure server-side virtual try-on engine.
          </p>
          <ul className="text-[11px] text-zinc-500 list-disc list-inside space-y-1">
            <li>Your photos are processed privately in isolated temporary storage with auto-expiration (30 minutes).</li>
            <li>Images are never used to train public AI models or for advertising.</li>
            <li>You can permanently delete your images and job history anytime using the “Delete My Photos” button.</li>
            <li>
              <strong>Fitting Disclaimer:</strong> AI virtual try-on generates a synthetic visual visualization and does not guarantee exact real-world garment size, tailoring, or physical drape.
            </li>
          </ul>

          <label className="flex items-center gap-2.5 pt-2 cursor-pointer select-none group">
            <input
              type="checkbox"
              checked={consent}
              onChange={e => onConsentChange(e.target.checked)}
              className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 border-zinc-300 transition cursor-pointer"
            />
            <span className="text-xs font-medium text-zinc-900 group-hover:text-brand-700">
              I understand and give my explicit consent to process my photos for AI virtual try-on.
            </span>
          </label>
        </div>
      </div>
    </div>
  );
};
