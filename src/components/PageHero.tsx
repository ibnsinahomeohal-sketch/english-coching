import React from "react";
import { LucideIcon } from "lucide-react";

interface PageHeroProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  darkColor?: string;
  pattern?: React.ReactNode;
  badge?: string;
}

export function PageHero({ title, subtitle, icon: Icon, badge }: PageHeroProps) {
  return (
    <div className="bg-gradient-to-r from-[#0e4a2b] via-[#14643a] to-[#1c7c49] text-white rounded-2xl px-6 py-5 mb-6 flex items-center gap-4">
      <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 text-white flex items-center justify-center shrink-0">
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="text-lg md:text-xl font-display font-bold text-white truncate">
            {title}
          </h1>
          {badge && (
            <span className="text-xs font-medium text-emerald-100/85 hidden sm:inline">
              · {badge}
            </span>
          )}
        </div>
        <p className="text-sm text-emerald-50/85 mt-0.5 truncate">{subtitle}</p>
      </div>
    </div>
  );
}
