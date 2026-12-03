import { Suspense } from "react"
import { ActivityCard } from "@/components/india/ActivityCard"
import { MpCard } from "@/components/india/MpCard"
import { MpladsCard } from "@/components/india/MpladsCard"
import snapshot from "@/lib/delhi-area-snapshot.json"
import { DELHI_AREA_CODES, DELHI_PROFILE_SECONDS, type DelhiAreaCode } from "@/lib/delhi-explorer"
import { readDelhiAreaProfile } from "@/lib/delhi-live-server"
import { readDelhiPlacesByArea } from "@/lib/delhi-places-server"
import { SOURCE_ACTIVITY, SOURCE_MPLADS } from "@/lib/india/constants"
import { DelhiFreshness } from "./DelhiFreshness"
import { DelhiAreaPlaces } from "./DelhiPlaces"
import { DelhiSelectedArea } from "./DelhiScope"

const citation = "text-accent underline"
const labels = { cases: "Pending criminal cases", assets: "Total assets", education: "Education" } as const

function RecordedProfile({ area }: { area: (typeof snapshot.areas)[DelhiAreaCode] }) {
  return (
    <div className="space-y-4">
      <p className="border-l-2 border-ink/30 pl-2 text-sm text-ink/75">Current records unavailable. Constituency snapshot: <time dateTime={area.sourceDate}>{area.sourceDate}</time>.</p>
      <section className="space-y-1">
        <h3 className="text-lg font-semibold">Member of Parliament</h3>
        <p><a href={area.mp.profileUrl} referrerPolicy="no-referrer" className={citation}>{area.mp.name}</a> · {area.mp.party} · 18th Lok Sabha</p>
      </section>
      <section className="space-y-1">
        <h3 className="text-lg font-semibold">Declared record</h3>
        {area.declared ? <>
          <p className="text-sm">Self-declared in the {area.declared.election === "LokSabha2024" ? "2024 Lok Sabha election" : area.declared.election} affidavit, not independently verified. {area.declared.source && <a className={citation} href={area.declared.source} referrerPolicy="no-referrer">Source affidavit</a>}</p>
          <dl className="grid gap-2 text-sm sm:grid-cols-3">
            {(Object.keys(labels) as Array<keyof typeof labels>).map(key => <div key={key}>
              <dt className="font-semibold">{labels[key]}</dt>
              <dd>{area.declared?.[key] ?? "Not recorded"}</dd>
            </div>)}
          </dl>
        </> : <p className="text-sm">No matched affidavit in this snapshot.</p>}
      </section>
      <section className="space-y-1">
        <h3 className="text-lg font-semibold">In Parliament</h3>
        <p className="text-sm">From <a className={citation} href={SOURCE_ACTIVITY.url ?? undefined} referrerPolicy="no-referrer">PRS Legislative Research</a> and Sansad. Missing measurements are not zero.</p>
        {area.activity.excluded ? <p className="text-sm">These metrics are not recorded for ministers.</p> : area.activity.rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-ink/20">
                {["Period", "Attendance", "Questions", "Debates"].map(label => <th className="px-2 py-1" scope="col" key={label}>{label}</th>)}
              </tr></thead>
              <tbody>{area.activity.rows.map(([period, , , attendance, questions, debates]) => (
                <tr className="border-b border-ink/10" key={period}>
                  <th scope="row" className="px-2 py-1 font-normal">{period}</th>
                  {[attendance, questions, debates].map((value, index) => <td key={index} className="px-2 py-1">{value}</td>)}
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p className="text-sm">No parliamentary activity in this snapshot.</p>}
      </section>
      <section className="space-y-1">
        <h3 className="text-lg font-semibold">MP local area development funds</h3>
        {area.funds ? <p className="text-sm">Allocated: {area.funds.allocated} · Spent: {area.funds.spent} · Utilization: {area.funds.utilization}. <a className={citation} href={SOURCE_MPLADS.url ?? undefined} referrerPolicy="no-referrer">eSAKSHI</a>, as of {area.funds.asOf}.</p>
          : <p className="text-sm">No official figures in this snapshot.</p>}
      </section>
    </div>
  )
}

async function AreaProfile({ code }: { code: DelhiAreaCode }) {
  const result = await readDelhiAreaProfile(code).catch(() => null)
  if (!result) return <RecordedProfile area={snapshot.areas[code]} />
  const { data } = result
  return (
    <div className="space-y-4">
      <DelhiFreshness checkedAt={result.checkedAt} interval={DELHI_PROFILE_SECONDS} />
      <section className="space-y-2">
        <h3 className="text-lg font-semibold">Member of Parliament and declared record</h3>
        <MpCard mp={data.mp} affidavit={data.affidavit} affidavitFiledByPredecessor={data.affidavitFiledByPredecessor} />
      </section>
      <section className="space-y-2">
        <h3 className="text-lg font-semibold">In Parliament</h3>
        <ActivityCard activity={data.activity} />
      </section>
      <section className="space-y-2">
        <h3 className="text-lg font-semibold">MP local area development funds</h3>
        <MpladsCard rows={data.mplads} />
      </section>
    </div>
  )
}

async function AreaPlaces({ code }: { code: DelhiAreaCode }) {
  const index = await readDelhiPlacesByArea().catch(() => null)
  return <DelhiAreaPlaces index={index} places={index?.groups[code] ?? []} />
}

export function DelhiAreaDetails() {
  const panels = Object.fromEntries(DELHI_AREA_CODES.map(code => [code, (
    <article key={code} className="space-y-5" data-delhi-area={code}>
      <p className="text-sm text-ink/75">Lok Sabha area, not a municipal ward. Citywide alerts, central projects, and the civic complaint guide are under All Delhi.</p>
      <section className="space-y-2">
        <h3 className="text-lg font-semibold">Assembly constituencies in this area</h3>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm sm:grid-cols-3">
          {snapshot.areas[code].assembly.map(segment => <li key={segment.number}>{segment.number}. {segment.name}{segment.reserved && ` (${segment.reserved})`}</li>)}
        </ul>
        <p className="text-xs text-ink/75">Source: <a href="https://archive.org/details/delimitation-2008" referrerPolicy="no-referrer" className={citation}>Election Commission Delimitation Order, Table B (2008)</a>.</p>
      </section>
      <Suspense fallback={<RecordedProfile area={snapshot.areas[code]} />}>
        <AreaProfile code={code} />
      </Suspense>
      <Suspense fallback={<p role="status" className="text-sm">Matching indexed places to this constituency…</p>}>
        <AreaPlaces code={code} />
      </Suspense>
    </article>
  )]))
  return <DelhiSelectedArea panels={panels} />
}
