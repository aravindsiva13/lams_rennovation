import React, { useMemo, useState, useEffect } from "react";
import moment from "moment-timezone";
import { motion } from "framer-motion";
import { Info } from "lucide-react";
import api from "../../utils/api";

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
  User: {
    firstName: string;
    lastName: string;
    email: string;
    leaveBalances?: Array<{
      balance: number;
      leaveType: {
        type: string;
        natureOfLeave: string;
      };
    }>;
  };
}

interface AttendanceRecord {
  id: number;
  empId: string;
  date: string;
  actualCheckIn: string | null;
  actualCheckOut: string | null;
  workingToday: boolean;
  workDuration: string | null;
  employee?: Employee;
  // workLocation?: string;
  AttendanceType?: AttendanceType;
  lastModifiedAt?: string;
  modificationReason?: string;
  originalSystemTime?: string;
  modifiedCheckInAt?: string;
  modifiedCheckOutAt?: string;
  originalCheckInTime?: string;
  originalCheckOutTime?: string;

  // time entries

  timeEntries: Array<{
    checkIn: string;
    checkOut?: string | null;
    isActive?: boolean;
  }>;
  isAdditionalTimeActive?: boolean;
}

interface MonthlyAttendanceViewProps {
  attendanceData: AttendanceRecord[];
  month: number;
  year: number;
}

interface DayAttendance {
  date: string;
  status: "P" | "A" | "L" | "WE" | "-" | "n/a";
  // checkIn: string | null;
  // checkOut: string | null;

  actualCheckIn: string | null; // Change from checkIn
  actualCheckOut: string | null; // Change from checkOut
  // workLocation?: string;
  attendanceType?: AttendanceType;
  leaveInfo?: LeaveInfo;
  lastModifiedAt?: string;
  modificationReason?: string;
  originalSystemTime?: string;
  modifiedCheckInAt?: string;
  modifiedCheckOutAt?: string;
  originalCheckInTime?: string;
  originalCheckOutTime?: string;

  // time entries

  timeEntries?: Array<{
    checkIn: string;
    checkOut?: string | null;
  }> | null;
  isAdditionalTimeActive?: boolean;
}

interface HolidayInfo {
  date: string;
  name: string;
  type: string;
}

