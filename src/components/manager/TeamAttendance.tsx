import React, { useState, useEffect, useMemo } from "react";
import moment from "moment-timezone";
import { motion } from "framer-motion";
import {
  Clock,
  Users,
  CheckCircle,
  XCircle,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Calendar,
} from "lucide-react";
import api from "../../utils/api";
import DailyViewTable from "./DailyViewTable";

// Interfaces
interface Department {
  id: number;
  name: string;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  Department?: Department;
}

interface AttendanceType {
  shortLeaveType: string;
  natureType: string;
}

interface LeaveInfo {
  id: number;
  date: string;
  endDate: string;
  leaveType: string;
  leaveStatus: string;
  numberOfDays: number;
  expectedActions?: string;
}

interface Attendance {
  date: string;
  actualCheckIn: string | null;
  actualCheckOut: string | null;
  workingToday: boolean;
  AttendanceType?: AttendanceType;
  leaveInfo?: LeaveInfo;
  //edit

  modifiedCheckInAt?: string;
  modifiedCheckOutAt?: string;
  originalCheckInTime?: string;
  originalCheckOutTime?: string;
  modificationReason?: string;

  //time entries

  timeEntries?: Array<{
    checkIn: string;
    checkOut?: string | null;
    isActive?: boolean;
  }>;
  isAdditionalTimeActive?: boolean;
}

interface TeamMember {
  id: string;
  empId: string;
  employee: Employee;
  attendances: Attendance[];
  leaves: LeaveInfo[];
  isLoggedInUser?: boolean;
}

interface TeamAttendanceResponse {
  success: boolean;
  month: number;
  year: number;
  daysInMonth: number;
  attendanceData: TeamMember[];
}

interface HolidayInfo {
  date: string;
  name: string;
  type: string;
}

