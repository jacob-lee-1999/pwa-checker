import { useEffect, useState } from 'react'
import { detectDevice, DeviceInfo, type Device } from '../../../entities/device'
import { PwaSupport } from '../../../features/pwa-support'
import { LanguageSelect } from '../../../features/switch-language'
import { t, useLang } from '../../../shared/i18n'

export function HomePage() {
  useLang()
  const [device, setDevice] = useState<Device>()

  useEffect(() => {
    detectDevice().then(setDevice)
  }, [])

  return (
    <main>
      <header>
        <h1>{t('title')}</h1>
        <LanguageSelect />
      </header>
      {device ? (
        <>
          <PwaSupport device={device} />
          <DeviceInfo device={device} />
        </>
      ) : (
        <p>{t('loading')}</p>
      )}
    </main>
  )
}
