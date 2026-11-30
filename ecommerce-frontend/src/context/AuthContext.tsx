"use client";


import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useCart } from "./CartContext";
import { useRouter } from "next/dist/client/components/navigation";

interface User { 
  id: string; 
  name: string; 
  email: string; 
  role: 'USER' | 'ADMIN'; 
  isVerified?: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUser:(updatedUser: Partial<User> ) => void
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const {clearCart} = useCart();
  const router = useRouter();

  // استعادة الجلسة عند فتح التطبيق
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (savedToken && savedUser && savedUser !== "undefined") {
      queueMicrotask(() => {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      });
    }
  }, []);

  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("cart");
    localStorage.clear();
    window.location.href = "/";
  }

  const updateUser = (updatedUser: Partial<User>) => {
    if(user){
      const newUserData = {...user, ...updatedUser};
      setUser(newUserData);
      localStorage.setItem("user", JSON.stringify(newUserData));
    }
  };
  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
