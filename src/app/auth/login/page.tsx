import Link from "next/link";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

import { signIn } from "@/auth";

type LoginPageProps = {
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

async function loginWithCredentials(formData: FormData) {
  "use server";

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "").trim();
  const nextPath = normalizeNextPath(String(formData.get("next") ?? "/"));

  if (!email || !password) {
    redirect(
      `/auth/login?next=${encodeURIComponent(nextPath)}&error=${encodeURIComponent("أدخل البريد وكلمة المرور")}`,
    );
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: nextPath,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect(
        `/auth/login?next=${encodeURIComponent(nextPath)}&error=${encodeURIComponent("بيانات الدخول غير صحيحة")}`,
      );
    }

    throw error;
  }
}

async function loginWithGoogle(formData: FormData) {
  "use server";

  const nextPath = normalizeNextPath(String(formData.get("next") ?? "/"));
  await signIn("google", { redirectTo: nextPath });
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = normalizeNextPath(params.next);
  const error = params.error;
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  );

  return (
    <section className="mx-auto w-full max-w-lg">
      <div className="panel rounded-4xl p-6 sm:p-8">
        <p className="headline text-sm text-[var(--brand)]">تسجيل الدخول</p>
        <h1 className="headline mt-2 text-3xl text-[var(--ink)]">أهلا بعودتك</h1>
        <p className="mt-3 text-sm leading-7 text-[var(--ink-muted)]">
          ادخل إلى حسابك لمتابعة المحتوى الدراسي، ثم أدخل رمز الوصول الخاص بك.
        </p>

        {error ? (
          <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </p>
        ) : null}

        <form action={loginWithCredentials} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={nextPath} />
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
              required
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            دخول
          </button>
        </form>

        {googleEnabled ? (
          <form action={loginWithGoogle} className="mt-3">
            <input type="hidden" name="next" value={nextPath} />
            <button type="submit" className="btn-secondary w-full">
              متابعة عبر Google
            </button>
          </form>
        ) : null}

        <p className="mt-6 text-sm text-[var(--ink-muted)]">
          لا تملك حسابًا؟{" "}
          <Link href={`/auth/register?next=${encodeURIComponent(nextPath)}`} className="font-bold text-[var(--brand)]">
            إنشاء حساب جديد
          </Link>
        </p>
      </div>
    </section>
  );
}
