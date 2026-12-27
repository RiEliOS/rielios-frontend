import type { CSSProperties } from 'react'
import { CircleAlert, CircleCheck, X } from 'lucide-react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import ProtectedRoute from '@/components/layout/ProtectedRoute'
import AppLayout from '@/components/layout/AppLayout'
import PublicLayout from '@/components/layout/PublicLayout'
import AuthLayout from '@/components/layout/AuthLayout'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage'
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage'
import LandingPage from '@/pages/landing/LandingPage'
import AboutPage from '@/pages/landing/AboutPage'
import PricingPage from '@/pages/landing/PricingPage'
import ContactPage from '@/pages/landing/ContactPage'
import MorePage from '@/pages/more/MorePage'
import ScrollToTop from '@/components/layout/ScrollToTop'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import FinancePage from '@/pages/finance/FinancePage'
import TargetsPage from '@/pages/goals/TargetsPage'
import SavingsPage from '@/pages/savings/SavingsPage'
import InvestmentsPage from '@/pages/investments/InvestmentsPage'
import LifeAreasPage from '@/pages/life-areas/LifeAreasPage'
import ReportsPage from '@/pages/reports/ReportsPage'
import SettingsPage from '@/pages/settings/SettingsPage'

export default function App() {
  return (
    <>
    <Toaster
      position="bottom-right"
      closeButton
      offset={{ bottom: 24, right: 32 }}
      // Clears the phone tab bar.
      mobileOffset={{ bottom: 100, left: 16, right: 16 }}
      style={{ '--width': '340px' } as CSSProperties}
      icons={{
        success: <CircleCheck className="size-5 text-income" />,
        error: <CircleAlert className="size-5 text-bad" />,
        close: <X className="size-5" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-full items-center gap-2.5 rounded-[14px] border border-line bg-surface py-1.5 pr-1.5 pl-4 font-site text-[15px] text-ink shadow-pop',
          content: 'order-1 min-w-0 flex-1',
          title: 'font-medium',
          closeButton:
            'order-2 grid size-11 shrink-0 place-items-center rounded-[11px] text-ink-2 hover:bg-sunk hover:text-ink',
        },
      }}
    />
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ScrollToTop />
      <Routes>
        {/* Public marketing routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>

        {/* Auth routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* Protected app routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/finance/*" element={<FinancePage />} />
            <Route path="/targets/*" element={<TargetsPage />} />
            <Route path="/savings/*" element={<SavingsPage />} />
            <Route path="/investments/*" element={<InvestmentsPage />} />
            <Route path="/life-areas/*" element={<LifeAreasPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/more" element={<MorePage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
    </>
  )
}
