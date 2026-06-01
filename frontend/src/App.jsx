import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import WelfareHub from './pages/WelfareHub';
import SchemeDetail from './pages/SchemeDetail';
import GrievanceFile from './pages/GrievanceFile';
import GrievanceTrack from './pages/GrievanceTrack';
import BiasAnalytics from './pages/BiasAnalytics';
import translations from './data/translations';

export default function App() {
  const [lang, setLang] = useState('en');
  const t = translations[lang];

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar t={t} lang={lang} setLang={setLang} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard t={t} lang={lang} />} />
            <Route path="/welfare-hub" element={<WelfareHub t={t} lang={lang} />} />
            <Route path="/welfare-hub/:id" element={<SchemeDetail t={t} lang={lang} />} />
            <Route path="/file-grievance" element={<GrievanceFile t={t} lang={lang} />} />
            <Route path="/track-grievance" element={<GrievanceTrack t={t} lang={lang} />} />
            <Route path="/bias-analytics" element={<BiasAnalytics t={t} lang={lang} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
