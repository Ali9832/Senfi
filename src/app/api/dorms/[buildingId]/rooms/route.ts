import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BuildingKind, AppRole } from "@prisma/client";
import { getAuth, hasRole } from "@/lib/server/auth";
import { prisma } from "@/lib/server/prisma";
import { Prisma } from "@prisma/client";

const dormRoomInput = z
  .object({
    number: z.string().trim().min(1).max(100).regex(/^[0-9]+$/),
    block: z.string().trim().min(1).max(100),
    floor: z.string().trim().min(1).max(100),
    capacity: z.number().int().min(1).max(1000),
  })
  .strict();

type Params = Promise<{ buildingId: string }>;

// GET /api/dorms/[buildingId]/rooms
// دریافت اتاق‌های یک خوابگاه
export async function GET(req: NextRequest, { params }: { params: Params }) {
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { buildingId } = await params;
  const idResult = z.string().uuid().safeParse(buildingId);
  if (!idResult.success) {
    return NextResponse.json({ error: "Invalid buildingId." }, { status: 400 });
  }

  const building = await prisma.building.findFirst({
    where: { id: buildingId, kind: BuildingKind.dorm },
    select: { id: true },
  });
  if (!building) {
    return NextResponse.json({ error: "Dormitory not found." }, { status: 404 });
  }

  const rooms = await prisma.dormRoom.findMany({
    where: { buildingId },
    orderBy: [{ floor: "asc" }, { number: "asc" }],
  });

  return NextResponse.json({ rooms });
}

// POST /api/dorms/[buildingId]/rooms
// ایجاد اتاق جدید در خوابگاه (فقط admin)
export async function POST(req: NextRequest, { params }: { params: Params }) {
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasRole(auth, AppRole.admin)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { buildingId } = await params;
  const idResult = z.string().uuid().safeParse(buildingId);
  if (!idResult.success) {
    return NextResponse.json({ error: "Invalid buildingId." }, { status: 400 });
  }

  let body: z.infer<typeof dormRoomInput>;
  try {
    const json = await req.json();
    body = dormRoomInput.parse(json);
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const building = await prisma.building.findFirst({
    where: { id: buildingId, kind: BuildingKind.dorm },
    select: { id: true },
  });
  if (!building) {
    return NextResponse.json({ error: "Dormitory not found." }, { status: 404 });
  }

  try {
    const room = await prisma.dormRoom.create({
      data: { buildingId, ...body },
    });
    return NextResponse.json({ room }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "A room with this number already exists in the dormitory." },
        { status: 409 }
      );
    }
    throw error;
  }
}
