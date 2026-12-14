import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import AboutPage from './pages/AboutPage';
import CropGuidePage from './pages/CropGuidePage';
import HomePage from './pages/HomePage';
import ResultsPage from './pages/ResultsPage';
import SoilAnalysisPage from './pages/SoilAnalysisPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col bg-[#F6F4E9] text-[#26352B]">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/soil-analysis" element={<SoilAnalysisPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/crop-guide" element={<CropGuidePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
