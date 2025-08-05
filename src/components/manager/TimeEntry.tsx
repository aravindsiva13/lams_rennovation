import React, { useState, useEffect } from "react";
import { Play, Square, ChevronDown } from "lucide-react";
import moment from "moment-timezone";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../utils/api";

interface TimeEntry {
  checkIn: string;
  checkOut: string | null;
}

const TimeTracker = () => {
  const [isActive, setIsActive] = useState(false);
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [regularHours, setRegularHours] = useState(0);
  const [isEntriesExpanded, setIsEntriesExpanded] = useState(false);
  const [currentTime, setCurrentTime] = useState(moment());

  useEffect(() => {
    fetchEntries();
    const timer = setInterval(() => {
      setCurrentTime(moment());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchEntries = async () => {
    try {
      const { data } = await api.get("/employee-attendances/time-entries");
      setEntries(
        Array.isArray(data.additionalEntries) ? data.additionalEntries : []
      );
      setIsActive(!!data.isActive);

      if (data.regularCheckIn && data.regularCheckOut) {
        const hours = moment(data.regularCheckOut).diff(
          moment(data.regularCheckIn),
          "hours",
          true
        );
        setRegularHours(Number(hours.toFixed(2)));
      }
    } catch (err) {
      console.error(err);
      setEntries([]);
    }
  };

  const handleStart = async () => {
    try {
      await api.post("/employee-attendances/start");
      setIsActive(true);
      fetchEntries();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEnd = async () => {
    try {
      await api.post("/employee-attendances/end");
      setIsActive(false);
      fetchEntries();
    } catch (err) {
      console.error(err);
    }
  };

  const additionalHours = entries.reduce((total, entry) => {
    if (entry.checkIn && entry.checkOut) {
      return (
        total +
        moment(entry.checkOut).diff(moment(entry.checkIn), "hours", true)
      );
    }
    return total;
  }, 0);

  const totalHours = Number((regularHours + additionalHours).toFixed(2));
  const dayProgress =
    ((currentTime.hour() * 60 + currentTime.minute()) / (24 * 60)) * 100;
  const weekDays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  const currentDay =
    weekDays[currentTime.day() === 0 ? 6 : currentTime.day() - 1];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full max-w-11xl mx-auto font-mono bg-gray-50 p-2 sm:p-4 rounded-2xl shadow-lg"
    >
      <div className="bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-gray-100">
        {/* Header - Additional Entry Indicator */}
        <div className="flex justify-end mb-1">
          <span className="text-[10px] sm:text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
            Additional Entry Tracker
          </span>
        </div>

        {/* Digital Clock Display */}
        <div className="text-center mb-3 sm:mb-4">
          <div className="text-3xl sm:text-5xl font-light tracking-widest text-gray-800 tabular-nums">
            {currentTime.format("HH:mm")}
          </div>
          <div className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider mt-1">
            {currentTime.format("DD MMM YYYY")}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 sm:h-3 mb-2 sm:mb-3 bg-gray-500 rounded-lg overflow-hidden">
          <div className="flex h-full">
            {[...Array(48)].map((_, i) => (
              <div
                key={i}
                className="flex-1 mx-px transition-colors duration-200"
                style={{
                  background: i * 2 <= dayProgress ? "#e5e7eb" : "#f9fafb",
                  height: "100%",
                }}
              />
            ))}
          </div>
        </div>

        {/* Week Days */}
        <div className="flex justify-between text-[10px] sm:text-xs mb-3 sm:mb-4">
          {weekDays.map((day) => (
            <div
              key={day}
              className={`${
                day === currentDay
                  ? "text-blue-600 font-medium"
                  : "text-gray-400"
              }`}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Hours Display */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-3">
          <div className="bg-gray-50 rounded-lg p-2">
            <div className="text-[10px] sm:text-xs text-gray-400 mb-0.5">
              REGULAR
            </div>
            <div className="text-base sm:text-xl text-gray-800 tabular-nums">
              {regularHours.toFixed(2)}
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-2">
            <div className="text-[10px] sm:text-xs text-gray-400 mb-0.5">
              EXTRA
            </div>
            <div className="text-base sm:text-xl text-gray-800 tabular-nums">
              {additionalHours.toFixed(2)}
            </div>
          </div>
          <div className="bg-blue-50 rounded-lg p-2">
            <div className="text-[10px] sm:text-xs text-blue-500 mb-0.5">
              TOTAL
            </div>
            <div className="text-base sm:text-xl text-blue-600 tabular-nums">
              {totalHours.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Timer Control */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={isActive ? handleEnd : handleStart}
          className={`w-full py-2 sm:py-3 rounded-lg mb-3 flex items-center justify-center space-x-2
            ${
              isActive
                ? "bg-rose-200 text-rose-700"
                : "bg-teal-200 text-blue-700"
            }`}
        >
          {isActive ? (
            <Square className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4" />
          )}
          <span className="text-sm tracking-wider">
            {isActive ? "STOP ADDITIONAL" : "START ADDITIONAL"}
          </span>
        </motion.button>

        {/* Recent Entries */}
        {entries.length > 0 && (
          <div className="bg-gray-50 rounded-lg p-2">
            <div
              className="flex justify-between items-center cursor-pointer mb-1"
              onClick={() => setIsEntriesExpanded(!isEntriesExpanded)}
            >
              <div className="text-[10px] sm:text-xs text-gray-500 tracking-wider">
                RECENT ADDITIONAL ENTRIES ({entries.length})
              </div>
              <motion.div
                animate={{ rotate: isEntriesExpanded ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </motion.div>
            </div>
            <AnimatePresence>
              {isEntriesExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-1 max-h-32 overflow-y-auto"
                >
                  {entries.map((entry, index) => (
                    <div
                      key={index}
                      className="flex justify-between text-[11px] py-1 border-b border-gray-100 last:border-0"
                    >
                      <div className="text-gray-600 tabular-nums">
                        {moment(entry.checkIn).format("HH:mm")} -{" "}
                        {entry.checkOut
                          ? moment(entry.checkOut).format("HH:mm")
                          : "ACTIVE"}
                      </div>
                      {entry.checkOut && (
                        <div className="text-gray-500 tabular-nums">
                          {moment(entry.checkOut)
                            .diff(moment(entry.checkIn), "hours", true)
                            .toFixed(2)}
                          h
                        </div>
                      )}
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default TimeTracker;
