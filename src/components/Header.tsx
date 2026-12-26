import { Download } from 'lucide-react';
import type { ActiveTab } from '../types/card';

interface HeaderProps {
  activeTab: ActiveTab;
  savedCount: number;
  isExporting: boolean;
  onSelectTab: (tab: ActiveTab) => void;
  onDownloadPng: () => void;
}

export function Header({
  activeTab,
  savedCount,
  isExporting,
  onSelectTab,
  onDownloadPng,
}: HeaderProps) {
  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'studio', label: 'Buat Kartu' },
    { id: 'koleksi', label: 'Koleksi Ucapan' },
    { id: 'tersimpan', label: savedCount > 0 ? `Tersimpan (${savedCount})` : 'Tersimpan' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#E7E5E0] bg-[#FAF9F6]">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onSelectTab('studio')}
          className="font-display text-xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] focus-visible:ring-offset-2 rounded-sm"
        >
          KadoKata
        </button>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] focus-visible:ring-offset-2 rounded-sm ${
                  isActive
                    ? 'text-[#1C1917]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#BE123C]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onDownloadPng}
          disabled={isExporting}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#BE123C] px-4 text-sm font-medium text-white transition-colors hover:bg-[#9F1239] disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] focus-visible:ring-offset-2"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{isExporting ? 'Menyimpan…' : 'Unduh PNG'}</span>
        </button>
      </div>

      {/* Mobile navigation strip keeping aggregate sticky height compact */}
      <nav
        aria-label="Navigasi seluler"
        className="flex md:hidden items-center gap-5 overflow-x-auto border-t border-[#E7E5E0]/70 px-4 h-11 text-sm font-medium"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(item.id)}
              className={`relative h-full whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE123C] ${
                isActive ? 'text-[#BE123C]' : 'text-[#57534E]'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#BE123C]"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
