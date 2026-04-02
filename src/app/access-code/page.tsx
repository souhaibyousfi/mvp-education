import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import {
  ACCESS_GRANT_COOKIE_NAME,
  createAccessGrantCookieValue,
  readAccessGrantCookie,
} from "@/lib/access-grant-cookie";
import { hasActiveGrant, verifyStudentCode } from "@/lib/db";
import { requireAuth } from "@/lib/guards";

type AccessCodePageProps = {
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

async function submitCode(formData: FormData) {
  "use server";

  const nextPath = normalizeNextPath(String(formData.get("next") ?? "/"));
  const code = String(formData.get("code") ?? "").trim();

  const session = await auth();

  if (!session?.user?.id || !session.user.email) {
    redirect(`/auth/login?next=${encodeURIComponent(nextPath)}`);
  }

  if (!code) {
    redirect(
      `/access-code?next=${encodeURIComponent(nextPath)}&error=${encodeURIComponent("أدخل رمز الوصول")}`,
    );
  }

  const result = await verifyStudentCode({
    userId: session.user.id,
    userEmail: session.user.email,
    code,
  });

  if (!result.ok) {
    if (result.reason === "no-code") {
      redirect(
        `/access-code?next=${encodeURIComponent(nextPath)}&error=${encodeURIComponent("لا يوجد رمز مخصص لهذا الحساب بعد. تواصل مع الأستاذ.")}`,
      );
    }

    if (result.reason === "expired") {
      redirect(
        `/access-code?next=${encodeURIComponent(nextPath)}&error=${encodeURIComponent("رمز الوصول منتهي الصلاحية. تواصل مع الأستاذ.")}`,
      );
    }

    if (result.reason === "locked") {
      redirect(
        `/access-code?next=${encodeURIComponent(nextPath)}&error=${encodeURIComponent("تم إيقاف المحاولة مؤقتًا بسبب إدخالات خاطئة متعددة.")}`,
      );
    }

    const remaining = result.remainingAttempts ?? 0;
    redirect(
      `/access-code?next=${encodeURIComponent(nextPath)}&error=${encodeURIComponent(`الرمز غير صحيح. المحاولات المتبقية: ${remaining}`)}`,
    );
  }

  const cookieStore = await cookies();
  cookieStore.set({
    name: ACCESS_GRANT_COOKIE_NAME,
    value: createAccessGrantCookieValue(session.user.id, result.expiresAt),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(result.expiresAt),
  });

  redirect(nextPath);
}

export default async function AccessCodePage({ searchParams }: AccessCodePageProps) {
  const params = await searchParams;
  const nextPath = normalizeNextPath(params.next);

  const user = await requireAuth(`/access-code?next=${encodeURIComponent(nextPath)}`);
  const cookieStore = await cookies();
  const cookieGrant = readAccessGrantCookie(
    cookieStore.get(ACCESS_GRANT_COOKIE_NAME)?.value,
  );
  const alreadyGranted = await hasActiveGrant(user.id);

  if (alreadyGranted && cookieGrant?.userId === user.id) {
    redirect(nextPath);
  }

  return (
    <section className="mx-auto w-full max-w-lg">
      <div className="panel rounded-4xl p-6 sm:p-8">
        <p className="headline text-sm text-[var(--brand)]">رمز الوصول</p>
        <h1 className="headline mt-2 text-3xl text-[var(--ink)]">
          أدخل الرمز الخاص بك
        </h1>
        <p className="mt-3 text-sm leading-7 text-[var(--ink-muted)]">
          هذا الرمز يتم تسليمه لك من الأستاذ بشكل يدوي. بعد إدخاله بنجاح، لن تحتاج
          لإدخاله كل مرة من نفس المتصفح.
        </p>

        {params.error ? (
          <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {params.error}
          </p>
        ) : null}

        <form action={submitCode} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={nextPath} />
          <div>
            <label htmlFor="code" className="mb-2 block text-sm font-bold">
              رمز الوصول
            </label>
            <input
              id="code"
              name="code"
              type="text"
              className="input-field"
              placeholder="مثال: A1B2C3D4"
              required
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            تأكيد الرمز
          </button>
        </form>
      </div>
    </section>
  );
}
