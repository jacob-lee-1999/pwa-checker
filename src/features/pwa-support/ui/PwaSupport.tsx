import type { Device } from '../../../entities/device'
import { t } from '../../../shared/i18n'
import { evaluatePwa } from '../model/evaluate'

export function PwaSupport({ device }: { device: Device }) {
  const { status, message, vars, howTo } = evaluatePwa(device)
  return (
    <section>
      <h2>{t('pwaTitle')}</h2>
      <div className={`badge ${status}`}>{t(`status.${status}`)}</div>
      <p>{t(message, vars)}</p>
      {howTo && <p>{t('howTo', { v: t(howTo) })}</p>}
    </section>
  )
}
