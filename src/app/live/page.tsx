import Link from "next/link";

import { getYearContent, yearCards } from "@/lib/content";
import { requireContentAccess } from "@/lib/guards";

export default async function LivePage() {
  await requireContentAccess("/live");

  return (
    <section className="space-y-6">
      <div className="panel rounded-4xl p-6 sm:p-8">
        <p className="headline text-sm text-[var(--brand)]">المباشر</p>
        <h1 className="headline mt-2 text-3xl text-[var(--ink)]">
          روابط البث المباشر
        </h1>
        <p className="mt-3 text-sm leading-7 text-[var(--ink-muted)]">
          اختر السنة المطلوبة للدخول إلى رابط البث الحالي.
        </p>
      </div>

      <div className="section-grid">
        {yearCards.map((year) => {
          const liveItems = getYearContent(year.id)?.live ?? [];

          return (
            <article
              key={year.id}
              className="rounded-3xl border border-white/40 bg-white p-6 shadow-lg shadow-black/5"
            >
              <h2 className="headline text-2xl text-[var(--ink)]">{year.label}</h2>

              {liveItems.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--ink-muted)]">
                  لا يوجد بث مباشر مضاف حاليًا.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {liveItems.map((item) => (
                    <Link
                      key={item.id}
                      href={item.streamUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900"
                    >
                      {item.title}
                    </Link>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
