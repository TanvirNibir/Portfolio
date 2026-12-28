import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ScrollToTop from '@/components/ScrollToTop'
import Home from '@/pages/Home'
import AboutPage from '@/pages/AboutPage'
import SkillsPage from '@/pages/SkillsPage'
import ProjectsPage from '@/pages/ProjectsPage'
import MetroEvalPage from '@/pages/MetroEvalPage'
import ContactPage from '@/pages/ContactPage'
import NotFound from '@/pages/NotFound'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Router>
        <ScrollToTop />
        <a href="#main" className="skipLink">
          Skip to content
        </a>
        <Header />
        <main id="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/skills" element={<SkillsPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/metroeval" element={<MetroEvalPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </Router>
    </MotionConfig>
  )
}
