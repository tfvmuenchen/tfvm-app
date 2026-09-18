import { Navigate, Route, Routes } from 'react-router-dom'
import { NewsDetailPage } from '../features/news/NewsDetailPage'
import { NewsListPage } from '../features/news/NewsListPage'
import { HomePage } from '../pages/HomePage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/news" element={<NewsListPage />} />
      <Route path="/news/:slug" element={<NewsDetailPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
