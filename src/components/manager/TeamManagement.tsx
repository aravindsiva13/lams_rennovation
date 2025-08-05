import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import {
  Users,
  Mail,
  MapPin,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  UserCircle,
  Search,
  RefreshCcw,
  Building2,
  CalendarDays,
  Clock,
  X,
} from "lucide-react";
import api from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";

// Animation Variants
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.2,
      staggerChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      damping: 12,
      stiffness: 200,
    },
  },
};

const searchBarVariants: Variants = {
  initial: {
    scale: 0.9,
    opacity: 0,
  },
  animate: {
    scale: 1,
    opacity: 1,
    transition: {
      type: "spring",
      damping: 10,
      stiffness: 300,
    },
  },
};

const statsCardVariants: Variants = {
  initial: {
    opacity: 0,
    y: 50,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      damping: 12,
      stiffness: 200,
    },
  },
};

// TypeScript Interfaces
interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  empId: string;
  designation?: string;
  department?: {
    id: number;
    name: string;
  };
  officeAddress?: string;
  totalExperience?: number;
  doj?: string;
}

interface EmployeeManager {
  id: number;
  empId: number;
  managerEmpId: number;
  Employee: User;
  Manager: User;
}

interface ManagerWithTeam {
  manager: User;
  teamMembers: User[];
}

// Utility function for date formatting
const formatDate = (dateString?: string): string => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Animated Stats Card Component
const AnimatedStatsCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}> = ({ title, value, icon, color }) => (
  <motion.div
    variants={statsCardVariants}
    initial="initial"
    animate="animate"
    whileHover={{
      scale: 1.05,
      transition: { duration: 0.2 },
    }}
    className="bg-white rounded-xl p-4 sm:p-6 shadow-sm overflow-hidden"
  >
    <div className="flex justify-between items-start">
      <div>
        <motion.p
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-xs sm:text-sm text-gray-500"
        >
          {title}
        </motion.p>
        <motion.h3
          initial={{ opacity: 0, x: -20 }}
          animate={{
            opacity: 1,
            x: 0,
            transition: { delay: 0.1 },
          }}
          className="text-xl sm:text-2xl font-bold mt-2"
        >
          {value}
        </motion.h3>
      </div>
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`p-2 sm:p-3 rounded-full ${color}`}
      >
        {icon}
      </motion.div>
    </div>
  </motion.div>
);

