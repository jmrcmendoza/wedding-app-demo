import { lookupSeating } from "@/lib/demo.mjs";
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const seating = lookupSeating(body?.code);
  return seating ? Response.json({ seating }) : Response.json({error:"Use the fictional demo code DEMO01."}, {status:404});
}
