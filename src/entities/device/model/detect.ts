import { compareVersion } from '../../../shared/lib/version.ts'

export type OS = 'iOS' | 'Android' | 'Windows' | 'macOS' | 'ChromeOS' | 'Linux' | 'Unknown'

export interface Device {
  os: OS
  osVersion: string | null
  browser: string
  browserVersion: string | null
  /** 카카오톡 등 앱 내장 브라우저 이름. 이 경우 PWA 설치 불가 */
  inApp: string | null
  model: string | null
  type: 'mobile' | 'tablet' | 'desktop'
}

/** navigator.userAgentData.getHighEntropyValues 결과 중 쓰는 값 (Chromium 전용) */
export interface UAHints {
  platformVersion?: string
  model?: string
}

const IN_APP: [RegExp, string][] = [
  [/KAKAOTALK/i, 'KakaoTalk'],
  [/NAVER\(inapp/i, 'NAVER'],
  [/DaumApps/i, 'Daum'],
  [/Instagram/i, 'Instagram'],
  [/FBAN|FBAV/, 'Facebook'],
  [/\bLine\//, 'LINE'],
  [/\bBAND\//, 'BAND'],
  [/; wv\)/, 'WebView'],
]

const BROWSERS: [RegExp, string][] = [
  [/Edg(?:e|A|iOS)?\/([\d.]+)/, 'Edge'],
  [/SamsungBrowser\/([\d.]+)/, 'Samsung Internet'],
  [/Whale\/([\d.]+)/, 'Whale'],
  [/(?:OPR|OPiOS)\/([\d.]+)/, 'Opera'],
  [/(?:Firefox|FxiOS)\/([\d.]+)/, 'Firefox'],
  [/(?:CriOS|Chrome)\/([\d.]+)/, 'Chrome'],
  [/Version\/([\d.]+).*Safari/, 'Safari'],
]

const match = (ua: string, re: RegExp) => ua.match(re)?.[1] ?? null

export function parseDevice(ua: string, maxTouchPoints = 0, hints: UAHints = {}): Device {
  // iPadOS 13+ 는 기본으로 Mac 데스크톱 UA 를 보낸다
  const iPadAsMac = /Macintosh/.test(ua) && maxTouchPoints > 1
  const inApp = IN_APP.find(([re]) => re.test(ua))?.[1] ?? null
  const found = BROWSERS.find(([re]) => re.test(ua))
  const browser = found?.[1] ?? 'Unknown'
  const browserVersion = found ? match(ua, found[0]) : null
  const safariVersion = match(ua, /Version\/([\d.]+)/)

  let os: OS = 'Unknown'
  let osVersion: string | null = null
  let model = hints.model || null

  if (/iPhone|iPad|iPod/.test(ua) || iPadAsMac) {
    os = 'iOS'
    // iOS 26 Safari 는 OS 토큰을 18.x 로 고정하고, 옛 Safari 는 Version/10.0 처럼 부 버전을 뺀다. 둘 중 큰 값을 쓴다
    const osToken = iPadAsMac ? null : match(ua, /OS (\d+[_\d]*) like Mac/)?.replace(/_/g, '.') ?? null
    const versions = [osToken, browser === 'Safari' ? safariVersion : null].filter((v) => v !== null)
    osVersion = versions.sort((a, b) => compareVersion(b, a))[0] ?? null
    model = iPadAsMac || /iPad/.test(ua) ? 'iPad' : /iPod/.test(ua) ? 'iPod touch' : 'iPhone'
  } else if (/Android/.test(ua)) {
    os = 'Android'
    // Chrome 의 UA 축소로 'Android 10; K' 고정값이 올 수 있어 hints 를 우선한다
    osVersion = hints.platformVersion || match(ua, /Android ([\d.]+)/)
    model ||= match(ua, /Android [\d.]+; (?:[a-z]{2}-[a-z]{2}; )?([^;)]+?)(?: Build|\))/i)
    if (model === 'K') model = null
  } else if (/Windows/.test(ua)) {
    os = 'Windows'
    const major = Number(hints.platformVersion?.split('.')[0])
    osVersion = major >= 13 ? '11' : major > 0 ? '10' : match(ua, /Windows NT ([\d.]+)/)
  } else if (/CrOS/.test(ua)) {
    os = 'ChromeOS'
  } else if (/Macintosh/.test(ua)) {
    os = 'macOS'
    // UA 의 10_15_7 은 고정값이라 실제 버전이 아니다
    osVersion = hints.platformVersion || null
  } else if (/Linux/.test(ua)) {
    os = 'Linux'
  }

  const type =
    model === 'iPad' || (os === 'Android' && !/Mobile/.test(ua)) ? 'tablet'
    : os === 'iOS' || os === 'Android' ? 'mobile'
    : 'desktop'

  return { os, osVersion, browser, browserVersion, inApp, model, type }
}

interface NavigatorUAData {
  getHighEntropyValues(keys: string[]): Promise<UAHints>
}

export async function detectDevice(): Promise<Device> {
  const uaData = (navigator as Navigator & { userAgentData?: NavigatorUAData }).userAgentData
  const hints = await uaData?.getHighEntropyValues(['platformVersion', 'model']).catch(() => undefined)
  return parseDevice(navigator.userAgent, navigator.maxTouchPoints, hints)
}
