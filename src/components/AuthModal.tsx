import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { IS_V2_API_ENABLED } from '../utils/api';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onGithubSignIn: () => void;
  onPreviewSignIn: () => void;
  onGoPrivacy: () => void;
}

export function AuthModal({
  open,
  onClose,
  onGithubSignIn,
  onPreviewSignIn,
  onGoPrivacy,
}: AuthModalProps) {
  const [githubClicked, setGithubClicked] = useState(false);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
      setGithubClicked(false);
    } else if (prevFocusRef.current) {
      prevFocusRef.current.focus();
      prevFocusRef.current = null;
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to formue"
    >
      <div
        className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="sheet-enter relative z-10 w-full max-w-[400px] overflow-hidden rounded-2xl border border-[#e5e5e2] bg-white shadow-[0_24px_60px_-20px_rgba(24,24,27,0.22)]">
        <div className="flex items-start justify-between px-6 pt-6 pb-4">
          <div>
            <div className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#18181b] text-white">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M4 5.5C4 4.67 4.67 4 5.5 4h13c.83 0 1.5.67 1.5 1.5S19.33 7 18.5 7H7v4h8.5c.83 0 1.5.67 1.5 1.5S16.33 14 15.5 14H7v4.5c0 .83-.67 1.5-1.5 1.5S4 19.33 4 18.5v-13Z" />
              </svg>
            </div>
            <h2 className="font-wordmark text-[24px] font-medium leading-tight tracking-[-0.02em] text-[#18181b]">
              Sign in to formue
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#63636b]">
              Publish starter kits, manage your contributor profile, and submit domain add-ons. Exporting stays free without an account.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="pressable inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#6e6e73] hover:bg-[#f5f5f4] hover:text-[#18181b] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2.5 px-6 pb-5">
          <button
            type="button"
            onClick={() => {
              if (IS_V2_API_ENABLED) {
                onGithubSignIn();
              } else {
                setGithubClicked(true);
              }
            }}
            className="pressable flex h-10 w-full items-center justify-center gap-2.5 rounded-xl bg-[#18181b] px-4 text-[13.5px] font-medium text-white hover:bg-[#27272a] cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
              <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.7 5.39-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
            <span>Continue with GitHub</span>
          </button>

          {githubClicked && !IS_V2_API_ENABLED && (
            <div className="disclosure-enter rounded-xl border border-[#e7e7e4] bg-[#fafaf9] p-3 text-[12px] leading-[1.5] text-[#63636b]">
              Running in static zero-backend mode. Enable Cloudflare Workers API (VITE_API_ENABLED=true) for live GitHub OAuth, or preview signed-in contributor views below.
            </div>
          )}

          {!IS_V2_API_ENABLED && (
            <button
              type="button"
              onClick={() => {
                onPreviewSignIn();
                onClose();
              }}
              className="pressable flex h-9 w-full items-center justify-center rounded-xl border border-[#e5e5e2] bg-[#fafaf9] px-4 text-[12.5px] font-medium text-[#18181b] hover:bg-[#f2f2f0] cursor-pointer"
            >
              Preview contributor navigation (@auvryy)
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#efefec] bg-[#fafaf9] px-6 py-3 text-[11.5px] text-[#6e6e73]">
          <span>Public profile only · zero repo access</span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onGoPrivacy();
            }}
            className="font-medium text-[#18181b] hover:underline cursor-pointer"
          >
            Privacy
          </button>
        </div>
      </div>
    </div>
  );
}
