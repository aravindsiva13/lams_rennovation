import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  X,
  AlertCircle,
  Calendar,
  RefreshCcw,
  User,
  Users,
  Clock,
  Search,
  Filter,
  ChevronDown,
  CheckCircle,
  XCircle,
} from "lucide-react";
import api from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";
import { useLocation } from "react-router-dom";

// Responsive Utility Hook
const useResponsive = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 640);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return { isMobile };
};

// Animation Variants
const animationVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      damping: 12,
      stiffness: 200,
    },
  },
};

// Interfaces
interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  roleName: string;
  department?: {
    id: number;
    name: string;
  };
}

interface EmployeeLeave {
  id: number;
  empId: number;
  User: User | null;
  date: string;
  endDate: string | null;
  numberOfDays: number;
  leaveType: string;
  leaveStatus: string | null;
  approvedByManager: boolean | null;
  approvedByHR: boolean | null;
  expectedActions: string;
}

interface DelegationDetails {
  fromManagerId: number;
  toManagerId: number;
  toManagerName: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

// Utility Functions
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getStatusColor = (status: string | null) => {
  if (!status) return "bg-gray-100 text-gray-800";

  const statusColors = {
    completed: "bg-green-100 text-green-800",
    "partially approved": "bg-yellow-100 text-yellow-800",
    pending: "bg-blue-100 text-blue-800",
    rejected: "bg-red-100 text-red-800",
  };

  return statusColors[status.toLowerCase()] || "bg-gray-100 text-gray-800";
};

// Reusable Components
const StatsCard: React.FC<{
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}> = ({ title, value, icon, color }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="bg-white rounded-xl p-4 shadow-sm"
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs sm:text-sm text-gray-500">{title}</p>
        <h3 className="text-lg sm:text-xl font-bold mt-1">{value}</h3>
      </div>
      <div className={`p-2 rounded-full ${color}`}>{icon}</div>
    </div>
  </motion.div>
);

const LeaveStatusBadge: React.FC<{ status: string | null }> = ({ status }) => (
  <span
    className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
      status
    )}`}
  >
    {status || "Pending"}
  </span>
);

const ErrorMessage: React.FC<{ message: string }> = ({ message }) => (
  <motion.div
    variants={animationVariants}
    initial="hidden"
    animate="visible"
    className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg"
  >
    <div className="flex items-center">
      <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
      <span className="text-red-700 text-sm">{message}</span>
    </div>
  </motion.div>
);

const DelegationBanner: React.FC<{
  details: DelegationDetails | null;
  isDelegated: boolean;
  onRevoke: () => void;
}> = ({ details, isDelegated, onRevoke }) => {
  if (details) {
    return (
      <motion.div
        variants={animationVariants}
        initial="hidden"
        animate="visible"
        className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg"
      >
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <div>
            <p className="text-blue-700 font-medium">
              Approval Rights Delegated
            </p>
            <p className="text-xs sm:text-sm text-blue-600 mt-1">
              To: {details.toManagerName}
              <br />
              Period: {formatDate(details.startDate)} -{" "}
              {formatDate(details.endDate)}
            </p>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={onRevoke}
            className="w-full sm:w-auto px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm"
          >
            Revoke Delegation
          </motion.button>
        </div>
      </motion.div>
    );
  }

  if (isDelegated) {
    return (
      <motion.div
        variants={animationVariants}
        initial="hidden"
        animate="visible"
        className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg"
      >
        <p className="text-green-700 font-medium">
          You are currently acting as a delegated manager
        </p>
        <p className="text-xs sm:text-sm text-green-600 mt-1">
          You can approve or reject leave requests for the delegated team
        </p>
      </motion.div>
    );
  }

  return null;
};

const TeamLeaveApproval: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const { isMobile } = useResponsive();

  // State Management
  const [leaves, setLeaves] = useState<EmployeeLeave[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDelegateSection, setShowDelegateSection] = useState(false);
  const [managers, setManagers] = useState<User[]>([]);
  const [delegationDetails, setDelegationDetails] =
    useState<DelegationDetails | null>(null);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [isDelegatedManager, setIsDelegatedManager] = useState(false);
  const [delegationForm, setDelegationForm] = useState({
    managerId: "",
    startDate: "",
    endDate: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // Query Params
  const queryParams = new URLSearchParams(location.search);
  const selectedEmpId = queryParams.get("empId");

  // Derived Stats
  const stats = useMemo(
    () => ({
      totalRequests: leaves.length,
      pending: leaves.filter((l) => !l.approvedByManager && !l.approvedByHR)
        .length,
      approved: leaves.filter((l) => l.approvedByManager === true).length,
      rejected: leaves.filter((l) => l.approvedByManager === false).length,
    }),
    [leaves]
  );

  // Filtered Leaves
  const filteredLeaves = useMemo(
    () =>
      leaves.filter((leave) => {
        const matchesSearch = leave.User
          ? `${leave.User.firstName} ${leave.User.lastName} ${leave.User.email}`
              .toLowerCase()
              .includes(searchTerm.toLowerCase())
          : true;

        const matchesStatus =
          filterStatus === "all" ||
          (filterStatus === "pending" && !leave.approvedByManager) ||
          (filterStatus === "approved" && leave.approvedByManager === true) ||
          (filterStatus === "rejected" && leave.approvedByManager === false);

        return matchesSearch && matchesStatus;
      }),
    [leaves, searchTerm, filterStatus]
  );

  // Data Fetching Functions
  const fetchTeamLeaves = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get("/employee-leaves/manager");

      let filteredLeaves = response.data;
      if (selectedEmpId) {
        filteredLeaves = response.data.filter(
          (leave: EmployeeLeave) => leave.empId.toString() === selectedEmpId
        );
      }

      setLeaves(
        filteredLeaves.map((leave: EmployeeLeave) => ({
          ...leave,
          leaveStatus: leave.leaveStatus || "pending",
          User: leave.User || {
            id: 0,
            firstName: "Unknown",
            lastName: "User",
            email: "N/A",
            department: { id: 0, name: "Unknown" },
          },
        }))
      );
    } catch (error: any) {
      console.error("Error fetching team leaves:", error);
      setError(error.response?.data?.message || "Failed to fetch team leaves");
    } finally {
      setLoading(false);
    }
  };

  const fetchManagers = async () => {
    try {
      const response = await api.get("/admin/users");
      const managerUsers = response.data
        .filter((user: User) => ["MANAGER", "ADMIN"].includes(user.roleName))
        .map((manager: User) => ({
          ...manager,
          department: manager.department || { id: 0, name: "No Department" },
        }));

      setManagers(
        managerUsers.filter((manager: any) => manager.id !== user?.id)
      );
      setError(null);
    } catch (error: any) {
      console.error("Error fetching managers:", error);
      setError(
        `Failed to fetch managers: ${
          error.response?.data?.message || error.message
        }`
      );
    }
  };

  const checkDelegationStatus = async () => {
    try {
      const delegatedResponse = await api.get(
        "/employee-managers/delegation-status"
      );
      if (delegatedResponse.data) {
        setDelegationDetails(delegatedResponse.data);
      }

      const isDelegatedResponse = await api.get(
        "/employee-managers/is-delegated"
      );
      setIsDelegatedManager(isDelegatedResponse.data.isDelegated);
    } catch (error) {
      console.error("Error checking delegation status:", error);
    }
  };

  // Action Handlers
  const handleManagerApproval = async (id: number, approved: boolean) => {
    try {
      if (delegationDetails) {
        setError("You have delegated your approval rights");
        return;
      }

      await api.put(`/employee-leaves/${id}/approve-manager`, {
        approved,
        isDelegatedApproval: isDelegatedManager,
      });
      await fetchTeamLeaves();
      setError(null);
    } catch (error: any) {
      console.error("Error updating approval:", error);
      setError(
        error.response?.data?.message || "Failed to update approval status"
      );
    }
  };

  const handleDelegationSubmit = async () => {
    try {
      const { managerId, startDate, endDate } = delegationForm;

      if (!managerId || !startDate || !endDate) {
        setError("Please fill all delegation fields");
        return;
      }

      const response = await api.post("/employee-managers/delegate", {
        toManagerId: parseInt(managerId),
        startDate,
        endDate,
      });

      setDelegationDetails(response.data);
      setShowDelegateSection(false);
      setError(null);
      await checkDelegationStatus();
    } catch (error: any) {
      console.error("Error setting delegation:", error);
      setError("Failed to delegate approval rights");
    }
  };

  const handleRevokeDelegation = async () => {
    try {
      await api.post("/employee-managers/revoke-delegation");
      setDelegationDetails(null);
      setError(null);
      await checkDelegationStatus();
    } catch (error: any) {
      console.error("Error revoking delegation:", error);
      setError("Failed to revoke delegation");
    }
  };

  // Initial Data Fetch
  useEffect(() => {
    if (user?.id) {
      fetchTeamLeaves();
      fetchManagers();
      checkDelegationStatus();
    }
  }, [user]);

  // Authorization Checks
  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-yellow-400 mr-2" />
            <span className="text-yellow-700">
              Please log in to view team leaves.
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (user.role !== "MANAGER" && user.role !== "ADMIN") {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-400 mr-2" />
            <span className="text-red-700">
              You do not have permission to access this page.
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-800 flex items-center">
            <Calendar className="w-5 sm:w-6 h-5 sm:h-6 mr-2 text-indigo-600" />
            Team Leave Approval
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Manage and process team leave requests
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          {!isDelegatedManager && (
            <button
              onClick={() => setShowDelegateSection(true)}
              disabled={!!delegationDetails}
              className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm ${
                delegationDetails
                  ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                  : "bg-white shadow-sm hover:bg-gray-50"
              }`}
            >
              <Users className="w-4 h-4" />
              <span>
                {delegationDetails
                  ? "Currently Delegated"
                  : "Delegate Approvals"}
              </span>
            </button>
          )}
          <button
            onClick={fetchTeamLeaves}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-white rounded-lg shadow-sm hover:bg-gray-50 text-sm"
          >
            <RefreshCcw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatsCard
          title="Total Requests"
          value={stats.totalRequests}
          icon={<Calendar className="w-4 h-4" />}
          color="bg-blue-50 text-blue-600"
        />
        <StatsCard
          title="Pending"
          value={stats.pending}
          icon={<Clock className="w-4 h-4" />}
          color="bg-yellow-50 text-yellow-600"
        />
        <StatsCard
          title="Approved"
          value={stats.approved}
          icon={<CheckCircle className="w-4 h-4" />}
          color="bg-green-50 text-green-600"
        />
        <StatsCard
          title="Rejected"
          value={stats.rejected}
          icon={<XCircle className="w-4 h-4" />}
          color="bg-red-50 text-red-600"
        />
      </div>

      {/* Delegation Banner */}
      <DelegationBanner
        details={delegationDetails}
        isDelegated={isDelegatedManager}
        onRevoke={handleRevokeDelegation}
      />

      {/* Error Message */}
      {error && <ErrorMessage message={error} />}

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by employee name or email..."
              className="w-full pl-9 pr-4 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-indigo-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <select
              className="w-full sm:w-40 p-2 text-sm border rounded-lg focus:ring-2 focus:ring-indigo-500"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            {isMobile && (
              <button
                onClick={() => setIsFilterSheetOpen(true)}
                className="p-2 bg-gray-100 rounded-lg"
              >
                <Filter className="w-5 h-5 text-gray-600" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Delegation Form */}
      {showDelegateSection && !delegationDetails && (
        <motion.div
          variants={animationVariants}
          initial="hidden"
          animate="visible"
          className="bg-white rounded-xl shadow-sm p-4 sm:p-6"
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium">Delegate Approval Rights</h3>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowDelegateSection(false)}
              className="text-gray-400 hover:text-gray-500"
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Manager
              </label>
              <select
                value={delegationForm.managerId}
                onChange={(e) =>
                  setDelegationForm((prev) => ({
                    ...prev,
                    managerId: e.target.value,
                  }))
                }
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Choose a manager</option>
                {managers.map((manager) => (
                  <option key={manager.id} value={manager.id}>
                    {manager.firstName} {manager.lastName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={delegationForm.startDate}
                onChange={(e) =>
                  setDelegationForm((prev) => ({
                    ...prev,
                    startDate: e.target.value,
                  }))
                }
                min={new Date().toISOString().split("T")[0]}
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={delegationForm.endDate}
                onChange={(e) =>
                  setDelegationForm((prev) => ({
                    ...prev,
                    endDate: e.target.value,
                  }))
                }
                min={delegationForm.startDate}
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => setShowDelegateSection(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleDelegationSubmit}
              disabled={
                !delegationForm.managerId ||
                !delegationForm.startDate ||
                !delegationForm.endDate
              }
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300"
            >
              Delegate Approval Rights
            </button>
          </div>
        </motion.div>
      )}

      {/* Leave Requests Table/Cards */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
          </div>
        ) : filteredLeaves.length === 0 ? (
          <div className="text-center py-12">
            <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No leave requests found</p>
          </div>
        ) : (
          <>
            {/* Desktop View */}
            <div className="hidden md:block">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Employee
                    </th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Period
                    </th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Duration
                    </th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredLeaves.map((leave) => (
                    <tr key={leave.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {leave.User?.firstName} {leave.User?.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {leave.User?.email}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {formatDate(leave.date)}
                          {leave.endDate && (
                            <span className="text-gray-500">
                              {" to "}
                              {formatDate(leave.endDate)}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {leave.numberOfDays === 1
                          ? "1 day"
                          : `${leave.numberOfDays} days`}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {leave.leaveType}
                      </td>
                      <td className="px-6 py-4">
                        <LeaveStatusBadge status={leave.leaveStatus} />
                      </td>

                      <td className="px-6 py-4">
                        {!leave.approvedByManager &&
                          leave.leaveStatus !== "rejected" && (
                            <div className="flex space-x-2">
                              <button
                                onClick={() =>
                                  handleManagerApproval(leave.id, true)
                                }
                                className="bg-green-500 text-white p-2 rounded-full hover:bg-green-600 transition-colors"
                                title="Approve"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() =>
                                  handleManagerApproval(leave.id, false)
                                }
                                className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                                title="Reject"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile View */}
            <div className="md:hidden">
              {filteredLeaves.map((leave) => (
                <div key={leave.id} className="p-4 border-b border-gray-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {leave.User?.firstName} {leave.User?.lastName}
                      </div>
                      <div className="text-xs text-gray-500">
                        {leave.User?.email}
                      </div>
                    </div>
                    <LeaveStatusBadge status={leave.leaveStatus} />
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-xs text-gray-500">Period:</span>
                      <div className="text-sm">
                        {formatDate(leave.date)}
                        {leave.endDate && ` to ${formatDate(leave.endDate)}`}
                      </div>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500">Duration:</span>
                      <div className="text-sm">
                        {leave.numberOfDays === 1
                          ? "1 day"
                          : `${leave.numberOfDays} days`}
                      </div>
                    </div>
                    <div className="col-span-2">
                      <span className="text-xs text-gray-500">Type:</span>
                      <div className="text-sm">{leave.leaveType}</div>
                    </div>
                  </div>

                  {!leave.approvedByManager &&
                    leave.leaveStatus !== "rejected" && (
                      <div className="mt-3 flex justify-end gap-2">
                        <button
                          onClick={() => handleManagerApproval(leave.id, true)}
                          className="flex items-center px-3 py-1 bg-green-500 text-white rounded-full text-sm"
                        >
                          <Check className="w-4 h-4 mr-1" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleManagerApproval(leave.id, false)}
                          className="flex items-center px-3 py-1 bg-red-500 text-white rounded-full text-sm"
                        >
                          <X className="w-4 h-4 mr-1" />
                          Reject
                        </button>
                      </div>
                    )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Mobile Filter Sheet */}
      {isMobile && (
        <AnimatePresence>
          {isFilterSheetOpen && (
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed inset-x-0 bottom-0 bg-white rounded-t-2xl shadow-2xl z-50 p-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Filters</h3>
                <button onClick={() => setIsFilterSheetOpen(false)}>
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Search
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search employees"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-full p-2 border rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full p-2 border rounded-lg"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsFilterSheetOpen(false)}
                  className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
                >
                  Apply Filters
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
};
export default TeamLeaveApproval;
