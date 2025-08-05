import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Clock,
  AlertCircle,
  Check,
  X,
  Filter,
  User,
  Calendar,
  MessageSquare,
} from "lucide-react";
import api from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";
import moment from "moment-timezone";

interface TeamMember {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  department?: {
    name: string;
  };
}

interface RegularizationRequest {
  id: number;
  empId: number;
  employee: TeamMember;
  date: string;
  regularizationType: "CHECK_IN" | "CHECK_OUT" | "BOTH";
  requestedInTime?: string;
  requestedOutTime?: string;
  regularizationReason: string;
  regularizationStatus: "PENDING" | "APPROVED" | "REJECTED";
  regularizationComments?: string;
  createdAt: string;
  updatedAt: string;
}

const ManagerRegularizationApproval: React.FC = () => {
  const [requests, setRequests] = useState<RegularizationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("PENDING");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRequest, setSelectedRequest] =
    useState<RegularizationRequest | null>(null);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error" | "warning";
  } | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchRequests();
    }
  }, [user]);

  const fetchRequests = async () => {
    try {
      const response = await api.get("/employee-attendances/team");
      setRequests(response.data);
      setError(null);
    } catch (error: any) {
      console.error("Error fetching team regularization requests:", error);
      setError(error.response?.data?.message || "Failed to fetch requests");
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (id: number, approved: boolean) => {
    if (!approved && !feedbackComment.trim()) {
      showNotification("Please provide a reason for rejection", "warning");
      return;
    }

    try {
      await api.put(
        `/employee-attendances/attendance-regularization/${id}/status`,
        {
          status: approved ? "APPROVED" : "REJECTED",
          comments: feedbackComment.trim(),
        }
      );

      showNotification(
        `Request ${approved ? "approved" : "rejected"} successfully`,
        "success"
      );

      setSelectedRequest(null);
      setFeedbackComment("");
      fetchRequests();
    } catch (error: any) {
      console.error("Error updating regularization request:", error);
      showNotification(
        error.response?.data?.message || "Failed to update request",
        "error"
      );
    }
  };

  const showNotification = (
    message: string,
    type: "success" | "error" | "warning"
  ) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const filteredRequests = requests.filter((request) => {
    const matchesStatus =
      statusFilter === "ALL" || request.regularizationStatus === statusFilter;
    const matchesSearch =
      searchTerm === "" ||
      `${request.employee.firstName} ${request.employee.lastName}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      request.employee.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg p-6"
    >
      {/* Notification */}
      {notification && (
        <div
          className={`fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
            notification.type === "success"
              ? "bg-green-100 text-green-800"
              : notification.type === "error"
              ? "bg-red-100 text-red-800"
              : "bg-yellow-100 text-yellow-800"
          }`}
        >
          {notification.message}
        </div>
      )}

      <h2 className="text-2xl font-semibold mb-6 flex items-center">
        <Clock className="w-6 h-6 mr-2 text-blue-500" />
        Team Regularization Requests
      </h2>

      {error && (
        <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
            <span className="text-red-700">{error}</span>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="relative">
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search team members..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-200"
          />
        </div>

        <div className="relative">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="pl-10 w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-200"
          >
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div className="text-right text-sm text-gray-500 py-2">
          Showing {filteredRequests.length} requests
        </div>
      </div>

      {/* Requests Table */}
      {filteredRequests.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No regularization requests found</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Team Member
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Request Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reason
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRequests.map((request) => (
                <React.Fragment key={request.id}>
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center">
                          <User className="h-6 w-6 text-gray-500" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {`${request.employee.firstName} ${request.employee.lastName}`}
                          </div>
                          <div className="text-sm text-gray-500">
                            {request.employee.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {moment(request.date).format("MMM D, YYYY")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className="px-2 py-1 bg-gray-100 rounded-full">
                        {request.regularizationType.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {request.regularizationType !== "CHECK_OUT" && (
                        <div>
                          In:{" "}
                          {moment(request.requestedInTime, "HH:mm:ss").format(
                            "hh:mm A"
                          )}
                        </div>
                      )}
                      {request.regularizationType !== "CHECK_IN" && (
                        <div>
                          Out:{" "}
                          {moment(request.requestedOutTime, "HH:mm:ss").format(
                            "hh:mm A"
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="max-w-xs overflow-hidden text-ellipsis">
                        {request.regularizationReason}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          request.regularizationStatus === "APPROVED"
                            ? "bg-green-100 text-green-800 border border-green-200"
                            : request.regularizationStatus === "REJECTED"
                            ? "bg-red-100 text-red-800 border border-red-200"
                            : "bg-yellow-100 text-yellow-800 border border-yellow-200"
                        }`}
                      >
                        {request.regularizationStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {request.regularizationStatus === "PENDING" &&
                        (request.id === selectedRequest?.id ? (
                          <div className="space-y-2">
                            <textarea
                              placeholder="Enter your comments..."
                              value={feedbackComment}
                              onChange={(e) =>
                                setFeedbackComment(e.target.value)
                              }
                              className="w-full p-2 border rounded text-sm"
                              rows={2}
                            />
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleApproval(request.id, true)}
                                className="px-2 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() =>
                                  handleApproval(request.id, false)
                                }
                                className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                              >
                                Reject
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedRequest(null);
                                  setFeedbackComment("");
                                }}
                                className="px-2 py-1 bg-gray-500 text-white rounded text-xs hover:bg-gray-600"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => setSelectedRequest(request)}
                            className="flex items-center text-blue-600 hover:text-blue-800"
                          >
                            <MessageSquare className="h-4 w-4 mr-1" />
                            Review
                          </button>
                        ))}
                    </td>
                  </tr>
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
};

export default ManagerRegularizationApproval;
