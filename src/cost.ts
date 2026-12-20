export const sample = {
  rent: 18000, deposit: 36000, people: 1, electricity: 3000, water: 600,
  internet: 1800, payers: 3, food: 750, days: 30, fare: 80, trips: 22,
  pass: 0, other: 0, budget: 45000
}
export type Field = keyof typeof sample
export function limits(k: Field) {
  if (k === "people" || k === "payers") return [1,100]
  return [0, k === "days" || k === "trips" ? 31 : 10000000]
}
export function calculate(p: typeof sample, season = false) {
  for (const k of Object.keys(sample) as Field[]) {
    const [min,max] = limits(k)
    if (!Number.isSafeInteger(p[k]) || p[k]<min || p[k]>max) return null
  }
  const round = (x:number) => Math.round(x*100)/100
  const parts = {
    Rent: round(p.rent/p.people),
    Utilities: round((p.electricity+p.water+p.internet)/p.payers),
    Food: p.food*p.days,
    Travel: season ? p.pass : p.fare*2*p.trips,
    Other: p.other
  }
  const monthly = round(Object.values(parts).reduce((a,b)=>a+b,0))
  const deposit = round(p.deposit/p.people)
  return {parts, monthly, deposit, first: round(monthly+deposit), balance: round(p.budget-monthly)}
}
