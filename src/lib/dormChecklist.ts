// Checklist IDs accepted by the server for each inspection type.
export const DORM_CHECKLIST_IDS = {
  room: ["beds", "closet", "lighting", "cooling", "heating", "sockets", "window", "internet", "cleanliness"],
  hallway: ["lighting", "internet", "waterDispenser", "mirror", "trash", "cleanliness"],
  restroom: ["cleanliness", "hotWater", "fans", "lighting", "soap", "sinks", "plumbing"],
  bathroom: ["hotWater", "showerHead", "doorLock", "fans", "lighting", "drainage", "cleanliness"],
  kitchen: ["fridge", "stove", "microwave", "sink", "ventilation", "sockets", "cleanliness"],
  gym: ["equipment", "mats", "ventilation", "lighting", "safety", "cleanliness"],
  studyroom: ["desks", "lighting", "sockets", "internet", "quiet", "cooling", "cleanliness"],
  laundry: ["washers", "dryers", "water", "drainage", "lighting", "cleanliness"],
  prayer: ["carpet", "lighting", "cooling", "sound", "cleanliness"],
  yard: ["lighting", "greenery", "benches", "trash", "safety", "cleanliness"],
} as const;
