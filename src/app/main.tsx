import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { HomePage } from '../pages/home'
import { pickLang, setLang } from '../shared/i18n'

setLang(pickLang(navigator.language))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HomePage />
  </StrictMode>,
)
