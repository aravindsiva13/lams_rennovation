import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Search,
  AlertCircle,
  Sun,
  Moon,
  Clock,
  List,
  LayoutGrid,
  RefreshCcwDot,
  Shield,
  Filter,
  FileText,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
} from "lucide-react";
import api from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";
import moment from "moment";

const generateAttendanceColor = (recordType) => {
  const isLeaveType =
    ["Annual", "Casual", "Sick", "LVE"].includes(recordType) ||
    String(recordType).toLowerCase().includes("leave");

  if (recordType === "PRE" || recordType === "WFH") {
    return "bg-green-50 text-green-700 border border-green-200 shadow-sm";
  } else if (recordType === "PUBLIC") {
    return "bg-purple-50 text-purple-700 border border-purple-200 shadow-sm";
  } else if (isLeaveType) {
    return "bg-red-50 text-red-700 border border-red-200 shadow-sm";
  }
  return "bg-gray-50 text-gray-600 border border-gray-200 shadow-sm";
};

const calculateTotalHours = (record) => {
  let total = 0;

  // Regular hours
  if (record.actualCheckIn && record.actualCheckOut) {
    total += moment(record.actualCheckOut).diff(
      moment(record.actualCheckIn),
      "hours",
      true
    );
  }

  // Additional hours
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

  return total.toFixed(2);
};