// Color configuration
const COLOR_PAIRS = [
  { bg: "bg-red-100", text: "text-red-800", border: "border-red-200" },
  { bg: "bg-rose-100", text: "text-rose-800", border: "border-rose-200" },
  { bg: "bg-pink-100", text: "text-pink-800", border: "border-pink-200" },
  { bg: "bg-red-50", text: "text-red-700", border: "border-red-100" },
  { bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-100" },
];
const calculateTotalHours = (record: any): number => {
  let total = 0;

  // Regular hours
  if (record.actualCheckIn && record.actualCheckOut) {
    total += moment(record.actualCheckOut).diff(
      moment(record.actualCheckIn),
      "hours",
      true
    );
  }

  // Additional hours from time entries
  if (record.timeEntries && Array.isArray(record.timeEntries)) {
    record.timeEntries.forEach((entry) => {
      if (entry.checkIn && entry.checkOut) {
        total += moment(entry.checkOut).diff(
          moment(entry.checkIn),
          "hours",
          true
        );
      }
    });
  }

  return Number(total.toFixed(2));
};
// Utility function for leave type colors
const generateLeaveTypeColor = (shortLeaveType: string): string => {
  switch (shortLeaveType) {
    case "PRE":
      return "bg-green-100 text-green-800 border border-green-200";
    case "ABS":
      return "bg-red-100 text-red-800 border border-red-200";
    case "WFH":
      return "bg-blue-100 text-blue-800 border border-blue-200";
    case "HLF":
      return "bg-orange-100 text-orange-800 border border-orange-200";
    default:
      const hash = Array.from(shortLeaveType).reduce(
        (acc, char) => char.charCodeAt(0) + ((acc << 5) - acc),
        0
      );
      const index = Math.abs(hash) % COLOR_PAIRS.length;
      const colors = COLOR_PAIRS[index];
      return `${colors.bg} ${colors.text} ${colors.border}`;
  }
};

interface TeamAttendanceProps {
  onExport?: () => void;
}

const TeamAttendance: React.FC<TeamAttendanceProps> = ({ onExport }) => {
  const [selectedDate, setSelectedDate] = useState(moment());
  const [teamData, setTeamData] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [holidays, setHolidays] = useState<{ [key: string]: HolidayInfo }>({});
  const [view, setView] = useState<"monthly" | "daily">("monthly");
  const [filters, setFilters] = useState({
    search: "",
    department: "all",
  });

  // Fetch holidays for the selected year
  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        const response = await api.get(
          `/holidays/year/${selectedDate.format("YYYY")}`
        );
        const holidayMap = response.data.reduce(
          (acc: { [key: string]: HolidayInfo }, holiday: HolidayInfo) => {
            acc[moment(holiday.date).format("YYYY-MM-DD")] = holiday;
            return acc;
          },
          {}
        );
        setHolidays(holidayMap);
      } catch (error) {
        console.error("Error fetching holidays:", error);
      }
    };
    fetchHolidays();
  }, [selectedDate.format("YYYY")]);

  const fetchTeamAttendance = async () => {
    try {
      setLoading(true);
      const params =
        view === "monthly"
          ? {
              month: selectedDate.format("MM"),
              year: selectedDate.format("YYYY"),
            }
          : {
              date: selectedDate.format("YYYY-MM-DD"),
            };

      // const response = await api.get<TeamAttendanceResponse>(
      //   "/employee-attendances/team/monthly?includeLoggedInUser=true",
      //   { params }
      // );

      const response = await api.get<TeamAttendanceResponse>(
        "/employee-attendances/team/monthly",
        {
          params: {
            month: selectedDate.format("MM"),
            year: selectedDate.format("YYYY"),
            includeLoggedInUser: true, // Add this parameter
          },
        }
      );

      if (response.data?.attendanceData) {
        const sortedData = response.data.attendanceData.sort((a, b) =>
          a.isLoggedInUser ? -1 : b.isLoggedInUser ? 1 : 0
        );
        setTeamData(sortedData);
      }
    } catch (error) {
      console.error("Error fetching team attendance:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamAttendance();
    let interval: NodeJS.Timeout;
    if (
      view === "monthly" &&
      selectedDate.format("YYYY-MM") === moment().format("YYYY-MM")
    ) {
      interval = setInterval(fetchTeamAttendance, 300000); // 5 minutes
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [selectedDate, view]);

  // Filter team data based on search and department
  const filteredData = teamData.filter((member) => {
    const searchTerm = filters.search.toLowerCase();
    const fullName =
      `${member.employee.firstName} ${member.employee.lastName}`.toLowerCase();
    const department = member.employee.Department?.name?.toLowerCase() || "";

    const searchMatch =
      fullName.includes(searchTerm) || department.includes(searchTerm);
    const departmentMatch =
      filters.department === "all" ||
      member.employee.Department?.name === filters.department;

    return searchMatch && departmentMatch;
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
    <div className="space-y-4 md:space-y-6">
      {/* Header with view toggle */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h2 className="text-xl md:text-2xl font-semibold text-gray-800">
          Team Attendance
        </h2>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 md:gap-4">
          {/* View Toggle */}
          <div className="flex items-center bg-gray-100 rounded-lg w-full sm:w-auto">
            <button
              onClick={() => setView("monthly")}
              className={`flex-1 sm:flex-auto p-2 rounded-l-lg flex items-center justify-center gap-2 ${
                view === "monthly"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600"
              }`}
            >
              <CalendarDays className="w-4 h-4 md:w-5 md:h-5" />
              <span className="text-sm">Monthly</span>
            </button>
            <button
              onClick={() => setView("daily")}
              className={`flex-1 sm:flex-auto p-2 rounded-r-lg flex items-center justify-center gap-2 ${
                view === "daily"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600"
              }`}
            >
              <Calendar className="w-4 h-4 md:w-5 md:h-5" />
              <span className="text-sm">Daily</span>
            </button>
          </div>

          {/* Date Navigation */}
          <div className="flex items-center w-full sm:w-auto bg-gray-50 rounded-lg p-2">
            <button
              onClick={() =>
                setSelectedDate(
                  moment(selectedDate).subtract(
                    1,
                    view === "monthly" ? "month" : "day"
                  )
                )
              }
              className="p-1 hover:bg-gray-200 rounded"
            >
              <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
            </button>
            <span className="flex-1 text-center px-2 font-medium text-sm md:text-base">
              {view === "monthly"
                ? selectedDate.format("MMMM YYYY")
                : selectedDate.format("DD MMM YYYY")}
            </span>
            <button
              onClick={() =>
                setSelectedDate(
                  moment(selectedDate).add(
                    1,
                    view === "monthly" ? "month" : "day"
                  )
                )
              }
              className="p-1 hover:bg-gray-200 rounded"
            >
              <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3 md:p-4 rounded-lg shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 md:w-5 md:h-5" />
          <input
            type="text"
            placeholder="Search team members..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="pl-9 w-full p-2 text-sm border rounded-lg"
          />
        </div>
        <button
          onClick={fetchTeamAttendance}
          className="p-2 hover:bg-gray-100 rounded-lg flex items-center justify-center sm:justify-start"
        >
          <RefreshCw className="w-4 h-4 md:w-5 md:h-5 text-gray-500" />
        </button>
      </div>

      {/* Legend - Only show in monthly view */}
      {view === "monthly" && <AttendanceLegend />}

      {/* View Content */}
      <div className="bg-white rounded-lg overflow-hidden">
        {view === "monthly" ? (
          <MonthlyViewTable
            data={filteredData}
            selectedDate={selectedDate}
            holidays={holidays}
          />
        ) : (
          <DailyViewTable
            data={filteredData.map((member) => ({
              employee: member.employee,
              attendances: member.attendances,
            }))}
            loading={loading}
            selectedDate={selectedDate}
          />
        )}
      </div>
    </div>
  );
};
const AttendanceLegend: React.FC = () => {
  const [attendanceTypes, setAttendanceTypes] = useState<AttendanceType[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<
    {
      type: string;
      shortLeaveType: string;
    }[]
  >([]);

  useEffect(() => {
    const fetchLegendData = async () => {
      try {
        // Fetch attendance types
        const attendanceResponse = await api.get("/attendance-types");
        setAttendanceTypes(attendanceResponse.data);

        // Fetch leave types
        const leaveResponse = await api.get("/leave-types");
        setLeaveTypes(leaveResponse.data);
      } catch (error) {
        console.error("Error fetching legend data:", error);
      }
    };
    fetchLegendData();
  }, []);

  // Base statuses
  const baseStatuses = [
    {
      key: "PH",
      text: "Public Holiday",
      color: "bg-purple-100 text-purple-800 border-purple-200",
    },
    {
      key: "RH",
      text: "Restricted Holiday",
      color: "bg-purple-100 text-purple-800 border-purple-200",
    },
    {
      key: "CH",
      text: "Company Holiday",
      color: "bg-purple-100 text-purple-800 border-purple-200",
    },
    {
      key: "-",
      text: "Upcoming",
      color: "bg-gray-50 text-gray-400 border-gray-100",
    },
    {
      key: "WE",
      text: "Weekend",
      color: "bg-gray-100 text-gray-600 border-gray-200",
    },
  ];

  // Collect unique types from data
  const generateDynamicLegend = () => {
    // Collect unique leave and attendance types
    const uniqueTypes = new Set<string>();

    // Add attendance types
    attendanceTypes.forEach((type) => {
      uniqueTypes.add(type.shortLeaveType);
    });

    // Add leave types
    leaveTypes.forEach((type) => {
      uniqueTypes.add(type.shortLeaveType);
    });

    // Generate dynamic type legends
    const dynamicTypes = Array.from(uniqueTypes).map((type) => ({
      key: type.substring(0, 2).toUpperCase(),
      text: type,
      color: generateLeaveTypeColor(type),
    }));

    // Combine base statuses with dynamic types
    return [...baseStatuses, ...dynamicTypes];
  };

  return (
    <div className="flex items-center gap-4 px-2 py-2 mb-4">
      <span className="text-sm font-medium">Legend:</span>
      <div className="flex flex-wrap items-center gap-4">
        {generateDynamicLegend().map((item) => (
          <span key={item.key} className="flex items-center gap-1">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center ${item.color}`}
            >
              {item.key}
            </span>
            <span className="text-xs">{item.text}</span>
          </span>
        ))}
      </div>
    </div>
  );
};
interface MonthlyViewTableProps {
  data: TeamMember[];
  selectedDate: moment.Moment;
  holidays: { [key: string]: HolidayInfo };
}

const MonthlyViewTable: React.FC<MonthlyViewTableProps> = ({
  data,
  selectedDate,
  holidays,
}) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const today = moment().tz("Asia/Kolkata").startOf("day");
  const [view, setView] = useState<"monthly" | "daily">("monthly");

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const days = useMemo(() => {
    const lastDay = moment(selectedDate).endOf("month").date();
    return Array.from({ length: lastDay }, (_, i) => i + 1);
  }, [selectedDate]);

  const getStatusColor = (
    status: string,
    attendanceType?: AttendanceType,
    isHoliday: boolean = false,
    holidayInfo?: HolidayInfo,
    leaveInfo?: LeaveInfo | null,
    date?: string,
    hasAttendance: boolean = false,
    modifiedCheckInAt?: string,
    modifiedCheckOutAt?: string,
    modificationReason?: string,
    attendance?: Attendance,
    timeEntries?: Array<{ checkIn: string; checkOut?: string | null }>
  ) => {
    // Check for modifications
    const isModified = !!(
      (modifiedCheckInAt || modifiedCheckOutAt) &&
      modificationReason
    );

    // Check for active time entries
    const hasActiveTimeEntry =
      timeEntries?.some((entry) => !entry.checkOut) || false;

    let baseColor = "";

    // Determine base color
    if (
      leaveInfo &&
      ["approved", "completed", "partially approved", "pending"].includes(
        leaveInfo.leaveStatus.toLowerCase()
      )
    ) {
      baseColor = generateLeaveTypeColor(leaveInfo.leaveType);
    } else if (attendanceType && (isHoliday || moment(date).day() === 0)) {
      baseColor = `${generateLeaveTypeColor(
        attendanceType.shortLeaveType
      )} ring-2 ring-purple-500`;
    } else if (attendanceType) {
      baseColor = generateLeaveTypeColor(attendanceType.shortLeaveType);
    } else if (hasAttendance && status === "P") {
      baseColor = "bg-green-100 text-green-800 border border-green-200";
    } else if (status === "L") {
      baseColor = "bg-yellow-100 text-yellow-800 border border-yellow-200";
    } else if (isHoliday && holidayInfo) {
      baseColor = "bg-purple-100 text-purple-800 border border-purple-200";
    } else if (status === "-") {
      baseColor = "bg-gray-50 text-gray-400 border border-gray-100";
    } else if (status === "WE") {
      baseColor = "bg-gray-100 text-gray-600 border border-gray-200";
    } else if (status === "A") {
      baseColor = "bg-red-100 text-red-800 border border-red-200";
    } else {
      baseColor = "bg-gray-50 text-gray-400 border border-gray-100";
    }

    // Add indicators
    let finalColor = baseColor;

    // Add active time entry indicator
    if (hasActiveTimeEntry) {
      if (finalColor.includes("ring-2")) {
        finalColor = finalColor.replace("ring-2", "ring-2 animate-pulse");
      } else {
        finalColor += " ring-2 ring-green-400 animate-pulse";
      }
    }

    // Add modification indicator
    if (isModified && !finalColor.includes("ring-2")) {
      finalColor += " ring-2 ring-orange-400";
    }

    return finalColor;
  };

  const getDisplayText = (
    status: string,
    leaveInfo?: LeaveInfo | null,
    attendanceType?: AttendanceType,
    isHoliday = false,
    holidayInfo?: HolidayInfo
  ): string => {
    if (isHoliday && holidayInfo?.type) {
      return holidayInfo.type === "PUBLIC"
        ? "PH"
        : holidayInfo.type === "RESTRICTED"
        ? "RH"
        : "CH";
    }
    if (attendanceType) {
      return attendanceType.shortLeaveType.substring(0, 2);
    }

    if (isHoliday && holidayInfo) {
      return holidayInfo.type === "PUBLIC"
        ? "PH"
        : holidayInfo.type === "RESTRICTED"
        ? "RH"
        : holidayInfo.type === "COMPANY"
        ? "CH"
        : "H";
    }

    if (leaveInfo) {
      return leaveInfo.leaveType.substring(0, 2);
    }

    if (attendanceType) {
      return attendanceType.shortLeaveType.substring(0, 2);
    }

    return status;
  };

  const generateTooltip = (
    date: moment.Moment,
    status: string,
    attendance?: Attendance,
    leaveInfo?: LeaveInfo | null,
    holidayInfo?: HolidayInfo
  ) => {
    const dateStr = date.format("DD MMM YYYY");
    let tooltip = `${dateStr}`;
    let totalHours = 0;
    let regularHours = 0;
    let additionalHours = 0;

    // Regular Check-in/Check-out
    if (attendance?.actualCheckIn) {
      tooltip += "\n\n📍 Regular Hours:";
      const checkInTime = moment(attendance.actualCheckIn).format("HH:mm");
      tooltip += `\nCheck In: ${checkInTime}`;

      if (attendance.actualCheckOut) {
        const checkOutTime = moment(attendance.actualCheckOut).format("HH:mm");
        const duration = moment.duration(
          moment(attendance.actualCheckOut).diff(
            moment(attendance.actualCheckIn)
          )
        );
        regularHours = duration.asHours();
        totalHours += regularHours;

        tooltip += `\nCheck Out: ${checkOutTime}`;
        tooltip += `\nDuration: ${regularHours.toFixed(2)}h`;

        // Add original times if modified
        if (attendance.originalCheckInTime || attendance.originalCheckOutTime) {
          tooltip += "\n\n⚠️ Modified Times:";
          if (attendance.originalCheckInTime) {
            tooltip += `\nOriginal Check In: ${moment(
              attendance.originalCheckInTime
            ).format("HH:mm")}`;
          }
          if (attendance.originalCheckOutTime) {
            tooltip += `\nOriginal Check Out: ${moment(
              attendance.originalCheckOutTime
            ).format("HH:mm")}`;
          }
        }
      } else {
        tooltip += "\nCheck Out: Active";
      }
    }

    // Additional Time Entries
    const timeEntries = Array.isArray(attendance?.timeEntries)
      ? attendance.timeEntries
      : [];

    if (timeEntries.length > 0) {
      tooltip += "\n\n⏱️ Additional Time Entries:";
      timeEntries.forEach((entry, index) => {
        const checkIn = moment(entry.checkIn);
        const checkOut = entry.checkOut ? moment(entry.checkOut) : null;

        tooltip += `\n${index + 1}. Check In: ${checkIn.format("HH:mm")}`;

        if (checkOut) {
          const duration = moment.duration(checkOut.diff(checkIn));
          const entryHours = duration.asHours();
          additionalHours += entryHours;
          totalHours += entryHours;

          tooltip += ` - Check Out: ${checkOut.format("HH:mm")}`;
          tooltip += ` (${entryHours.toFixed(2)}h)`;
        } else {
          tooltip += " - Currently Active";
        }
      });
    }

    // Summary of Hours
    if (totalHours > 0 || timeEntries.some((entry) => !entry.checkOut)) {
      tooltip += "\n\n📊 Hours Summary:";
      if (regularHours > 0) {
        tooltip += `\nRegular Hours: ${regularHours.toFixed(2)}h`;
      }
      if (additionalHours > 0) {
        tooltip += `\nAdditional Hours: ${additionalHours.toFixed(2)}h`;
      }
      if (totalHours > 0) {
        tooltip += `\nTotal Hours: ${totalHours.toFixed(2)}h`;
      }

      const activeEntries = timeEntries.filter(
        (entry) => !entry.checkOut
      ).length;
      if (activeEntries > 0) {
        tooltip += `\nActive Sessions: ${activeEntries}`;
      }
    }

    // Holiday and Weekend Info
    const isSunday = date.day() === 0;
    if (holidayInfo) {
      tooltip += `\n\n🎉 Holiday Information:`;
      tooltip += `\nType: ${holidayInfo.type}`;
      tooltip += `\nName: ${holidayInfo.name}`;
    } else if (isSunday) {
      tooltip += "\n\n🌅 Weekly Off: Sunday";
    }

    // Leave Information
    if (leaveInfo) {
      tooltip += "\n\n📋 Leave Details:";
      tooltip += `\nType: ${leaveInfo.leaveType}`;
      tooltip += `\nStatus: ${leaveInfo.leaveStatus}`;
      tooltip += `\nDuration: ${leaveInfo.numberOfDays} day(s)`;
      if (leaveInfo.expectedActions) {
        tooltip += `\nRequired Actions: ${leaveInfo.expectedActions}`;
      }
    }

    // Attendance Type
    if (attendance?.AttendanceType) {
      tooltip += "\n\n📌 Attendance Type:";
      tooltip += `\nType: ${attendance.AttendanceType.shortLeaveType}`;
      tooltip += `\nNature: ${attendance.AttendanceType.natureType}`;
    }

    // Modification Information
    if (attendance?.modifiedCheckInAt && attendance?.modificationReason) {
      tooltip += "\n\n🔄 Modification Details:";
      if (attendance.modifiedCheckInAt) {
        tooltip += `\nCheck-In Modified: ${moment(
          attendance.modifiedCheckInAt
        ).format("DD MMM HH:mm")}`;
      }
      if (attendance.modifiedCheckOutAt) {
        tooltip += `\nCheck-Out Modified: ${moment(
          attendance.modifiedCheckOutAt
        ).format("DD MMM HH:mm")}`;
      }
      tooltip += `\nReason: ${attendance.modificationReason}`;
    }

    // Handle special status cases
    if (!attendance?.actualCheckIn && !timeEntries.length) {
      switch (status) {
        case "WE":
          if (!tooltip.includes("Weekly Off")) {
            tooltip += "\n\n🌅 Weekly Off";
          }
          break;
        case "-":
          tooltip += "\n\n⏳ Upcoming Date";
          break;
        case "A":
          if (!leaveInfo && !holidayInfo && !isSunday) {
            tooltip += "\n\n❌ Absent";
          }
          break;
        case "n/a":
          if (!leaveInfo && !holidayInfo && !isSunday) {
            tooltip += "\n\n❓ No Record";
          }
          break;
      }
    }

    return tooltip;
  };

  const getHeaderClass = (day: number) => {
    const date = moment(`${selectedDate.format("YYYY-MM")}-${day}`).day();
    return date === 0 ? "text-red-500" : "text-gray-500";
  };

  if (isMobile) {
    return (
      <div className="space-y-4">
        {data.map((member) => (
          <motion.div
            key={member.employee.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow p-4"
          >
            {/* Employee Info */}
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-900">
                {member.employee.firstName} {member.employee.lastName}
              </h3>
              <p className="text-xs text-gray-500">
                {member.employee.Department?.name || "No Department"}
              </p>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {/* Day Headers */}
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                (day, index) => (
                  <div
                    key={day}
                    className={`text-center text-xs ${
                      index === 0 ? "text-red-500" : "text-gray-500"
                    }`}
                  >
                    {day}
                  </div>
                )
              )}

              {/* Empty cells */}
              {Array.from({
                length: moment(selectedDate).startOf("month").day(),
              }).map((_, i) => (
                <div key={`empty-${i}`} className="aspect-square" />
              ))}

              {/* Days */}
              {days.map((day) => {
                const date = moment(selectedDate).date(day);
                const dateStr = date.format("YYYY-MM-DD");
                const attendance = member.attendances.find(
                  (att) => moment(att.date).format("YYYY-MM-DD") === dateStr
                );

                const leaveInfo =
                  member.leaves && Array.isArray(member.leaves)
                    ? member.leaves.find((leave) => {
                        if (!leave || !leave.date) return false;

                        const leaveStartDate = moment(leave.date).startOf(
                          "day"
                        );
                        const leaveEndDate = moment(
                          leave.endDate || leave.date
                        ).startOf("day");
                        const currentDate = moment(dateStr).startOf("day");

                        return currentDate.isBetween(
                          leaveStartDate,
                          leaveEndDate,
                          "day",
                          "[]"
                        );
                      }) || null // explicitly return null if not found
                    : null;

                const isHoliday = !!holidays[dateStr];
                const isSunday = date.day() === 0;
                const isFutureDate = date.isAfter(today);
                const isToday = date.isSame(today, "day");

                let status = isFutureDate ? "-" : "N/A";
                if (
                  leaveInfo &&
                  leaveInfo.leaveStatus.toLowerCase() !== "rejected"
                ) {
                  // Show leave status for approved and pending leaves
                  status = leaveInfo.leaveType.substring(0, 2);
                } else if (isSunday) {
                  status = "WE";
                } else if (attendance?.actualCheckIn) {
                  // Only show attendance if there's no active leave or if leave was rejected
                  status = "P";
                }

                return (
                  <div
                    key={day}
                    className={`aspect-square relative ${
                      isToday ? "ring-2 ring-purple-400" : ""
                    }`}
                  >
                    <div
                      className={`h-full w-full rounded-lg flex flex-col items-center justify-center ${getStatusColor(
                        status,
                        attendance?.AttendanceType,
                        isHoliday,
                        holidays[dateStr],
                        leaveInfo,
                        dateStr,
                        !!attendance?.actualCheckIn,
                        attendance?.modifiedCheckInAt,
                        attendance?.modifiedCheckOutAt,
                        attendance?.modificationReason,
                        attendance?.timeEntries
                      )}`}
                      title={generateTooltip(
                        date,
                        status,
                        attendance,
                        leaveInfo,
                        holidays[dateStr]
                      )}
                    >
                      <span
                        className={`text-sm ${
                          isSunday ? "text-red-500" : "text-gray-700"
                        }`}
                      >
                        {day}
                      </span>
                      {getDisplayText(
                        status,
                        leaveInfo,
                        attendance?.AttendanceType,
                        isHoliday,
                        holidays[dateStr]
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary */}
            <div className="mt-4 pt-4 border-t border-gray-100 flex justify-around text-xs">
              <div className="text-center">
                <span className="block text-gray-500">Present</span>
                <span className="font-medium text-green-600">
                  {member.attendances.filter((a) => a.actualCheckIn).length}
                </span>
              </div>
              <div className="text-center">
                <span className="block text-gray-500">Leave</span>
                <span className="font-medium text-red-600">
                  {member.attendances.filter((a) => a.leaveInfo).length}
                </span>
              </div>
              <div className="text-center">
                <span className="block text-gray-500">Late</span>
                <span className="font-medium text-orange-600">
                  {
                    member.attendances.filter(
                      (a) =>
                        a.actualCheckIn &&
                        moment(a.actualCheckIn).isAfter(
                          moment(a.date).set({ hour: 9, minute: 45 })
                        )
                    ).length
                  }
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div className="hidden md:block overflow-hidden border border-gray-200 rounded-lg">
      <div className="overflow-auto max-h-[calc(100vh-250px)]">
        <table className="w-full border-collapse min-w-max">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="sticky left-0 z-20 bg-gray-50 px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[180px] border-r border-gray-200">
                Employee
              </th>
              {days.map((day) => {
                const date = moment(selectedDate).date(day);
                const isSunday = date.day() === 0;
                const isToday = date.isSame(today, "day");
                return (
                  <th
                    key={day}
                    className={`px-1 py-3 text-center text-xs font-medium uppercase tracking-wider w-[36px] border-r border-gray-200
                      ${isSunday ? "text-red-500" : ""}
                      ${isToday ? "bg-blue-50" : ""}`}
                  >
                    <div className="flex flex-col">
                      <span>{day}</span>
                      <span className="text-[10px]">{date.format("ddd")}</span>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((member) => (
              <motion.tr
                key={member.employee.id}
                className={`hover:bg-gray-50 ${
                  member.isLoggedInUser ? "bg-blue-50" : ""
                }`}
              >
                <td className="sticky left-0 z-10 bg-white px-4 py-3 whitespace-nowrap border-r border-gray-200">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900">
                      {member.employee.firstName} {member.employee.lastName}
                    </span>
                    <span className="text-xs text-gray-500">
                      {member.employee.Department?.name || "No Department"}
                    </span>
                  </div>
                </td>
                {days.map((day) => {
                  const date = moment(selectedDate).date(day);
                  const dateStr = moment(selectedDate)
                    .date(day)
                    .format("YYYY-MM-DD");

                  // Find leave first
                  const leaveInfo = member.leaves?.find((leave) => {
                    console.log("Leave info for date:", dateStr, leave);
                    const startDate = moment(leave.date);
                    const endDate = moment(leave.endDate || leave.date);
                    return date.isBetween(startDate, endDate, "day", "[]");
                  });

                  const attendance = member.attendances.find((att) => {
                    console.log("Attendance for date:", dateStr, att); // Add this
                    return moment(att.date).format("YYYY-MM-DD") === dateStr;
                  });

                  const isHoliday = !!holidays[dateStr];
                  const isSunday = date.day() === 0;
                  const isFutureDate = date.isAfter(today);

                  let status = isFutureDate ? "-" : "N/A";
                  if (
                    leaveInfo &&
                    [
                      "approved",
                      "completed",
                      "partially approved",
                      "pending",
                    ].includes(leaveInfo.leaveStatus.toUpperCase())
                  ) {
                    // Show leave for approved and pending statuses
                    status = leaveInfo.leaveType.substring(0, 2);
                  } else if (
                    leaveInfo &&
                    leaveInfo.leaveStatus.toUpperCase() === "rejected"
                  ) {
                    // Show as present if leave is rejected
                    status = "P";
                  } else if (isSunday) {
                    status = "WE";
                  } else if (attendance?.actualCheckIn) {
                    status = "P";
                  }
                  console.log("Final Status:", {
                    date: dateStr,
                    leaveInfo,
                    leaveStatus: leaveInfo?.leaveStatus,
                    attendance,
                    hasCheckIn: !!attendance?.actualCheckIn,
                  });

                  return (
                    <td
                      key={day}
                      className={`px-1 py-3 border-r border-gray-200 ${
                        date.isSame(today, "day") ? "bg-blue-50" : ""
                      }`}
                    >
                      <div
                        className={`text-center text-xs font-medium rounded-full w-7 h-7 flex items-center justify-center mx-auto cursor-help
        ${getStatusColor(
          status,
          attendance?.AttendanceType,
          isHoliday,
          holidays[dateStr],
          leaveInfo,
          dateStr,
          !!attendance?.actualCheckIn,
          attendance?.modifiedCheckInAt,
          attendance?.modifiedCheckOutAt,
          attendance?.modificationReason,
          attendance,
          attendance?.timeEntries
        )}`}
                        title={generateTooltip(
                          date,
                          status,
                          attendance,
                          leaveInfo,
                          holidays[dateStr]
                        )}
                      >
                        {getDisplayText(
                          status,
                          leaveInfo,
                          attendance?.AttendanceType,
                          isHoliday,
                          holidays[dateStr]
                        )}
                      </div>
                    </td>
                  );
                })}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeamAttendance;
