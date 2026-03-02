import Dashboard from './components/Dashboard';
import Login from './components/Login';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WsProvider } from './context/WsContext';

function AppShell() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? (
    <WsProvider>
      <Dashboard />
    </WsProvider>
  ) : (
    <Login />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
