import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
  Link,
  useLocation,
} from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Bell,
  Settings,
  LogOut,
  ChevronDown,
  Shield,
  Menu,
  X,
} from "lucide-react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import AdminDashboard from "./components/admin/AdminDashboard";
import HRDashboard from "./components/hr/HRDashboard";
import ManagerDashboard from "./components/manager/ManagerDashboard";
import EmployeeDashboard from "./components/employee/EmployeeDashboard";
import UserProfile from "./components/UserProfile";
import AuthGuard from "./guards/AuthGuard";

const Navigation = () => {
  const { user, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu on location change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProfileOpen(false);
  }, [location]);

  if (!user) return null;

  const handleLogout = async () => {
    try {
      await logout();
      setIsProfileOpen(false);
      setIsMobileMenuOpen(false);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <nav className="bg-white fixed top-0 right-0 left-0 z-40 shadow-md">
      <div className="transition-all duration-300">
        {/* Mobile Navigation */}
        <div className="container mx-auto">
          <div className="flex justify-between items-center h-16 px-4">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 md:hidden"
            >
              {/* {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )} */}
            </button>

            {/* Desktop Brand - Hidden on Mobile */}
            <div className="hidden md:flex items-center gap-3">
              {/* Add your brand content here */}
            </div>

            {/* Profile Section */}
            <div className="flex items-center">
              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center space-x-3 p-2 rounded-xl bg-gray-200/20
                           border border-gray-300/20 hover:bg-gray-200/30 transition-all"
                >
                  <div
                    className="w-8 h-8 rounded-lg bg-gradient-to-r from-violet-600 to-blue-500
                                flex items-center justify-center shadow-sm"
                  >
                    <span className="text-white text-sm font-medium">
                      {user.name?.charAt(0)}
                    </span>
                  </div>
                  <div className="hidden md:block text-left">
                    <div className="text-sm font-medium text-gray-800">
                      {user.name}
                    </div>
                    <div className="text-xs text-blue-400">{user.roleName}</div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-gray-400 transition-transform duration-200
                    ${isProfileOpen ? "rotate-180" : ""} hidden md:block`}
                  />
                </motion.button>

                {/* Profile Dropdown - Desktop */}
                <AnimatePresence>
                  {isProfileOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsProfileOpen(false)}
                      />
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-48 bg-white
                                 rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50
                                 md:block"
                      >
                        <div className="px-4 py-3 border-b border-gray-100">
                          <div className="text-sm font-medium text-gray-800">
                            {user.name}
                          </div>
                          <div className="text-xs text-gray-400">
                            {user.email}
                          </div>
                        </div>

                        <div className="bg-white">
                          <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-3 text-sm text-red-400
                                     hover:bg-red-50 transition-all w-full group"
                          >
                            <LogOut className="h-4 w-4 group-hover:scale-110 transition-transform" />
                            <span>Logout</span>
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {isMobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden bg-white border-t border-gray-100"
              >
                <div className="p-4 space-y-4">
                  <div className="px-4 py-3 bg-gray-50 rounded-lg">
                    <div className="text-sm font-medium text-gray-800">
                      {user.name}
                    </div>
                    <div className="text-xs text-gray-400">{user.email}</div>
                    <div className="text-xs text-blue-400 mt-1">
                      {user.roleName}
                    </div>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 w-full px-4 py-3 text-sm text-red-400
                             hover:bg-red-50 rounded-lg transition-all group"
                  >
                    <LogOut className="h-4 w-4 group-hover:scale-110 transition-transform" />
                    <span>Logout</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </nav>
  );
};

const AppLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navigation />
      <div className="pt-16 px-4 md:px-8">{children}</div>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <AuthGuard>
                <AppLayout>
                  <Dashboard />
                </AppLayout>
              </AuthGuard>
            }
          />

          <Route
            path="/admin/*"
            element={
              <AuthGuard allowedRoles={["ADMIN"]}>
                <AppLayout>
                  <AdminDashboard />
                </AppLayout>
              </AuthGuard>
            }
          />

          <Route
            path="/hr/*"
            element={
              <AuthGuard allowedRoles={["HR"]}>
                <AppLayout>
                  <HRDashboard />
                </AppLayout>
              </AuthGuard>
            }
          />

          <Route
            path="/manager/*"
            element={
              <AuthGuard allowedRoles={["MANAGER"]}>
                <AppLayout>
                  <ManagerDashboard />
                </AppLayout>
              </AuthGuard>
            }
          />

          <Route
            path="/employee/*"
            element={
              <AuthGuard allowedRoles={["EMPLOYEE"]}>
                <AppLayout>
                  <EmployeeDashboard />
                </AppLayout>
              </AuthGuard>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
