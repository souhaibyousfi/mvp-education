import { NextResponse } from "next/server";
import { z } from "zod";

import { setStudentAccessCode } from "@/lib/db";
import { generateAccessCode } from "@/lib/security";

const issueSchema = z.object({
  email: z.string().email(),
  expiresAt: z.string().datetime().optional(),
  days: z.number().int().min(1).max(365).optional(),
  code: z.string().min(6).max(20).optional(),
});

export async function POST(request: Request) {
  const teacherKey = process.env.TEACHER_ISSUE_KEY;
  const receivedKey = request.headers.get("x-teacher-key");

  if (!teacherKey || teacherKey !== receivedKey) {
    return NextResponse.json(
      { error: "UNAUTHORIZED" },
      {
        status: 401,
      },
    );
  }

  const body = (await request.json().catch(() => null)) as unknown;
  const parsed = issueSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "INVALID_PAYLOAD" },
      {
        status: 400,
      },
    );
  }

  const days = parsed.data.days ?? 30;
  const expiresAt =
    parsed.data.expiresAt ??
    new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

  const code = parsed.data.code?.trim().toUpperCase() ?? generateAccessCode(8);

  await setStudentAccessCode({
    email: parsed.data.email,
    code,
    expiresAt,
  });

  return NextResponse.json({
    email: parsed.data.email,
    code,
    expiresAt,
  });
}
