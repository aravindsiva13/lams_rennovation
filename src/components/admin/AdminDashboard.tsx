// import React, { useState, useRef, useEffect } from "react";
// import { Routes, Route, Link, useLocation } from "react-router-dom";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   Users,
//   Briefcase,
//   FileText,
//   Settings,
//   Activity,
//   Home,
//   Hexagon,
//   Sun,
//   Moon,
//   Cloud,
//   Star,
//   Zap,
//   Calendar,
//   Clock,
//   AlertCircle,
//   // ReceiptPoundSterling,
//   LucideDroplets,
//   History,
//   LucideAlignVerticalJustifyEnd,
//   MessageSquare,
// } from "lucide-react";

// // Import your components
// import UserManagement from "./UserManagement";
// import DepartmentManagement from "./DepartmentManagement";
// import LeaveTypeManagement from "./LeaveTypeManagement";
// import HolidayManagement from "./HolidayManagement";
// import AttendanceTypeManagement from "./AttendanceTypeManagement";
// import EmployeeLeaveBalanceManagement from "./EmployeeLeaveBalanceManagement";
// import EmployeeLeaveManagement from "./EmployeeLeaveManagement";
// import AttendanceRecord from "./AttendanceRecord";
// import api from "../../utils/api";
// import AttendanceCheckInOut from "./AttendanceCheckInOut";
// import LeaveBalance from "./LeaveBalance";
// import LeaveRequest from "./LeaveRequest";
// import SupportDashboard from "./SupportDashboard";
// import AttendanceManagement from "./AttendanceManagement";
// // Mascot Component
// const Mascot = ({ mood }) => (
//   <div className="w-12 h-12 relative">
//     <motion.div
//       className="absolute inset-0 bg-gradient-to-br from-blue-100 to-teal-100 rounded-full"
//       animate={
//         mood === "happy"
//           ? { scale: [1, 1.05, 1] }
//           : mood === "working"
//           ? { rotate: [0, 5, -5, 0] }
//           : {}
//       }
//       transition={{ duration: 2, repeat: Infinity }}
//     />
//     <Hexagon className="w-full h-full text-blue-500" />
//     <motion.div
//       className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
//       animate={mood === "working" ? { scale: [1, 1.1, 1] } : {}}
//       transition={{ duration: 1, repeat: Infinity }}
//     >
//       {mood === "happy" && <Star className="w-6 h-6 text-yellow-400" />}
//       {mood === "working" && <Zap className="w-6 h-6 text-blue-400" />}
//       {mood === "resting" && <Moon className="w-6 h-6 text-blue-400" />}
//     </motion.div>
//   </div>
// );

// // Stats Card Component
// const StatsCard = ({ title, value, icon, color }) => {
//   const colorClasses = {
//     blue: "bg-blue-50 text-blue-600",
//     green: "bg-green-50 text-green-600",
//     yellow: "bg-yellow-50 text-yellow-600",
//     purple: "bg-purple-50 text-purple-600",
//   };

//   return (
//     <motion.div
//       className="bg-white p-6 rounded-xl shadow"
//       whileHover={{ y: -2 }}
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//     >
//       <div
//         className={`w-12 h-12 ${colorClasses[color]} rounded-lg flex items-center justify-center mb-4`}
//       >
//         {icon}
//       </div>
//       <h3 className="text-2xl font-bold">{value}</h3>
//       <p className="text-gray-600">{title}</p>
//     </motion.div>
//   );
// };

