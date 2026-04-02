import Link from "next/link";
import { cookies } from "next/headers";

import { auth, signOut } from "@/auth";
import { ACCESS_GRANT_COOKIE_NAME } from "@/lib/access-grant-cookie";

export default async function SiteHeader() {
  const session = await auth();

  async function logoutAction() {
    "use server";

    const cookieStore = await cookies();
    cookieStore.delete(ACCESS_GRANT_COOKIE_NAME);

    await signOut({ redirectTo: "/" });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/40 bg-white/75 backdrop-blur-lg">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="group inline-flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand)] text-lg font-bold text-white transition-transform group-hover:scale-105">
            م
          </span>
          <div>
            <p className="text-base font-black text-[var(--ink)] sm:text-lg">
              المغني في الرياضيات
            </p>
            <p className="text-xs text-[var(--ink-muted)]">منصة التعليم الثانوي</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-4 text-sm font-semibold text-[var(--ink)] md:flex">
          <Link href="/" className="nav-link">
            الرئيسية
          </Link>
          <Link href="/years/1" className="nav-link">
            السنة الأولى
          </Link>
          <Link href="/years/2" className="nav-link">
            السنة الثانية
          </Link>
          <Link href="/years/3" className="nav-link">
            السنة الثالثة
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {session?.user ? (
            <>
              <span className="hidden rounded-full bg-[var(--surface-2)] px-3 py-2 text-xs font-bold text-[var(--ink)] sm:inline-block">
                {session.user.name || session.user.email}
              </span>
              <form action={logoutAction}>
                <button type="submit" className="btn-secondary">
                  تسجيل الخروج
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="btn-secondary">
                دخول
              </Link>
              <Link href="/auth/register" className="btn-primary">
                إنشاء حساب
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
