import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Users,
  AlertCircle,
  RefreshCw,
  Calendar,
  Briefcase,
  Clock,
  User,
} from "lucide-react";
import api from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";

interface Department {
  id: number;
  name: string;
}

interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  department?: Department;
}

interface LeaveBalance {
  id: number;
  type: string;
  shortType: string;
  natureOfLeave: string;
  totalDays: number;
  balance: number;
  used: number;
}

interface TeamMemberBalance {
  employee: Employee;
  leaveBalances: LeaveBalance[];
}

const TeamLeaveBalance: React.FC = () => {
  const [teamBalances, setTeamBalances] = useState<TeamMemberBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchTeamBalances = async () => {
    try {
      setLoading(true);
      const response = await api.get("/employee-leave-balances/team");
      setTeamBalances(response.data);
      setError(null);
    } catch (error: any) {
      console.error("Error fetching team leave balances:", error);
      setError(
        error.response?.data?.message || "Failed to fetch team leave balances"
      );
      setTeamBalances([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchTeamBalances();
    }
  }, [user]);

  const getLeaveTypeColor = (type: string, isBackground = false) => {
    const colors: { [key: string]: { bg: string; text: string } } = {
      Annual: { bg: "bg-blue-100", text: "text-blue-600" },
      Sick: { bg: "bg-red-100", text: "text-red-600" },
      Casual: { bg: "bg-green-100", text: "text-green-600" },
      "Comp Off": { bg: "bg-purple-100", text: "text-purple-600" },
      default: { bg: "bg-gray-100", text: "text-gray-600" },
    };

    const colorSet = colors[type] || colors.default;
    return isBackground ? colorSet.bg : colorSet.text;
  };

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
    <div className="bg-white rounded-xl shadow-lg p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold flex items-center">
          <Users className="w-6 h-6 mr-2 text-blue-600" />
          Team Leave Balance
        </h2>
        <button
          onClick={fetchTeamBalances}
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <RefreshCw className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 bg-red-50 rounded-xl p-4 flex items-center">
          <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
          <span className="text-red-600">{error}</span>
        </div>
      )}

      {/* Team Leave Balances */}
      {teamBalances.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No leave balance records found</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {teamBalances.map((member) => (
            <div
              key={member.employee.id}
              className="bg-gray-50 rounded-xl p-4 space-y-4"
            >
              {/* Employee Info */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">
                      {member.employee.firstName} {member.employee.lastName}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {member.employee.email}
                    </p>
                  </div>
                </div>
                {member.employee.department && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Briefcase className="w-4 h-4 mr-1" />
                    {member.employee.department.name}
                  </div>
                )}
              </div>

              {/* Leave Balances */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {member.leaveBalances.map((balance) => (
                  <div
                    key={balance.id}
                    className={`${getLeaveTypeColor(
                      balance.type,
                      true
                    )} rounded-lg p-4`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4
                        className={`font-medium ${getLeaveTypeColor(
                          balance.type
                        )}`}
                      >
                        {balance.type}
                      </h4>
                      <span className="text-xs bg-white/50 rounded-full px-2 py-1">
                        {balance.shortType}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Available</span>
                        <span className="font-medium text-gray-900">
                          {balance.balance} days
                        </span>
                      </div>

                      <div className="relative pt-2">
                        <div className="bg-gray-200 h-2 rounded-full">
                          <div
                            className={`h-2 rounded-full ${getLeaveTypeColor(
                              balance.type,
                              true
                            )}`}
                            style={{
                              width: `${
                                (balance.used / balance.totalDays) * 100
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TeamLeaveBalance;
