export const DELHI_STATE_CODE = 7

// 18th Lok Sabha snapshot: official Sansad biography links in wiki/docs/india/constituencies/7-*.md.
const parliamentRoster = new Map<string, readonly [string, number]>([
  ["7-1", ["Praveen Khandelwal", 5661]],
  ["7-2", ["Manoj Tiwari", 4606]],
  ["7-3", ["Harsh Malhotra", 5563]],
  ["7-4", ["Bansuri Swaraj", 5588]],
  ["7-5", ["Yogender Chandolia", 5587]],
  ["7-6", ["Kamaljeet Sehrawat", 5565]],
  ["7-7", ["Ramvir Singh Bidhuri", 5543]],
])

export function delhiRepresentative(pcCode: string): { name: string; profileUrl: string } | undefined {
  const member = parliamentRoster.get(pcCode)
  if (member) return { name: member[0], profileUrl: `https://sansad.in/ls/members/biography/${member[1]}` }
}
