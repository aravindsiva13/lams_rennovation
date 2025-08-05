import React, { useState, useRef, useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Calendar,
  Clock,
  List,
  FileText,
  Bell,
  Star,
  MessageSquare,
  Droplets,
  Menu,
  X,
  User,
  Settings,
  Moon,
  Sparkles,
  Hexagon,
  Sun,
} from "lucide-react";

// Import components
import LeaveRequest from "./LeaveRequest";
import AttendanceRecord from "./AttendanceRecord";
import AttendanceCheckInOut from "./AttendanceCheckInOut";
import LeaveBalance from "./LeaveBalance";
import HolidayList from "./HolidayList";
import SupportPage from "./SupportPage";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../utils/api";
import LamsLogo from "../LamsLogo";

// Animation variants
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut", staggerChildren: 0.1 },
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: { duration: 0.3 },
  },
};

const cardVariants = {
  hover: {
    scale: 1.02,
    y: -5,
    transition: { duration: 0.2, ease: "easeOut" },
  },
  tap: {
    scale: 0.98,
    transition: { duration: 0.1 },
  },
};

const itemVariants = {
  initial: { opacity: 0, x: -20 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3 },
  },
  exit: { opacity: 0, x: 20 },
};

// Utility functions
const getTimeOfDay = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "night";
};

const getTimeBasedGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning! ☀️";
  if (hour >= 12 && hour < 18) return "Good afternoon! ⛅";
  return "Good evening! 🌙";
};

// Mascot Component
const Mascot: React.FC<{ mood: string }> = ({ mood }) => (
  <div className="w-12 h-12 relative">
    <style>{`
      @keyframes gradient-shift {
        0% {
          background-position: 0% 50%;
          filter: brightness(1) saturate(1);
        }
        50% {
          background-position: 100% 50%;
          filter: brightness(1.1) saturate(1.1);
        }
        100% {
          background-position: 0% 50%;
          filter: brightness(1) saturate(1);
        }
      }

      .mascot-gradient {
        background: linear-gradient(135deg, 
          #4f46e5, #6366f1, #818cf8, #3b82f6, #4f46e5
        );
        background-size: 300% 300%;
        animation: gradient-shift 8s ease infinite;
      }

      .mascot-glow {
        filter: drop-shadow(0 0 8px rgba(79, 70, 229, 0.3));
      }
    `}</style>
    <motion.div
      className="absolute inset-0 mascot-gradient rounded-full mascot-glow"
      animate={
        mood === "happy"
          ? { scale: [1, 1.05, 1] }
          : mood === "energetic"
          ? { rotate: [0, 5, -5, 0] }
          : {}
      }
      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
    />
    <motion.div
      className="absolute inset-0 bg-white/10 rounded-full backdrop-blur-sm"
      animate={{ opacity: [0.1, 0.2, 0.1] }}
      transition={{ duration: 2, repeat: Infinity }}
    />
    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20">
      <motion.div
        animate={
          mood === "happy"
            ? { scale: [1, 1.1, 1], rotate: [0, 5, 0] }
            : { scale: 1 }
        }
        transition={{ duration: 2, repeat: Infinity }}
      >
        <LamsLogo />
      </motion.div>
    </div>
  </div>
);

// Stats Card Component
const StatsCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: { value: number; isPositive: boolean };
  isLoading?: boolean;
}> = ({ title, value, icon, trend, isLoading = false }) => (
  <motion.div
    variants={cardVariants}
    whileHover="hover"
    whileTap="tap"
    className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100/50 backdrop-blur-sm"
  >
    {isLoading ? (
      <div className="flex flex-col space-y-3">
        <div className="flex justify-between items-start">
          <div className="w-1/2 h-4 bg-gray-200 rounded-full animate-pulse" />
          {icon}
        </div>
        <div className="w-1/3 h-8 bg-gray-200 rounded-full animate-pulse" />
      </div>
    ) : (
      <div className="flex justify-between items-start">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm font-medium text-gray-500"
          >
            {title}
          </motion.p>
          <motion.h3
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-2xl font-bold mt-2 bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent"
          >
            {value}
          </motion.h3>
          {trend && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className={`text-sm mt-2 flex items-center gap-1
                ${trend.isPositive ? "text-green-500" : "text-red-500"}`}
            >
              {trend.isPositive ? "↑" : "↓"} {trend.value}%
              <span className="text-gray-400 text-xs ml-1">vs last month</span>
            </motion.p>
          )}
        </div>
        <motion.div
          className="p-3 rounded-xl bg-gradient-to-br from-indigo-50 to-blue-50"
          whileHover={{ scale: 1.1, rotate: 5 }}
          transition={{ duration: 0.3 }}
        >
          {icon}
        </motion.div>
      </div>
    )}
  </motion.div>
);

