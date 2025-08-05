import React, { useState, useRef, useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Users,
  Clock,
  Calendar,
  ClipboardList,
  Target,
  PieChart,
  ChevronRight,
  Hexagon,
  DropletIcon,
  HeartHandshakeIcon,
  MessageSquare,
  Menu,
  X,
  User2Icon,
  MenuIcon,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../utils/api";
import TeamLeaveApproval from "./TeamLeaveApproval";
import TeamAttendance from "./TeamAttendance";
import TeamManagement from "./TeamManagement";
import TeamLeaveBalance from "./TeamLeaveBalance";
import LeaveRequest from "./LeaveRequest";
import LeaveBalance from "./LeaveBalance";
import AttendanceCheckInOut from "./AttendanceCheckInOut";
import AttendanceRecord from "./AttendanceRecord";
import HolidayView from "./HolidayList";
import LamsLogo from "../LamsLogo";
import SupportPage from "./SupportPage";

// Utility function for time-based greeting
const getTimeBasedGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning! ☀️";
  if (hour >= 12 && hour < 18) return "Good afternoon! ⛅";
  return "Good evening! 🌙";
};

// Reusable Mobile-Friendly Mascot Component
const Mascot = ({ mood, expanded = false }) => {
  return (
    <div className="w-12 h-12 relative">
      <motion.div
        className="absolute inset-0 bg-blue-200 rounded-full"
        animate={
          mood === "happy"
            ? { scale: [1, 1.1, 1], rotate: [0, 10, -10, 0] }
            : mood === "working"
            ? { scale: [1, 1.05, 1], rotate: [0, 5, -5, 0] }
            : { scale: [1, 1.02, 1], rotate: [0, 2, -2, 0] }
        }
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
      <Hexagon className="w-full h-full text-orange-600" />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <LamsLogo />
      </div>
    </div>
  );
};

// Responsive Stats Card Component
const StatsCard = ({ title, value, icon, color }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="bg-white rounded-xl p-4 sm:p-6 shadow-lg"
  >
    <div className="flex justify-between items-start">
      <div>
        <p className="text-xs sm:text-sm text-gray-500">{title}</p>
        <h3 className="text-xl sm:text-2xl font-bold mt-2">{value}</h3>
      </div>
      <div className={`p-2 sm:p-3 rounded-full ${color}`}>{icon}</div>
    </div>
  </motion.div>
);

// Quick Actions Component with Mobile Responsiveness
const QuickActions = () => (
  <motion.div
    whileHover={{ scale: 1.01 }}
    className="bg-white rounded-xl p-4 sm:p-6 shadow-lg"
  >
    <h3 className="text-base sm:text-lg font-semibold mb-4">Quick Actions</h3>
    <div className="grid grid-cols-2 gap-2 sm:gap-4">
      {[
        {
          label: "Review Leaves",
          icon: Calendar,
          color: "text-indigo-600",
          path: "/manager/team-leave-approval",
        },
        {
          label: "Team Attendance",
          icon: Clock,
          color: "text-green-600",
          path: "/manager/team-attendance",
        },
        {
          label: "Manage Team",
          icon: Users,
          color: "text-blue-600",
          path: "/manager/team-management",
        },
        {
          label: "Leave Balance",
          icon: PieChart,
          color: "text-yellow-600",
          path: "/manager/team-leave-balance",
        },
        {
          label: "Holidays",
          icon: Target,
          color: "text-yellow-600",
          path: "/manager/holiday-list",
        },
      ].map((action, index) => (
        <Link
          key={index}
          to={action.path}
          className="flex items-center p-2 sm:p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <action.icon
            className={`h-4 w-4 sm:h-5 sm:w-5 mr-2 sm:mr-3 ${action.color}`}
          />
          <span className="text-xs sm:text-sm font-medium">{action.label}</span>
        </Link>
      ))}
    </div>
  </motion.div>
);

