import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App'
import './index.css'

// links do tempo do protótipo traziam ?layout=
if (/[?&]layout=/.test(location.search)) {
  const u = new URL(location.href)
  u.searchParams.delete('layout')
  history.replaceState(null, '', u)
}
createRoot(document.getElementById('root')!).render(<BrowserRouter><App /></BrowserRouter>)
