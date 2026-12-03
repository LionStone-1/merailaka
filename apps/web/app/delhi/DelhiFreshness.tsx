import { isDelhiDataStale } from "@/lib/delhi-explorer"

const checkedDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })

export function DelhiFreshness({ checkedAt, interval }: { checkedAt: string; interval: number }) {
  return (
    <p className="text-xs text-ink/75">
      Last successful check: <time dateTime={checkedAt}>{checkedDate.format(new Date(checkedAt))} IST</time>.
      {isDelhiDataStale(checkedAt, interval) && <strong className="ml-1">Refresh due; showing the last verified data.</strong>}
    </p>
  )
}
