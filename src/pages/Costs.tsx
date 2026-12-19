import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { useListings } from "../data/listingsStore"
import type { Listing } from "../data/listings"
import { calculate, limits, sample, type Field } from "../cost"

const money = (n:number) => "Rs. " + n.toLocaleString("en-US",{maximumFractionDigits:2})

export default function Costs() {
  const { id } = useParams()
  const room = useListings().listings.find(l => l.id === Number(id))
  return room ? <Planner key={room.id} room={room}/> :
    <Link to="/browse">Listing unavailable. Browse rooms</Link>
}

function Planner({room}:{room: Listing}) {
  const initial = {...sample, rent:room.price, deposit:room.keyMoney?.amount ?? NaN}
  const [plan,setPlan] = useState(initial)
  const [season,setSeason] = useState(false)
  const [included,setIncluded] = useState<Field[]>([])
  const unknown = Number.isNaN(plan.deposit)
  const values = {...plan}
  for (const k of included) values[k] = 0
  if (unknown) values.deposit = 0
  if (season) values.fare = values.trips = 0
  else values.pass = 0
  const result = calculate(values,season)

  function field(k:Field, label:string, optional=false) {
    const [min,max] = limits(k)
    const free = included.includes(k)
    const n = values[k]
    const invalid = !Number.isInteger(n) || n<min || n>max
    return <div key={k}>
      <label className="block text-sm font-semibold">{label}
        <input type="number" inputMode="numeric" min={min} max={max} step={1}
          disabled={free} aria-invalid={invalid} placeholder={k==="deposit"?"Ask owner":""}
          className="mt-2 block w-full rounded-lg border border-primary-200 px-3 py-2 text-base outline-primary-600 disabled:bg-gray-100"
          value={free ? 0 : Number.isNaN(plan[k]) ? "" : plan[k]}
          onChange={e=>setPlan({...plan,[k]:e.target.valueAsNumber})}/>
      </label>
      {invalid && <small className="text-red-700">Enter a whole number from {min} to {max}.</small>}
      {optional && <label className="mt-2 flex items-center gap-2 text-xs">
        <input type="checkbox" checked={free} aria-label={label+" included"}
          onChange={()=>setIncluded(free ? included.filter(i=>i!==k) : [...included,k])}/>Included in rent</label>}
    </div>
  }
  const section = "grid gap-4 rounded-2xl bg-white p-5 shadow-card sm:grid-cols-2"
  const heading = "col-span-full text-lg font-extrabold"
  return <main className="min-h-screen bg-page px-4 py-8 text-night">
    <div className="mx-auto max-w-5xl">
      <div className="flex justify-between text-sm font-bold text-primary-700">
        <Link to={"/browse/"+room.id}>← Back to room</Link>
        <button onClick={()=>{setPlan(initial);setSeason(false);setIncluded([])}}>Reset examples</button>
      </div>
      <h1 className="mt-7 text-3xl font-extrabold">True monthly cost</h1>
      <p className="mt-2 font-bold">{room.title} · {room.location}</p>
      <p className="my-5 text-sm">All amounts in Sri Lankan rupees. Rent and available key money come from the listing.
        Other inputs are examples. Replace them with your costs and confirm charges with the owner.</p>
      <div className="grid items-start gap-6 lg:grid-cols-[1.45fr_1fr]">
        <div className="grid gap-5">
          <section className={section}>
            <h2 className={heading}>Room &amp; key money</h2>
            {field("rent","Monthly rent")}{field("deposit","One-time key money")}
            {field("people","People splitting both")}
            <p className="self-center text-sm">Keep at 1 for personal quotes. Enter 0 for confirmed no deposit.</p>
          </section>
          <section className={section}>
            <h2 className={heading}>Shared monthly bills</h2>
            <p className="col-span-full text-sm">Use recent household bills. For personal charges set people to 1.</p>
            {field("electricity","Electricity",true)}{field("water","Water",true)}
            {field("internet","Internet",true)}{field("payers","People splitting bills")}
          </section>
          <section className={section}>
            <h2 className={heading}>Meals &amp; travel</h2>
            {field("food","Food per day",true)}{field("days","Days buying food")}
            <label className="col-span-full text-sm font-semibold">Commute
              <select className="mt-2 block w-full rounded-lg border p-2" value={season?"pass":"fare"}
                onChange={e=>setSeason(e.target.value==="pass")}>
                <option value="fare">Return trips · bus or train</option>
                <option value="pass">Season ticket / monthly travel</option>
              </select>
            </label>
            {season ? field("pass","Monthly travel cost") : <>{field("fare","One-way fare (0 if walking)")}{field("trips","Return trips this month (0–31)")}</>}
            {field("other","Other monthly costs")}{field("budget","Your monthly budget")}
          </section>
        </div>
        <aside className="rounded-2xl bg-ink p-6 text-white lg:sticky lg:top-6" aria-live="polite">
          <h2 className="font-bold">Your share per month</h2>
          {!result ? <p>Check the highlighted fields to see your estimate.</p> : <>
            <p className="my-3 break-words text-3xl font-extrabold text-accent">{money(result.monthly)}</p>
            <p className="mb-6 text-sm">{money(Math.abs(result.balance))} {result.balance<0 ? "over budget" : "left in your budget"}</p>
            {Object.entries(result.parts).map(([label,n])=><div key={label} className="mb-4">
              <div className="flex justify-between gap-2 text-sm"><span>{label}</span><strong>{money(n)}</strong></div>
              <div className="mt-2 h-1.5 rounded-full bg-white/15"><div className="h-full rounded-full bg-primary-300"
                style={{width:(result.monthly ? 100*n/result.monthly : 0)+"%"}}/></div>
            </div>)}
            <div className="mt-6 border-t border-white/25 pt-5 text-sm">Key money · once only
              <strong className="block text-lg">{unknown ? "Confirm with owner" : money(result.deposit)}</strong>
              <p className="mt-4">First month including key money</p>
              <strong className="text-xl text-accent">{unknown ? "Awaiting deposit amount" : money(result.first)}</strong>
              <p className="mt-3 text-primary-100">Assumes a separate deposit. If it covers rent in advance, confirm the payment schedule before adding it.</p>
            </div>
          </>}
        </aside>
      </div>
    </div>
  </main>
}
