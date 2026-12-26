import { cookies } from "next/headers";
import { dict, type Lang } from "./i18n";
/** يقرأ اللغة والثيم من الكوكيز في السيرفر، فلا يحدث وميض عند التحميل */
export async function getPrefs() {
  const store = await cookies();
  const lang: Lang = store.get("lang")?.value === "en" ? "en" : "ar";
  const raw = store.get("theme")?.value;
  const theme = raw === "dark" || raw === "light" ? raw : undefined; // undefined = حسب الجهاز
  return { lang, theme, t: dict[lang] };
}
