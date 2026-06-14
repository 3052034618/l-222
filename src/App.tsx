import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@/components/Layout/MainLayout';
import { ImportPage } from '@/pages/ImportPage';
import { TemplatePage } from '@/pages/TemplatePage';
import { PreviewPage } from '@/pages/PreviewPage';
import { PrintPage } from '@/pages/PrintPage';
import { VerifyPage } from '@/pages/VerifyPage';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/import" replace />} />
          <Route path="import" element={<ImportPage />} />
          <Route path="template" element={<TemplatePage />} />
          <Route path="preview" element={<PreviewPage />} />
          <Route path="print" element={<PrintPage />} />
          <Route path="verify" element={<VerifyPage />} />
        </Route>
      </Routes>
    </Router>
  );
}
