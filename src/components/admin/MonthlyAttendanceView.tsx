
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
}

interface MonthlyAttendanceViewProps {
  attendanceData: AttendanceRecord[];
  month: number;
  year: number;
}

interface DayAttendance {
  date: string;
  status: "P" | "A" | "L" | "WE" | "-" | "n/a";
  checkIn: string | null;
  checkOut: string | null;
  // workLocation?: string;
  attendanceType?: AttendanceType;
  leaveInfo?: LeaveInfo;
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

        const leaveInfo = findLeaveForDate(empId, currentDate);
        const isFutureDate = currentDate.isAfter(today, "day");
        const isSunday = currentDate.day() === 0;
        //     let status: DayAttendance["status"];
        //     if (isFutureDate) {
        //       status = "-";
        //     } // Handle leave days
        //     else if (leaveInfo) {
        //       status = "A";
        //       employeeRecord.totals.leaves++;
        //     }
        //     // Handle other attendance types
        //     else if (isSunday) {
        //       status = "WE";
        //       employeeRecord.totals.weekoffs++;
        //     } else if (dayRecord && !isFutureDate) {
        //       if (dayRecord.actualCheckIn) {
        //         const checkInTime = moment(dayRecord.actualCheckIn);
        //         const cutoffTime = moment(date).set({ hour: 9, minute: 45 });

        //         if (checkInTime.isAfter(cutoffTime)) {
        //           status = "L";
        //           employeeRecord.totals.late++;
        //         } else {
        //           status = "P";
        //           employeeRecord.totals.present++;
        //         }
        //       } else if (!isFutureDate) {
        //         if (dayRecord.AttendanceType?.shortLeaveType === "ABS") {
        //           status = "A";
        //           employeeRecord.totals.leaves++;
        //         } else {
        //           status = "A";
        //           employeeRecord.totals.absent++;
        //         }
        //       }
        //     } else if (!isSunday && !isFutureDate) {
        //       if (!dayRecord && !leaveInfo) {
        //         status = "-"; // Empty cell
        //         // Don't increment any totals for empty cells
        //       } else {
        //         status = "A";
        //         employeeRecord.totals.absent++;
        //       }
        //     } else {
        //       status = "n/a"; // No attendance record found for past dates
        //     }

        //     employeeRecord.days[day] = {
        //       date,
        //       status,
        //       checkIn: dayRecord?.actualCheckIn || null,
        //       checkOut: dayRecord?.actualCheckOut || null,
        //       // workLocation: dayRecord?.workLocation || null,
        //       attendanceType: dayRecord?.AttendanceType || undefined,
        //       leaveInfo: leaveInfo || undefined,
        //     };

