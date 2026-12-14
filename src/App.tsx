import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import { ConfirmationPage } from './pages/ConfirmationPage';
import { FaqPage } from './pages/FaqPage';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { PrivacyPage, TermsPage } from './pages/LegalPages';
import { SubmitRequestPage } from './pages/SubmitRequestPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminRequestDetailPage } from './pages/admin/AdminRequestDetailPage';
import { AdminRequestsPage } from './pages/admin/AdminRequestsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Área Pública */}
            <Route path="/" element={<HomePage />} />
            <Route path="/como-funciona" element={<HowItWorksPage />} />
            <Route path="/apresentar-pedido" element={<SubmitRequestPage />} />
            <Route path="/pedido-recebido" element={<ConfirmationPage />} />
            <Route path="/perguntas-frequentes" element={<FaqPage />} />
            <Route path="/privacidade" element={<PrivacyPage />} />
            <Route path="/termos" element={<TermsPage />} />

            {/* Área Administrativa Protegida */}
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/pedidos" element={<AdminRequestsPage />} />
            <Route path="/admin/pedidos/:id" element={<AdminRequestDetailPage />} />
            <Route path="/admin/utilizadores" element={<AdminUsersPage />} />
            <Route path="/admin/configuracoes" element={<AdminSettingsPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