// // Quick Actions Component
// const QuickActions = () => (
//   <motion.div
//     className="bg-white p-6 rounded-xl shadow"
//     initial={{ opacity: 0, y: 20 }}
//     animate={{ opacity: 1, y: 0 }}
//   >
//     <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
//     <div className="grid grid-cols-2 gap-4">
//       {[
//         {
//           label: "Manage Users",
//           icon: Users,
//           color: "text-blue-600",
//           path: "/admin/users",
//         },
//         {
//           label: "Departments",
//           icon: Briefcase,
//           color: "text-green-600",
//           path: "/admin/departments",
//         },
//         {
//           label: "Leave Types",
//           icon: FileText,
//           color: "text-yellow-600",
//           path: "/admin/leave-types",
//         },
//         {
//           label: "Attendance Types",
//           icon: Sun,
//           color: "text-purple-600",
//           path: "/admin/attendance-types",
//         },
//       ].map((action, index) => (
//         <Link
//           key={index}
//           to={action.path}
//           className="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all duration-300"
//         >
//           <action.icon className={`h-5 w-5 mr-3 ${action.color}`} />
//           <span className="font-medium">{action.label}</span>
//         </Link>
//       ))}
//     </div>
//   </motion.div>
// );

// // Dashboard Content Component
// const DashboardContent = ({ mascotMood, greeting }) => {
//   const [dashboardData, setDashboardData] = useState({
//     users: [],
//     departments: [],

//     leaveTypes: [],
//   });
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     fetchDashboardData();
//   }, []);

//   const fetchDashboardData = async () => {
//     setIsLoading(true);
//     try {
//       const [usersRes, departmentsRes, leaveTypesRes] = await Promise.all([
//         api.get("/admin/users"),
//         api.get("/departments"),

//         api.get("/leave-types"),
//       ]);

//       console.log("Dashboard Data:", {
//         users: usersRes.data,
//         departments: departmentsRes.data,

//         leaveTypes: leaveTypesRes.data,
//       });

//       setDashboardData({
//         users: usersRes.data || [],
//         departments: departmentsRes.data || [],

//         leaveTypes: leaveTypesRes.data || [],
//       });
//       setError(null);
//     } catch (error) {
//       console.error("Error fetching dashboard data:", error);
//       setError("Failed to load dashboard data");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       className="space-y-6 p-6"
//     >
//       {/* Welcome Section */}
//       <div className="bg-white rounded-xl p-6 shadow-lg mb-6">
//         <div className="flex items-center gap-4">
//           <Mascot mood={mascotMood} />
//           <div>
//             <h2 className="text-2xl font-semibold text-gray-800">{greeting}</h2>
//             <p className="text-gray-600">
//               Here's what's happening in your system today.
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* Error Display */}
//       {error && (
//         <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
//           <AlertCircle className="inline-block w-5 h-5 mr-2" />
//           {error}
//         </div>
//       )}

//       <AttendanceCheckInOut />

//       {/* Stats Grid */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//         <StatsCard
//           title="Total Users"
//           value={dashboardData.users?.length || 0}
//           icon={<Users className="h-6 w-6" />}
//           color="blue"
//         />
//         <StatsCard
//           title="Departments"
//           value={dashboardData.departments?.length || 0}
//           icon={<Briefcase className="h-6 w-6" />}
//           color="green"
//         />
//         <StatsCard
//           title="Active Leaves"
//           value={
//             dashboardData.leaves?.filter((l) => l?.status === "PENDING")
//               ?.length || 0
//           }
//           icon={<Calendar className="h-6 w-6" />}
//           color="yellow"
//         />
//         <StatsCard
//           title="Leave Types"
//           value={dashboardData.leaveTypes?.length || 0}
//           icon={<FileText className="h-6 w-6" />}
//           color="purple"
//         />
//       </div>

//       {/* Quick Actions */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         <QuickActions />
//       </div>

//       {/* Loading State */}
//       {isLoading && (
//         <div className="flex justify-center">
//           <motion.div
//             animate={{ rotate: 360 }}
//             transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
//             className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"
//           />
//         </div>
//       )}
//     </motion.div>
//   );
// };

// // Main AdminDashboard Component
// const AdminDashboard = () => {
//   const [isExpanded, setIsExpanded] = useState(false);
//   const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
//   const location = useLocation();
//   const sidebarRef = useRef(null);
//   const [mascotMood, setMascotMood] = useState("happy");

