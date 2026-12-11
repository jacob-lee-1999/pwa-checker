import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseDevice } from '../../../entities/device/model/detect.ts'
import { compareVersion } from '../../../shared/lib/version.ts'
import { pickLang } from '../../../shared/i18n/index.ts'
import { evaluatePwa } from './evaluate.ts'

const check = (ua: string, status: string, touch = 0, hints = {}) =>
  assert.equal(evaluatePwa(parseDevice(ua, touch, hints)).status, status, ua)

test('compareVersion', () => {
  assert.ok(compareVersion('16.4', '16.10') < 0)
  assert.ok(compareVersion('11.3', '11.3.0') === 0)
  assert.ok(compareVersion('26.0', '18.6') > 0)
})

test('iOS', () => {
  const ios26 = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
  assert.equal(parseDevice(ios26).osVersion, '26.0')
  check(ios26, 'ok')
  check('Mozilla/5.0 (iPhone; CPU iPhone OS 15_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0 Mobile/15E148 Safari/604.1', 'switch-browser')
  check('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0 Mobile/15E148 Safari/604.1', 'ok')
  check('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.4.0', 'switch-browser')
  check('Mozilla/5.0 (iPhone; CPU iPhone OS 10_3_4 like Mac OS X) AppleWebKit/603.3.8 (KHTML, like Gecko) Version/10.0 Mobile/14G61 Safari/602.1', 'unsupported')
  check('Mozilla/5.0 (iPhone; CPU iPhone OS 10_3_4 like Mac OS X) AppleWebKit/603.3.8 (KHTML, like Gecko) Mobile/14G61', 'unsupported')
  check('Mozilla/5.0 (iPhone; CPU iPhone OS 11_2 like Mac OS X) AppleWebKit/604.4.7 (KHTML, like Gecko) Version/11.0 Mobile/15C114 Safari/604.1', 'update-os')
  // iPadOS 데스크톱 UA
  const ipad = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15'
  assert.equal(parseDevice(ipad, 5).type, 'tablet')
  check(ipad, 'ok', 5)
})

test('Android', () => {
  const reduced = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'
  const d = parseDevice(reduced, 5, { platformVersion: '14.0.0', model: 'SM-S918N' })
  assert.equal(d.osVersion, '14.0.0')
  assert.equal(d.model, 'SM-S918N')
  check(reduced, 'ok')
  check('Mozilla/5.0 (Linux; Android 4.4.2; SM-G900S Build/KOT49H) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/81.0 Mobile Safari/537.36', 'update-os')
  check('Mozilla/5.0 (Linux; Android 13; SM-S908N Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0 Mobile Safari/537.36 KAKAOTALK 10.4.0', 'switch-browser')
  assert.equal(parseDevice('Mozilla/5.0 (Linux; Android 13; SM-S908N Build/TP1A; wv) AppleWebKit/537.36').model, 'SM-S908N')
})

test('desktop', () => {
  check('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0', 'ok')
  check('Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0', 'switch-browser')
  check('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Safari/605.1.15', 'update-os')
  assert.equal(parseDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140', 0, { platformVersion: '15.0.0' }).osVersion, '11')
})

test('pickLang', () => {
  assert.equal(pickLang('ko-KR'), 'ko')
  assert.equal(pickLang('ja'), 'ja')
  assert.equal(pickLang('en-GB'), 'en')
  assert.equal(pickLang('fr-FR'), 'en')
})
