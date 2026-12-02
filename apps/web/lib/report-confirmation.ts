/** Treat only an acknowledged database update as a successful confirmation. */
export async function readReportConfirmation(response: Response): Promise<{ upvotes: number }> {
  if (!response.ok) throw new Error("Report confirmation failed")
  const body = await response.json()
  if (body?.ok !== true || !Number.isSafeInteger(body.upvotes) || body.upvotes < 1) {
    throw new Error("Invalid report confirmation response")
  }
  return { upvotes: body.upvotes }
}
