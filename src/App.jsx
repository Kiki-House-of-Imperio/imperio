import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './lib/auth'
import Layout from './components/Layout'
import Home from './pages/Home'
import About from './pages/About'
import { NewsDetail, NewsList } from './pages/News'
import Archive from './pages/Archive'
import { MemberDetail, MembersList } from './pages/Members'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Admin from './admin/Admin'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="a-casa" element={<About />} />
            <Route path="noticias" element={<NewsList />} />
            <Route path="noticias/:id" element={<NewsDetail />} />
            <Route path="acervo" element={<Archive />} />
            <Route path="membros" element={<MembersList />} />
            <Route path="membros/:slug" element={<MemberDetail />} />
            <Route path="entrar" element={<Login />} />
            <Route path="admin/*" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
