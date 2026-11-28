import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicLayout } from './components/PublicLayout';
import { ToastContainer } from './components/ToastContainer';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { AppProvider, useApp } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { AnalyzerPage } from './pages/AnalyzerPage';
import { AuthPage } from './pages/AuthPage';
import { ContactPage } from './pages/ContactPage';
import { DashboardPage } from './pages/DashboardPage';
import { GeneratorPage } from './pages/GeneratorPage';
import { LandingPage } from './pages/LandingPage';
import { PreviewPage } from './pages/PreviewPage';
import { SavedLettersPage } from './pages/SavedLettersPage';
import { SettingsPage } from './pages/SettingsPage';

function AppRouter() {
  const { route } = useApp();

  switch (route) {
    case '/':
      return (
        <PublicLayout>
          <LandingPage />
        </PublicLayout>
      );
    case '/login':
      return (
        <PublicLayout>
          <AuthPage mode="login" />
        </PublicLayout>
      );
    case '/signup':
      return (
        <PublicLayout>
          <AuthPage mode="signup" />
        </PublicLayout>
      );
    case '/about':
      return (
        <PublicLayout>
          <AboutPage />
        </PublicLayout>
      );
    case '/contact':
      return (
        <PublicLayout>
          <ContactPage />
        </PublicLayout>
      );
    case '/dashboard':
      return (
        <WorkspaceLayout>
          <DashboardPage />
        </WorkspaceLayout>
      );
    case '/generator':
      return (
        <WorkspaceLayout>
          <GeneratorPage />
        </WorkspaceLayout>
      );
    case '/preview':
      return (
        <WorkspaceLayout>
          <PreviewPage />
        </WorkspaceLayout>
      );
    case '/saved':
      return (
        <WorkspaceLayout>
          <SavedLettersPage />
        </WorkspaceLayout>
      );
    case '/analyzer':
      return (
        <WorkspaceLayout>
          <AnalyzerPage />
        </WorkspaceLayout>
      );
    case '/settings':
      return (
        <WorkspaceLayout>
          <SettingsPage />
        </WorkspaceLayout>
      );
    default:
      return (
        <PublicLayout>
          <LandingPage />
        </PublicLayout>
      );
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter />
        <ToastContainer />
      </AppProvider>
    </ErrorBoundary>
  );
}