const AttendanceRecord = () => {
  const [attendances, setAttendances] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(
    moment().format("YYYY-MM")
  );
  const [searchDate, setSearchDate] = useState("");
  const [viewMode, setViewMode] = useState("table");
  const [selectedLeaveView, setSelectedLeaveView] = useState("current");
  const [filterOptions, setFilterOptions] = useState({
    attendanceTypes: [],
    leaveTypes: [],
    showRegularized: false,
  });
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [holidays, setHolidays] = useState([]);
  const { user } = useAuth();

  const fetchRecords = useCallback(async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const startDate = moment(selectedMonth)
        .startOf("month")
        .format("YYYY-MM-DD");
      const endDate = moment(selectedMonth).endOf("month").format("YYYY-MM-DD");

      // Update API endpoint to match backend route
      const attendanceResponse = await api.get(
        `/employee-attendances/employee/${user.id}`,
        {
          params: { startDate, endDate },
        }
      );

      setAttendances(attendanceResponse.data.data || []);
      setLeaves(attendanceResponse.data.leaves || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching records:", err);
      setError("Failed to load attendance data.");
    } finally {
      setLoading(false);
    }
  }, [user?.id, selectedMonth]);

  useEffect(() => {
    if (user?.id) {
      fetchRecords();
    }
  }, [user?.id, selectedMonth]);

  const generateCalendarDays = useMemo(() => {
    const startOfMonth = moment(selectedMonth).startOf("month");
    const endOfMonth = moment(selectedMonth).endOf("month");
    const calendarDays = [];

    const startDay = startOfMonth.clone().startOf("week");

    for (let week = 0; week < 6; week++) {
      for (let day = 0; day < 7; day++) {
        const currentDay = startDay.clone().add(week * 7 + day, "days");

        const attendance = attendances.find((a) =>
          moment(a.date).isSame(currentDay, "day")
        );

        const leave = leaves.find((l) =>
          currentDay.isBetween(
            moment(l.date),
            moment(l.endDate || l.date),
            "day",
            "[]"
          )
        );

        calendarDays.push({
          date: currentDay,
          isCurrentMonth: currentDay.isBetween(
            startOfMonth,
            endOfMonth,
            null,
            "[]"
          ),
          attendance: attendance,
          leave: leave,
        });
      }
    }

    return calendarDays;
  }, [attendances, leaves, selectedMonth]);

  const sortedRecords = useMemo(() => {
    const uniqueRecordsMap = new Map();

    holidays.forEach((holiday) => {
      const holidayDate = moment(holiday.date);
      if (holidayDate.format("YYYY-MM") === selectedMonth) {
        const dateKey = holidayDate.format("YYYY-MM-DD");
        uniqueRecordsMap.set(dateKey, {
          date: holiday.date,
          isHoliday: true,
          holidayName: holiday.name,
          holidayType: holiday.type,
          sortDate: holidayDate.startOf("day"),
        });
      }
    });

    [...attendances, ...leaves].forEach((record) => {
      const dateKey = moment(record.date).format("YYYY-MM-DD");

      if (record.leaveType) {
        uniqueRecordsMap.set(dateKey, {
          ...record,
          sortDate: moment(record.date).startOf("day"),
          isLeave: true,
        });
      } else if (!uniqueRecordsMap.has(dateKey)) {
        uniqueRecordsMap.set(dateKey, {
          ...record,
          sortDate: moment(record.date).startOf("day"),
          isLeave: false,
        });
      }
    });

    return Array.from(uniqueRecordsMap.values()).sort((a, b) => {
      return moment(a.date).valueOf() - moment(b.date).valueOf();
    });
  }, [attendances, leaves, holidays, selectedMonth]);

  const renderStatus = (record, isLeave = false) => {
    if (record.isHoliday) {
      return {
        type: record.holidayType || "Holiday",
        description: record.holidayName,
        color:
          "bg-purple-50 text-purple-700 border border-purple-200 shadow-sm",
      };
    }

    if (isLeave || record.leaveType || record.attendanceInfo?.isLeave) {
      const leaveType =
        record.leaveType || record.attendanceInfo?.type || "Leave";
      return {
        type: leaveType,
        description: leaveType,
        color: "bg-red-50 text-red-700 border border-red-200 shadow-sm",
      };
    }

    const attendanceInfo = record.attendanceInfo;
    return {
      type: attendanceInfo?.type || "N/A",
      description: attendanceInfo?.description || "No Information",
      color: "bg-green-50 text-green-700 border border-green-200 shadow-sm",
    };
  };

  const renderTableHeader = () => (
    <div className="p-4 border-b border-gray-200 bg-white rounded-t-xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            Attendance Log
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {attendances.length + leaves.length} Records •{" "}
            {moment(selectedMonth).format("MMMM YYYY")}
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex space-x-2">
            <button
              onClick={() =>
                setSelectedMonth(
                  moment(selectedMonth).subtract(1, "month").format("YYYY-MM")
                )
              }
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={() =>
                setSelectedMonth(
                  moment(selectedMonth).add(1, "month").format("YYYY-MM")
                )
              }
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const MobileTableView = () => (
    <div className="space-y-3">
      {sortedRecords.map((record, index) => {
        const isLeave = record.isLeave;
        const status = renderStatus(record, isLeave);
        return (
          <motion.div
            key={record.id || index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: index * 0.05 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
          >
            <div className="p-4 border-b border-gray-100">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {moment(record.date).format("ddd, MMM D")}
                  </div>
                  <div className="text-xs text-gray-500">
                    {moment(record.date).format("YYYY")}
                  </div>
                </div>
                <span
                  className={`px-3 py-1 text-xs font-medium rounded-full ${status.color}`}
                >
                  {status.type}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 divide-x divide-gray-100">
              <div className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-amber-50 rounded-lg">
                    <Sun className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Regular Hours</div>
                    <div className="text-sm font-medium">
                      {record.actualCheckIn && record.actualCheckOut
                        ? `${moment
                            .duration(
                              moment(record.actualCheckOut).diff(
                                moment(record.actualCheckIn)
                              )
                            )
                            .asHours()
                            .toFixed(2)}h`
                        : "-"}
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Clock className="w-4 h-4 text-blue-500" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Total Hours</div>
                    <div className="text-sm font-medium">
                      {calculateTotalHours(record)}h
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {record.timeEntries && record.timeEntries.length > 0 && (
              <div className="p-4 border-t border-gray-100">
                <div className="text-xs text-gray-500 mb-2">
                  Additional Time
                </div>
                <div className="space-y-2">
                  {record.timeEntries.map((entry, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center"
                    >
                      <span className="text-sm">
                        {moment(entry.checkIn).format("HH:mm")} -
                        {entry.checkOut
                          ? moment(entry.checkOut).format("HH:mm")
                          : "Active"}
                      </span>
                      {entry.checkIn && entry.checkOut && (
                        <span className="text-xs text-gray-500">
                          {moment
                            .duration(
                              moment(entry.checkOut).diff(moment(entry.checkIn))
                            )
                            .asHours()
                            .toFixed(2)}
                          h
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-11xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Enhanced Header */}
        <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-600 rounded-2xl shadow-xl mb-6 overflow-hidden">
          <div className="relative px-6 py-8 md:px-8 md:py-12">
            <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
            <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center shadow-lg">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-white">
                    Attendance Dashboard
                  </h1>
                  <p className="text-white/80 mt-1">
                    Track and manage your attendance records
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="hidden md:flex items-center bg-white/20 backdrop-blur-xl rounded-xl shadow-lg">
                  <button
                    onClick={() => setViewMode("table")}
                    className={`px-4 py-2.5 rounded-l-xl transition-colors flex items-center gap-2
            ${
              viewMode === "table"
                ? "bg-white/30 text-white"
                : "text-white/70 hover:bg-white/10"
            }`}
                  >
                    <List className="w-4 h-4" />
                    <span className="text-sm">List</span>
                  </button>
                  <button
                    onClick={() => setViewMode("calendar")}
                    className={`px-4 py-2.5 rounded-r-xl transition-colors flex items-center gap-2
            ${
              viewMode === "calendar"
                ? "bg-white/30 text-white"
                : "text-white/70 hover:bg-white/10"
            }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                    <span className="text-sm">Calendar</span>
                  </button>
                </div>

                <div className="flex items-center bg-white/20 backdrop-blur-xl rounded-xl px-4 py-2.5 shadow-lg">
                  <CalendarIcon className="w-4 h-4 text-white/80 mr-3" />
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    max={moment().format("YYYY-MM")}
                    className="bg-transparent border-none text-white placeholder-white/60 focus:ring-0 text-sm w-32"
                  />
                </div>

                <button
                  onClick={fetchRecords}
                  className="px-4 py-2.5 rounded-xl bg-white/20 backdrop-blur-xl hover:bg-white/30 transition-colors flex items-center gap-2 shadow-lg"
                >
                  <RefreshCcwDot className="w-4 h-4 text-white" />
                  <span className="text-sm text-white">Refresh</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center"
            >
              <AlertCircle className="w-5 h-5 text-red-400 mr-3" />
              <p className="text-red-600">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          {renderTableHeader()}

          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 bg-gray-50">
              <div className="relative">
                <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin"></div>
                <Clock className="w-6 h-6 text-indigo-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
              </div>
              <p className="mt-4 text-sm text-gray-500">Loading records...</p>
            </div>
          ) : attendances.length === 0 && leaves.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 bg-gray-50">
              <Clock className="w-12 h-12 text-gray-300 mb-3" />
              <p className="text-gray-500">No records found for this period</p>
            </div>
          ) : (
            <>
              <div className="sm:hidden p-4">
                <MobileTableView />
              </div>

              <div className="hidden sm:block">
                {viewMode === "table" ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Regular Hours
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Additional Time
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Total Hours
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {sortedRecords.map((record, index) => {
                          const status = renderStatus(record, record.isLeave);
                          return (
                            <tr
                              key={record.id || index}
                              className="hover:bg-gray-50/50 transition-colors"
                            >
                              <td className="px-6 py-4">
                                <div className="text-sm text-gray-900 font-medium">
                                  {moment(record.date).format("ddd, MMM D")}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {moment(record.date).format("YYYY")}
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span
                                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${status.color}`}
                                >
                                  {status.type}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                {record.actualCheckIn &&
                                record.actualCheckOut ? (
                                  <div className="text-sm">
                                    {moment(record.actualCheckIn).format(
                                      "HH:mm"
                                    )}{" "}
                                    -{" "}
                                    {moment(record.actualCheckOut).format(
                                      "HH:mm"
                                    )}
                                    <span className="ml-2 text-gray-500">
                                      (
                                      {moment
                                        .duration(
                                          moment(record.actualCheckOut).diff(
                                            moment(record.actualCheckIn)
                                          )
                                        )
                                        .asHours()
                                        .toFixed(2)}
                                      h)
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </td>
                              <td className="px-6 py-4">
                                {record.timeEntries &&
                                record.timeEntries.length > 0 ? (
                                  <div className="space-y-1">
                                    {record.timeEntries.map((entry, idx) => (
                                      <div key={idx} className="text-sm">
                                        {moment(entry.checkIn).format("HH:mm")}{" "}
                                        -
                                        {entry.checkOut
                                          ? moment(entry.checkOut).format(
                                              "HH:mm"
                                            )
                                          : "Active"}
                                        {entry.checkIn && entry.checkOut && (
                                          <span className="ml-2 text-gray-500">
                                            (
                                            {moment
                                              .duration(
                                                moment(entry.checkOut).diff(
                                                  moment(entry.checkIn)
                                                )
                                              )
                                              .asHours()
                                              .toFixed(2)}
                                            h)
                                          </span>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-sm font-medium">
                                  {calculateTotalHours(record)}h
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>{" "}
                  </div>
                ) : (
                  <div className="p-4">
                    <div className="grid grid-cols-7 gap-2">
                      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                        (day) => (
                          <div
                            key={day}
                            className="text-center text-sm font-semibold text-gray-600 py-2"
                          >
                            {day}
                          </div>
                        )
                      )}
                      {generateCalendarDays.map((day) => (
                        <div
                          key={day.date.format("YYYY-MM-DD")}
                          className={`min-h-28 p-2 border rounded-xl transition-shadow hover:shadow-sm
        ${day.isCurrentMonth ? "bg-white" : "bg-gray-50"}
        ${!day.isCurrentMonth && "opacity-50"}
        ${
          day.date.isSame(moment(), "day") &&
          "ring-2 ring-indigo-500 ring-offset-2"
        }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span
                              className={`text-sm font-medium ${
                                day.date.isSame(moment(), "day")
                                  ? "text-indigo-600"
                                  : "text-gray-900"
                              }`}
                            >
                              {day.date.format("D")}
                            </span>
                            {day.date.day() === 0 && (
                              <span className="text-xs px-1.5 py-0.5 bg-red-50 text-red-600 rounded">
                                Sun
                              </span>
                            )}
                          </div>

                          {day.isCurrentMonth &&
                            (day.attendance || day.leave) && (
                              <div className="space-y-1">
                                <div
                                  className={`text-xs rounded-lg px-2 py-1 text-center ${
                                    renderStatus(
                                      day.leave || day.attendance,
                                      !!day.leave
                                    ).color
                                  }`}
                                >
                                  {
                                    renderStatus(
                                      day.leave || day.attendance,
                                      !!day.leave
                                    ).type
                                  }
                                </div>

                                {day.attendance?.actualCheckIn && (
                                  <div className="text-xs">
                                    <div className="flex items-center text-gray-600">
                                      <Sun className="w-3 h-3 text-amber-500 mr-1" />
                                      {moment(
                                        day.attendance.actualCheckIn
                                      ).format("HH:mm")}{" "}
                                      -
                                      {day.attendance.actualCheckOut
                                        ? moment(
                                            day.attendance.actualCheckOut
                                          ).format("HH:mm")
                                        : ""}
                                    </div>
                                  </div>
                                )}

                                {day.attendance?.timeEntries?.length > 0 && (
                                  <div className="text-xs space-y-1 mt-1 pt-1 border-t border-gray-100">
                                    {day.attendance.timeEntries.map(
                                      (entry, idx) => (
                                        <div
                                          key={idx}
                                          className="flex items-center text-gray-600"
                                        >
                                          <Clock className="w-3 h-3 text-blue-500 mr-1" />
                                          {moment(entry.checkIn).format(
                                            "HH:mm"
                                          )}{" "}
                                          -
                                          {entry.checkOut
                                            ? moment(entry.checkOut).format(
                                                "HH:mm"
                                              )
                                            : "Active"}
                                        </div>
                                      )
                                    )}
                                  </div>
                                )}

                                {(day.attendance?.actualCheckIn ||
                                  day.attendance?.timeEntries?.length > 0) && (
                                  <div className="text-xs font-medium text-gray-700 mt-1 pt-1 border-t border-gray-100">
                                    Total: {calculateTotalHours(day.attendance)}
                                    h
                                  </div>
                                )}
                              </div>
                            )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttendanceRecord;
