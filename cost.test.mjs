import {test} from "node:test"
import assert from "node:assert/strict"
import {calculate,sample} from "./src/cost.ts"
test("Colombo example",()=>{
  const r=calculate(sample)
  assert.deepEqual([r.monthly,r.first,r.balance],[45820,81820,-820])
})
test("deposit never recurs",()=>assert.equal(calculate({...sample,deposit:0}).monthly,45820))
test("separate sharing groups",()=>assert.equal(calculate({...sample,people:2}).first,54820))
test("season replaces fares",()=>assert.equal(calculate({...sample,pass:1000},true).monthly,43300))
test("included bills",()=>assert.equal(calculate({...sample,electricity:0,water:0}).parts.Utilities,600))
for (const change of [{payers:0},{days:32},{fare:-1},{people:1.5},{rent:NaN}])
  test("reject invalid "+Object.keys(change),()=>assert.equal(calculate({...sample,...change}),null))