// Mobile and Desktop Friendly Sidebar Menu Component
const SidebarMenu = ({
  menuItems,
  isExpanded,
  setIsExpanded,
  location,
  mascotMood,
}) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 768);
      if (width > 768) {
        setIsMobileSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    if (isMobile) {
      setIsMobileSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);

  // Add hover effect for desktop
  useEffect(() => {
    const sidebar = sidebarRef.current;
    if (!isMobile && sidebar) {
      const handleMouseEnter = () => setIsExpanded(true);
      const handleMouseLeave = () => setIsExpanded(false);

      sidebar.addEventListener("mouseenter", handleMouseEnter);
      sidebar.addEventListener("mouseleave", handleMouseLeave);

      return () => {
        sidebar.removeEventListener("mouseenter", handleMouseEnter);
        sidebar.removeEventListener("mouseleave", handleMouseLeave);
      };
    }
  }, [isMobile, setIsExpanded]);

  return (
    <>
      {/* Mobile Menu Button */}
      {isMobile && (
        <button
          onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-white shadow-lg md:hidden"
        >
          <motion.div
            animate={{ rotate: isMobileSidebarOpen ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            {isMobileSidebarOpen ? (
              <X className="h-6 w-6 text-gray-600" />
            ) : (
              <MenuIcon className="h-6 w-6 text-gray-600" />
            )}
          </motion.div>
        </button>
      )}

      {/* Mobile Overlay */}
      {isMobile && isMobileSidebarOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black z-40"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Enhanced Sidebar */}
      <motion.aside
        ref={sidebarRef}
        initial={false}
        animate={{
          width: isMobile
            ? isMobileSidebarOpen
              ? "16rem"
              : "0"
            : isExpanded
            ? "16rem"
            : "6rem",
          x: isMobile && !isMobileSidebarOpen ? "-100%" : 0,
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
          {/* Main Items */}
          <div className="space-y-1">
            {menuItems.slice(0, 4).map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => isMobile && setIsMobileSidebarOpen(false)}
                className={`flex items-center py-3 px-4 rounded-xl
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
          </div>

          {/* Team Management Section */}

          <div className="space-y-1">
            {menuItems.slice(4, 8).map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => isMobile && setIsMobileSidebarOpen(false)}
                className={`flex items-center py-3 px-4 rounded-xl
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
          </div>

          {/* General Section */}

          <div className="space-y-1">
            {menuItems.slice(8).map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => isMobile && setIsMobileSidebarOpen(false)}
                className={`flex items-center py-3 px-4 rounded-xl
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
          </div>
        </nav>
      </motion.aside>
    </>
  );
};
// Manager Dashboard Main Component
const ManagerDashboard = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const location = useLocation();
  const sidebarRef = useRef(null);
  const [mascotMood, setMascotMood] = useState("happy");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Menu Items Configuration
  const menuItems = [
    // Dashboard and Personal Section
    {
      path: "/manager",
      icon: Home,
      label: "Dashboard",
    },
    {
      path: "/manager/leave-request",
      icon: HeartHandshakeIcon,
      label: "Leave Request",
    },
    {
      path: "/manager/leave-balance",
      icon: DropletIcon,
      label: "Leave Balance",
    },
    {
      path: "/manager/attendance-record",
      icon: ClipboardList,
      label: "Attendance Record",
    },

    // Team Management Section
    {
      path: "/manager/team-management",
      icon: Users,
      label: "Team Management",
    },
    {
      path: "/manager/team-attendance",
      icon: Clock,
      label: "Team Attendance",
    },
    {
      path: "/manager/team-leave-balance",
      icon: PieChart,
      label: "Team Leave Balance",
    },
    {
      path: "/manager/team-leave-approval",
      icon: Calendar,
      label: "Leave Approval",
    },

    // General Section
    {
      path: "/manager/holiday-list",
      icon: Target,
      label: "Holidays",
    },
    {
      path: "/manager/support",
      icon: MessageSquare,
      label: "Support",
    },
  ];

  // Responsive detection
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Mascot mood update
  useEffect(() => {
    const updateMood = () => {
      const hour = new Date().getHours();
      if (hour >= 9 && hour < 18) {
        setMascotMood("working");
      } else if (hour >= 18 || hour < 6) {
        setMascotMood("resting");
      } else {
        setMascotMood("happy");
      }
    };

    updateMood();
    const interval = setInterval(updateMood, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50">
      {/* Sidebar Component */}
      <SidebarMenu
        menuItems={menuItems}
        isExpanded={isExpanded}
        setIsExpanded={setIsExpanded}
        location={location}
        mascotMood={mascotMood}
      />

      {/* Main Content Area */}
      <main
        className={`flex-1 transition-all duration-300 
    ${isExpanded ? (isMobile ? "ml-0" : "ml-64") : isMobile ? "ml-0" : "ml-24"} 
    p-4 md:p-6 lg:p-8 ${isMobile ? "mt-16" : ""}`}
      >
        <Routes>
          <Route path="/" element={<ManagerOverview />} />
          <Route path="/leave-request" element={<LeaveRequest />} />
          <Route path="/leave-balance" element={<LeaveBalance />} />
          <Route path="/team-management" element={<TeamManagement />} />
          <Route path="/team-leave-approval" element={<TeamLeaveApproval />} />
          <Route path="/team-attendance" element={<TeamAttendance />} />
          <Route path="/team-leave-balance" element={<TeamLeaveBalance />} />
          <Route path="/attendance-record" element={<AttendanceRecord />} />
          <Route path="/holiday-list" element={<HolidayView />} />
          <Route path="/support" element={<SupportPage />} />
        </Routes>
      </main>
    </div>
  );
};

// Manager Overview Component with Mobile Responsiveness
const ManagerOverview = () => {
  const [teamMembers, setTeamMembers] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [teamAttendance, setTeamAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchManagerDashboardData = async () => {
      try {
        setLoading(true);
        const teamResponse = await api.get("/employee-managers");

        if (teamResponse.data && Array.isArray(teamResponse.data)) {
          setTeamMembers(teamResponse.data);

          try {
            const leavesResponse = await api.get("/employee-leaves/manager");
            setLeaveRequests(leavesResponse.data || []);
          } catch (leaveErr) {
            console.log("Leave requests fetch error:", leaveErr);
            setLeaveRequests([]);
          }

          try {
            const attendanceResponse = await api.get(
              "/employee-attendances/team"
            );
            setTeamAttendance(attendanceResponse.data || []);
          } catch (attendanceErr) {
            console.log("Attendance fetch error:", attendanceErr);
            setTeamAttendance([]);
          }
        }

        setError(null);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError(
          err.response?.data?.message || "Failed to fetch dashboard data"
        );
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchManagerDashboardData();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Responsive Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-800 flex items-center">
            <Home className="w-5 sm:w-6 h-5 sm:h-6 mr-2 text-indigo-600" />
            Manager Dashboard
          </h1>
          {/* <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Welcome back! Here's your team's overview.
          </p> */}
        </div>
      </div>

      {/* Check-In Component */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-lg p-4 sm:p-6"
      >
        <AttendanceCheckInOut />
      </motion.div>

      {/* Responsive Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <StatsCard
          title="Team Members"
          value={(teamMembers?.length || 0).toString()}
          icon={<Users className="w-5 sm:w-6 h-5 sm:h-6" />}
          color="bg-indigo-50 text-indigo-600"
        />
        <StatsCard
          title="Pending Leaves"
          value={(
            leaveRequests?.filter((lr) => lr?.status === "PENDING")?.length || 0
          ).toString()}
          icon={<Calendar className="w-5 sm:w-6 h-5 sm:h-6" />}
          color="bg-orange-50 text-orange-600"
        />
      </div>

      {/* Responsive Layout for Quick Actions and Leave Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Quick Actions */}
        <QuickActions />

        {/* Team Overview */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="bg-white rounded-xl p-4 sm:p-6 shadow-lg"
        >
          <h3 className="text-base sm:text-lg font-semibold mb-4 flex items-center">
            <Users className="w-4 sm:w-5 h-4 sm:h-5 text-indigo-600 mr-2" />
            Team Overview
          </h3>

          {teamMembers && teamMembers.length > 0 ? (
            <div className="space-y-3 sm:space-y-4">
              {teamMembers.slice(0, 3).map((member, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 sm:p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center">
                    <div className="w-6 sm:w-8 h-6 sm:h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-medium mr-2 sm:mr-3">
                      {member.Employee?.firstName?.[0]}
                      {member.Employee?.lastName?.[0]}
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-gray-800">
                        {member.Employee?.firstName} {member.Employee?.lastName}
                      </p>
                      <p className="text-[10px] sm:text-xs text-gray-500">
                        {member.Employee?.designation || "Team Member"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t">
                <Link
                  to="/manager/team-management"
                  className="text-indigo-600 hover:text-indigo-700 text-xs sm:text-sm font-medium flex items-center"
                >
                  View all team members
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <Users className="h-10 sm:h-12 w-10 sm:w-12 text-gray-300 mb-3" />
              <p className="text-xs sm:text-sm text-gray-500">
                No team members found
              </p>
              <p className="text-[10px] sm:text-xs text-gray-400">
                Team members will appear here once assigned
              </p>
            </div>
          )}
        </motion.div>
        {/* Leave Requests Overview */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="bg-white rounded-xl p-4 sm:p-6 shadow-lg"
        >
          <h3 className="text-base sm:text-lg font-semibold mb-4 flex items-center">
            <Calendar className="w-4 sm:w-5 h-4 sm:h-5 text-indigo-600 mr-2" />
            Pending Leave Requests
          </h3>

          {leaveRequests && leaveRequests.length > 0 ? (
            <div className="space-y-3 sm:space-y-4">
              {leaveRequests
                .filter((lr) => lr?.status === "PENDING")
                .slice(0, 3)
                .map((leave, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 sm:p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-gray-800">
                        {leave.Employee?.firstName} {leave.Employee?.lastName}
                      </p>
                      <div className="flex items-center mt-1">
                        <Calendar className="w-3 h-3 text-gray-400 mr-1" />
                        <p className="text-[10px] sm:text-xs text-gray-500">
                          {leave.leaveType}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] sm:text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                      {new Date(leave.startDate).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t">
                <Link
                  to="/manager/team-leave-approval"
                  className="text-indigo-600 hover:text-indigo-700 text-xs sm:text-sm font-medium flex items-center"
                >
                  Review all requests
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <Calendar className="h-10 sm:h-12 w-10 sm:w-12 text-gray-300 mb-3" />
              <p className="text-xs sm:text-sm text-gray-500">
                No pending leave requests
              </p>
              <p className="text-[10px] sm:text-xs text-gray-400">
                Requests will appear here when team members apply
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ManagerDashboard;