//   const navItems = [
//     // 1. Dashboard
//     {
//       path: "/admin",
//       icon: Home,
//       label: "Dashboard",
//     },

//     // 2. Organization Setup
//     {
//       path: "/admin/departments",
//       icon: Briefcase,
//       label: "Departments",
//     },
//     {
//       path: "/admin/users",
//       icon: Users,
//       label: "Users",
//     },

//     // 3. Configuration
//     {
//       path: "/admin/leave-types",
//       icon: FileText,
//       label: "Leave Types",
//     },
//     {
//       path: "/admin/attendance-types",
//       icon: Sun,
//       label: "Attendance Types",
//     },
//     {
//       path: "/admin/holiday-management",
//       icon: Activity,
//       label: "Holidays",
//     },

//     // 4. Employee Leave Management
//     {
//       path: "/admin/employee-leave-balances",
//       icon: Cloud,
//       label: "Employee Leave Balances",
//     },
//     // {
//     //   path: "/admin/employee-leave-management",
//     //   icon: Star,
//     //   label: "Employee Leaves",
//     // },
//     {
//       path: "/admin/attendance",
//       icon: Clock,
//       label: "Attendance Management",
//     },

//     // 5. Personal Section
//     {
//       path: "/admin/leave-request",
//       icon: LucideAlignVerticalJustifyEnd,
//       label: "Leave Request",
//     },
//     {
//       path: "/admin/leave-balance",
//       icon: LucideDroplets,
//       label: "Leave Balance",
//     },
//     {
//       path: "/admin/attendance-record",
//       icon: History,
//       label: "Attendance Record",
//     },

//     {
//       path: "/admin/support",
//       icon: MessageSquare,
//       label: "Support Tickets",
//     },
//   ];
//   useEffect(() => {
//     const handleMouseEnter = () => setIsExpanded(true);
//     const handleMouseLeave = () => setIsExpanded(false);

//     const sidebar = sidebarRef.current;
//     if (sidebar && !isMobile) {
//       sidebar.addEventListener("mouseenter", handleMouseEnter);
//       sidebar.addEventListener("mouseleave", handleMouseLeave);

//       return () => {
//         sidebar.removeEventListener("mouseenter", handleMouseEnter);
//         sidebar.removeEventListener("mouseleave", handleMouseLeave);
//       };
//     }
//   }, [isMobile]);

//   useEffect(() => {
//     const handleResize = () => {
//       const width = window.innerWidth;
//       setIsMobile(width <= 768);
//       if (width > 768) {
//         setIsExpanded(false);
//       }
//     };

//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   useEffect(() => {
//     const updateMood = () => {
//       const hour = new Date().getHours();
//       if (hour >= 9 && hour < 18) {
//         setMascotMood("working");
//       } else if (hour >= 18 || hour < 6) {
//         setMascotMood("resting");
//       } else {
//         setMascotMood("happy");
//       }
//     };

//     updateMood();
//     const interval = setInterval(updateMood, 60000);
//     return () => clearInterval(interval);
//   }, []);

//   const getTimeBasedGreeting = () => {
//     const hour = new Date().getHours();
//     if (hour >= 5 && hour < 12) return "Good morning! ☀️";
//     if (hour >= 12 && hour < 18) return "Good afternoon! ⛅";
//     return "Good evening! 🌙";
//   };

//   return (
//     <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
//       {/* Sidebar */}
//       <motion.aside
//         ref={sidebarRef}
//         animate={{
//           width: isExpanded ? "16rem" : "5rem",
//           x: isMobile && !isExpanded ? -80 : 0,
//         }}
//         className="fixed left-0 top-0 h-screen bg-white shadow-lg z-50 flex flex-col"
//       >
//         {/* Logo Section */}
//         <div className="p-4">
//           <motion.div
//             className="relative overflow-hidden rounded-xl"
//             whileHover={{ scale: 1.02 }}
//           >
//             <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 opacity-10" />
//             <div
//               className={`relative bg-white p-3 ${
//                 isExpanded ? "text-left" : "text-center"
//               }`}
//             >
//               {isExpanded ? (
//                 <div className="flex items-center gap-3">
//                   <Mascot mood={mascotMood} />
//                   <div>
//                     <div className="font-bold text-gray-800">LAMS</div>
//                     <div className="text-xs text-gray-500">
//                       {getTimeBasedGreeting()}
//                     </div>
//                   </div>
//                 </div>
//               ) : (
//                 <Mascot mood={mascotMood} />
//               )}
//             </div>
//           </motion.div>
//         </div>

