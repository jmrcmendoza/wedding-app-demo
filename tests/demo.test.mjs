import test from "node:test";
import assert from "node:assert/strict";
import { lookupHousehold, lookupSeating, acceptRsvp } from "../lib/demo.mjs";
test("sample code is case-insensitive; invalid codes do not resolve", () => {
  assert.equal(lookupHousehold(" demo01 ").guests.length, 2);
  assert.equal(lookupHousehold("other"), null);
  assert.equal(lookupSeating("other"), null);
});
test("fictional seating uses distinct seats at Table 2",()=>{
  const {assignments}=lookupSeating("DEMO01");
  assert.equal(new Set(assignments.map(g=>g.seatPosition)).size,2);
  assert.ok(assignments.every(g=>g.tableNumber===2));
});
test("RSVP requires one boolean answer for each fictional guest",()=>{
  const guests = lookupHousehold("DEMO01").guests.map(g=>({id:g.id,attending:true}));
  assert.equal(acceptRsvp({householdCode:"demo01",guests}),true);
  assert.equal(acceptRsvp({householdCode:"demo01",guests:[guests[0],guests[0]]}),false);
  assert.equal(acceptRsvp({householdCode:"demo01",guests:[]}),false);
  assert.equal(acceptRsvp({householdCode:"other",guests}),false);
});
