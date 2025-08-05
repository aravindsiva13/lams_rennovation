import React, { useState, useRef, useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Calendar,
  Clock,
  Users,
  LogOut,
  Settings,
  CheckCircle,
  Scale,
  Plane,
  UserCheck,
  Bell,
  FileText,
  Star,
  Zap,
  Moon,
  Hexagon,
  Earth,
  CalendarDays,
  User2,
  Building,
  TypeIcon,
  BookTypeIcon,
  BookCheck,
  BedSingle,
  ArrowLeftRight,
  FolderHeartIcon,
  MessageSquare,
  Menu,
  X,
  User,
  Check,
  Droplet,
  MailWarning,
  MailCheck,
} from "lucide-react";

import LeaveBalance from "./LeaveBalance";
import LeaveRequest from "./LeaveRequest";
import LeaveApproval from "./LeaveApproval";
import LeaveBalanceManagement from "./LeaveBalanceManagement";
import AttendanceManagement from "./AttendanceManagement";
import AttendanceCheckInOut from "./AttendanceCheckInOut";
import AttendanceRecord from "./AttendanceRecord";
import HolidayManagement from "./HolidayManagement";
// import BulkAttendanceUpload from "./BulkAttendanceUpload";
import BulkCalendarAttendance from "./BulkAttendanceManagement";
import UserManagement from "./UserManagement";
import DepartmentManagement from "./DepartmentManagement";
import LeaveTypeManagement from "./LeaveTypeManagement";
import AttendanceTypeManagement from "./AttendanceTypeManagement";
import lamsLogo from "../LamsLogo";
import LamsLogo from "../LamsLogo";
import SupportDashboard from "./SupportDashboard";

// Types and Interfaces
interface MascotProps {
  mood: "happy" | "focused" | "energetic";
  size?: number;
}

interface NavLinkProps {
  to: string;
  icon: React.FC<any>;
  label: string;
}

interface DashboardContentProps {
  mascotMood: "happy" | "focused" | "energetic";
  greeting: string;
}

// Reusable Components
const StatsCard: React.FC<{
  title: string;
  value: string;
  icon: React.ReactNode;
  trend?: { value: number; isPositive: boolean };
}> = ({ title, value, icon, trend }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="bg-white rounded-xl p-4 sm:p-6 shadow-lg"
  >
    <div className="flex justify-between items-start">
      <div>
        <p className="text-xs sm:text-sm text-gray-500">{title}</p>
        <h3 className="text-lg sm:text-2xl font-bold mt-1 sm:mt-2">{value}</h3>
        {trend && (
          <p
            className={`text-xs sm:text-sm mt-1 sm:mt-2 flex items-center
            ${trend.isPositive ? "text-green-500" : "text-red-500"}`}
          >
            {trend.isPositive ? "↑" : "↓"} {trend.value}%
          </p>
        )}
      </div>
      <div className="p-2 sm:p-3 bg-indigo-50 rounded-lg sm:rounded-xl">
        {icon}
      </div>
    </div>
  </motion.div>
);

const QuickActions: React.FC = () => (
  <motion.div
    whileHover={{ scale: 1.01 }}
    className="bg-white rounded-xl p-4 sm:p-6 shadow-lg"
  >
    <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">
      Quick Actions
    </h3>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
      {[
        { label: "Process Leave", icon: Calendar, color: "text-indigo-600" },
        { label: "View Reports", icon: FileText, color: "text-green-600" },
        { label: "Add Employee", icon: Users, color: "text-blue-600" },
        { label: "Manage Policies", icon: Settings, color: "text-yellow-600" },
      ].map((action, index) => (
        <motion.button
          key={index}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center p-2 sm:p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
        >
          <action.icon
            className={`h-4 w-4 sm:h-5 sm:w-5 mr-2 sm:mr-3 ${action.color}`}
          />
          <span className="text-xs sm:text-sm font-medium">{action.label}</span>
        </motion.button>
      ))}
    </div>
  </motion.div>
);

const Mascot: React.FC<{ mood: string }> = ({ mood }) => (
  <div className="w-8 h-8 sm:w-12 sm:h-12 relative">
    <motion.div
      className="absolute inset-0 bg-gradient-to-br from-blue-100 to-teal-100 rounded-full"
      animate={
        mood === "happy"
          ? { scale: [1, 1.05, 1] }
          : mood === "working"
          ? { rotate: [0, 5, -5, 0] }
          : {}
      }
      transition={{ duration: 2, repeat: Infinity }}
    />
    <Hexagon className="w-full h-full text-blue-500" />
    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
      <LamsLogo />
    </div>
  </div>
);