//         {/* Navigation */}
//         <nav className="flex-1 pt-4 px-2">
//           <AnimatePresence>
//             {navItems.map((item) => (
//               <Link
//                 key={item.path}
//                 to={item.path}
//                 className={`flex items-center py-3 px-4 rounded-xl mb-1
//                            hover:bg-blue-50 transition-all duration-300
//                            ${
//                              location.pathname === item.path
//                                ? "bg-blue-100 text-blue-600 shadow-sm"
//                                : "text-gray-600"
//                            }
//                            ${isExpanded ? "" : "justify-center"}`}
//               >
//                 <motion.div
//                   whileHover={{ scale: 1.1 }}
//                   className={`${isExpanded ? "mr-3" : ""}`}
//                 >
//                   <item.icon className="h-5 w-5" />
//                 </motion.div>
//                 {isExpanded && (
//                   <motion.span
//                     initial={{ opacity: 0 }}
//                     animate={{ opacity: 1 }}
//                     exit={{ opacity: 0 }}
//                     className="font-medium"
//                   >
//                     {item.label}
//                   </motion.span>
//                 )}
//               </Link>
//             ))}
//           </AnimatePresence>
//         </nav>

//         {/* Footer */}
//         <div className="p-4 border-t border-gray-100">
//           <div
//             className={`flex items-center ${
//               isExpanded ? "justify-between" : "justify-center"
//             }`}
//           >
//             <motion.div
//               className="w-2 h-2 rounded-full bg-green-400"
//               animate={{ scale: [1, 1.2, 1] }}
//               transition={{ duration: 2, repeat: Infinity }}
//             />
//             {isExpanded && (
//               <span className="text-sm text-gray-500">Active</span>
//             )}
//           </div>
//         </div>
//       </motion.aside>

//       {/* Main Content */}
//       <main
//         className={`flex-1 transition-all duration-300 ${
//           isExpanded ? "ml-64" : "ml-20"
//         } p-6`}
//       >
//         <AnimatePresence mode="wait">
//           <Routes>
//             <Route
//               path="/"
//               element={
//                 <DashboardContent
//                   mascotMood={mascotMood}
//                   greeting={getTimeBasedGreeting()}
//                 />
//               }
//             />
//             <Route path="/departments" element={<DepartmentManagement />} />
//             <Route path="/users" element={<UserManagement />} />
//             <Route path="/leave-types" element={<LeaveTypeManagement />} />
//             <Route path="/holiday-management" element={<HolidayManagement />} />
//             <Route
//               path="/attendance-types"
//               element={<AttendanceTypeManagement />}
//             />
//             <Route
//               path="/employee-leave-balances"
//               element={<EmployeeLeaveBalanceManagement />}
//             />
//             {/* <Route
//               path="/employee-leave-management"
//               element={<EmployeeLeaveManagement />}
//             /> */}
//             <Route path="/attendance" element={<AttendanceManagement />} />
//             <Route path="/attendance-record" element={<AttendanceRecord />} />
//             <Route path="/leave-Request" element={<LeaveRequest />} />
//             <Route path="/leave-balance" element={<LeaveBalance />} />
//             <Route path="/support" element={<SupportDashboard />} />
//           </Routes>
//         </AnimatePresence>
//       </main>
//     </div>
//   );
// };

// export default AdminDashboard;

//2 mbl

