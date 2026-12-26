"use client";
import { useRouter } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import type { Lang } from "@/lib/i18n";

const save = (k: string, v: string) => { document.cookie = `${k}=${v};path=/;max-age=31536000;samesite=lax`; };

/** زرارا اللغة والوضع الليلي. الاختيار يحفظ لمدة سنة */
export function Toggles({ lang, light, dark }: { lang: Lang; light: string; dark: string }) {
  const router = useRouter();
  const toggleTheme = () => {
    const root = document.documentElement;
    const isDark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = isDark ? "light" : "dark";
    save("theme", root.dataset.theme);
  };
  return (
    <div className="flex items-center gap-2">
      <button type="button" className="chip" lang={lang === "ar" ? "en" : "ar"}
        onClick={() => { save("lang", lang === "ar" ? "en" : "ar"); router.refresh(); }}>
        {lang === "ar" ? "English" : "العربية"}
      </button>
      <button type="button" className="chip" onClick={toggleTheme} aria-label={`${light} / ${dark}`}>
        <Moon size={18} className="icon-moon" /><Sun size={18} className="icon-sun" />
      </button>
    </div>
  );
}
