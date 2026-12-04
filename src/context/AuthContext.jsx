import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const MOCK_USERS = [
  {
    id: 1,
    username: 'admin',
    password: '123',
    name: 'Administrator Parkir',
    role: 'Admin Sistem',
  },
  {
    id: 2,
    username: 'petugas',
    password: '123',
    name: 'Petugas Pos Gerbang',
    role: 'Operator Lapangan',
  },
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('smartpark_session');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    // Nanti saat integrasi backend (Fase 5), ganti blok ini dengan axios.post('/auth/login')
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const foundUser = MOCK_USERS.find(
          (u) => u.username === username.trim() && u.password === password
        );

        if (foundUser) {
          const sessionData = {
            id: foundUser.id,
            username: foundUser.username,
            name: foundUser.name,
            role: foundUser.role,
          };
          setUser(sessionData);
          localStorage.setItem('smartpark_session', JSON.stringify(sessionData));
          resolve(sessionData);
        } else {
          reject(new Error('Username atau password tidak sesuai.'));
        }
      }, 400);
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('smartpark_session');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);