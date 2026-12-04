export const DEMO_CODE = "DEMO01";
const guests = [{id:"demo-1", name:"Avery Example"}, {id:"demo-2", name:"Morgan Example"}];
const codeMatches = (s) => typeof s === "string" && s.trim().toUpperCase() === DEMO_CODE;
export function lookupHousehold(code) {
  return codeMatches(code) ? {code:DEMO_CODE, guests:guests.map(g=>({...g})), message:null} : null;
}
export function lookupSeating(code) {
  return codeMatches(code) ? {code:DEMO_CODE,assignments:guests.map((g,i)=>({
    guestName:g.name, displayName:g.name, tableNumber:2, seatSide:"top", seatPosition:i+1
  }))} : null;
}
export function acceptRsvp(body) {
  if (!body || !codeMatches(body.householdCode) || !Array.isArray(body.guests) || body.guests.length !== guests.length) return false;
  const received = new Set();
  for (const g of body.guests) {
    if (!g || !guests.some(f=>f.id===g.id) || received.has(g.id) || typeof g.attending !== "boolean") return false;
    if (g.dietaryRequirements != null && (typeof g.dietaryRequirements !== "string" || g.dietaryRequirements.length > 1000)) return false;
    received.add(g.id);
  }
  return body.message == null || (typeof body.message === "string" && body.message.length <= 2000);
}
