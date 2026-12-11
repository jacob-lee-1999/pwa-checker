import type { Device } from '../../../entities/device'
import type { MessageKey } from '../../../shared/i18n'
import { compareVersion } from '../../../shared/lib/version.ts'

export type Status = 'ok' | 'switch-browser' | 'update-os' | 'unsupported' | 'unknown'

export interface Verdict {
  status: Status
  message: MessageKey
  vars?: Record<string, string>
  howTo?: MessageKey
}

const below = (v: string, min: string) => compareVersion(v, min) < 0

// 홈 화면 웹 앱(manifest) 지원: Safari 는 iOS 11.3, 다른 브라우저는 iOS 16.4 부터
const IOS_MIN = '11.3'
const IOS_OTHER_BROWSER_MIN = '16.4'
// shortcut: 기기 모델을 UA 로 알 수 없어 '해당 기기의 마지막 iOS' 로 알려진 버전으로 추정한다. 오판 신고가 오면 화면 크기 등으로 모델 추정을 추가
const IOS_FINAL_VERSIONS = ['5.1.1', '6.1.6', '7.1.2', '9.3.5', '9.3.6', '10.3.3', '10.3.4']
// Chrome WebAPK 설치는 Android 5.0 부터
const ANDROID_MIN = '5.0'
const ANDROID_BROWSERS = ['Chrome', 'Samsung Internet', 'Edge', 'Firefox', 'Opera', 'Whale']
const DESKTOP_BROWSERS = ['Chrome', 'Edge', 'Whale']

export function evaluatePwa(d: Device): Verdict {
  const browser = d.browser
  const app = d.inApp ?? ''

  if (d.os === 'iOS') {
    const v = d.osVersion
    if (!v) return { status: 'unknown', message: 'iosUnknown' }
    if (below(v, IOS_MIN)) {
      return IOS_FINAL_VERSIONS.includes(v)
        ? { status: 'unsupported', message: 'iosFinal', vars: { v, min: IOS_MIN } }
        : { status: 'update-os', message: 'iosUpdate', vars: { min: IOS_MIN }, howTo: 'how.iosUpdate' }
    }
    if (d.inApp) return { status: 'switch-browser', message: 'iosInApp', vars: { app }, howTo: 'how.iosOpenSafari' }
    if (browser === 'Safari') return { status: 'ok', message: 'installable', vars: { browser }, howTo: 'how.iosShare' }
    return below(v, IOS_OTHER_BROWSER_MIN)
      ? { status: 'switch-browser', message: 'iosOtherOld', vars: { browser, min: IOS_OTHER_BROWSER_MIN }, howTo: 'how.iosUpdate' }
      : { status: 'ok', message: 'installable', vars: { browser }, howTo: 'how.iosShare' }
  }

  if (d.os === 'Android') {
    if (d.osVersion && below(d.osVersion, ANDROID_MIN)) {
      return { status: 'update-os', message: 'androidUpdate', vars: { min: ANDROID_MIN }, howTo: 'how.androidUpdate' }
    }
    if (d.inApp) return { status: 'switch-browser', message: 'androidInApp', vars: { app }, howTo: 'how.androidOpenOther' }
    if (ANDROID_BROWSERS.includes(browser)) {
      return { status: 'ok', message: 'installable', vars: { browser }, howTo: 'how.androidInstall' }
    }
    return { status: 'switch-browser', message: 'androidUnsupported' }
  }

  if (d.os === 'macOS' && browser === 'Safari') {
    // Safari 의 'Dock 에 추가' 는 Safari 17 + macOS Sonoma 부터
    return d.browserVersion && below(d.browserVersion, '17')
      ? { status: 'update-os', message: 'macSafariUpdate', howTo: 'how.macUpdate' }
      : { status: 'ok', message: 'macSafariOk', howTo: 'how.macDock' }
  }

  if (DESKTOP_BROWSERS.includes(browser)) {
    return { status: 'ok', message: 'installable', vars: { browser }, howTo: 'how.desktop' }
  }

  if (d.os !== 'Unknown') {
    // Windows Firefox 의 웹 앱 기능은 Firefox Labs 실험 기능이라 미지원으로 본다
    return { status: 'switch-browser', message: 'desktopUnsupported' }
  }
  return { status: 'unknown', message: 'unknownDevice' }
}
