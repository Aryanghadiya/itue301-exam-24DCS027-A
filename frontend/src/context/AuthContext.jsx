import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('swiftparcel_customer');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('swiftparcel_token') || null);
  const [role, setRole] = useState(() => localStorage.getItem('swiftparcel_role') || null);

  function login(customerData, authToken) {
    setCustomer(customerData);
    setToken(authToken);
    setRole(customerData.role);
    localStorage.setItem('swiftparcel_customer', JSON.stringify(customerData));
    localStorage.setItem('swiftparcel_token', authToken);
    localStorage.setItem('swiftparcel_role', customerData.role);
  }

  function logout() {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('swiftparcel_customer');
    localStorage.removeItem('swiftparcel_token');
    localStorage.removeItem('swiftparcel_role');
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