import React, { useState, useRef, useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Briefcase,
  FileText,
  Menu,
  Activity,
  Home,
  Hexagon,
  Sun,
  Moon,
  Cloud,
  Star,
  Zap,
  Calendar,
  Clock,
  AlertCircle,
  LucideDroplets,
  History,
  LucideAlignVerticalJustifyEnd,
  MessageSquare,
  X,
} from "lucide-react";

import UserManagement from "./UserManagement";
import DepartmentManagement from "./DepartmentManagement";
import LeaveTypeManagement from "./LeaveTypeManagement";
import HolidayManagement from "./HolidayManagement";
import AttendanceTypeManagement from "./AttendanceTypeManagement";
import EmployeeLeaveBalanceManagement from "./EmployeeLeaveBalanceManagement";
import EmployeeLeaveManagement from "./EmployeeLeaveManagement";
import AttendanceRecord from "./AttendanceRecord";
import api from "../../utils/api";
import AttendanceCheckInOut from "./AttendanceCheckInOut";
import LeaveBalance from "./LeaveBalance";
import LeaveRequest from "./LeaveRequest";
import SupportDashboard from "./SupportDashboard";
import AttendanceManagement from "./AttendanceManagement";

// Mascot Component
const Mascot = ({ mood }) => (
  <div className="w-12 h-12 relative">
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
    <motion.div
      className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
      animate={mood === "working" ? { scale: [1, 1.1, 1] } : {}}
      transition={{ duration: 1, repeat: Infinity }}
    >
      {mood === "happy" && <Star className="w-6 h-6 text-yellow-400" />}
      {mood === "working" && <Zap className="w-6 h-6 text-blue-400" />}
      {mood === "resting" && <Moon className="w-6 h-6 text-blue-400" />}
    </motion.div>
  </div>
);

