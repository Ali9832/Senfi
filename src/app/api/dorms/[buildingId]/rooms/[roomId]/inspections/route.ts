import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuth } from "@/lib/server/auth";
import { prisma } from "@/lib/server/prisma";

type Params = Promise<{ buildingId: string; roomId: string }>;

export async function GET(_req: Request, { params }: { params: Params }) {
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { buildingId, roomId } = await params;
  if (!z.string().uuid().safeParse(buildingId).success || !z.string().uuid().safeParse(roomId).success) {
    return NextResponse.json({ error: "Invalid buildingId or roomId." }, { status: 400 });
  }

  const room = await prisma.dormRoom.findFirst({
    where: { id: roomId, buildingId, building: { kind: "dorm" } },
    select: { id: true },
  });
  if (!room) return NextResponse.json({ error: "Room not found." }, { status: 404 });

  const inspections = await prisma.dormRoomInspection.findMany({
    where: { roomId },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ inspections });
}