        let status: DayAttendance["status"];
        if (isFutureDate) {
          status = "-";
        } else if (leaveInfo) {
          status = "A";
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
        } else if (!dayRecord && !isFutureDate) {
          status = "n/a"; // Past date with no attendance record
        } else {
          status = "n/a";
        }
        employeeRecord.days[day] = {
          date,
          status,
          checkIn: dayRecord?.actualCheckIn || null,
          checkOut: dayRecord?.actualCheckOut || null,
          attendanceType: dayRecord?.AttendanceType || undefined,
          leaveInfo: leaveInfo || undefined,
        };
      });
    });

    return Array.from(employeeMap.values());
  }, [attendanceData, days, month, year, leaveData]);

  const getStatusColor = (dayData: DayAttendance) => {
    const date = dayData.date;
    const isHoliday = !!holidays[date];
    const isSunday = moment(date).day() === 0;

    const holidayInfo = holidays[date];
    if (dayData.attendanceType) {
      const baseColor = generateLeaveTypeColor(
        dayData.attendanceType.shortLeaveType
      );
      return isHoliday || isSunday
        ? `${baseColor} ring-2 ring-purple-400`
        : baseColor;
    }
    if (isHoliday && holidayInfo) {
      return "bg-purple-100 text-purple-800 border border-purple-200";
    }
    // if (dayData.status === "H") {
    //   return "bg-purple-100 text-purple-800 border border-purple-200";
    // }
    // if (dayData.attendanceType?.shortLeaveType === "PR") {
    //   return "bg-green-100 text-green-800 border border-green-200";
    // }
    if (
      dayData.status === "-" &&
      !dayData.leaveInfo &&
      !dayData.attendanceType
    ) {
      return "bg-transparent"; // Empty cell with no border or background
    }
    if (dayData.status === "n/a") {
      return "bg-transparent"; // For N/A status
    }
    if (dayData.attendanceType?.shortLeaveType === "PRE") {
      return "bg-green-100 text-green-800 border border-green-200";
    }
    if (dayData.leaveInfo || dayData.attendanceType) {
      return generateLeaveTypeColor(
        dayData.leaveInfo?.leaveType ||
          dayData.attendanceType?.shortLeaveType ||
          dayData.status
      );
    }

    switch (dayData.status) {
      case "P":
        return "bg-green-100 text-green-800 border border-green-200";
      case "A":
        return "bg-red-100 text-red-800 border border-red-200";
      case "L":
        return "bg-yellow-100 text-yellow-800 border border-yellow-200";
      case "WE":
        return "bg-gray-100 text-gray-600 border border-gray-200";
      default:
        return "bg-gray-50 text-gray-400 border border-gray-100";
    }
  };

  const getDisplayText = (dayData: DayAttendance): string => {
    if (dayData.attendanceType) {
      return dayData.attendanceType.shortLeaveType.substring(0, 2);
    }
    const date = dayData.date;
    const holiday = holidays[date];

    if (holiday) {
      return holiday.type === "PUBLIC"
        ? "PH"
        : holiday.type === "RESTRICTED"
        ? "RH"
        : holiday.type === "COMPANY"
        ? "CH"
        : "H";
    }
    if (
      dayData.status === "-" &&
      !dayData.leaveInfo &&
      !dayData.attendanceType
    ) {
      return ""; // Return empty string for empty cells
    }
    if (dayData.status === "n/a") {
      return "n/a";
    }
    if (dayData.leaveInfo) {
      return dayData.leaveInfo.leaveType.substring(0, 2);
    }

    if (dayData.attendanceType) {
      return dayData.attendanceType.shortLeaveType.substring(0, 2);
    }

    return dayData.status;
  };

  const getStatusTooltip = (dayData: DayAttendance) => {
    const date = moment(dayData.date).format("DD MMM YYYY");
    const holiday = holidays[dayData.date];
    const isSunday = moment(dayData.date).day() === 0;
    if (dayData.checkIn) {
      const holidayInfo = holiday
        ? `\nNote: ${holiday.type} Holiday - ${holiday.name}`
        : isSunday
        ? "\nNote: Sunday"
        : "";
      return `${date}
Check In: ${moment(dayData.checkIn).format("HH:mm")}
Check Out: ${
        dayData.checkOut ? moment(dayData.checkOut).format("HH:mm") : "N/A"
      }${holidayInfo}`;
    }

    if (holiday) {
      return `${date} - Holiday\nType: ${holiday.type}\n${holiday.name}`;
    }
    if (dayData.leaveInfo) {
      return `${date}
Leave Type: ${dayData.leaveInfo.leaveType}
Status: ${dayData.leaveInfo.leaveStatus}
Duration: ${dayData.leaveInfo.numberOfDays} day(s)${
        dayData.leaveInfo.expectedActions
          ? `\nNote: ${dayData.leaveInfo.expectedActions}`
          : ""
      }`;
    }

    if (dayData.attendanceType) {
      return `${date}
Type: ${dayData.attendanceType.natureType}
Check In: ${dayData.checkIn ? moment(dayData.checkIn).format("HH:mm") : "N/A"}
Check Out: ${
        dayData.checkOut ? moment(dayData.checkOut).format("HH:mm") : "N/A"
      }`;
    }

    switch (dayData.status) {
      case "P":
      case "L":
        return `${date}

Check In: ${dayData.checkIn ? moment(dayData.checkIn).format("HH:mm") : "N/A"}
Check Out: ${
          dayData.checkOut ? moment(dayData.checkOut).format("HH:mm") : "N/A"
        }`;
      case "WE":
        return `${date} - Weekly Off`;
      case "-":
        return `${date} - Upcoming`;
      case "A":
        return `${date} - Absent`;
      default:
        return date;
    }
  };

  /*************  ✨ Codeium Command ⭐  *************/
  /**
   * Returns the class for the header cell of the given day.
   * Sunday headers are red, while other days are gray.
   * @param {number} day The day of the month (1-31)
   * @returns {string} The class for the header cell
   */
  /******  46c84b97-d410-438e-a34a-a889d549a99a  *******/ const getHeaderClass =
    (day: number) => {
      const date = moment(`${year}-${month}-${day}`).day();
      return date === 0 ? "text-red-500" : "text-gray-500";
    };

  const generateDynamicLegend = () => {
    // Base statuses with default styling
    const baseStatuses = [
      // {
      //   key: "P",
      //   text: "Present",
      //   color: "bg-green-100 text-green-800 border-green-200",
      // },
      // {
      //   key: "L",
      //   text: "Late",
      //   color: "bg-yellow-100 text-yellow-800 border-yellow-200",
      // },
      // {
      //   key: "A",
      //   text: "Absent",
      //   color: "bg-red-100 text-red-800 border-red-200",
      // },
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
      {/* Legend */}
      {/* <div className="flex items-center gap-4 px-2 py-2 mb-4">
        <span className="text-sm font-medium">Legend:</span>
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1">
            <span className="w-6 h-6 rounded-full flex items-center justify-center bg-green-100 text-green-800 border border-green-200">
              P
            </span>
            <span>Present</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-6 h-6 rounded-full flex items-center justify-center bg-yellow-100 text-yellow-800 border border-yellow-200">
              L
            </span>
            <span>Late</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-6 h-6 rounded-full flex items-center justify-center bg-red-100 text-red-800 border border-red-200">
              A
            </span>
            <span>Absent</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-6 h-6 rounded-full flex items-center justify-center bg-gray-100 text-gray-600 border border-gray-200">
              WO
            </span>
            <span>Weekly Off</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-6 h-6 rounded-full flex items-center justify-center bg-gray-50 text-gray-400 border border-gray-100">
              -
            </span>
            <span>Upcoming</span>
          </span>
        </div> */}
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
              <span>{item.text}</span>
            </span>
          ))}
        </div>

        {/* Leave Types */}
        {/* <div className="flex items-center gap-4 ml-6">
          <span className="text-sm font-medium">Leave Types:</span>
          <span className="flex items-center gap-1">
            <span className="w-6 h-6 rounded-full flex items-center justify-center bg-blue-100 text-blue-800 border border-blue-200">
              WH
            </span>
            <span>Work from Home</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-6 h-6 rounded-full flex items-center justify-center bg-orange-100 text-orange-800 border border-orange-200">
              HL
            </span>
            <span>Half Day</span>
          </span>
        </div> */}
      </div>

      {/* Table */}
      <div className="flex-1 border border-gray-200 rounded-lg overflow-hidden">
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
                {/* <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[70px] bg-gray-50 border-r border-gray-200">
                  Present
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[70px] bg-gray-50 border-r border-gray-200">
                  Late
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[70px] bg-gray-50 border-r border-gray-200">
                  Absent
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[70px] bg-gray-50 border-r border-gray-200">
                  Leave
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[70px] bg-gray-50">
                  Sunday
                </th> */}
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
                            {(dayData.status === "P" ||
                              dayData.status === "L") &&
                              dayData.workLocation && (
                                <div
                                  className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${
                                    dayData.workLocation.toLowerCase() ===
                                    "office"
                                      ? "bg-emerald-400"
                                      : "bg-indigo-400"
                                  }`}
                                  title={dayData.workLocation}
                                />
                              )}
                          </div>
                        </div>
                      </td>
                    );
                  })}
                  {/* <td className="w-[70px] px-2 py-3 text-center font-medium text-green-600 bg-gray-50 border-r border-gray-200">
                    {record.totals.present}
                  </td>
                  <td className="w-[70px] px-2 py-3 text-center font-medium text-yellow-600 bg-gray-50 border-r border-gray-200">
                    {record.totals.late}
                  </td>
                  <td className="w-[70px] px-2 py-3 text-center font-medium text-red-600 bg-gray-50 border-r border-gray-200">
                    {record.totals.absent}
                  </td>
                  <td className="w-[70px] px-2 py-3 text-center font-medium text-purple-600 bg-gray-50 border-r border-gray-200">
                    {record.totals.leaves}
                  </td>
                  <td className="w-[70px] px-2 py-3 text-center font-medium text-gray-600 bg-gray-50">
                    {record.totals.weekoffs}
                  </td> */}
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
