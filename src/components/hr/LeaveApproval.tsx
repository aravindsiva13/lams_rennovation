import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  X,
  AlertCircle,
  Calendar,
  Filter,
  Search,
  RefreshCcw,
  Download,
  ChevronDown,
  Clock,
  UserCog,
} from "lucide-react";
import api from "../../utils/api";

// Interfaces
interface User {
  firstName: string;
  lastName: string;
  email: string;
}

interface DelegationStatus {
  id: number;
  delegatedHRId: number;
  delegatedHRName: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

interface HRUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

interface EmployeeLeave {
  id: number;
  empId: number;
  User: User | null;
  date: string;
  leaveType: string;
  leaveStatus: string | null;
  endDate: string | null;
  numberOfDays: number;
  approvedByManager: boolean | null;
  approvedByHR: boolean | null;
  expectedActions: string;
  hrAssignment?: {
    hrId: number;
  };
}

// Reusable Components
const StatsCard: React.FC<{
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}> = ({ title, value, icon, color }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-sm"
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs sm:text-sm text-gray-600">{title}</p>
        <h4 className="text-lg sm:text-2xl font-semibold mt-1 sm:mt-2">
          {value}
        </h4>
      </div>
      <div className={`p-2 sm:p-3 rounded-full ${color}`}>{icon}</div>
    </div>
  </motion.div>
);

// Helper Functions
const getStatusBadgeColor = (status: string | null) => {
  if (!status) return "bg-gray-100 text-gray-800";

  switch (status.toLowerCase()) {
    case "completed":
      return "bg-green-100 text-green-800";
    case "partially approved":
      return "bg-yellow-100 text-yellow-800";
    case "pending":
      return "bg-blue-100 text-blue-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const getUserDisplayName = (user: User | null) => {
  if (!user) return "Unknown User";
  return `${user.firstName} ${user.lastName}`;
};

// API Helper Functions
const fetchDelegationStatus = async () => {
  try {
    const response = await api.get("/employee-hr/delegation-status");
    return response.data;
  } catch (error: any) {
    console.error("Error fetching delegation status:", error);
    return null;
  }
};

const fetchAvailableHRs = async () => {
  try {
    const response = await api.get("/employee-hr/available-hrs");
    return response.data;
  } catch (error: any) {
    console.error("Error fetching available HRs:", error);
    return [];
  }
};

// Mobile View Components
const MobileLeaveCard: React.FC<{
  leave: EmployeeLeave;
  onApprove: () => void;
  onReject: () => void;
  isDelegated: boolean;
}> = ({ leave, onApprove, onReject, isDelegated }) => (
  <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 space-y-3">
    <div className="flex justify-between items-start">
      <div>
        <h4 className="font-medium text-gray-900">
          {getUserDisplayName(leave.User)}
        </h4>
        <p className="text-xs text-gray-500">{leave.User?.email}</p>
      </div>
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeColor(
          leave.leaveStatus
        )}`}
      >
        {leave.leaveStatus || "Pending"}
      </span>
    </div>

    <div className="grid grid-cols-2 gap-2 text-sm">
      <div>
        <span className="text-gray-500 text-xs">Date:</span>
        <p className="font-medium">
          {new Date(leave.date).toLocaleDateString()}
        </p>
        {leave.endDate && (
          <p className="text-xs text-gray-500">
            to {new Date(leave.endDate).toLocaleDateString()}
          </p>
        )}
      </div>
      <div>
        <span className="text-gray-500 text-xs">Duration:</span>
        <p className="font-medium">
          {leave.numberOfDays === 1 ? "1 day" : `${leave.numberOfDays} days`}
        </p>
      </div>
      <div className="col-span-2">
        <span className="text-gray-500 text-xs">Type:</span>
        <p className="font-medium">{leave.leaveType}</p>
      </div>
    </div>

    <div className="border-t pt-3">
      {!isDelegated &&
        leave.approvedByManager === true &&
        leave.approvedByHR === null && (
          <div className="flex justify-end gap-2">
            <button
              onClick={onApprove}
              className="flex items-center px-3 py-1.5 bg-green-500 text-white rounded-full text-sm"
            >
              <Check className="w-4 h-4 mr-1" />
              Approve
            </button>
            <button
              onClick={onReject}
              className="flex items-center px-3 py-1.5 bg-red-500 text-white rounded-full text-sm"
            >
              <X className="w-4 h-4 mr-1" />
              Reject
            </button>
          </div>
        )}
    </div>
  </div>
);

const LeaveApproval: React.FC = () => {
  // State Management
  const [leaves, setLeaves] = useState<EmployeeLeave[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Delegation State
  const [delegationStatus, setDelegationStatus] =
    useState<DelegationStatus | null>(null);
  const [availableHRs, setAvailableHRs] = useState<HRUser[]>([]);
  const [isDelegationModalOpen, setIsDelegationModalOpen] = useState(false);
  const [delegationForm, setDelegationForm] = useState({
    toHRId: "",
    startDate: "",
    endDate: "",
  });

  // Responsive Handler
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Initial Data Fetch
  useEffect(() => {
    const initializeData = async () => {
      await Promise.all([fetchLeaves(), fetchDelegationData()]);
    };
    initializeData();
  }, []);

  const fetchDelegationData = async () => {
    const [status, hrs] = await Promise.all([
      fetchDelegationStatus(),
      fetchAvailableHRs(),
    ]);
    setDelegationStatus(status);
    setAvailableHRs(hrs);
  };

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const response = await api.get("/employee-leaves/hr-employee-leaves");

      const processedLeaves = response.data.map((leave: EmployeeLeave) => ({
        ...leave,
        leaveStatus: leave.leaveStatus || "pending",
        User: leave.User || {
          firstName: "Unknown",
          lastName: "User",
          email: "N/A",
        },
        leaveType: leave.leaveType || "N/A",
        expectedActions: leave.expectedActions || "No actions required",
        hrAssignment: leave.hrAssignment || null,
        managerAssignment: leave.managerAssignment || null,
        requires_hr_approval: leave.approvedByHR === null,
        can_be_approved:
          (leave.approvedByManager === null ||
            (leave.approvedByManager === true &&
              leave.approvedByHR === null)) &&
          !delegationStatus?.isActive,
      }));

      setLeaves(processedLeaves);
      setError(processedLeaves.length === 0 ? "No leave requests found" : null);
    } catch (error: any) {
      console.error("Error fetching leaves:", error);
      setError(error.response?.data?.message || "Failed to fetch leaves");
    } finally {
      setLoading(false);
    }
  };

  const handleHRApproval = async (id: number, approved: boolean) => {
    try {
      setError(null);
      const leave = leaves.find((l) => l.id === id);

      if (!leave) {
        setError("Leave request not found");
        return;
      }

      if (delegationStatus?.isActive) {
        setError("You currently have delegated your approval rights");
        return;
      }

      const canApproveAsManager = leave.approvedByManager === null;
      const canApproveAsHR =
        leave.approvedByManager === true && leave.approvedByHR === null;

      const endpoint = canApproveAsManager
        ? `/employee-leaves/${id}/approve-manager`
        : `/employee-leaves/${id}/approve-hr`;

      const payload = {
        approved,
        ...(canApproveAsHR && {
          reason: approved ? "Approved by HR" : "Rejected by HR",
        }),
      };

      await api.put(endpoint, payload);
      await fetchLeaves();

      if (approved) {
        setError(null);
      }
    } catch (error: any) {
      console.error("Error updating approval:", error);
      const errorMap = {
        403: "You don't have permission to perform this action",
        404: "Leave request not found",
        400: "Invalid approval request",
        500: "Server error. Please try again later.",
      };

      const errorMessage =
        errorMap[error.response?.status] ||
        error.response?.data?.message ||
        "Failed to update leave approval";

      setError(errorMessage);
    }
  };

  const handleDelegation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/employee-hr/delegate", {
        toHRId: parseInt(delegationForm.toHRId),
        startDate: delegationForm.startDate,
        endDate: delegationForm.endDate,
      });

      const response = await api.get("/employee-hr/delegation-status");
      if (response.data) {
        setDelegationStatus({
          id: response.data.id,
          delegatedHRId: response.data.delegatedHRId,
          delegatedHRName: response.data.delegatedHRName,
          startDate: response.data.startDate,
          endDate: response.data.endDate,
          isActive: true,
        });
      }

      setIsDelegationModalOpen(false);
      setDelegationForm({ toHRId: "", startDate: "", endDate: "" });
      setError(null);
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to delegate approvals");
    }
  };

  const handleRevokeDelegation = async () => {
    try {
      await api.post("/employee-hr/revoke-delegation");
      setDelegationStatus(null);
      await fetchDelegationData();
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to revoke delegation");
    }
  };

  // Filter and search functionality
  const filteredLeaves = leaves.filter((leave) => {
    const matchesSearch =
      getUserDisplayName(leave.User)
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      leave.leaveType.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter =
      filterStatus === "all" ||
      leave.leaveStatus?.toLowerCase() === filterStatus.toLowerCase();

    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: leaves.length,
    pending: leaves.filter((l) => l.leaveStatus === "pending").length,
    approved: leaves.filter((l) => l.approvedByHR === true).length,
    rejected: leaves.filter((l) => l.approvedByHR === false).length,
  };

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 flex items-center">
            <Calendar className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-indigo-600" />
            Leave Approval Dashboard
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Manage and process employee leave requests
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => fetchLeaves()}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-white rounded-lg shadow-sm hover:bg-gray-50 text-sm"
          >
            <RefreshCcw className="w-4 h-4" />
            <span>Refresh</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsDelegationModalOpen(true)}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
          >
            <UserCog className="w-4 h-4" />
            <span>Delegate Approvals</span>
          </motion.button>
        </div>
      </div>

      {/* Delegation Status Banner */}
      {delegationStatus?.isActive && (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <UserCog className="w-5 h-5 text-blue-500 flex-shrink-0" />
              <span className="text-sm text-blue-700">
                Approvals delegated to {delegationStatus.delegatedHRName} until{" "}
                {new Date(delegationStatus.endDate).toLocaleDateString()}
              </span>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleRevokeDelegation}
              className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 text-sm"
            >
              Revoke Delegation
            </motion.button>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Requests"
          value={stats.total}
          icon={<Calendar className="w-5 h-5 text-blue-600" />}
          color="bg-blue-50"
        />
        <StatsCard
          title="Pending"
          value={stats.pending}
          icon={<Clock className="w-5 h-5 text-yellow-600" />}
          color="bg-yellow-50"
        />
        <StatsCard
          title="Approved"
          value={stats.approved}
          icon={<Check className="w-5 h-5 text-green-600" />}
          color="bg-green-50"
        />
        <StatsCard
          title="Rejected"
          value={stats.rejected}
          icon={<X className="w-5 h-5 text-red-600" />}
          color="bg-red-50"
        />
      </div>

      {/* Error Alert */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg"
          >
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
              <span className="text-sm text-red-700">{error}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by employee or leave type..."
              className="w-full pl-9 pr-4 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-indigo-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="w-full sm:w-40 p-2 text-sm border rounded-lg focus:ring-2 focus:ring-indigo-500"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="partially approved">Partially Approved</option>
          </select>
        </div>
      </div>

      {/* Leave Requests List/Table */}
      {loading ? (
        <div className="flex justify-center items-center min-h-[200px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <>
          {/* Mobile View */}
          <div className="space-y-4 md:hidden">
            {filteredLeaves.map((leave) => (
              <MobileLeaveCard
                key={leave.id}
                leave={leave}
                onApprove={() => handleHRApproval(leave.id, true)}
                onReject={() => handleHRApproval(leave.id, false)}
                isDelegated={!!delegationStatus?.isActive}
              />
            ))}
            {filteredLeaves.length === 0 && (
              <div className="text-center py-8 bg-white rounded-lg">
                <p className="text-gray-500">No leave requests found</p>
              </div>
            )}
          </div>

          {/* Desktop View */}
          <div className="hidden md:block bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                {/* [Previous table implementation remains the same] */}
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Employee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Leave Period
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Leave Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Approvals
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredLeaves.map((leave) => (
                    <tr key={leave.id} className="hover:bg-gray-50">
                      {/* Employee Info */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {getUserDisplayName(leave.User)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {leave.User?.email}
                          </div>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {new Date(leave.date).toLocaleDateString()}
                        </div>
                        {leave.endDate && (
                          <div className="text-sm text-gray-500">
                            to {new Date(leave.endDate).toLocaleDateString()}
                          </div>
                        )}
                      </td>

                      {/* Duration */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {leave.numberOfDays === 1
                          ? "1 day"
                          : `${leave.numberOfDays} days`}
                      </td>

                      {/* Type */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {leave.leaveType}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeColor(
                            leave.leaveStatus
                          )}`}
                        >
                          {leave.leaveStatus || "Pending"}
                        </span>
                      </td>

