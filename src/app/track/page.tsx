import { TrackForm } from "@/components/TrackForm";
import { getPrefs } from "@/lib/lang";
export default async function Track() {
  const { lang, t } = await getPrefs();
  return <div className="mx-auto max-w-xl px-5 py-10"><h1 className="mb-6 text-3xl font-extrabold text-heading">{t.track}</h1><TrackForm lang={lang} /></div>;
}
