import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Search,
  AlertCircle,
  Filter,
  Grid,
  List,
  ChevronLeft,
  ChevronRight,
  Clock,
  CalendarIcon,
} from "lucide-react";
import api from "../../utils/api";

// Enhanced Calendar View Component
const CalendarView = ({ holidays }) => {
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const getMonthData = (year) => {
    return monthNames.map((monthName, monthIndex) => ({
      name: monthName,
      days: Array(new Date(year, monthIndex + 1, 0).getDate())
        .fill(null)
        .map((_, i) => i + 1),
      firstDay: new Date(year, monthIndex, 1).getDay(),
      holidays: holidays.filter(
        (holiday) => new Date(holiday.date).getMonth() === monthIndex
      ),
    }));
  };

  const getHolidayForDate = (month, day, holidays) => {
    return holidays.find((holiday) => {
      const holidayDate = new Date(holiday.date);
      return holidayDate.getDate() === day;
    });
  };

  const getHolidayColor = (holidayType) => {
    const colors = {
      PUBLIC: {
        bg: "bg-green-50",
        text: "text-green-800",
        border: "border-green-200",
        dot: "bg-green-500",
      },
      RESTRICTED: {
        bg: "bg-yellow-50",
        text: "text-yellow-800",
        border: "border-yellow-200",
        dot: "bg-yellow-500",
      },
      COMPANY: {
        bg: "bg-blue-50",
        text: "text-blue-800",
        border: "border-blue-200",
        dot: "bg-blue-500",
      },
    };
    return (
      colors[holidayType] || {
        bg: "bg-gray-50",
        text: "text-gray-800",
        border: "border-gray-200",
        dot: "bg-gray-500",
      }
    );
  };

  const monthsData = getMonthData(new Date().getFullYear());

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      {monthsData.map((month, monthIndex) => (
        <motion.div
          key={month.name}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: monthIndex * 0.1 }}
          className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm"
        >
          {/* Month Header */}
          <div className="bg-gray-50 px-3 md:px-4 py-2 md:py-3 border-b border-gray-200">
            <h3 className="text-base md:text-lg font-semibold text-gray-800">
              {month.name}
            </h3>
          </div>

          {/* Calendar Grid */}
          <div className="p-2 md:p-4">
            <div className="grid grid-cols-7 gap-1">
              {/* Day Headers */}
              {["S", "M", "T", "W", "T", "F", "S"].map((day) => (
                <div
                  key={day}
                  className="text-center text-xs font-medium text-gray-500 py-1"
                >
                  {day}
                </div>
              ))}

              {/* Empty cells for alignment */}
              {Array(month.firstDay)
                .fill(null)
                .map((_, index) => (
                  <div key={`empty-${index}`} className="text-center py-2" />
                ))}

              {/* Calendar Days */}
              {month.days.map((day) => {
                const holiday = getHolidayForDate(
                  month.name,
                  day,
                  month.holidays
                );
                const colors = holiday ? getHolidayColor(holiday.type) : null;

                return (
                  <motion.div
                    key={day}
                    whileHover={{ scale: holiday ? 1.05 : 1 }}
                    className={`relative group ${holiday ? "z-10" : ""}`}
                  >
                    <div
                      className={`
                        p-1 md:p-2 m-0.5 rounded-lg transition-all duration-200
                        ${
                          holiday
                            ? `${colors.bg} ${colors.text} border ${colors.border}`
                            : "text-gray-700"
                        }
                        ${holiday ? "cursor-pointer" : ""}
                      `}
                    >
                      <div className="text-center">
                        <span
                          className={`text-xs ${
                            holiday ? "font-semibold" : ""
                          }`}
                        >
                          {day}
                        </span>
                        {holiday && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="mt-1 space-y-1"
                          >
                            <div
                              className={`w-1.5 h-1.5 mx-auto rounded-full ${colors.dot}`}
                            />
                            <div className="text-[10px] font-medium truncate hidden sm:block">
                              {holiday.name}
                            </div>
                          </motion.div>
                        )}
                      </div>

                      {/* Holiday Tooltip */}
                      {holiday && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          whileHover={{ opacity: 1, y: 0 }}
                          className="hidden group-hover:block absolute z-20 bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-max max-w-[200px]"
                        >
                          <div
                            className={`px-3 py-2 rounded-lg shadow-lg ${colors.bg} ${colors.text} border ${colors.border}
                            text-xs whitespace-normal`}
                          >
                            <div className="font-semibold">{holiday.name}</div>
                            <div className="text-xs mt-1">{holiday.type}</div>
                            {holiday.displayString && (
                              <div className="text-xs mt-1">
                                {holiday.displayString}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
};

// Main Holiday View Component
const HolidayView = () => {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("list");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const holidayTypes = [
    { value: "PUBLIC", label: "Public Holiday", color: "green" },
    { value: "RESTRICTED", label: "Restricted Holiday", color: "yellow" },
    { value: "COMPANY", label: "Company Holiday", color: "blue" },
  ];

  useEffect(() => {
    fetchHolidays(selectedYear);
  }, [selectedYear]);

  const fetchHolidays = async (year) => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get(`/holidays/year/${year}`);
      setHolidays(response.data);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to fetch holidays");
      setHolidays([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredHolidays = useMemo(() => {
    if (!holidays.length) return [];
    return holidays
      .filter((holiday) => {
        const matchesSearch =
          holiday.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          holiday.displayString
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase());
        const matchesType =
          selectedType === "all" || holiday.type === selectedType;
        return matchesSearch && matchesType;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [holidays, searchTerm, selectedType]);

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString(undefined, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch (error) {
      console.error("Date formatting error:", error);
      return dateString;
    }
  };
  // Loading state display
  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col justify-center items-center min-h-[400px] gap-4"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <Clock className="w-12 h-12 text-gray-400" />
        </motion.div>
        <p className="text-gray-600 font-medium">Loading holidays...</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg p-4 md:p-6"
    >
      {/* Header Section - Made Responsive */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center"
          >
            <CalendarIcon className="w-6 h-6 md:w-8 md:h-8 text-gray-500 mr-2 md:mr-3" />
            <h2 className="text-lg md:text-2xl font-medium text-gray-800">
              Company Holidays
            </h2>
          </motion.div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-colors flex-1 sm:flex-none ${
                viewMode === "list"
                  ? "bg-blue-100 text-blue-600"
                  : "hover:bg-gray-100"
              }`}
            >
              <List className="h-4 h-4 md:h-5 md:w-5 mx-auto" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setViewMode("calendar")}
              className={`p-2 rounded-lg transition-colors flex-1 sm:flex-none ${
                viewMode === "calendar"
                  ? "bg-blue-100 text-blue-600"
                  : "hover:bg-gray-100"
              }`}
            >
              <Grid className="h-4 h-4 md:h-5 md:w-5 mx-auto" />
            </motion.button>
          </div>
        </div>

        {/* Controls Section - Made Responsive */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
        >
          {/* Year Selector */}
          <div className="relative flex items-center space-x-3 bg-gray-50 rounded-xl p-2 md:p-3">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setSelectedYear((prev) => prev - 1)}
              className="p-1 hover:bg-gray-100 rounded-lg"
            >
              <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
            </motion.button>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="flex-1 bg-transparent border-none text-sm md:text-base text-gray-700 
                     focus:outline-none focus:ring-2 focus:ring-blue-200 rounded-lg text-center"
            >
              {Array.from({ length: 5 }, (_, i) => {
                const year = new Date().getFullYear() - 2 + i;
                return (
                  <option key={year} value={year}>
                    {year}
                  </option>
                );
              })}
            </select>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setSelectedYear((prev) => prev + 1)}
              className="p-1 hover:bg-gray-100 rounded-lg"
            >
              <ChevronRight className="h-4 w-4 md:h-5 md:w-5" />
            </motion.button>
          </div>

          {/* Search Input */}
          <div className="relative flex items-center space-x-3 bg-gray-50 rounded-xl p-2 md:p-3">
            <Search className="w-4 h-4 md:w-5 md:h-5 text-gray-500" />
            <input
              type="text"
              placeholder="Search holidays..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent border-none text-sm md:text-base text-gray-700 
                     focus:outline-none focus:ring-2 focus:ring-blue-200 rounded-lg"
            />
          </div>

          {/* Type Filter */}
          <div className="relative flex items-center space-x-3 bg-gray-50 rounded-xl p-2 md:p-3">
            <Filter className="w-4 h-4 md:w-5 md:h-5 text-gray-500" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full bg-transparent border-none text-sm md:text-base text-gray-700 
                     focus:outline-none focus:ring-2 focus:ring-blue-200 rounded-lg"
            >
              <option value="all">All Types</option>
              {holidayTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </motion.div>
      </div>

      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 md:mb-6 bg-red-50 rounded-xl p-3 md:p-4 flex items-center"
          >
            <AlertCircle className="w-5 h-5 md:w-6 md:h-6 text-red-500 mr-2 md:mr-3 flex-shrink-0" />
            <span className="text-red-600 text-sm md:text-base">{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-4 md:mt-6"
      >
        {viewMode === "list" ? (
          <>
            {/* Mobile List View */}
            <div className="md:hidden space-y-4">
              {filteredHolidays.map((holiday, index) => (
                <motion.div
                  key={holiday.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                        <span className="text-sm font-medium text-gray-900">
                          {formatDate(holiday.date)}
                        </span>
                      </div>
                      <motion.span
                        whileHover={{ scale: 1.05 }}
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          holiday.type === "PUBLIC"
                            ? "bg-green-100 text-green-800 border border-green-200"
                            : holiday.type === "RESTRICTED"
                            ? "bg-yellow-100 text-yellow-800 border border-yellow-200"
                            : "bg-blue-100 text-blue-800 border border-blue-200"
                        }`}
                      >
                        {holiday.type}
                      </motion.span>
                    </div>
                    <div className="text-sm text-gray-900">{holiday.name}</div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Desktop List View */}
            <div className="hidden md:block bg-white rounded-xl border border-gray-200 overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                      Type
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredHolidays.map((holiday, index) => (
                    <motion.tr
                      key={holiday.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Calendar className="w-5 h-5 text-gray-400 mr-2" />
                          <span className="text-sm font-medium text-gray-900">
                            {formatDate(holiday.date)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {holiday.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <motion.span
                          whileHover={{ scale: 1.05 }}
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            holiday.type === "PUBLIC"
                              ? "bg-green-100 text-green-800 border border-green-200"
                              : holiday.type === "RESTRICTED"
                              ? "bg-yellow-100 text-yellow-800 border border-yellow-200"
                              : "bg-blue-100 text-blue-800 border border-blue-200"
                          }`}
                        >
                          {holiday.type}
                        </motion.span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <CalendarView holidays={filteredHolidays} />
        )}
      </motion.div>

      {/* Empty State */}
      <AnimatePresence>
        {filteredHolidays.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center py-8 md:py-12 bg-gray-50 rounded-xl mt-4 md:mt-6"
          >
            <Calendar className="w-12 h-12 md:w-16 md:h-16 text-gray-400 mx-auto mb-3 md:mb-4" />
            <h3 className="text-base md:text-lg font-medium text-gray-900">
              No Holidays Found
            </h3>
            <p className="text-sm md:text-base text-gray-500 mt-2">
              {searchTerm
                ? "Try adjusting your search terms or filters"
                : `No holidays are scheduled for ${selectedYear}`}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status Bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs md:text-sm text-gray-500 gap-2"
      >
        <div className="flex items-center gap-2">
          <Filter className="w-3 h-3 md:w-4 md:h-4" />
          <span>
            Showing {filteredHolidays.length} holidays
            {selectedType !== "all" && ` of type ${selectedType}`}
            {searchTerm && ` matching "${searchTerm}"`}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span>{viewMode === "calendar" ? "Calendar View" : "List View"}</span>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default HolidayView;