                      {/* Approval Status */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500">
                              Manager:
                            </span>
                            <span
                              className={`text-sm ${
                                leave.approvedByManager === true
                                  ? "text-green-600"
                                  : leave.approvedByManager === false
                                  ? "text-red-600"
                                  : "text-yellow-600"
                              }`}
                            >
                              {leave.approvedByManager === true
                                ? "Approved"
                                : leave.approvedByManager === false
                                ? "Rejected"
                                : "Pending"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500">HR:</span>
                            <span
                              className={`text-sm ${
                                leave.approvedByHR === true
                                  ? "text-green-600"
                                  : leave.approvedByHR === false
                                  ? "text-red-600"
                                  : "text-yellow-600"
                              }`}
                            >
                              {leave.approvedByHR === true
                                ? "Approved"
                                : leave.approvedByHR === false
                                ? "Rejected"
                                : "Pending"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Actions */}

                      <td className="px-6 py-4 whitespace-nowrap">
                        {!delegationStatus?.isActive &&
                          leave.approvedByManager === true && // Only show HR actions after manager approval
                          leave.approvedByHR === null && ( // Hide if HR already acted
                            <div className="flex gap-2">
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleHRApproval(leave.id, true)}
                                className="p-1.5 bg-green-500 text-white rounded-full hover:bg-green-600"
                              >
                                <Check className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() =>
                                  handleHRApproval(leave.id, false)
                                }
                                className="p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600"
                              >
                                <X className="w-4 h-4" />
                              </motion.button>
                            </div>
                          )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Delegation Modal */}
      <AnimatePresence>
        {isDelegationModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              onClick={() => setIsDelegationModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 flex items-center justify-center p-4 z-50"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-lg w-full max-w-md"
              >
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-md">
                  {/* Modal Header */}
                  <div className="p-4 sm:p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg sm:text-xl font-semibold text-gray-800">
                        Delegate HR Approvals
                      </h3>
                      <button
                        onClick={() => setIsDelegationModalOpen(false)}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                      >
                        <X className="w-5 h-5 text-gray-500" />
                      </button>
                    </div>
                  </div>

                  {/* Modal Form */}
                  <form
                    onSubmit={handleDelegation}
                    className="p-4 sm:p-6 space-y-4"
                  >
                    {/* HR Selection */}
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-gray-700">
                        Delegate To
                      </label>
                      <select
                        value={delegationForm.toHRId}
                        onChange={(e) =>
                          setDelegationForm({
                            ...delegationForm,
                            toHRId: e.target.value,
                          })
                        }
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                        required
                      >
                        <option value="">Select HR Representative</option>
                        {availableHRs.map((hr) => (
                          <option key={hr.id} value={hr.id}>
                            {`${hr.firstName} ${hr.lastName}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Date Selection */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-gray-700">
                          Start Date
                        </label>
                        <input
                          type="date"
                          value={delegationForm.startDate}
                          onChange={(e) =>
                            setDelegationForm({
                              ...delegationForm,
                              startDate: e.target.value,
                            })
                          }
                          min={new Date().toISOString().split("T")[0]}
                          className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-gray-700">
                          End Date
                        </label>
                        <input
                          type="date"
                          value={delegationForm.endDate}
                          onChange={(e) =>
                            setDelegationForm({
                              ...delegationForm,
                              endDate: e.target.value,
                            })
                          }
                          min={
                            delegationForm.startDate ||
                            new Date().toISOString().split("T")[0]
                          }
                          className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                          required
                        />
                      </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                      <div className="text-sm text-red-600 bg-red-50 rounded-lg p-3">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" />
                          <span>{error}</span>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 pt-4 mt-4 border-t border-gray-200">
                      <button
                        type="button"
                        onClick={() => setIsDelegationModalOpen(false)}
                        className="w-full sm:w-auto px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 text-sm font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={
                          !delegationForm.toHRId ||
                          !delegationForm.startDate ||
                          !delegationForm.endDate
                        }
                        className="w-full sm:w-auto px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed text-sm font-medium"
                      >
                        Delegate Approval Rights
                      </button>
                    </div>
                  </form>
                </div>{" "}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LeaveApproval;