// Employee Details Component
const EmployeeDetails: React.FC<{
  employee: User;
  depth?: number;
  isManager?: boolean;
}> = ({ employee, depth = 0, isManager = false }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 640);

  // Responsive detection
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`ml-${depth * 2} sm:ml-${depth * 6}`}
    >
      <motion.div
        whileHover={{ scale: 1.02 }}
        className={`bg-white rounded-lg shadow-sm p-3 sm:p-4 mb-2 hover:shadow-md transition-shadow ${
          isManager ? "border-l-4 border-indigo-500" : ""
        }`}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2 sm:space-x-3">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 hover:bg-gray-100 rounded-full"
            >
              {isExpanded ? (
                <ChevronDown className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" />
              ) : (
                <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" />
              )}
            </motion.button>
            <UserCircle
              className={`w-6 h-6 sm:w-8 sm:h-8 ${
                isManager ? "text-indigo-600" : "text-gray-500"
              }`}
            />
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                {employee.firstName} {employee.lastName}
              </h3>
              <p className="text-xs sm:text-sm text-gray-500">
                {employee.empId}
              </p>
            </div>
          </div>
          {employee.designation && (
            <motion.span
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="px-2 py-0.5 sm:px-3 sm:py-1 text-xs sm:text-sm bg-indigo-50 text-indigo-600 rounded-full"
            >
              {employee.designation}
            </motion.span>
          )}
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4"
            >
              <div className="space-y-1 sm:space-y-2">
                <div className="flex items-center space-x-1 sm:space-x-2">
                  <Mail className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                  <a
                    href={`mailto:${employee.email}`}
                    className="text-xs sm:text-sm text-blue-600 hover:text-blue-800 truncate"
                  >
                    {employee.email}
                  </a>
                </div>
                {employee.officeAddress && (
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    <MapPin className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                    <span className="text-xs sm:text-sm text-gray-600 truncate">
                      {employee.officeAddress}
                    </span>
                  </div>
                )}
              </div>
              <div className="space-y-1 sm:space-y-2">
                {employee.department && (
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    <Building2 className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                    <span className="text-xs sm:text-sm text-gray-600 truncate">
                      {employee.department.name}
                    </span>
                  </div>
                )}
                {employee.doj && (
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    <CalendarDays className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                    <span className="text-xs sm:text-sm text-gray-600">
                      Joined {formatDate(employee.doj)}
                    </span>
                  </div>
                )}
                {employee.totalExperience && (
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                    <span className="text-xs sm:text-sm text-gray-600">
                      {employee.totalExperience} years experience
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

// Team Node Component
const TeamNode: React.FC<{
  manager: User;
  teamMembers: User[];
  depth?: number;
}> = ({ manager, teamMembers, depth = 0 }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mb-2 sm:mb-4"
    >
      <div className="relative">
        <div
          className={`border-l-2 border-gray-200 ml-${depth * 2} sm:ml-${
            depth * 6
          }`}
        >
          <EmployeeDetails employee={manager} depth={depth} isManager={true} />
        </div>
        <AnimatePresence>
          {isExpanded && teamMembers.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="ml-3 sm:ml-6"
            >
              {teamMembers.map((member) => (
                <div key={member.id} className="relative">
                  <EmployeeDetails employee={member} depth={depth + 1} />
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// Main Team Management Component
const TeamManagement: React.FC = () => {
  const [managersWithTeams, setManagersWithTeams] = useState<ManagerWithTeam[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 640);
  const { user } = useAuth();

  // Responsive detection
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (user?.id) {
      fetchTeamHierarchy();
    }
  }, [user]);

  const fetchTeamHierarchy = async () => {
    try {
      setLoading(true);
      const response = await api.get("/employee-managers");
      const relationships: EmployeeManager[] = response.data;

      const managersMap = new Map<number, ManagerWithTeam>();

      relationships.forEach((relation) => {
        const { Manager, Employee } = relation;
        if (Manager && Employee) {
          if (!managersMap.has(Manager.id)) {
            managersMap.set(Manager.id, {
              manager: Manager,
              teamMembers: [],
            });
          }
          managersMap.get(Manager.id)?.teamMembers.push(Employee);
        }
      });

      setManagersWithTeams(Array.from(managersMap.values()));
      setError(null);
    } catch (error: any) {
      console.error("Error fetching team hierarchy:", error);
      setError(
        error.response?.data?.message || "Failed to fetch team hierarchy"
      );
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    totalManagers: managersWithTeams.length,
    totalEmployees: managersWithTeams.reduce(
      (acc, curr) => acc + curr.teamMembers.length,
      0
    ),
    avgTeamSize: managersWithTeams.length
      ? (
          managersWithTeams.reduce(
            (acc, curr) => acc + curr.teamMembers.length,
            0
          ) / managersWithTeams.length
        ).toFixed(1)
      : 0,
  };

  const filteredManagers = managersWithTeams
    .filter((managerWithTeam) => {
      const searchLower = searchTerm.toLowerCase();
      const managerName = `${managerWithTeam.manager?.firstName || ""} ${
        managerWithTeam.manager?.lastName || ""
      }`.toLowerCase();
      const managerEmpId = managerWithTeam.manager?.empId || "";

      const managerMatch =
        managerName.includes(searchLower) ||
        managerEmpId.toLowerCase().includes(searchLower);

      const teamMatch = managerWithTeam.teamMembers.some((member) => {
        const memberName = `${member?.firstName || ""} ${
          member?.lastName || ""
        }`.toLowerCase();
        const memberEmpId = member?.empId || "";
        return (
          memberName.includes(searchLower) ||
          memberEmpId.toLowerCase().includes(searchLower)
        );
      });

      return managerMatch || teamMatch;
    })
    .map((managerWithTeam) => ({
      ...managerWithTeam,
      teamMembers: searchTerm
        ? managerWithTeam.teamMembers.filter((member) => {
            const memberName = `${member?.firstName || ""} ${
              member?.lastName || ""
            }`.toLowerCase();
            const memberEmpId = member?.empId || "";
            return (
              memberName.includes(searchTerm.toLowerCase()) ||
              memberEmpId.toLowerCase().includes(searchTerm.toLowerCase())
            );
          })
        : managerWithTeam.teamMembers,
    }));
  // Loading State
  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex justify-center items-center min-h-screen"
      >
        <motion.div
          animate={{
            rotate: 360,
            transition: {
              repeat: Infinity,
              duration: 1,
              ease: "linear",
            },
          }}
          className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full"
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-4 sm:space-y-6 p-4 sm:p-6"
    >
      {/* Animated Header */}
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: {
            type: "spring",
            damping: 12,
            stiffness: 200,
          },
        }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{
              opacity: 1,
              x: 0,
              transition: { delay: 0.2 },
            }}
            className="text-xl sm:text-2xl font-semibold text-gray-800 flex items-center"
          >
            <Users className="w-5 sm:w-6 h-5 sm:h-6 mr-2 text-indigo-600" />
            Team Hierarchy
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{
              opacity: 1,
              x: 0,
              transition: { delay: 0.3 },
            }}
            className="text-xs sm:text-sm text-gray-600 mt-1"
          >
            Manage and view your team structure
          </motion.p>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={fetchTeamHierarchy}
          className="flex items-center px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm text-gray-700 bg-white rounded-lg shadow-sm hover:bg-gray-50"
        >
          <RefreshCcw className="w-3 h-3 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
          Refresh
        </motion.button>
      </motion.div>

      {/* Animated Stats Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6"
      >
        <AnimatedStatsCard
          title="Total Managers"
          value={stats.totalManagers}
          icon={<UserCircle className="w-5 sm:w-6 h-5 sm:h-6" />}
          color="bg-indigo-50 text-indigo-600"
        />
        <AnimatedStatsCard
          title="Total Team Members"
          value={stats.totalEmployees}
          icon={<Users className="w-5 sm:w-6 h-5 sm:h-6" />}
          color="bg-blue-50 text-blue-600"
        />
        <AnimatedStatsCard
          title="Average Team Size"
          value={stats.avgTeamSize}
          icon={<Users className="w-5 sm:w-6 h-5 sm:h-6" />}
          color="bg-green-50 text-green-600"
        />
      </motion.div>

      {/* Animated Search Bar */}
      <motion.div
        variants={searchBarVariants}
        initial="initial"
        animate="animate"
        className="bg-white rounded-xl shadow-sm p-3 sm:p-4"
      >
        <div className="relative">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute left-2 sm:left-3 top-1/2 transform -translate-y-1/2"
          >
            <Search className="text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
          </motion.div>
          <motion.input
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            type="text"
            placeholder="Search team members..."
            className="pl-7 sm:pl-10 w-full p-1.5 sm:p-2 text-xs sm:text-sm border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <motion.button
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setSearchTerm("")}
              className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border-l-4 border-red-500 p-3 sm:p-4 rounded-lg"
        >
          <div className="flex items-center">
            <AlertCircle className="w-4 sm:w-5 h-4 sm:h-5 text-red-500 mr-2" />
            <span className="text-xs sm:text-sm text-red-700">{error}</span>
          </div>
        </motion.div>
      )}

      {/* Team Hierarchy View */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="space-y-2 sm:space-y-4"
      >
        {filteredManagers.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-yellow-50 border-l-4 border-yellow-400 p-3 sm:p-4 rounded-lg"
          >
            <p className="text-xs sm:text-sm text-yellow-700">
              {searchTerm
                ? "No matching results found."
                : "No team hierarchy found."}
            </p>
          </motion.div>
        ) : (
          filteredManagers.map((managerWithTeam) => (
            <TeamNode
              key={managerWithTeam.manager.id}
              manager={managerWithTeam.manager}
              teamMembers={managerWithTeam.teamMembers}
            />
          ))
        )}
      </motion.div>
    </motion.div>
  );
};

export default TeamManagement;
