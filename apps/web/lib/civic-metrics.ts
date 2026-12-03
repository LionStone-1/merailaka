export function trackCivicAction(event: "civic_issue_selected" | "official_contact_clicked") {
  void fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event }),
    keepalive: true,
    referrerPolicy: "no-referrer",
  }).catch(() => {})
}
