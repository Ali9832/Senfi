import { NextRequest, NextResponse } from "next/server";
import { AppRole, Prisma } from "@prisma/client";
import { z } from "zod";
import { getAuth, hasRole } from "@/lib/server/auth";
import { prisma } from "@/lib/server/prisma";

const input = z.object({
  number: z.string().trim().min(1).max(100).regex(/^[0-9]+$/),
    block: z.string().trim().min(1).max(100),
  floor: z.string().trim().min(1).max(100),
  capacity: z.number().int().min(1).max(1000),
}).strict();

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ buildingId: string; roomId: string }> }) {
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasRole(auth, AppRole.admin)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { buildingId, roomId } = await params;
  if (!z.string().uuid().safeParse(buildingId).success || !z.string().uuid().safeParse(roomId).success)
    return NextResponse.json({ error: "Invalid room or building ID" }, { status: 400 });
  const parsed = input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  try {
    const updated = await prisma.dormRoom.updateMany({ where: { id: roomId, buildingId }, data: parsed.data });
    if (!updated.count) return NextResponse.json({ error: "Room not found" }, { status: 404 });
    const room = await prisma.dormRoom.findUnique({ where: { id: roomId } });
    return NextResponse.json({ room });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")
      return NextResponse.json({ error: "Duplicate room number" }, { status: 409 });
    throw error;
  }
}
