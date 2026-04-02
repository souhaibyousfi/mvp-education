import Link from "next/link";
import { notFound } from "next/navigation";

import { getYearContent } from "@/lib/content";
import { requireContentAccess } from "@/lib/guards";

type YearLivePageProps = {
  params: Promise<{ year: string }>;
};

export default async function YearLivePage({ params }: YearLivePageProps) {
  const { year } = await params;
  const content = getYearContent(year);

  if (!content) {
    notFound();
  }

  await requireContentAccess(`/years/${year}/live`);

  return (
    <section className="space-y-6">
      <div className="panel rounded-4xl p-6 sm:p-8">
        <p className="headline text-sm text-[var(--brand)]">{content.label}</p>
        <h1 className="headline mt-2 text-3xl text-[var(--ink)]">البثوث المباشرة</h1>
      </div>

      <div className="space-y-4">
        {content.live.map((item) => (
          <article
            key={item.id}
            className="rounded-3xl border border-white/40 bg-white p-5 shadow-lg shadow-black/5"
          >
            <h2 className="text-lg font-black text-[var(--ink)]">{item.title}</h2>
            <Link
              href={item.streamUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex rounded-full bg-[var(--surface-2)] px-4 py-2 text-sm font-bold text-[var(--ink)]"
            >
              الدخول إلى رابط البث
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
