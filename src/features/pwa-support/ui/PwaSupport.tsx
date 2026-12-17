import type { Device } from '../../../entities/device'
import { t, useLang } from '../../../shared/i18n'
import { evaluatePwa } from '../model/evaluate'

export function PwaSupport({ device }: { device: Device }) {
  const lang = useLang()
  const { status, message, vars, howTo } = evaluatePwa(device)
  // 개발 서버는 폴더 주소(ios-guide/)에 앱 index.html 을 돌려주므로 링크는 index.html 까지 적는다
  // 설치 방법 가이드(public/ios-guide)는 한국어·일본어 iOS Safari 화면만 있다
  const guide = device.os === 'iOS' && status === 'ok'
  return (
    <section>
      <h2>{t('pwaTitle')}</h2>
      <div className={`badge ${status}`}>{t(`status.${status}`)}</div>
      <p>{t(message, vars)}</p>
      {howTo && <p>{t('howTo', { v: t(howTo) })}</p>}
      {guide && (
        <a className="guide" href={`ios-guide/index.html${lang === 'ja' ? '#ja' : '#ko'}`}>
          {t('iosGuide')}
        </a>
      )}
    </section>
  )
}
