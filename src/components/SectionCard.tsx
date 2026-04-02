import Link from "next/link";

type SectionCardProps = {
  title: string;
  description: string;
  href: string;
  tone: "warm" | "mint" | "sun" | "ink";
};

const toneClasses: Record<SectionCardProps["tone"], string> = {
  warm: "from-[#f97316] to-[#fb923c]",
  mint: "from-[#0f766e] to-[#14b8a6]",
  sun: "from-[#ca8a04] to-[#f59e0b]",
  ink: "from-[#1e293b] to-[#334155]",
};

export default function SectionCard({
  title,
  description,
  href,
  tone,
}: SectionCardProps) {
  return (
    <Link
      href={href}
      className="group relative overflow-hidden rounded-3xl border border-white/40 bg-white p-6 shadow-lg shadow-black/5 transition-all hover:-translate-y-1 hover:shadow-xl"
    >
      <span
        className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${toneClasses[tone]}`}
      />
      <h3 className="text-xl font-black text-[var(--ink)]">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-[var(--ink-muted)]">{description}</p>
      <span className="mt-4 inline-block text-sm font-bold text-[var(--brand)]">
        دخول القسم
      </span>
    </Link>
  );
}
