import Link from "next/link";
import { notFound } from "next/navigation";

import { getYearContent } from "@/lib/content";
import { requireContentAccess } from "@/lib/guards";

type RecordedPageProps = {
  params: Promise<{ year: string }>;
};

export default async function RecordedPage({ params }: RecordedPageProps) {
  const { year } = await params;
  const content = getYearContent(year);

  if (!content) {
    notFound();
  }

  await requireContentAccess(`/years/${year}/recorded`);

  return (
    <section className="space-y-6">
      <div className="panel rounded-4xl p-6 sm:p-8">
        <p className="headline text-sm text-[var(--brand)]">{content.label}</p>
        <h1 className="headline mt-2 text-3xl text-[var(--ink)]">
          الفيديوهات المسجلة للبث
        </h1>
      </div>

      <div className="space-y-4">
        {content.recorded.map((video) => (
          <article
            key={video.id}
            className="rounded-3xl border border-white/40 bg-white p-5 shadow-lg shadow-black/5"
          >
            <h2 className="text-lg font-black text-[var(--ink)]">{video.title}</h2>
            <Link
              href={video.videoUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex rounded-full bg-[var(--surface-2)] px-4 py-2 text-sm font-bold text-[var(--ink)]"
            >
              مشاهدة التسجيل
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
