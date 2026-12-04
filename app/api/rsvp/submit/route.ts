import { acceptRsvp } from "@/lib/demo.mjs";
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  return acceptRsvp(body)
    ? Response.json({status:"accepted", persisted:false})
    : Response.json({error:"Incomplete or invalid demo response."},{status:400});
}
