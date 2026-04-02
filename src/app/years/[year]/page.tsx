import { notFound } from "next/navigation";

import SectionCard from "@/components/SectionCard";
import { getYearContent } from "@/lib/content";

type YearHomePageProps = {
  params: Promise<{ year: string }>;
};

export default async function YearHomePage({ params }: YearHomePageProps) {
  const { year } = await params;
  const content = getYearContent(year);

  if (!content) {
    notFound();
  }

  return (
    <section className="space-y-6">
      <div className="panel rounded-4xl p-6 sm:p-8">
        <p className="headline text-sm text-[var(--brand)]">{content.label}</p>
        <h1 className="headline mt-2 text-3xl text-[var(--ink)]">محتوى السنة</h1>
        <p className="mt-3 text-sm leading-7 text-[var(--ink-muted)]">
          اختر القسم الذي تريد الدخول إليه.
        </p>
      </div>

      <div className="section-grid">
        <SectionCard
          title="الدروس المكتوبة"
          description="قائمة الدروس بصيغة PDF الخاصة بهذه السنة."
          href={`/years/${content.id}/lessons`}
          tone="warm"
        />
        <SectionCard
          title="الفيديوهات"
          description="عند الضغط ستظهر لك قائمة فيديوهات السنة."
          href={`/years/${content.id}/videos`}
          tone="mint"
        />
        <SectionCard
          title="البثوث المباشرة"
          description="دخول سريع إلى روابط البث المباشر."
          href={`/years/${content.id}/live`}
          tone="sun"
        />
        <SectionCard
          title="الفيديوهات المسجلة للبث"
          description="مكتبة التسجيلات السابقة للحصص المباشرة."
          href={`/years/${content.id}/recorded`}
          tone="ink"
        />
      </div>
    </section>
  );
}