// Mobile Navigation Menu Component
const MobileMenu: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  navItems: Array<{ path: string; icon: React.FC<any>; label: string }>;
  currentPath: string;
}> = ({ isOpen, onClose, navItems, currentPath }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        initial={{ x: "-100%" }}
        animate={{ x: 0 }}
        exit={{ x: "-100%" }}
        transition={{ type: "tween" }}
        className="fixed inset-0 bg-white z-50 lg:hidden"
      >
        <div className="flex flex-col h-full">
          <div className="p-4 flex justify-between items-center border-b">
            <div className="flex items-center gap-3">
              <Mascot mood="happy" />
              <div className="font-bold text-gray-800">LAMS</div>
            </div>
            <button onClick={onClose} className="p-2">
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center py-3 px-4 rounded-lg mb-2
                  ${
                    currentPath === item.path
                      ? "bg-indigo-100 text-indigo-600"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                onClick={onClose}
              >
                <item.icon className="w-5 h-5 mr-3" />
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

// Time of day utilities
function getTimeOfDay() {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "night";
}

const greetings = {
  morning: [
    "Good morning HR Team! Ready to support our workforce? 🌟",
    "Welcome back! Let's make today great for our employees! ✨",
  ],
  afternoon: [
    "How's the day going? Keep up the great support! 💪",
    "Afternoon check! Any pending approvals? 📋",
  ],
  night: [
    "Evening wrap-up! Don't forget work-life balance! 🌙",
    "Time to review today's accomplishments! ✨",
  ],
};

// Dashboard Content Component
const DashboardContent: React.FC<DashboardContentProps> = ({
  mascotMood,
  greeting,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-4 sm:space-y-6"
    >
      {/* Welcome Card - Responsive */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-md sm:shadow-lg"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <div className="flex items-center">
            <Mascot mood={mascotMood} />
            <div className="ml-3 sm:ml-4">
              <h2 className="text-lg sm:text-xl font-medium text-gray-800">
                {greeting}
              </h2>
              <p className="text-sm sm:text-base text-gray-600 mt-1">
                Welcome to your HR dashboard. Here's today's overview.
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Check-In Component - Responsive */}
      <div className="bg-white rounded-lg sm:rounded-xl shadow-md sm:shadow-lg p-4 sm:p-6">
        <AttendanceCheckInOut />
      </div>

      {/* Quick Actions and Recent Activity - Responsive */}
      <div className="grid grid-cols-1 lg:grid-cols-1 gap-4 sm:gap-6">
        {/* Quick Actions */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-md sm:shadow-lg"
        >
          <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {[
              {
                label: "Process Leave",
                icon: Calendar,
                color: "text-indigo-600",
                path: "/hr/leave-approval",
              },
              {
                label: "View Attendance",
                icon: Clock,
                color: "text-green-600",
                path: "/hr/attendance",
              },
              {
                label: "Manage Team",
                icon: Users,
                color: "text-blue-600",
                path: "/hr/user-management",
              },
              {
                label: "Support Tickets",
                icon: MessageSquare,
                color: "text-yellow-600",
                path: "/hr/support",
              },
            ].map((action, index) => (
              <Link
                key={index}
                to={action.path}
                className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <action.icon
                  className={`w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3 ${action.color}`}
                />
                <span className="text-sm font-medium">{action.label}</span>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

const HRDashboard: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const [mascotMood, setMascotMood] = useState<
    "happy" | "focused" | "energetic"
  >("happy");
  const [timeOfDay, setTimeOfDay] = useState<"morning" | "afternoon" | "night">(
    getTimeOfDay()
  );

  // Navigation Items
  const navItems = [
    { path: "/hr", icon: Home, label: "Dashboard" },
    {
      path: "/hr/attendance-record",
      icon: User,
      label: "Attendance Records",
    },
    {
      path: "/hr/attendance-type-mangement",
      icon: Clock,
      label: "Attendance Type",
    },
    {
      path: "/hr/attendance",
      icon: MailCheck,
      label: "Attendance Management",
    },
    { path: "/hr/leave-balance", icon: Droplet, label: "Leave Balance" },
    { path: "/hr/leave-request", icon: Calendar, label: "Leave Request" },
    {
      path: "/hr/employee-leave-approval",
      icon: CheckCircle,
      label: "Leave Approval",
    },
    {
      path: "/hr/employee-leave-balance",
      icon: Users,
      label: "Employee Balance",
    },
    { path: "/hr/user-management", icon: User2, label: "User Management" },
    { path: "/hr/holiday-management", icon: Plane, label: "Holidays" },
    { path: "/hr/department-mangement", icon: Building, label: "Department" },
    { path: "/hr/leave-type-mangement", icon: BookCheck, label: "Leave Types" },
    { path: "/hr/support", icon: MessageSquare, label: "Support" },
  ];

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 768);
      if (width > 768) {
        setIsMobileMenuOpen(false);
        setIsExpanded(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Handle sidebar hover for desktop
  useEffect(() => {
    if (!isMobile && sidebarRef.current) {
      const sidebar = sidebarRef.current;

      const handleMouseEnter = () => setIsExpanded(true);
      const handleMouseLeave = () => setIsExpanded(false);

      sidebar.addEventListener("mouseenter", handleMouseEnter);
      sidebar.addEventListener("mouseleave", handleMouseLeave);

      return () => {
        sidebar.removeEventListener("mouseenter", handleMouseEnter);
        sidebar.removeEventListener("mouseleave", handleMouseLeave);
      };
    }
  }, [isMobile]);

  // Time-based updates
  useEffect(() => {
    const updateTimeAndMood = () => {
      const hour = new Date().getHours();
      setTimeOfDay(getTimeOfDay());

      if (hour < 12) setMascotMood("energetic");
      else if (hour < 18) setMascotMood("happy");
      else setMascotMood("focused");
    };

    updateTimeAndMood();
    const interval = setInterval(updateTimeAndMood, 60000);
    return () => clearInterval(interval);
  }, []);

  const getRandomGreeting = () => {
    const timeGreetings = greetings[timeOfDay];
    return timeGreetings[Math.floor(Math.random() * timeGreetings.length)];
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50">
      {/* Mobile Menu Button */}
      {isMobile && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-white shadow-lg md:hidden"
        >
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            {isExpanded ? (
              <X className="h-6 w-6 text-gray-600" />
            ) : (
              <Menu className="h-6 w-6 text-gray-600" />
            )}
          </motion.div>
        </button>
      )}

      {/* Overlay for mobile - Only visible when sidebar is expanded on mobile */}
      {isMobile && isExpanded && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black z-40"
          onClick={() => setIsExpanded(false)}
        />
      )}

      {/* Mobile Navigation Menu */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navItems={navItems}
        currentPath={location.pathname}
      />

      {/* Desktop Sidebar */}
      <motion.aside
        ref={sidebarRef}
        initial={false}
        animate={{
          width: isExpanded ? "16rem" : isMobile ? "0" : "6rem",
          x: isMobile && !isExpanded ? "-100%" : 0,
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className={`fixed left-0 top-0 h-screen bg-white shadow-lg z-50 flex flex-col
             ${isMobile ? "w-3/4 sm:w-64" : ""}`}
      >
        {/* Logo Section */}
        <div className="p-4 mt-4">
          <motion.div
            className="relative overflow-hidden rounded-xl"
            whileHover={{ scale: 1.02 }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 opacity-10" />
            <div className="relative bg-white p-3">
              <div className="flex items-center gap-3">
                <Mascot mood={mascotMood} />
                <div
                  className={`${!isExpanded && !isMobile ? "hidden" : "block"}`}
                >
                  <div className="font-bold text-gray-800">LAMS</div>
                  <div className="text-xs text-gray-500">
                    {getTimeOfDay() === "morning"
                      ? "Good morning!"
                      : getTimeOfDay() === "afternoon"
                      ? "Good afternoon!"
                      : "Good evening!"}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 pt-4 px-2 overflow-y-auto">
          <AnimatePresence>
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => isMobile && setIsExpanded(false)}
                className={`flex items-center py-3 px-4 rounded-xl mb-1
            hover:bg-indigo-50 transition-all duration-300
            ${
              location.pathname === item.path
                ? "bg-indigo-100 text-indigo-600 shadow-sm"
                : "text-gray-600"
            }
            ${!isExpanded && !isMobile ? "justify-center" : ""}`}
              >
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className={`${isExpanded || isMobile ? "mr-3" : ""}`}
                >
                  <item.icon className="h-5 w-5" />
                </motion.div>
                {(isExpanded || isMobile) && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="font-medium whitespace-nowrap text-sm"
                  >
                    {item.label}
                  </motion.span>
                )}
              </Link>
            ))}
          </AnimatePresence>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-100">
          {/* Optional: Add any footer content */}
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main
        className={`flex-1 transition-all duration-300 
    ${isExpanded ? (isMobile ? "ml-0" : "ml-64") : isMobile ? "ml-0" : "ml-24"} 
    p-4 md:p-6 lg:p-8 ${isMobile ? "mt-16" : ""}`}
      >
        {/* Routes */}
        <Routes>
          <Route
            path="/"
            element={
              <DashboardContent
                mascotMood={mascotMood}
                greeting={getRandomGreeting()}
              />
            }
          />
          <Route path="/leave-request" element={<LeaveRequest />} />
          <Route path="/leave-balance" element={<LeaveBalance />} />
          <Route path="/employee-leave-approval" element={<LeaveApproval />} />
          <Route path="/attendance" element={<AttendanceManagement />} />
          <Route
            path="/employee-leave-balance"
            element={<LeaveBalanceManagement />}
          />
          <Route path="/attendance-record" element={<AttendanceRecord />} />
          <Route path="/holiday-management" element={<HolidayManagement />} />
          <Route
            path="/bulk-calendar-attendance"
            element={<BulkCalendarAttendance />}
          />
          <Route
            path="/department-mangement"
            element={<DepartmentManagement />}
          />
          <Route path="/user-management" element={<UserManagement />} />
          <Route
            path="/leave-type-mangement"
            element={<LeaveTypeManagement />}
          />
          <Route
            path="/attendance-type-mangement"
            element={<AttendanceTypeManagement />}
          />
          <Route path="/support" element={<SupportDashboard />} />
        </Routes>
      </main>

      {/* Mobile Menu Overlay */}
      {isMobile && isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default HRDashboard;
