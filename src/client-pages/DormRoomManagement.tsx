import { useEffect, useState } from "react";
import { DormRooms } from "@/components/DormRooms";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

type Dorm = { id: string; name: string; kind: string };
export default function DormRoomManagement() {
  const [buildings, setBuildings] = useState<Dorm[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const load = () => {
    setState("loading");
    api<{ buildings: Dorm[] }>("/api/buildings?kind=dorm")
      .then(({ buildings: dorms }) => { setBuildings(dorms); setState("ready"); })
      .catch(() => setState("error"));
  };
  useEffect(load, []);
  return <div className="mx-auto max-w-xl py-4"><Card><CardContent className="pt-6">
    {state === "loading" ? <p>در حال دریافت خوابگاه‌ها...</p> : state === "error" ? <div role="alert" className="text-sm text-destructive">دریافت خوابگاه‌ها ناموفق بود. <Button variant="link" onClick={load}>تلاش دوباره</Button></div> : <DormRooms buildings={buildings} />}
  </CardContent></Card></div>;
}
