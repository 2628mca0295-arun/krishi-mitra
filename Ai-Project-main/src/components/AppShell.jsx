import { useState } from 'react';
import { Maximize2, Smartphone } from 'lucide-react';

/**
 * Wraps the web app in an authentic mobile-app viewport on desktop
 * while allowing the user/examiner to toggle to full-width web mode.
 */
export default function AppShell({ children }) {
  const [wideMode, setWideMode] = useState(false);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#dff6e3] via-[#eaf9ed] to-[#d2f1d8] flex flex-col items-center justify-start md:py-5 md:px-4">
      <div className="hidden md:flex items-center justify-between w-full max-w-[960px] mb-3 px-2">
        <div className="flex items-center gap-2.5">
          <img src="/images/logo.png" alt="Krishi Mitra" className="w-8 h-8 object-contain" />
          <div>
            <span className="font-akaya text-xl font-bold text-[#1B5E20]">Krishi Mitra</span>
            <span className="ml-2 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/80 text-[#237A45] border border-[#b7dfc0]">
              Web Application
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setWideMode((v) => !v)}
          className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-full bg-white text-[#1B5E20] shadow-sm border border-[#c8e6c9] hover:bg-[#f1f8e9] transition"
        >
          {wideMode ? (
            <>
              <Smartphone className="w-3.5 h-3.5" />
              Mobile Frame
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5" />
              Wide Web View
            </>
          )}
        </button>
      </div>

      <div
        className={`w-full min-h-screen md:min-h-[820px] md:rounded-[32px] md:shadow-[0_20px_60px_rgba(15,42,29,0.16)] md:border-[6px] md:border-white/90 overflow-hidden relative flex flex-col transition-all duration-300 ${
          wideMode ? 'max-w-[960px]' : 'max-w-[440px]'
        }`}
      >
        {children}
      </div>
    </div>
  );
}
