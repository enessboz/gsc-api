"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Upload,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  MousePointer2Off,
  TrendingDown,
  FileText,
  Settings,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  {
    label: "Genel Bakis",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Veri Yukle",
    href: "/upload",
    icon: Upload,
  },
  {
    label: "Analiz Sonuclari",
    href: "/analysis",
    icon: BarChart3,
    children: [
      { label: "Yukselen Kelimeler", href: "/analysis/rising-keywords", icon: TrendingUp },
      { label: "Riskli Kelimeler", href: "/analysis/risky-keywords", icon: AlertTriangle },
      { label: "Sifir Tiklama", href: "/analysis/zero-click", icon: MousePointer2Off },
      { label: "Dusen Sayfalar", href: "/analysis/declining-pages", icon: TrendingDown },
    ],
  },
  {
    label: "Raporlar",
    href: "/reports",
    icon: FileText,
  },
  {
    label: "Ayarlar",
    href: "/settings",
    icon: Settings,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-slate-900 text-slate-300 flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-700/50">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600">
          <Search className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-white">GSC Analiz</h1>
          <p className="text-xs text-slate-400">Search Console Araci</p>
        </div>
      </div>

      {/* Navigasyon */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.children &&
              item.children.some((c) => pathname === c.href));
          const Icon = item.icon;

          return (
            <div key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-indigo-600/20 text-indigo-400"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                )}
              >
                <Icon className="h-[18px] w-[18px] flex-shrink-0" />
                {item.label}
              </Link>

              {/* Alt menuler */}
              {item.children && isActive && (
                <div className="ml-4 mt-1 space-y-0.5 border-l border-slate-700 pl-3">
                  {item.children.map((child) => {
                    const ChildIcon = child.icon;
                    const isChildActive = pathname === child.href;
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
                          isChildActive
                            ? "text-indigo-400 bg-indigo-600/10"
                            : "text-slate-500 hover:text-slate-300 hover:bg-slate-800/50"
                        )}
                      >
                        <ChildIcon className="h-3.5 w-3.5 flex-shrink-0" />
                        {child.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Alt bilgi */}
      <div className="border-t border-slate-700/50 p-4">
        <p className="text-xs text-slate-500">GSC Analiz Araci v1.0</p>
      </div>
    </aside>
  );
}
