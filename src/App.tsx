import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppShell from '@/components/layout/AppShell'
import EditorPage from '@/pages/EditorPage'
import BrandPage from '@/pages/BrandPage'
import PreviewPage from '@/pages/PreviewPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/editor" replace />} />
          <Route path="/editor" element={<EditorPage />} />
          <Route path="/brand" element={<BrandPage />} />
          <Route path="/preview" element={<PreviewPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