interface EmployeeMonthlyRecord {
  employee: Employee;
  days: { [key: number]: DayAttendance };
  totals: {
    present: number;
    absent: number;
    late: number;
    weekoffs: number;
    leaves: number;
  };
}
const calculateTotalHours = (dayData: DayAttendance): number => {
  let total = 0;

  // Calculate regular hours
  if (dayData.actualCheckIn && dayData.actualCheckOut) {
    total += moment(dayData.actualCheckOut).diff(
      moment(dayData.actualCheckIn),
      "hours",
      true
    );
  }

  // Calculate additional hours from time entries
  if (dayData.timeEntries && Array.isArray(dayData.timeEntries)) {
    dayData.timeEntries.forEach((entry) => {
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
// Color configuration

const COLOR_PAIRS = [
  { bg: "bg-red-100", text: "text-red-800", border: "border-red-200" },
  { bg: "bg-rose-100", text: "text-rose-800", border: "border-rose-200" },
  { bg: "bg-pink-100", text: "text-pink-800", border: "border-pink-200" },
  { bg: "bg-red-50", text: "text-red-700", border: "border-red-100" },
  { bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-100" },
];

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
      // For all other leave types, use the red color pairs
      const hash = Array.from(shortLeaveType).reduce(
        (acc, char) => char.charCodeAt(0) + ((acc << 5) - acc),
        0
      );
      const index = Math.abs(hash) % COLOR_PAIRS.length;
      const colors = COLOR_PAIRS[index];
      return `${colors.bg} ${colors.text} ${colors.border}`;
  }
};

const MonthlyAttendanceView: React.FC<MonthlyAttendanceViewProps> = ({
  attendanceData,
  month,
  year,
}) => {
  const [leaveData, setLeaveData] = useState<{ [key: string]: LeaveInfo[] }>(
    {}
  );

  const [holidays, setHolidays] = useState<{ [key: string]: HolidayInfo }>({});

  const daysInMonth = useMemo(() => {
    return moment(`${year}-${month}`, "YYYY-M").daysInMonth();
  }, [month, year]);

  const days = useMemo(
    () => Array.from({ length: daysInMonth }, (_, i) => i + 1),
    [daysInMonth]
  );

  // Fetch leave data for employees
  useEffect(() => {
    const fetchLeavesForEmployees = async () => {
      try {
        const employeeIds = [
          ...new Set(attendanceData.map((record) => record.empId)),
        ];
        const leavePromises = employeeIds.map((empId) =>
          api.get(`/employee-leaves/employee/${empId}`).then((response) => ({
            empId,
            leaves: response.data,
          }))
        );

        const results = await Promise.all(leavePromises);
        const leavesMap = results.reduce((acc, { empId, leaves }) => {
          acc[empId] = leaves;
          return acc;
        }, {} as { [key: string]: LeaveInfo[] });

        setLeaveData(leavesMap);
      } catch (error) {
        console.error("Error fetching leave data:", error);
      }
    };

    if (attendanceData.length > 0) {
      fetchLeavesForEmployees();
    }
  }, [attendanceData]);
  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        const response = await api.get(`/holidays/year/${year}`);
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
  }, [year]);

  const findLeaveForDate = (empId: string, date: moment.Moment) => {
    const employeeLeaves = leaveData[empId] || [];
    return employeeLeaves.find((leave) => {
      const leaveStart = moment(leave.date);
      const leaveEnd = moment(leave.endDate || leave.date);
      return date.isBetween(leaveStart, leaveEnd, "day", "[]");
    });
  };

  // Process attendance data
  const monthlyData = useMemo(() => {
    const employeeMap = new Map<string, EmployeeMonthlyRecord>();
    const today = moment();
    const uniqueEmployees = new Set(
      attendanceData.map((record) => record.empId)
    );
    // Initialize data for all employees
    attendanceData.forEach((record) => {
      if (!employeeMap.has(record.empId) && record.employee) {
        employeeMap.set(record.empId, {
          employee: record.employee,
          days: {},
          totals: {
            present: 0,
            absent: 0,
            late: 0,
            weekoffs: 0,
            leaves: 0,
          },
        });
      }
    });

    // Process each day for each employee
    employeeMap.forEach((employeeRecord, empId) => {
      days.forEach((day) => {
        const currentDate = moment(`${year}-${month}-${day}`);
        const date = currentDate.format("YYYY-MM-DD");
        const dayRecord = attendanceData.find(
          (record) =>
            record.empId === empId &&
            moment(record.date).format("YYYY-MM-DD") === date
        );
        let timeEntries = [];
        if (dayRecord?.timeEntries) {
          // Try to parse if it's a string
          const entries =
            typeof dayRecord.timeEntries === "string"
              ? JSON.parse(dayRecord.timeEntries)
              : dayRecord.timeEntries;

          if (Array.isArray(entries)) {
            timeEntries = entries.map((entry) => ({
              ...entry,
              isActive: !entry.checkOut,
            }));
          }
        }

        const leaveInfo = findLeaveForDate(empId, currentDate);
        const isFutureDate = currentDate.isAfter(today, "day");
        const isSunday = currentDate.day() === 0;

        // Inside monthlyData useMemo, modify the status determination part:
        let status: DayAttendance["status"];
        if (isFutureDate) {
          status = "-";
        } else if (leaveInfo) {
          // Always treat as leave regardless of attendance
          status = "L";
          employeeRecord.totals.leaves++;
        } else if (isSunday) {
          status = "WE";
          employeeRecord.totals.weekoffs++;
        } else if (dayRecord && !isFutureDate) {
          if (dayRecord.actualCheckIn) {
            const checkInTime = moment(dayRecord.actualCheckIn);
            const cutoffTime = moment(date).set({ hour: 9, minute: 45 });
            if (checkInTime.isAfter(cutoffTime)) {
              status = "L";
              employeeRecord.totals.late++;
            } else {
              status = "P";
              employeeRecord.totals.present++;
            }
          } else {
            status = "n/a";
            employeeRecord.totals.absent++;
          }
        } else {
          status = "n/a";
        }
        employeeRecord.days[day] = {
          date,
          status,
          // checkIn: dayRecord?.actualCheckIn || null,
          // checkOut: dayRecord?.actualCheckOut || null,
          actualCheckIn: dayRecord?.actualCheckIn || null, // Changed from checkIn
          actualCheckOut: dayRecord?.actualCheckOut || null, // Changed from checkOut
          attendanceType: dayRecord?.AttendanceType || undefined,
          leaveInfo: leaveInfo || undefined,
          lastModifiedAt: dayRecord?.lastModifiedAt || undefined,
          modificationReason: dayRecord?.modificationReason || undefined,
          originalSystemTime: dayRecord?.originalSystemTime || undefined,
          modifiedCheckInAt: dayRecord?.modifiedCheckInAt || undefined, // Add this
          modifiedCheckOutAt: dayRecord?.modifiedCheckOutAt || undefined, // Add this
          originalCheckInTime: dayRecord?.originalCheckInTime || undefined, // Add this
          originalCheckOutTime: dayRecord?.originalCheckOutTime || undefined, // Add this

          // time entreis
          // timeEntries: dayRecord?.timeEntries || [],

          timeEntries: (() => {
            try {
              if (!dayRecord?.timeEntries) return [];
              const entries =
                typeof dayRecord.timeEntries === "string"
                  ? JSON.parse(dayRecord.timeEntries)
                  : dayRecord.timeEntries;
              return Array.isArray(entries) ? entries : [];
            } catch (error) {
              console.error("Error parsing time entries:", error);
              return [];
            }
          })(),
          isAdditionalTimeActive: dayRecord?.isAdditionalTimeActive || false,
        };
      });
    });

    return Array.from(employeeMap.values());
  }, [attendanceData, days, month, year, leaveData]);

  const getStatusColor = (dayData: DayAttendance) => {
    const date = dayData.date;
    const isHoliday = !!holidays[date];
    const isSunday = moment(date).day() === 0;

    //time entry

    // Only show modification indicator if there's a reason and lastModifiedAt
    const hasModification = !!(
      dayData.lastModifiedAt && dayData.modificationReason
    );

    let baseColor = "";

    const hasActiveTimeEntry =
      dayData.timeEntries?.some((entry) => !entry.checkOut) || false;
    if (hasActiveTimeEntry) {
      return `${baseColor} ring-2 ring-green-400 animate-pulse`;
    }
    // Handle attendance type first
    if (dayData.attendanceType) {
      baseColor = generateLeaveTypeColor(dayData.attendanceType.shortLeaveType);
      if (isHoliday || isSunday) {
        return `${baseColor} ring-2 ring-purple-400`;
      }
      if (hasModification) {
        return `${baseColor} ring-2 ring-orange-400`;
      }
      return baseColor;
    }

    // Handle holiday
    if (isHoliday) {
      baseColor = "bg-purple-100 text-purple-800 border border-purple-200";
      return hasModification
        ? `${baseColor} ring-2 ring-orange-400`
        : baseColor;
    }

    // Handle empty states
    if (
      dayData.status === "-" &&
      !dayData.leaveInfo &&
      !dayData.attendanceType
    ) {
      return "bg-transparent";
    }
    if (dayData.status === "n/a") {
      return "bg-transparent";
    }

    // Handle leaves
    if (dayData.leaveInfo) {
      baseColor = generateLeaveTypeColor(dayData.leaveInfo.leaveType);
      return hasModification
        ? `${baseColor} ring-2 ring-orange-400`
        : baseColor;
    }

    // Handle regular statuses
    switch (dayData.status) {
      case "P":
        baseColor = "bg-green-100 text-green-800 border border-green-200";
        break;
      case "A":
        baseColor = "bg-red-100 text-red-800 border border-red-200";
        break;
      case "L":
        baseColor = "bg-yellow-100 text-yellow-800 border border-yellow-200";
        break;
      case "WE":
        baseColor = "bg-gray-100 text-gray-600 border border-gray-200";
        break;
      default:
        baseColor = "bg-gray-50 text-gray-400 border border-gray-100";
    }

    return hasModification ? `${baseColor} ring-2 ring-orange-400` : baseColor;
  };

  const getDisplayText = (dayData: DayAttendance): string => {
    let text = "";

    //time entry
    const hasActiveTimeEntry = dayData.timeEntries?.some(
      (entry) => !entry.checkOut
    );
    if (hasActiveTimeEntry) {
      text += "🔄"; // Or any other indicator you prefer
    }
    // Handle attendance type
    if (dayData.attendanceType) {
      text = dayData.attendanceType.shortLeaveType.substring(0, 2);
    }
    // Handle holiday
    else if (holidays[dayData.date]) {
      const holiday = holidays[dayData.date];
      text =
        holiday.type === "PUBLIC"
          ? "PH"
          : holiday.type === "RESTRICTED"
          ? "RH"
          : holiday.type === "COMPANY"
          ? "CH"
          : "H";
    }
    // Handle empty states
    else if (
      dayData.status === "-" &&
      !dayData.leaveInfo &&
      !dayData.attendanceType
    ) {
      text = "";
    } else if (dayData.status === "n/a") {
      text = "n/a";
    }
    // Handle leave
    else if (dayData.leaveInfo) {
      text = dayData.leaveInfo.leaveType.substring(0, 2);
    }
    // Handle regular status
    else {
      text = dayData.status;
    }

    // Add modification indicator
    if (dayData.lastModifiedAt && dayData.modificationReason) {
      text += "*";
    }

    return text;
  };

  const getStatusTooltip = (dayData: DayAttendance) => {
    if (!dayData) return "";

    const date = moment(dayData.date).format("DD MMM YYYY");
    let tooltip = `${date}`;
    let totalHours = 0;
    let regularHours = 0;
    let additionalHours = 0;

    // Regular Check-in/Check-out
    if (dayData.actualCheckIn && dayData.actualCheckOut) {
      const regularDuration = moment.duration(
        moment(dayData.actualCheckOut).diff(moment(dayData.actualCheckIn))
      );
      regularHours = regularDuration.asHours();
      totalHours += regularHours;

      tooltip += `\nCheck In: ${moment(dayData.actualCheckIn).format(
        "HH:mm"
      )} - ${moment(dayData.actualCheckOut).format(
        "HH:mm"
      )} (${regularHours.toFixed(2)}h)`;
    }

    // Additional Time Entries
    const timeEntries = Array.isArray(dayData.timeEntries)
      ? dayData.timeEntries
      : [];

    if (timeEntries.length > 0) {
      tooltip += "\n\nAdditional Time Entries:";
      timeEntries.forEach((entry, index) => {
        const checkIn = moment(entry.checkIn);
        const checkOut = entry.checkOut ? moment(entry.checkOut) : null;

        tooltip += `\n${index + 1}. Check In: ${checkIn.format("HH:mm")}`;

        if (checkOut) {
          const duration = moment.duration(checkOut.diff(checkIn));
          const entryHours = duration.asHours();
          additionalHours += entryHours;
          totalHours += entryHours;

          tooltip += ` - Check Out: ${checkOut.format(
            "HH:mm"
          )} (${entryHours.toFixed(2)}h)`;
        } else {
          tooltip += " - Ongoing";
        }
      });
    }

    // Add total and additional hours to tooltip
    if (totalHours > 0) {
      tooltip += `\n\nTotal Hours: ${totalHours.toFixed(2)}h`;
      if (regularHours > 0) {
        tooltip += `\nRegular Hours: ${regularHours.toFixed(2)}h`;
      }
      if (additionalHours > 0) {
        tooltip += `\nAdditional Hours: ${additionalHours.toFixed(2)}h`;
      }
    }

    // Add holiday info
    const holiday = holidays[dayData.date];
    const isSunday = moment(dayData.date).day() === 0;
    if (holiday) {
      tooltip += `\nNote: ${holiday.type} Holiday - ${holiday.name}`;
    } else if (isSunday) {
      tooltip += "\nNote: Sunday";
    }

    // Add leave info
    if (dayData.leaveInfo) {
      tooltip += `\n\nLeave Details:\nType: ${dayData.leaveInfo.leaveType}\nStatus: ${dayData.leaveInfo.status}\nDuration: ${dayData.leaveInfo.numberOfDays} day(s)`;
    }

    // Add modification info with specific details
    const modifications = [];

    // Check for check-in modification
    if (
      dayData.modifiedCheckInAt &&
      moment(dayData.modifiedCheckInAt).isValid()
    ) {
      modifications.push(
        `Check In Modified On: ${moment(dayData.modifiedCheckInAt).format(
          "DD MMM HH:mm"
        )}`
      );
    }

    // Check for check-out modification
    if (
      dayData.modifiedCheckOutAt &&
      moment(dayData.modifiedCheckOutAt).isValid()
    ) {
      modifications.push(
        `Check Out Modified On: ${moment(dayData.modifiedCheckOutAt).format(
          "DD MMM HH:mm"
        )}`
      );
    }

    // If there are modifications, add them to the tooltip
    if (modifications.length > 0) {
      tooltip += "\n\n⚠️ Modified Attendance";
      modifications.forEach((mod) => {
        tooltip += `\n${mod}`;
      });
      tooltip += `\nReason: ${dayData.modificationReason || "N/A"}`;

      // Add original times if available
      if (
        dayData.originalCheckInTime &&
        moment(dayData.originalCheckInTime).isValid()
      ) {
        tooltip += `\nOriginal Check In: ${moment(
          dayData.originalCheckInTime
        ).format("HH:mm")}`;
      }
      if (
        dayData.originalCheckOutTime &&
        moment(dayData.originalCheckOutTime).isValid()
      ) {
        tooltip += `\nOriginal Check Out: ${moment(
          dayData.originalCheckOutTime
        ).format("HH:mm")}`;
      }
    }

    // Handle specific cases if no check-in exists
    if (!dayData.actualCheckIn) {
      if (holiday) {
        tooltip = `${date}\nHoliday: ${holiday.type}\n${holiday.name}`;
      } else if (dayData.leaveInfo) {
        tooltip = `${date}\nLeave Type: ${dayData.leaveInfo.leaveType}\nStatus: ${dayData.leaveInfo.status}\nDuration: ${dayData.leaveInfo.numberOfDays} day(s)`;
      } else if (dayData.attendanceType) {
        tooltip = `${date}\nType: ${dayData.attendanceType.natureType}`;
      } else {
        switch (dayData.status) {
          case "WE":
            tooltip = `${date} - Weekly Off`;
            break;
          case "-":
            tooltip = `${date} - Upcoming`;
            break;
          case "A":
            tooltip = `${date} - Absent`;
            break;
          default:
            tooltip = date;
        }
      }
    }

    return tooltip;
  };
  //3

  const getHeaderClass = (day: number) => {
    const date = moment(`${year}-${month}-${day}`).day();
    return date === 0 ? "text-red-500" : "text-gray-500";
  };

  const generateDynamicLegend = () => {
    // Base statuses with default styling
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

    // Collect unique leave and attendance types from monthlyData
    const uniqueTypes = new Set<string>();
    monthlyData.forEach((record) => {
      Object.values(record.days).forEach((day) => {
        if (day.leaveInfo) {
          uniqueTypes.add(day.leaveInfo.leaveType);
        }
        if (day.attendanceType) {
          uniqueTypes.add(day.attendanceType.shortLeaveType);
        }
      });
    });

    // Generate dynamic type legends
    const dynamicTypes = Array.from(uniqueTypes).map((type) => ({
      key: type.substring(0, 2).toUpperCase(), // Use first two characters as key
      text: type,
      color: generateLeaveTypeColor(type),
    }));

    // Combine base statuses with dynamic types
    return [...baseStatuses, ...dynamicTypes];
  };

  return (
    <div className="h-full w-full flex flex-col">
      {/* Legend - Responsive */}
      <div className="px-2 py-2 mb-4 overflow-x-auto">
        <div className="flex flex-wrap gap-4">
          <span className="text-xs md:text-sm font-medium">Legend:</span>
          <div className="flex flex-wrap items-center gap-2 md:gap-4">
            {generateDynamicLegend().map((item) => (
              <span key={item.key} className="flex items-center gap-1">
                <span
                  className={`w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center text-xs md:text-sm ${item.color}`}
                >
                  {item.key}
                </span>
                <span className="text-xs md:text-sm">{item.text}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile View - Calendar Cards */}
      <div className="md:hidden space-y-4">
        {monthlyData.map((record, index) => (
          <motion.div
            key={record.employee.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="bg-white rounded-lg border border-gray-200 p-4"
          >
            <div className="mb-4">
              <div className="font-medium text-gray-900">
                {record.employee.firstName} {record.employee.lastName}
              </div>
              <div className="text-sm text-gray-500">
                {record.employee.Department?.name}
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {/* Day headers */}
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div
                  key={day}
                  className="text-center text-xs text-gray-500 py-1"
                >
                  {day}
                </div>
              ))}

              {/* Empty cells for proper calendar alignment */}
              {Array.from({ length: moment(`${year}-${month}-1`).day() }).map(
                (_, i) => (
                  <div key={`empty-start-${i}`} className="aspect-square" />
                )
              )}

              {/* Calendar days */}
              {days.map((day) => {
                const dayData = record.days[day];
                const dateStr = moment(`${year}-${month}-${day}`).format(
                  "YYYY-MM-DD"
                );
                const holiday = holidays[dateStr];

                return (
                  <div key={day} className="aspect-square relative">
                    <div
                      className={`w-full h-full flex flex-col items-center justify-center rounded-lg text-xs
                      ${getStatusColor(dayData)} cursor-help`}
                      title={getStatusTooltip(dayData)}
                    >
                      <span className="font-medium">{day}</span>
                      <span>{getDisplayText(dayData)}</span>
                      {holiday && (
                        <div className="absolute -top-1 -right-1 w-2 h-2 bg-purple-500 rounded-full" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Totals */}
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>Present:</span>
                <span className="font-medium text-green-600">
                  {record.totals.present}
                </span>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>Late:</span>
                <span className="font-medium text-yellow-600">
                  {record.totals.late}
                </span>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>Absent:</span>
                <span className="font-medium text-red-600">
                  {record.totals.absent}
                </span>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>Leave:</span>
                <span className="font-medium text-purple-600">
                  {record.totals.leaves}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Desktop View - Table */}
      <div className="hidden md:block flex-1 border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-auto max-h-[calc(100vh-250px)]">
          <table className="w-full border-collapse min-w-max">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="sticky left-0 z-20 bg-gray-50 px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[150px] border-r border-gray-200">
                  Employee
                </th>
                {days.map((day) => (
                  <th
                    key={day}
                    className={`px-2 py-3 text-center text-xs font-medium uppercase tracking-wider w-[40px] border-r border-gray-200 ${getHeaderClass(
                      day
                    )}`}
                  >
                    <div className="flex flex-col">
                      <span>{day}</span>
                      <span className="text-[10px]">
                        {moment(`${year}-${month}-${day}`).format("ddd")}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {monthlyData.map((record, index) => (
                <motion.tr
                  key={record.employee.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="hover:bg-gray-50"
                >
                  <td className="sticky left-0 z-10 bg-white px-4 py-3 whitespace-nowrap border-r border-gray-200 min-w-[180px]">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-900">
                        {record.employee.firstName} {record.employee.lastName}
                      </span>
                      <span className="text-xs text-gray-500">
                        {record.employee.Department?.name}
                      </span>
                    </div>
                  </td>
                  {days.map((day) => {
                    const dayData = record.days[day];
                    return (
                      <td
                        key={day}
                        className="w-[30px] px-1 py-3 border-r border-gray-200"
                      >
                        <div className="relative">
                          <div
                            className={`text-center text-xs font-medium rounded-full w-8 h-8 flex items-center justify-center mx-auto cursor-help
                            ${getStatusColor(dayData)}`}
                            title={getStatusTooltip(dayData)}
                          >
                            {getDisplayText(dayData)}
                          </div>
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
    </div>
  );
};

export default MonthlyAttendanceView;
