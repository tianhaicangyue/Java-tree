import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { useProgressStore } from './store/progressStore'

declare global {
  interface Window {
    __JAVA_SKILL_TREE_STORE__?: typeof useProgressStore
  }
}

if (import.meta.env.DEV) {
  window.__JAVA_SKILL_TREE_STORE__ = useProgressStore
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