// Stats Card Component
const StatsCard = ({ title, value, icon, color }) => {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    yellow: "bg-yellow-50 text-yellow-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <motion.div
      className="bg-white p-4 md:p-6 rounded-xl shadow"
      whileHover={{ y: -2 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div
        className={`w-10 h-10 md:w-12 md:h-12 ${colorClasses[color]} rounded-lg flex items-center justify-center mb-4`}
      >
        {icon}
      </div>
      <h3 className="text-xl md:text-2xl font-bold">{value}</h3>
      <p className="text-sm md:text-base text-gray-600">{title}</p>
    </motion.div>
  );
};

// Quick Actions Component
const QuickActions = () => (
  <motion.div
    className="bg-white p-4 md:p-6 rounded-xl shadow"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
      {[
        {
          label: "Manage Users",
          icon: Users,
          color: "text-blue-600",
          path: "/admin/users",
        },
        {
          label: "Departments",
          icon: Briefcase,
          color: "text-green-600",
          path: "/admin/departments",
        },
        {
          label: "Leave Types",
          icon: FileText,
          color: "text-yellow-600",
          path: "/admin/leave-types",
        },
        {
          label: "Attendance Types",
          icon: Sun,
          color: "text-purple-600",
          path: "/admin/attendance-types",
        },
      ].map((action, index) => (
        <Link
          key={index}
          to={action.path}
          className="flex items-center p-3 md:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all duration-300"
        >
          <action.icon className={`h-5 w-5 mr-3 ${action.color}`} />
          <span className="font-medium text-sm md:text-base">
            {action.label}
          </span>
        </Link>
      ))}
    </div>
  </motion.div>
);

const navItems = [
  {
    path: "/admin",
    icon: Home,
    label: "Dashboard",
  },
  {
    path: "/admin/departments",
    icon: Briefcase,
    label: "Departments",
  },
  {
    path: "/admin/users",
    icon: Users,
    label: "Users",
  },
  {
    path: "/admin/leave-types",
    icon: FileText,
    label: "Leave Types",
  },
  {
    path: "/admin/attendance-types",
    icon: Sun,
    label: "Attendance Types",
  },
  {
    path: "/admin/holiday-management",
    icon: Activity,
    label: "Holidays",
  },
  {
    path: "/admin/employee-leave-balances",
    icon: Cloud,
    label: "Employee Leave Balances",
  },
  {
    path: "/admin/attendance",
    icon: Clock,
    label: "Attendance Management",
  },
  {
    path: "/admin/leave-request",
    icon: LucideAlignVerticalJustifyEnd,
    label: "Leave Request",
  },
  {
    path: "/admin/leave-balance",
    icon: LucideDroplets,
    label: "Leave Balance",
  },
  {
    path: "/admin/attendance-record",
    icon: History,
    label: "Attendance Record",
  },
  {
    path: "/admin/support",
    icon: MessageSquare,
    label: "Support Tickets",
  },
];

// Dashboard Content Component
const DashboardContent = ({ mascotMood, greeting }) => {
  const [dashboardData, setDashboardData] = useState({
    users: [],
    departments: [],
    leaveTypes: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [usersRes, departmentsRes, leaveTypesRes] = await Promise.all([
        api.get("/admin/users"),
        api.get("/departments"),
        api.get("/leave-types"),
      ]);

      setDashboardData({
        users: usersRes.data || [],
        departments: departmentsRes.data || [],
        leaveTypes: leaveTypesRes.data || [],
      });
      setError(null);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setError("Failed to load dashboard data");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 md:space-y-6"
    >
      {/* Welcome Section */}
      <div className="bg-white rounded-xl p-4 md:p-6 shadow-lg">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="hidden sm:block">
            <Mascot mood={mascotMood} />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-semibold text-gray-800">
              {greeting}
            </h2>
            {/* <p className="text-sm md:text-base text-gray-600">
              Here's what's happening in your system today.
            </p> */}
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm md:text-base">
          <AlertCircle className="inline-block w-4 h-4 md:w-5 md:h-5 mr-2" />
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* AttendanceCheckInOut Component */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <AttendanceCheckInOut />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Users"
            value={dashboardData.users?.length || 0}
            icon={<Users className="h-5 w-5 md:h-6 md:w-6" />}
            color="blue"
          />
          <StatsCard
            title="Departments"
            value={dashboardData.departments?.length || 0}
            icon={<Briefcase className="h-5 w-5 md:h-6 md:w-6" />}
            color="green"
          />
          <StatsCard
            title="Active Leaves"
            value={
              dashboardData.leaves?.filter((l) => l?.status === "PENDING")
                ?.length || 0
            }
            icon={<Calendar className="h-5 w-5 md:h-6 md:w-6" />}
            color="yellow"
          />
          <StatsCard
            title="Leave Types"
            value={dashboardData.leaveTypes?.length || 0}
            icon={<FileText className="h-5 w-5 md:h-6 md:w-6" />}
            color="purple"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          <QuickActions />
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center py-8">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-6 h-6 md:w-8 md:h-8 border-2 border-blue-500 border-t-transparent rounded-full"
          />
        </div>
      )}
    </motion.div>
  );
};

