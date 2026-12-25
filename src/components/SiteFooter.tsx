interface SiteFooterProps {
  onGoHome: () => void;
  onGoWorkbench: () => void;
  onGoKits: () => void;
  onGoSubmit: () => void;
  onGoPrivacy: () => void;
}

export function SiteFooter({
  onGoHome,
  onGoWorkbench,
  onGoKits,
  onGoSubmit,
  onGoPrivacy,
}: SiteFooterProps) {
  return (
    <footer className="mt-auto border-t border-[#e7e7e4] bg-white">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-5 py-8 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-xs">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2 text-[#18181b] cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 text-[#18181b]"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M4 5.5C4 4.67 4.67 4 5.5 4h13c.83 0 1.5.67 1.5 1.5S19.33 7 18.5 7H7v4h8.5c.83 0 1.5.67 1.5 1.5S16.33 14 15.5 14H7v4.5c0 .83-.67 1.5-1.5 1.5S4 19.33 4 18.5v-13Z" />
              </svg>
              <span className="font-wordmark text-[18px] font-semibold leading-none tracking-[-0.02em]">
                formue
              </span>
            </button>
            <p className="mt-2 text-[12.5px] leading-[1.55] text-[#6e6e73]">
              Visual design-taste workbench for real web applications. Zero-login compilation to SKILL.md, DESIGN.md, and Tailwind v4 tokens.
            </p>
          </div>

          <div className="flex flex-wrap gap-10 text-[13px]">
            <div>
              <div className="mb-2 text-[12px] font-medium text-[#18181b]">Product</div>
              <ul className="space-y-1.5 text-[#6e6e73]">
                <li>
                  <button
                    type="button"
                    onClick={onGoWorkbench}
                    className="hover:text-[#18181b] cursor-pointer"
                  >
                    Workbench
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onGoKits}
                    className="hover:text-[#18181b] cursor-pointer"
                  >
                    Starter kits
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onGoSubmit}
                    className="hover:text-[#18181b] cursor-pointer"
                  >
                    Submit a kit
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <div className="mb-2 text-[12px] font-medium text-[#18181b]">Resources</div>
              <ul className="space-y-1.5 text-[#6e6e73]">
                <li>
                  <button
                    type="button"
                    onClick={onGoPrivacy}
                    className="hover:text-[#18181b] cursor-pointer"
                  >
                    Privacy
                  </button>
                </li>
                <li>
                  <a
                    href="https://github.com/Auvryy/formue"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#18181b]"
                  >
                    GitHub repository
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/Auvryy/formue/issues"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#18181b]"
                  >
                    Issues &amp; feedback
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efefec] pt-4 text-[12px] text-[#6e6e73]">
          <span>Client-side static studio · Starter kits licensed CC0-1.0</span>
          <span className="font-code text-[11px]">schema: formue/v1</span>
        </div>
      </div>
    </footer>
  );
}
