import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuth } from "@/lib/server/auth";
import { prisma } from "@/lib/server/prisma";

// GET /api/buildings?kind=dorm
// دریافت لیست ساختمان‌ها با فیلتر اختیاری نوع
export async function GET(req: NextRequest) {
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const kindParam = req.nextUrl.searchParams.get("kind") ?? undefined;
  const kindResult = z
    .enum(["faculty", "dorm", "cafeteria", "other"])
    .optional()
    .safeParse(kindParam);

  if (!kindResult.success) {
    return NextResponse.json({ error: "Invalid kind parameter." }, { status: 400 });
  }

  const buildings = await prisma.building.findMany({
    where: kindResult.data ? { kind: kindResult.data } : undefined,
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ buildings });
}
