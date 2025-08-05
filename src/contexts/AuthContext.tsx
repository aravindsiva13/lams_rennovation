// import React, { createContext, useState, useContext, useEffect } from "react";

// interface User {
//   role: any;
//   id: number;
//   name: string;
//   email: string;
//   roleName: string;
//   token: string;
// }

// interface AuthContextType {
//   user: User | null;
//   login: (userData: User) => void;
//   logout: () => void;
//   sessionId: string | null;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// const generateSessionId = () => {
//   return Math.random().toString(36).substring(2) + Date.now().toString(36);
// };

// export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
//   children,
// }) => {
//   const [user, setUser] = useState<User | null>(null);
//   const [sessionId, setSessionId] = useState<string | null>(null);

//   useEffect(() => {
//     const storedUser = localStorage.getItem("user");
//     const storedSessionId = localStorage.getItem("sessionId");

//     if (storedUser && storedSessionId) {
//       setUser(JSON.parse(storedUser));
//       setSessionId(storedSessionId);
//     } else {
//       // Clear everything if either is missing
//       logout();
//     }
//   }, []);

//   useEffect(() => {
//     const handleBeforeUnload = () => {
//       logout();
//     };

//     window.addEventListener("beforeunload", handleBeforeUnload);
//     return () => {
//       window.removeEventListener("beforeunload", handleBeforeUnload);
//     };
//   }, []);

//   const login = (userData: User) => {
//     const newSessionId = generateSessionId();
//     setUser(userData);
//     setSessionId(newSessionId);
//     localStorage.setItem("user", JSON.stringify(userData));
//     localStorage.setItem("sessionId", newSessionId);
//   };

//   const logout = () => {
//     setUser(null);
//     setSessionId(null);
//     localStorage.clear();
//   };

//   return (
//     <AuthContext.Provider value={{ user, login, logout, sessionId }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (context === undefined) {
//     throw new Error("useAuth must be used within an AuthProvider");
//   }
//   return context;
// };

import * as React from "react";
import { createContext, useState, useContext } from "react";

interface User {
  role: any;
  id: number;
  name: string;
  email: string;
  roleName: string;
  token: string;
}

interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  sessionId: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const generateSessionId = () =>
  Math.random().toString(36).substring(2) + Date.now().toString(36);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [sessionId, setSessionId] = useState<string | null>(
    localStorage.getItem("sessionId")
  );

  const login = (userData: User) => {
    const newSessionId = generateSessionId();
    setUser(userData);
    setSessionId(newSessionId);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("sessionId", newSessionId);
  };

  const logout = () => {
    setUser(null);
    setSessionId(null);
    localStorage.clear();
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, sessionId }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
