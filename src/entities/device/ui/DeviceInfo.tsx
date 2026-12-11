import { t } from '../../../shared/i18n'
import type { Device } from '../model/detect'

export function DeviceInfo({ device }: { device: Device }) {
  const rows: [string, string][] = [
    [t('os'), `${device.os} ${device.osVersion ?? t('unknownVersion')}`],
    [t('browser'), `${device.inApp ? t('inAppBrowser', { app: device.inApp }) : device.browser} ${device.browserVersion ?? ''}`],
    [t('device'), `${device.model ?? t('unknown')} (${t(device.type)})`],
    [t('screen'), `${screen.width} × ${screen.height} @${devicePixelRatio}x`],
    [t('language'), navigator.language],
  ]
  return (
    <section>
      <h2>{t('deviceInfo')}</h2>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k} style={{ display: 'contents' }}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
        <dt>User-Agent</dt>
        <dd>
          <code>{navigator.userAgent}</code>
        </dd>
      </dl>
    </section>
  )
}
