import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App.tsx'
import './index.css'

const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    window.__pwaNeedRefresh = true
    window.dispatchEvent(new Event('pwa-need-refresh'))
  },
  onOfflineReady() {
    // Shell + assets cached; Firestore persistence handles data offline.
  },
})

window.__pwaUpdateSW = updateSW

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
