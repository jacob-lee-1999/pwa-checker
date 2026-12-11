import { LANGS, setLang, t, useLang, type Lang } from '../../../shared/i18n'

export function LanguageSelect() {
  const lang = useLang()
  return (
    <select aria-label={t('languageSelect')} value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
      {LANGS.map(([code, name]) => (
        <option key={code} value={code}>
          {name}
        </option>
      ))}
    </select>
  )
}
