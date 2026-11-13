import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BuildingKind, AppRole } from "@prisma/client";
import { getAuth, hasRole } from "@/lib/server/auth";
import { DORM_CHECKLIST_IDS } from "@/lib/dormChecklist";
import { prisma } from "@/lib/server/prisma";

// ─────────────────────────────────────────────
// Dorm Room Inspection (QC) checklist
// ─────────────────────────────────────────────
const baseInspectionInput = z
  .object({
    buildingId: z.string().uuid().optional(),
    facultyId: z.string().uuid().optional(),
    inspectionType: z.enum(["room", "hallway", "restroom", "bathroom", "kitchen", "gym", "studyroom", "laundry", "prayer", "yard"]),
    block: z.string().trim().min(1).max(100),
    roomId: z.string().uuid().optional(),
    locationValue: z.string().trim().min(1).max(500),
    results: z.record(z.string().min(1), z.enum(["ok", "notok"])),
    details: z.record(z.string(), z.string().max(10_000)),
    customItems: z
      .array(
        z.object({
          id: z.string().min(1),
          label: z.string().trim().min(1).max(500),
        })
      )
      .max(100),
  })
  .strict()
  .refine((body) => Boolean(body.buildingId ?? body.facultyId), {
    message: "buildingId is required.",
    path: ["buildingId"],
  });

const dormRoomInspectionInput = baseInspectionInput.superRefine((body, ctx) => {
  const ids = [...DORM_CHECKLIST_IDS[body.inspectionType], ...body.customItems.map((item) => item.id)];
  if (
    new Set(ids).size !== ids.length ||
    Object.keys(body.results).some((id) => !ids.includes(id))
  ) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Invalid checklist items." });
    return;
  }
  for (const id of ids) {
    if (!body.results[id] || (body.results[id] === "notok" && !body.details[id]?.trim())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Complete checklist item: ${id}`,
      });
    }
  }
});

// POST /api/qc/inspections
// ثبت بازرسی اتاق خوابگاه (admin, council_member, central_council)
export async function POST(req: NextRequest) {
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasRole(auth, AppRole.admin, AppRole.council_member, AppRole.central_council)) {
    return NextResponse.json(
      { error: "You do not have permission to perform this action." },
      { status: 403 }
    );
  }

  let body: z.infer<typeof dormRoomInspectionInput>;
  try {
    const json = await req.json();
    body = dormRoomInspectionInput.parse(json);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const buildingId = body.buildingId ?? body.facultyId;
  if (!buildingId) {
    return NextResponse.json({ error: "buildingId is required." }, { status: 400 });
  }

  if (body.inspectionType !== "room") {
    const building = await prisma.building.findFirst({ where: { id: buildingId, kind: BuildingKind.dorm }, select: { id: true } });
    if (!building) return NextResponse.json({ error: "Dormitory not found." }, { status: 404 });
    const inspection = await prisma.dormAreaInspection.create({ data: {
      buildingId, userId: auth.userId, inspectionType: body.inspectionType,
      block: body.block, locationValue: body.locationValue, results: body.results, details: body.details, customItems: body.customItems,
    } });
    return NextResponse.json({ inspection }, { status: 201 });
  }

  const room = await prisma.dormRoom.findFirst({
    where: {
      buildingId,
      ...(body.roomId ? { id: body.roomId } : {}),
      block: body.block,
      number: body.locationValue,
      building: { kind: BuildingKind.dorm },
    },
    select: { id: true },
  });
  if (!room) {
    return NextResponse.json(
      { error: "Room not found. Register the room first." },
      { status: 404 }
    );
  }

  const inspection = await prisma.dormRoomInspection.create({
    data: {
      roomId: room.id,
      userId: auth.userId,
      results: body.results,
      details: body.details,
      customItems: body.customItems,
    },
  });

  return NextResponse.json({ inspection }, { status: 201 });
}
