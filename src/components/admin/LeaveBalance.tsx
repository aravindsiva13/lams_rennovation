import React, { useState, useEffect } from "react";
import {
  ClockIcon,
  Umbrella,
  Heart,
  Coffee,
  Briefcase,
  Sun,
  Plane,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../utils/api";

interface LeaveType {
  id: number;
  type: string;
  shortLeaveType: string;
  noOfDays: number;
  natureOfLeave: string;
}

interface Employee {
  firstName: string;
  lastName: string;
  email: string;
}

interface LeaveBalance {
  id: number;
  empId: number;
  leaveTypeId: number;
  balance: number;
  employee: Employee;
  leaveType: LeaveType;
}

// Mascot Component
const Mascot: React.FC<{ mood: string; size?: number }> = ({
  mood,
  size = 10,
}) => (
  <svg viewBox="0 0 100 100" className={`w-${size} h-${size}`}>
    <circle
      cx="50"
      cy="50"
      r="40"
      fill="#FFB6C1"
      className={mood === "excited" ? "animate-bounce-slow" : ""}
    />
    {mood === "sad" ? (
      <>
        <line x1="30" y1="45" x2="40" y2="45" stroke="black" strokeWidth="3" />
        <line x1="60" y1="45" x2="70" y2="45" stroke="black" strokeWidth="3" />
      </>
    ) : (
      <>
        <circle cx="35" cy="45" r="5" fill="black" />
        <circle cx="65" cy="45" r="5" fill="black" />
        {mood === "excited" && (
          <>
            <circle cx="35" cy="42" r="2" fill="white" />
            <circle cx="65" cy="42" r="2" fill="white" />
          </>
        )}
      </>
    )}
    {mood === "excited" && (
      <path
        d="M 30 60 Q 50 80 70 60"
        fill="none"
        stroke="black"
        strokeWidth="3"
      />
    )}
    {mood === "happy" && (
      <path
        d="M 30 60 Q 50 70 70 60"
        fill="none"
        stroke="black"
        strokeWidth="3"
      />
    )}
    {mood === "sad" && (
      <path
        d="M 40 70 Q 50 60 60 70"
        fill="none"
        stroke="black"
        strokeWidth="3"
      />
    )}
  </svg>
);

// Helper function to get icon based on leave type
const getLeaveTypeIcon = (leaveType: string) => {
  const iconMap: { [key: string]: any } = {
    "Earned Leave": ClockIcon,
    "Casual Leave": Umbrella,
    "Sick Leave": Heart,
    "Compensatory Off": Coffee,
    "Annual Leave": Sun,
    "Maternity Leave": Heart,
    "Paternity Leave": Heart,
    "Work From Home": Briefcase,
    "Optional Holiday": Umbrella,
    Vacation: Plane,
  };
  return iconMap[leaveType] || ClockIcon;
};

const LeaveBalance: React.FC = () => {
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchLeaveBalances();
  }, [user]);

  const fetchLeaveBalances = async () => {
    if (!user?.id) return;
    try {
      const response = await api.get(
        `/employee-leave-balances/employee/${user.id}`
      );
      setLeaveBalances(response.data);
      setError(null);
    } catch (error: any) {
      console.error("Error fetching leave balances:", error);
      setError(
        error.response?.data?.message ||
          "Oops! Couldn't fetch your vacation stats 😅"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-48 gap-4">
        <Mascot mood="excited" size={12} />
        <p className="text-pink-600 font-medium animate-pulse">
          Counting your vacation days... 🌴
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <div className="flex items-center gap-4">
          <Mascot mood="sad" size={12} />
          <div className="text-gray-800">
            {error}
            <p className="text-sm text-gray-600 mt-1">
              Don't worry, we'll fix this! 🛠️
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!leaveBalances || leaveBalances.length === 0) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <div className="flex items-center gap-4">
          <Mascot mood="sad" size={12} />
          <div className="text-gray-800">
            No vacation plans found yet!
            <p className="text-sm text-gray-600 mt-1">
              Let's get you started with some time off! 🌟
            </p>
          </div>
        </div>
      </div>
    );
  }

  const getColorScheme = (index: number) => {
    const schemes = [
      { bg: "bg-blue-100", text: "text-blue-600" },
      { bg: "bg-green-100", text: "text-green-600" },
      { bg: "bg-pink-100", text: "text-pink-600" },
      { bg: "bg-purple-100", text: "text-purple-600" },
      { bg: "bg-orange-100", text: "text-orange-600" },
      { bg: "bg-indigo-100", text: "text-indigo-600" },
    ];
    return schemes[index % schemes.length];
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg">
      <div className="flex items-center gap-4 mb-8">
        <Mascot mood="excited" size={12} />
        <div>
          <h2 className="text-2xl font-medium text-gray-800">
            Take time for yourself, you've earned it! 🌞
          </h2>
          <p className="text-gray-600">Let's plan something amazing! ✨</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {leaveBalances.map((balance, index) => {
          const colorScheme = getColorScheme(index);
          const Icon = getLeaveTypeIcon(balance.leaveType.type);
          return (
            <div
              key={balance.id}
              className={`${colorScheme.bg} rounded-xl p-6 relative overflow-hidden group hover:shadow-md transition-shadow duration-300`}
            >
              <div className="flex justify-between items-start mb-4">
                <Icon className={`w-8 h-8 ${colorScheme.text}`} />
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Mascot
                    mood={index % 2 === 0 ? "excited" : "happy"}
                    size={24}
                  />
                </div>
              </div>

              <h3 className={`text-lg font-medium ${colorScheme.text} mb-1`}>
                {balance.leaveType.type}
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                {balance.leaveType.natureOfLeave}
              </p>
              <div className={`text-3xl font-bold ${colorScheme.text}`}>
                {balance.balance}
                <span className="text-base font-normal ml-1">days</span>
              </div>

              <div className="absolute top-2 right-2">
                <span className="text-xs bg-white/80 px-2 py-1 rounded-full text-gray-600">
                  {balance.leaveType.shortLeaveType}
                </span>
              </div>

              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LeaveBalance;
