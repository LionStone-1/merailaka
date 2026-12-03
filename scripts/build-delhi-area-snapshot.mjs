import { readFileSync, readdirSync } from 'node:fs'
import { DELHI_AREA_CODES } from '../apps/web/lib/delhi-explorer.ts'

const wiki = new URL('../wiki/docs/india/constituencies/', import.meta.url)
const { pairs } = JSON.parse(readFileSync(new URL('../data/pc-crosswalk/pc_ac_pairs.json', import.meta.url), 'utf8'))
function section(markdown, heading) {
  return markdown.split(/^## /m).find(block => block.startsWith(`${heading}\n`)) ?? ''
}
function rows(markdown, heading) {
  return section(markdown, heading).split('\n').filter(line => line.startsWith('|')).slice(2)
    .map(line => line.split('|').slice(1, -1).map(value => value.trim()))
}
const value = (pairs, key) => pairs.find(row => row[0] === key)?.[1] ?? null
const link = cell => cell?.match(/^\[(.+)\]\((https:\/\/[^)]+)\)$/)?.slice(1) ?? []

let projects
const areas = Object.fromEntries(DELHI_AREA_CODES.map(code => {
  const file = readdirSync(wiki).find(name => name.startsWith(`${code}-`) && name.endsWith('.md'))
  if (!file) throw new Error(`Missing wiki record for ${code}`)
  const md = readFileSync(new URL(file, wiki), 'utf8').replaceAll('\r\n', '\n')
  const sourceDate = md.match(/Auto-generated on (\d{4}-\d{2}-\d{2})/)?.[1]
  const roster = rows(md, 'Who holds this seat')
  const name = value(roster, 'Name')
  const [, profileUrl] = link(value(roster, 'Official profile'))
  const assembly = pairs.filter(row => row.pc_code === code && row.state_ut === 'Delhi')
    .map(row => ({ number: row.ac_no, name: row.ac_name, reserved: row.ac_reserved || null }))
  if (!sourceDate || !name || !profileUrl?.startsWith('https://sansad.in/ls/members/biography/') || assembly.length !== 10) throw new Error(`Incomplete wiki or crosswalk data for ${code}`)
  const declaration = rows(md, 'Declared record')
  const [officialFunds] = rows(md, 'Local area development funds (MPLADS)').filter(row => row[0] === 'eSAKSHI (official)')
  const activity = rows(md, 'In Parliament').filter(row => row.length === 8)
  if (code === '7-4') {
    const report = section(md, 'Central projects in Delhi').match(/as of the ([A-Z][a-z]{2} \d{4}) report/)?.[1]
    const projectRows = rows(md, 'Central projects in Delhi').map(row => {
      const [title, url] = link(row[0])
      const projectCode = url?.match(/\/india\/projects\/(\d+)$/)?.[1]
      if (!title || !projectCode) throw new Error('Missing Delhi project identifier')
      return { title, projectCode, ministry: row[1], cost: row[3], progress: row[6] }
    })
    if (!report || !projectRows.length) throw new Error('Missing Delhi-wide project snapshot')
    projects = { report, rows: projectRows }
  }
  return [code, {
    sourceDate,
    mp: { name, party: value(roster, 'Party'), term: value(roster, 'Term'), profileUrl },
    assembly,
    declared: declaration.length ? {
      election: value(declaration, 'Election'), cases: value(declaration, 'Pending criminal cases')?.replace(/^⚠\s+/, ''),
      assets: value(declaration, 'Total assets'), education: value(declaration, 'Education'),
      source: link(value(declaration, 'Affidavit source'))[1] ?? null,
    } : null,
    activity: {
      excluded: section(md, 'In Parliament').includes('Not recorded for ministers'),
      rows: [activity.find(row => row[0].startsWith('Term to date')), ...activity.filter(row => !row[0].startsWith('Term to date')).slice(0, 3)].filter(Boolean),
    },
    funds: officialFunds ? { allocated: officialFunds[1], spent: officialFunds[2], utilization: officialFunds[4], asOf: officialFunds[8] } : null,
  }]
}))
process.stdout.write(JSON.stringify({ areas, projects }, null, 2) + '\n')
