import assert from 'node:assert/strict'
import test from 'node:test'
import { parseDelhiAlertIndex, parseDelhiAlertRecord } from '../apps/web/lib/delhi-alerts.ts'

const now = Date.parse('2026-12-02T10:00:00Z')
const url = 'https://sachet.ndma.gov.in/cap_public_website/FetchXMLFile?identifier=123'
const item = (link, date) => `<item><link>${link}</link><pubDate>${date}</pubDate></item>`
const fresh = item(url, 'Wed, 02 Dec 2026 09:00:00 GMT')
const tag = (name, text) => `<cap:${name}>${text}</cap:${name}>`
const info = ({ expires = '2026-12-02T16:30:00+05:30', effective = '2026-12-02T14:30:00+05:30' } = {}) => tag('info', [tag('language', 'en-IN'), tag('headline', 'Fog &amp; reduced visibility'), tag('senderName', 'IMD New Delhi'), tag('effective', effective), tag('expires', expires)].join(''))
const cap = ({ status = 'Actual', msgType = 'Update', scope = 'Public', body = info() } = {}) => tag('alert', [tag('status', status), tag('msgType', msgType), tag('scope', scope), tag('sent', '2026-12-02T14:30:00+05:30'), body].join(''))

test('the Delhi alert index rejects unexpected XML, stale entries and untrusted links', () => {
  assert.equal(parseDelhiAlertIndex('<html>Not the feed</html>', now), null)
  assert.deepEqual(parseDelhiAlertIndex(`<rss><channel>${fresh.repeat(2)}${item(url + '4&amp;next=x', 'Wed, 02 Dec 2026 09:10:00 GMT')}${item(url.replace('sachet.ndma.gov.in', 'example.com'), 'Wed, 02 Dec 2026 09:10:00 GMT')}${item(url + '5', 'Sun, 29 Nov 2026 09:00:00 GMT')}${item(url + '6', 'Wed, 02 Dec 2026 11:00:00 GMT')}</channel></rss>`, now), [url])
})

test('only actual public CAP alerts with an explicit unelapsed validity window display', () => {
  assert.deepEqual(parseDelhiAlertRecord(cap(), now), {
    headline: 'Fog & reduced visibility', sender: 'IMD New Delhi',
    sent: '2026-12-02T09:00:00.000Z', expires: '2026-12-02T11:00:00.000Z',
  })
  for (const body of [cap({ status: 'Test' }), cap({ scope: 'Private' }), cap({ msgType: 'Cancel' }), cap({ body: info({ expires: '' }) }), cap({ body: info({ expires: '2026-12-02T10:00:00Z' }) }), cap({ body: info({ effective: '2026-12-02T10:30:00Z' }) })]) {
    assert.equal(parseDelhiAlertRecord(body, now), null)
  }
})
