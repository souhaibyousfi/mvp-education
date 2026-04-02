import Link from "next/link";

import { yearCards } from "@/lib/content";

export default function Home() {
  return (
    <section className="space-y-8">
      <div className="panel rounded-4xl p-6 sm:p-10">
        <p className="headline text-sm text-[var(--brand)]">صفحة هبوط مبدئية</p>
        <h1 className="headline mt-3 text-3xl leading-tight text-[var(--ink)] sm:text-5xl">
          منصة المغني في الرياضيات
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-[var(--ink-muted)] sm:text-lg">
          هذه النسخة الأولى للمنصة. تفاصيل صفحة الهبوط ستُضاف لاحقًا، والواجهة الآن
          تحتوي على ثلاث خانات فقط: السنة الأولى، السنة الثانية، السنة الثالثة.
        </p>
      </div>

      <div className="section-grid">
        {yearCards.map((year) => (
          <Link
            key={year.id}
            href={`/years/${year.id}`}
            className="group rounded-3xl border border-white/40 bg-white p-6 shadow-lg shadow-black/5 transition-transform hover:-translate-y-1"
          >
            <p className="headline text-xl text-[var(--ink)]">{year.label}</p>
            <p className="mt-2 text-sm leading-7 text-[var(--ink-muted)]">
              عند الضغط ستدخل إلى صفحة السنة، وتجد فيها الدروس المكتوبة والفيديوهات
              والبث المباشر وتسجيلات البث.
            </p>
            <span className="mt-4 inline-block text-sm font-bold text-[var(--brand)]">
              دخول السنة
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
