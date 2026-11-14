import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ThemeProvider } from './context/ThemeContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProjectCaseStudyPage } from './pages/ProjectCaseStudyPage';
import { BlogListPage } from './pages/BlogListPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { ResetPasswordPage } from './pages/admin/ResetPasswordPage';
import { AdminLayout } from './layouts/AdminLayout';
import { GlobalEffectsController } from './components/common/MotionPrimitives';

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <GlobalEffectsController />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<PortfolioPage />} />
            <Route path="/projects/:slug" element={<ProjectCaseStudyPage />} />
            <Route path="/blog" element={<BlogListPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />

            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/reset-password" element={<ResetPasswordPage />} />
            <Route path="/admin" element={<AdminLayout />} />
            <Route path="/admin/*" element={<AdminLayout />} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>

        <Toaster position="bottom-right" richColors />
      </ThemeProvider>
    </ErrorBoundary>
  );
}
