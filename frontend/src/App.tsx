import { useState } from 'react';
import { Auth } from './components/Auth';
import { Navbar } from './components/Navbar';
import { TaskBoard } from './components/TaskBoard';

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const handleAuthSuccess = (newToken: string, newUser: { id: string; name: string; email: string }) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {token && user ? (
        <>
          <Navbar user={user} onLogout={handleLogout} />
          <main className="flex-1">
            <TaskBoard />
          </main>
        </>
      ) : (
        <Auth onAuthSuccess={handleAuthSuccess} />
      )}
    </div>
  );
}

export default App;
