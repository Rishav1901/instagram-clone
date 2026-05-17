import React, { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { Routes as AppRoutePaths } from '../constants/routes';

const LandingPage        = lazy(() => import('../pages/LandingPage'));
const LoginPage          = lazy(() => import('../pages/LoginPage'));
const RegisterPage       = lazy(() => import('../pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('../pages/ForgotPasswordPage'));
const ResetPasswordPage  = lazy(() => import('../pages/ResetPasswordPage'));
const HomePage           = lazy(() => import('../pages/HomePage'));
const ProfilePage        = lazy(() => import('../pages/ProfilePage'));
const EditProfilePage    = lazy(() => import('../pages/EditProfilePage'));
const SearchPage         = lazy(() => import('../pages/SearchPage'));
const TrendingPage       = lazy(() => import('../pages/TrendingPage'));
const NotificationsPage  = lazy(() => import('../pages/NotificationsPage'));
const SettingsPage       = lazy(() => import('../pages/SettingsPage'));
const NotFoundPage       = lazy(() => import('../pages/NotFoundPage'));

export const AppRoutes: React.FC = () => (
  <Routes>
    {/* Landing + Login own their full-page dark layout — no wrapper needed */}
    <Route path={AppRoutePaths.landing} element={<LandingPage />} />
    <Route path={AppRoutePaths.login}   element={<LoginPage />} />
    <Route path={AppRoutePaths.register}       element={<AuthLayout><RegisterPage /></AuthLayout>} />
    <Route path={AppRoutePaths.forgotPassword} element={<AuthLayout><ForgotPasswordPage /></AuthLayout>} />
    <Route path={AppRoutePaths.resetPassword}  element={<AuthLayout><ResetPasswordPage /></AuthLayout>} />

    <Route path={AppRoutePaths.feed}          element={<MainLayout><HomePage /></MainLayout>} />
    <Route path={AppRoutePaths.profile}       element={<MainLayout><ProtectedRoute><ProfilePage /></ProtectedRoute></MainLayout>} />
    <Route path={AppRoutePaths.editProfile}   element={<MainLayout><ProtectedRoute><EditProfilePage /></ProtectedRoute></MainLayout>} />
    <Route path={AppRoutePaths.search}        element={<MainLayout><ProtectedRoute><SearchPage /></ProtectedRoute></MainLayout>} />
    <Route path={AppRoutePaths.trending}      element={<MainLayout><ProtectedRoute><TrendingPage /></ProtectedRoute></MainLayout>} />
    <Route path={AppRoutePaths.notifications} element={<MainLayout><ProtectedRoute><NotificationsPage /></ProtectedRoute></MainLayout>} />
    <Route path={AppRoutePaths.settings}      element={<MainLayout><ProtectedRoute><SettingsPage /></ProtectedRoute></MainLayout>} />
    <Route path={AppRoutePaths.notFound}      element={<AuthLayout><NotFoundPage /></AuthLayout>} />
  </Routes>
);
