import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/server/prisma";
import { COOKIE_NAME, signAuthToken } from "@/lib/server/auth";

const schema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  studentCode: z.string().trim().min(1).max(50),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "اطلاعات ثبت‌نام معتبر نیست." }, { status: 400 });

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: "این ایمیل قبلاً ثبت شده است." }, { status: 409 });

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: { email, passwordHash: await bcrypt.hash(parsed.data.password, 12) },
    });
    await tx.profile.create({
      data: {
        id: created.id,
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        studentCode: parsed.data.studentCode,
      },
    });
    await tx.userRole.create({ data: { userId: created.id, role: "student" } });
    return created;
  });

  const response = NextResponse.json({ ok: true }, { status: 201 });
  response.cookies.set(COOKIE_NAME, signAuthToken(user.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
