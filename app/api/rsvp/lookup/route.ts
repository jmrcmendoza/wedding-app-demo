import { lookupHousehold } from "@/lib/demo.mjs";
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const household = lookupHousehold(body?.code);
  return household ? Response.json({ household }) : Response.json({error:"Use the fictional demo code DEMO01."}, {status:404});
}