// Main AdminDashboard Component
const AdminDashboard = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const location = useLocation();
  const sidebarRef = useRef(null);
  const [mascotMood, setMascotMood] = useState("happy");

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isMobile &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target)
      ) {
        setShowMobileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobile]);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 768);
      if (width > 768) {
        setShowMobileMenu(false);
        setIsExpanded(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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

  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Good morning! ☀️";
    if (hour >= 12 && hour < 18) return "Good afternoon! ⛅";
    return "Good evening! 🌙";
  };

  // Handle mobile menu toggle
  const toggleMobileMenu = () => {
    setShowMobileMenu(!showMobileMenu);
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
      {/* Mobile Menu Button */}
      <button
        onClick={toggleMobileMenu}
        className={`md:hidden fixed top-4 ${
          showMobileMenu ? "left-[280px]" : "left-4"
        } 
        z-50 p-2 bg-white rounded-lg shadow-lg transition-all duration-300`}
      >
        {showMobileMenu ? (
          <X className="h-6 w-6 text-gray-600" />
        ) : (
          <Menu className="h-6 w-6 text-gray-600" />
        )}
      </button>

      {/* Mobile Menu Overlay */}
      {showMobileMenu && (
        <div
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={toggleMobileMenu}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        ref={sidebarRef}
        initial={false}
        animate={{
          width: isMobile
            ? showMobileMenu
              ? "280px"
              : "0px"
            : isExpanded
            ? "256px"
            : "80px",
          x: isMobile && !showMobileMenu ? -280 : 0,
        }}
        className={`fixed left-0 top-0 h-screen bg-white shadow-lg z-50 flex flex-col overflow-hidden
          ${
            showMobileMenu
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          }
          transition-transform duration-300 ease-in-out`}
      >
        <motion.aside
          ref={sidebarRef}
          initial={false}
          animate={{
            width: isMobile
              ? showMobileMenu
                ? "280px"
                : "0px"
              : isExpanded
              ? "256px"
              : "80px",
            x: isMobile && !showMobileMenu ? -280 : 0,
          }}
          className={`fixed left-0 top-0 h-screen bg-white shadow-lg z-50 flex flex-col overflow-hidden
          ${
            showMobileMenu
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          }
          transition-transform duration-300 ease-in-out`}
        >
          {/* Logo Section */}
          <div className="p-4 mt-14 md:mt-0">
            <motion.div
              className="relative overflow-hidden rounded-xl"
              whileHover={{ scale: 1.02 }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 opacity-10" />
              <div className="relative bg-white p-3 text-left">
                <div className="flex items-center gap-3">
                  <Mascot mood={mascotMood} />
                  <div className={isMobile || isExpanded ? "block" : "hidden"}>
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
          <nav className="flex-1 pt-4 px-2 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => isMobile && setShowMobileMenu(false)}
                className={`flex items-center py-3 px-4 rounded-xl mb-1
                         hover:bg-blue-50 transition-all duration-300
                         ${
                           location.pathname === item.path
                             ? "bg-blue-100 text-blue-600 shadow-sm"
                             : "text-gray-600"
                         }
                         ${!isExpanded && !isMobile ? "justify-center" : ""}`}
              >
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className={`flex-shrink-0 ${
                    isExpanded || isMobile ? "mr-3" : ""
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                </motion.div>
                {(isExpanded || isMobile) && (
                  <span className="font-medium whitespace-nowrap text-sm">
                    {item.label}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-100">
            <div
              className={`flex items-center ${
                isExpanded || isMobile ? "justify-between" : "justify-center"
              }`}
            >
              <motion.div
                className="w-2 h-2 rounded-full bg-green-400"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              {(isExpanded || isMobile) && (
                <span className="text-sm text-gray-500">Active</span>
              )}
            </div>
          </div>
        </motion.aside>
      </motion.aside>

      {/* Main Content */}
      <main
        className={`flex-1 transition-all duration-300
        ${isMobile ? "ml-0 px-4" : isExpanded ? "ml-64" : "ml-20"}
        pt-20 md:pt-6 pb-6`}
      >
        <AnimatePresence mode="wait">
          <Routes>
            <Route
              path="/"
              element={
                <DashboardContent
                  mascotMood={mascotMood}
                  greeting={getTimeBasedGreeting()}
                />
              }
            />
            <Route path="/departments" element={<DepartmentManagement />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/leave-types" element={<LeaveTypeManagement />} />
            <Route path="/holiday-management" element={<HolidayManagement />} />
            <Route
              path="/attendance-types"
              element={<AttendanceTypeManagement />}
            />
            <Route
              path="/employee-leave-balances"
              element={<EmployeeLeaveBalanceManagement />}
            />
            <Route path="/attendance" element={<AttendanceManagement />} />
            <Route path="/attendance-record" element={<AttendanceRecord />} />
            <Route path="/leave-request" element={<LeaveRequest />} />
            <Route path="/leave-balance" element={<LeaveBalance />} />
            <Route path="/support" element={<SupportDashboard />} />
          </Routes>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AdminDashboard;
