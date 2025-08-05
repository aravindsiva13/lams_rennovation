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

// Data types for leave management system
interface LeaveType {
  id: number;
  type: string; // Full name (e.g., "Vacation", "Sick Leave")
  shortLeaveType: string; // Short code for the leave type
  noOfDays: number; // Maximum allowed days
  natureOfLeave: string; // Description of leave type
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
  balance: number; // Current available days
  employee: Employee;
  leaveType: LeaveType;
}

// Interactive mascot that changes expression based on mood
const Mascot: React.FC<{ mood: string; size?: number }> = ({
  mood,
  size = 20,
}) => (
  <svg
    viewBox="0 0 100 100"
    className={`w-${size} h-${size} transition-transform duration-300`}
  >
    <circle
      cx="50"
      cy="50"
      r="40"
      fill="#FFB6C1"
      className={`transition-transform duration-500 ${
        mood === "excited" ? "animate-bounce-slow" : ""
      }`}
    />

    {/* Eyes and mouth change based on mood */}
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
            <circle
              cx="35"
              cy="42"
              r="2"
              fill="white"
              className="animate-pulse"
            />
            <circle
              cx="65"
              cy="42"
              r="2"
              fill="white"
              className="animate-pulse"
            />
          </>
        )}
      </>
    )}

    {/* Mouth expressions */}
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

// Maps each leave type to its corresponding icon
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

// Main component that displays employee leave balances
const LeaveBalance: React.FC = () => {
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const { user } = useAuth();

  // Fetch leave data on component mount
  useEffect(() => {
    fetchLeaveBalances();
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, [user]);

  // Get leave data from server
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
        <Mascot mood="excited" size={48} />
        <p className="text-pink-600 font-medium animate-pulse">
          Counting your vacation days... 🌴
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl p-4 md:p-6 shadow-lg">
        <div className="flex items-center gap-4">
          <Mascot mood="sad" size={12} />
          <div className="text-gray-800">{error}</div>
        </div>
      </div>
    );
  }

  if (!leaveBalances || leaveBalances.length === 0) {
    return (
      <div className="bg-white rounded-xl p-4 md:p-6 shadow-lg">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <Mascot mood="sad" size={32} />
          <div className="text-center md:text-left text-gray-800">
            No vacation plans found yet!
          </div>
        </div>
      </div>
    );
  }

  // Get color scheme for leave balance cards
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
    <div
      className={`bg-white rounded-xl p-4 md:p-6 shadow-lg transform transition-all duration-500 ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      {/* Header with welcome message */}
      <div className="flex flex-col md:flex-row items-center gap-4 mb-6 md:mb-8">
        <Mascot mood="excited" size={12} />
        <div className="text-center md:text-left">
          <h2 className="text-xl md:text-2xl font-medium text-gray-800">
            Take time for yourself, you've earned it! 🌞
          </h2>
        </div>
      </div>

      {/* Leave balance cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {leaveBalances.map((balance, index) => {
          const colorScheme = getColorScheme(index);
          const Icon = getLeaveTypeIcon(balance.leaveType.type);
          return (
            <div
              key={balance.id}
              className={`${colorScheme.bg} rounded-xl p-4 md:p-6 relative overflow-hidden group 
                hover:shadow-md transition-all duration-300 transform hover:scale-102`}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <Icon className={`w-6 h-6 md:w-8 md:h-8 ${colorScheme.text}`} />
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                <Mascot
                  mood={index % 2 === 0 ? "excited" : "happy"}
                  size={24}
                />
              </div>

              <h3
                className={`text-base md:text-lg font-medium ${colorScheme.text} mb-1`}
              >
                {balance.leaveType.type}
              </h3>
              <p className="text-xs md:text-sm text-gray-600 mb-3">
                {balance.leaveType.natureOfLeave}
              </p>
              <div
                className={`text-2xl md:text-3xl font-bold ${colorScheme.text}`}
              >
                {balance.balance}
                <span className="text-sm md:text-base font-normal ml-1">
                  days
                </span>
              </div>

              <span className="absolute top-2 right-2 text-xs bg-white/80 px-2 py-1 rounded-full text-gray-600">
                {balance.leaveType.shortLeaveType}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LeaveBalance;
