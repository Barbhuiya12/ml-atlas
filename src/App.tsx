import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AppProvider } from './lib/progressContext';
import { CoursesPage } from './pages/CoursesPage';
import { DagPage } from './pages/DagPage';
import { HomePage } from './pages/HomePage';
import { ModulePage } from './pages/ModulePage';
import { WhatsNewPage } from './pages/WhatsNewPage';

const rawBase = import.meta.env.BASE_URL || '/';
const basename = rawBase === '/' ? '/' : rawBase.replace(/\/$/, '');

export function App() {
  return (
    <AppProvider>
      <BrowserRouter basename={basename}>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/algo/:slug" element={<ModulePage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/dag" element={<DagPage />} />
            <Route path="/whats-new" element={<WhatsNewPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
