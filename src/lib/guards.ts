import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import {
  ACCESS_GRANT_COOKIE_NAME,
  readAccessGrantCookie,
} from "@/lib/access-grant-cookie";
import { hasActiveGrant } from "@/lib/db";

type AuthIdentity = {
  id: string;
  email: string;
  name: string | null;
};

export async function requireAuth(nextPath: string): Promise<AuthIdentity> {
  const session = await auth();
  const user = session?.user;

  if (!user?.id || !user.email) {
    redirect(`/auth/login?next=${encodeURIComponent(nextPath)}`);
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name ?? null,
  };
}

export async function requireContentAccess(nextPath: string): Promise<AuthIdentity> {
  const user = await requireAuth(nextPath);
  const hasGrant = await hasActiveGrant(user.id);
  const cookieStore = await cookies();
  const grantCookie = readAccessGrantCookie(
    cookieStore.get(ACCESS_GRANT_COOKIE_NAME)?.value,
  );

  if (!hasGrant || !grantCookie || grantCookie.userId !== user.id) {
    redirect(`/access-code?next=${encodeURIComponent(nextPath)}`);
  }

  return user;
}
