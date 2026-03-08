import { BrowserRouter as Router, useLocation } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import AppRoutes from './routes';
import ChatbotWidget from '../components/ui/ChatbotWidget';

function AppContent() {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  return (
    <div className="theme-page flex flex-col min-h-screen">
      <Navbar />
      <main className={`flex-1 ${isLandingPage ? '' : 'pt-20'}`}>
        <AppRoutes />
      </main>
      <Footer />
      <ChatbotWidget />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
