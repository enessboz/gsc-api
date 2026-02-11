"use client";

import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";

const pathLabels: Record<string, string> = {
  "/": "Genel Bakis",
  "/upload": "Veri Yukle",
  "/analysis": "Analiz Sonuclari",
  "/analysis/rising-keywords": "Yukselen Kelimeler",
  "/analysis/risky-keywords": "Riskli Kelimeler",
  "/analysis/zero-click": "Sifir Tiklama Alan Sayfalar",
  "/analysis/declining-pages": "Trafigi Dusen Sayfalar",
  "/reports": "Raporlar",
  "/settings": "Ayarlar",
};

export function Header() {
  const pathname = usePathname();

  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbs: { label: string; path: string }[] = [
    { label: "Ana Sayfa", path: "/" },
  ];

  let currentPath = "";
  for (const seg of segments) {
    currentPath += `/${seg}`;
    const label = pathLabels[currentPath];
    if (label) {
      breadcrumbs.push({ label, path: currentPath });
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center border-b border-slate-200 bg-white/80 backdrop-blur-sm px-6">
      <nav className="flex items-center gap-1 text-sm">
        {breadcrumbs.map((crumb, idx) => (
          <span key={crumb.path} className="flex items-center gap-1">
            {idx > 0 && (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span
              className={
                idx === breadcrumbs.length - 1
                  ? "font-medium text-slate-900"
                  : "text-slate-500"
              }
            >
              {crumb.label}
            </span>
          </span>
        ))}
      </nav>
    </header>
  );
}
