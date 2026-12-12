import { lazy, Suspense, useEffect } from 'react'
import { HashRouter, BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { I18nProvider } from './i18n'
import { StoreProvider } from './store'
import { Footer, Nav } from './components/Nav'
import { AuthModal, Toasts } from './components/Overlays'
import { scrollToTop, startSmoothScroll } from './lib/scroll'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import UEPage from './pages/UEPage'
import ChapterPage from './pages/ChapterPage'
import Lab from './pages/Lab'
import NotFound from './pages/NotFound'

const Admin = lazy(() => import('./pages/Admin'))

function ScrollManager() {
  const { pathname } = useLocation()
  useEffect(() => scrollToTop(), [pathname])
  useEffect(() => startSmoothScroll(), [])
  return null
}

export default function App() {
  const Router = import.meta.env.VITE_ROUTER === 'hash' ? HashRouter : BrowserRouter
  return (
    <I18nProvider>
      <StoreProvider>
        <Router>
          <ScrollManager />
          <Nav />
          <main>
            <Suspense fallback={<div className="container page" aria-busy />}>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/parcours" element={<Dashboard />} />
                <Route path="/ue/:slug" element={<UEPage />} />
                <Route path="/ue/:slug/:n" element={<ChapterPage />} />
                <Route path="/lab" element={<Lab />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <AuthModal />
          <Toasts />
        </Router>
      </StoreProvider>
    </I18nProvider>
  )
}