// Stats Section Component
const StatsSection: React.FC = () => {
  const [stats, setStats] = useState({
    leaveBalance: { value: 0, trend: 0 },
    attendance: { value: 0, trend: 0 },
    workHours: { value: 0, trend: 0 },
    holidays: { value: 0 },
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (!user?.id) return;

        const leaveBalanceRes = await api.get(
          `/employee-leave-balances/employee/${user.id}`
        );
        const totalBalance = leaveBalanceRes.data.reduce(
          (acc: number, curr: any) => acc + curr.balance,
          0
        );

        const holidaysRes = await api.get("/holidays");
        const upcomingHolidays = holidaysRes.data.filter(
          (holiday: any) => new Date(holiday.date) >= new Date()
        ).length;

        setStats({
          ...stats,
          leaveBalance: { value: totalBalance, trend: 0 },
          holidays: { value: upcomingHolidays },
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-6"
    >
      <StatsCard
        title="Leave Balance"
        value={`${stats.leaveBalance.value} days`}
        icon={<Calendar className="h-6 w-6 text-indigo-600" />}
        trend={{ value: stats.leaveBalance.trend, isPositive: true }}
        isLoading={loading}
      />
      <StatsCard
        title="Upcoming Holidays"
        value={stats.holidays.value}
        icon={<Star className="h-6 w-6 text-amber-500" />}
        isLoading={loading}
      />
    </motion.div>
  );
};

// Quick Actions Component
{
  /* Quick actions data */
}
const quickActions = [
  {
    label: "Apply Leave",
    icon: Calendar,
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
    path: "/employee/leave-request",
  },
  {
    label: "Check Balance",
    icon: FileText,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    path: "/employee/leave-balance",
  },
  {
    label: "View Attendance",
    icon: Clock,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    path: "/employee/attendance",
  },
  {
    label: "View Holidays",
    icon: List,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    path: "/employee/holiday-list",
  },
];

// Mobile detection hook
const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return isMobile;
};

// Main Dashboard Component
const EmployeeDashboard: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  // const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const location = useLocation();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const [mascotMood, setMascotMood] = useState<
    "happy" | "focused" | "energetic"
  >("happy");
  const [timeOfDay, setTimeOfDay] = useState<"morning" | "afternoon" | "night">(
    getTimeOfDay()
  );
  // Use the custom hook for mobile detection
  const isMobile = useIsMobile();

  // Greetings data
  const greetings = {
    morning: [
      "Good morning! Ready for a productive day? ☀️",
      "Welcome back! Let's make today count! 🌅",
      "Rise and shine! Let's achieve great things! 🌟",
    ],
    afternoon: [
      "Good afternoon! Hope your day is going well! 🌤️",
      "Keep up the great work! You're doing amazing! 💪",
      "Stay focused and keep the momentum going! ⭐",
    ],
    night: [
      "Good evening! Wrapping up for another great day? 🌙",
      "Great job today! Time to wind down soon! ✨",
      "Reflecting on today's accomplishments! 🌟",
    ],
  };

  const navItems = [
    {
      path: "/employee",
      icon: Home,
      label: "Dashboard",
      description: "Overview of your activities",
    },
    {
      path: "/employee/leave-request",
      icon: Calendar,
      label: "Leave Request",
      description: "Apply for time off",
    },
    {
      path: "/employee/leave-balance",
      icon: Droplets,
      label: "Leave Balance",
      description: "Check your leave status",
    },
    {
      path: "/employee/attendance",
      icon: Clock,
      label: "Attendance",
      description: "View your attendance records",
    },
    {
      path: "/employee/holiday-list",
      icon: List,
      label: "Holidays",
      description: "Upcoming holidays",
    },
    {
      path: "/employee/support",
      icon: MessageSquare,
      label: "Support",
      description: "Get help when needed",
    },
  ];

  // Effects for sidebar behavior
  useEffect(() => {
    const handleMouseEnter = () => setIsExpanded(true);
    const handleMouseLeave = () => setIsExpanded(false);

    const sidebar = sidebarRef.current;
    if (sidebar && !isMobile) {
      sidebar.addEventListener("mouseenter", handleMouseEnter);
      sidebar.addEventListener("mouseleave", handleMouseLeave);
      return () => {
        sidebar.removeEventListener("mouseenter", handleMouseEnter);
        sidebar.removeEventListener("mouseleave", handleMouseLeave);
      };
    }
  }, [isMobile]);

  // Mobile responsiveness
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 768);
      if (width > 768) {
        setIsExpanded(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Time and mood updates
  useEffect(() => {
    const updateTimeAndMood = () => {
      const hour = new Date().getHours();
      setTimeOfDay(getTimeOfDay());
      if (hour < 12) {
        setMascotMood("energetic");
      } else if (hour < 18) {
        setMascotMood("happy");
      } else {
        setMascotMood("focused");
      }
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
    <div className="flex min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-white">
      {/* Mobile Menu Button - Only visible on mobile */}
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

      {/* Enhanced Sidebar */}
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
                    {getTimeBasedGreeting()}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Navigation */}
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
                    className="font-medium whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </Link>
            ))}
          </AnimatePresence>
        </nav>
      </motion.aside>

      {/* Main Content Area */}
      <main
        className={`flex-1 transition-all duration-300 
          ${
            isExpanded
              ? isMobile
                ? "ml-0"
                : "ml-64"
              : isMobile
              ? "ml-0"
              : "ml-24"
          } 
          p-4 md:p-6 lg:p-8 ${isMobile ? "mt-16" : ""}`}
      >
        <Routes>
          <Route
            path="/"
            element={
              <motion.div
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="space-y-6"
              >
                {/* Welcome Card */}
                <motion.div
                  variants={cardVariants}
                  whileHover="hover"
                  className="bg-white rounded-2xl p-4 sm:p-6 shadow-lg border border-gray-100/50"
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <Mascot mood={mascotMood} />
                    <div>
                      <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-lg sm:text-xl md:text-2xl font-medium text-gray-800"
                      >
                        {getRandomGreeting()}
                      </motion.h2>
                      <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-sm sm:text-base text-gray-600 mt-1"
                      >
                        Welcome to your employee dashboard
                      </motion.p>
                    </div>
                  </div>
                </motion.div>

                {/* Quick Check In/Out */}
                <motion.div
                  variants={cardVariants}
                  whileHover="hover"
                  className="bg-white rounded-2xl p-4 sm:p-6 shadow-lg border border-gray-100/50"
                >
                  <h2 className="text-base sm:text-lg font-semibold mb-4">
                    Quick Check In/Out
                  </h2>
                  <AttendanceCheckInOut />
                </motion.div>

                {/* Stats Section */}
                <div className="grid grid-cols-1 md:grid-cols-1 gap-4 md:gap-6">
                  <motion.div
                    variants={cardVariants}
                    whileHover="hover"
                    className="bg-white rounded-2xl p-4 sm:p-6 shadow-lg border border-gray-100/50"
                  >
                    <StatsSection />
                  </motion.div>
                </div>

                {/* Quick Actions Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {quickActions.map((action, index) => (
                    <motion.div
                      key={action.path}
                      variants={cardVariants}
                      whileHover="hover"
                      whileTap="tap"
                      className="bg-white rounded-xl p-4 shadow-lg border border-gray-100/50"
                    >
                      <Link
                        to={action.path}
                        className="flex flex-col items-center text-center space-y-2"
                      >
                        <div className={`p-3 rounded-lg ${action.bgColor}`}>
                          <action.icon className={`h-6 w-6 ${action.color}`} />
                        </div>
                        <span className={`text-sm font-medium ${action.color}`}>
                          {action.label}
                        </span>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            }
          />

          {/* Other Routes */}
          <Route
            path="/leave-request"
            element={
              <motion.div
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <LeaveRequest />
              </motion.div>
            }
          />
          <Route
            path="/leave-balance"
            element={
              <motion.div
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <LeaveBalance />
              </motion.div>
            }
          />
          <Route
            path="/holiday-list"
            element={
              <motion.div
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <HolidayList />
              </motion.div>
            }
          />
          <Route
            path="/attendance"
            element={
              <motion.div
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <AttendanceRecord />
              </motion.div>
            }
          />
          <Route
            path="/support"
            element={
              <motion.div
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <SupportPage />
              </motion.div>
            }
          />
        </Routes>
      </main>
    </div>
  );
};

export default EmployeeDashboard;
