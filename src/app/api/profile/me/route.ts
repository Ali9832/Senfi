import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuth } from "@/lib/server/auth";
import { prisma } from "@/lib/server/prisma";

// GET /api/profile/me
// دریافت خوابگاه محل سکونت دانشجو
export async function GET() {
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await prisma.profile.findUnique({
    where: { id: auth.userId },
    select: { residentBuildingId: true },
  });

  return NextResponse.json({ profile });
}

// PATCH /api/profile/me
// ثبت یا تغییر خوابگاه محل سکونت دانشجو
export async function PATCH(req: NextRequest) {
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { residentBuildingId: string | null };
  try {
    const json = await req.json();
    body = z
      .object({ residentBuildingId: z.string().uuid().nullable() })
      .parse(json);
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (body.residentBuildingId) {
    const building = await prisma.building.findFirst({
      where: { id: body.residentBuildingId, kind: "dorm" },
      select: { id: true },
    });
    if (!building) {
      return NextResponse.json(
        { error: "The selected building is not a dormitory." },
        { status: 400 }
      );
    }
  }

  const existingProfile = await prisma.profile.findUnique({
    where: { id: auth.userId },
    select: { id: true },
  });
  if (!existingProfile) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }

  const profile = await prisma.profile.update({
    where: { id: auth.userId },
    data: { residentBuildingId: body.residentBuildingId },
    select: { residentBuildingId: true },
  });

  return NextResponse.json({ profile });
}
