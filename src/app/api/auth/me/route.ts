import { NextResponse } from "next/server";
import { getAuth } from "@/lib/server/auth";
import { prisma } from "@/lib/server/prisma";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    include: { profile: true },
  });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      firstName: user.profile?.firstName ?? null,
      lastName: user.profile?.lastName ?? null,
      studentCode: user.profile?.studentCode ?? null,
      roles: auth.roles,
      studentProfile: user.profile ? {
        housing: user.profile.residentBuildingId ? "resident" : "non_resident",
        dormId: user.profile.residentBuildingId,
      } : undefined,
      dormScope: user.profile?.residentBuildingId ? [user.profile.residentBuildingId] : [],
    },
  });
}
