import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App'
import './index.css'

// o site foi publicado de novo com esta aba aberta: o pedaço antigo não existe mais, e recarregar traz o novo (uma vez só)
addEventListener('vite:preloadError', (e) => {
  try {
    if (!navigator.onLine || Date.now() - Number(sessionStorage.getItem('ep-recarregou')) < 60_000) return
    sessionStorage.setItem('ep-recarregou', String(Date.now()))
  } catch {
    return
  }
  e.preventDefault()
  location.reload()
})

createRoot(document.getElementById('root')!).render(<BrowserRouter><App /></BrowserRouter>)
