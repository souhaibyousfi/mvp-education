import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";

import { signIn } from "@/auth";
import { createCredentialUser } from "@/lib/db";

const registerSchema = z
  .object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    confirmPassword: z.string().min(6),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "كلمتا المرور غير متطابقتين",
    path: ["confirmPassword"],
  });

type RegisterPageProps = {
  searchParams: Promise<{
    next?: string;
    error?: string;
  }>;
};

function normalizeNextPath(nextParam?: string) {
  if (!nextParam || !nextParam.startsWith("/")) {
    return "/";
  }

  return nextParam;
}

async function registerAction(formData: FormData) {
  "use server";

  const raw = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? "").trim(),
    confirmPassword: String(formData.get("confirmPassword") ?? "").trim(),
  };

  const nextPath = normalizeNextPath(String(formData.get("next") ?? "/"));
  const parsed = registerSchema.safeParse(raw);

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "البيانات غير صحيحة";
    redirect(
      `/auth/register?next=${encodeURIComponent(nextPath)}&error=${encodeURIComponent(firstError)}`,
    );
  }

  try {
    await createCredentialUser({
      email: parsed.data.email,
      name: parsed.data.name,
      password: parsed.data.password,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_ALREADY_EXISTS") {
      redirect(
        `/auth/register?next=${encodeURIComponent(nextPath)}&error=${encodeURIComponent("هذا البريد مستخدم من قبل")}`,
      );
    }

    throw error;
  }

  await signIn("credentials", {
    email: parsed.data.email,
    password: parsed.data.password,
    redirectTo: nextPath,
  });
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = await searchParams;
  const nextPath = normalizeNextPath(params.next);

  return (
    <section className="mx-auto w-full max-w-lg">
      <div className="panel rounded-4xl p-6 sm:p-8">
        <p className="headline text-sm text-[var(--brand)]">إنشاء حساب</p>
        <h1 className="headline mt-2 text-3xl text-[var(--ink)]">ابدأ الآن</h1>
        <p className="mt-3 text-sm leading-7 text-[var(--ink-muted)]">
          بعد إنشاء الحساب، سيتم طلب رمز الوصول عند دخول المحتوى.
        </p>

        {params.error ? (
          <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {params.error}
          </p>
        ) : null}

        <form action={registerAction} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={nextPath} />

          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-bold">
              الاسم
            </label>
            <input
              id="name"
              name="name"
              type="text"
              className="input-field"
              placeholder="اسم الطالب"
              required
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-bold">
              البريد الإلكتروني
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="input-field"
              placeholder="name@example.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-bold">
              كلمة المرور
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className="input-field"
              placeholder="********"
              minLength={6}
              required
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="mb-2 block text-sm font-bold">
              تأكيد كلمة المرور
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              className="input-field"
              placeholder="********"
              minLength={6}
              required
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            إنشاء الحساب
          </button>
        </form>

        <p className="mt-6 text-sm text-[var(--ink-muted)]">
          لديك حساب مسبقًا؟{" "}
          <Link href={`/auth/login?next=${encodeURIComponent(nextPath)}`} className="font-bold text-[var(--brand)]">
            تسجيل الدخول
          </Link>
        </p>
      </div>
    </section>
  );
}
