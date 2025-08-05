import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  Building2,
  Home,
  AlertCircle,
  CheckCircle,
  LogOut,
  Coffee,
  Sun,
  Send,
  UserCheck,
  Heart,
  Pencil,
} from "lucide-react";
import api from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";
import moment from "moment-timezone";
import AttendanceEditModal from "./AttendanceEditModal";
import TimeEntry from "./TimeEntry";

interface AttendanceStatus {
  isCheckedIn: boolean;
  lastCheckInTime: string | null;
  lastCheckOutTime: string | null;
  checkInStatus: {
    status: string;
    timeDiff: string;
    message: string;
  } | null;
  checkOutStatus: {
    status: string;
    timeDiff: string;
    message: string;
  } | null;
  message: string | null;
  isHolidayOrSunday: boolean;
  coffBalance: number;
  dayType: string;
  lastModifiedAt?: string;
  modificationReason?: string;
  originalSystemTime?: string;

  canAddTimeEntry: boolean;
}

interface AttendanceType {
  id: number;
  shortLeaveType: string;
  natureType: string;
}

const AttendanceCheckInOut = () => {
  const [status, setStatus] = useState<AttendanceStatus>({
    isCheckedIn: false,
    lastCheckInTime: null,
    lastCheckOutTime: null,
    checkInStatus: null,
    checkOutStatus: null,
    message: null,
    isHolidayOrSunday: false,
    coffBalance: 0,
    dayType: "",
    canAddTimeEntry: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [attendanceTypes, setAttendanceTypes] = useState<AttendanceType[]>([]);

  const [selectedType, setSelectedType] = useState("");
  const { user } = useAuth();

  //added for edit

  const [showEditModal, setShowEditModal] = useState(false);
  const [editType, setEditType] = useState<"checkIn" | "checkOut">("checkIn");
  useEffect(() => {
    if (user) {
      fetchAttendanceStatus();
      fetchAttendanceTypes();
    }
  }, [user]);

  const fetchAttendanceTypes = async () => {
    try {
      const response = await api.get("/attendance-types");
      setAttendanceTypes(response.data);
    } catch (error) {
      console.error("Error fetching attendance types:", error);
    }
  };

  const fetchAttendanceStatus = async () => {
    try {
      const response = await api.get("/employee-attendances/status");
      setStatus(response.data);
      setError(null);
    } catch (error: any) {
      console.error("Error fetching attendance status:", error);
      setError(error.response?.data?.message || "Error fetching status");
    }
  };

  const handleCheckIn = async () => {
    if (!selectedType) {
      setError("Please select a work location");
      return;
    }

    setIsLoading(true);
    try {
      await api.post("/employee-attendances/check-in", {
        workLocation: selectedType === "WFH" ? "Home" : "Office",
        workingToday: 1,
        attendanceTypeId: selectedType,
      });
      await fetchAttendanceStatus();
      setError(null);
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to check in");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setIsLoading(true);
    try {
      await api.post("/employee-attendances/check-out");
      await fetchAttendanceStatus();
      setError(null);
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to check out");
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    // Enable time entry when both check-in and check-out are completed
    setStatus((prev) => ({
      ...prev,
      canAddTimeEntry: !!prev.lastCheckInTime && !!prev.lastCheckOutTime,
    }));
  }, [status.lastCheckInTime, status.lastCheckOutTime]);

  const handleTimeEdit = async (time: string) => {
    try {
      await api.post("/employee-attendances/update-time", {
        type: editType,
        time,
        reason: "Manual time update",
      });
      await fetchAttendanceStatus(); // Refresh the status
      setShowEditModal(false);
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to update time");
    }
  };
  const getTimeOfDay = () => {
    const hour = moment().hour();
    if (hour < 12) return "Morning";
    if (hour < 17) return "Afternoon";
    return "Evening";
  };

  const getGreetingEmoji = () => {
    const hour = moment().hour();
    if (hour < 12) return "🌅";
    if (hour < 17) return "☀️";
    return "🌙";
  };

  const getStatusCharacter = () => {
    if (status.lastCheckOutTime) return "🏃‍♂️";
    if (status.isCheckedIn) return "💼";
    return "☕";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-white to-pink-50 rounded-lg shadow-md overflow-hidden border border-pink-100"
    >
      {/* Header - Compact */}
      <motion.div className="p-3 border-b border-pink-100 bg-gradient-to-r from-pink-100 via-purple-50 to-pink-100">
        <div className="flex items-center gap-3">
          <motion.div
            className="w-10 h-10 bg-gradient-to-br from-pink-400 to-purple-500 rounded-lg flex items-center justify-center shadow-md"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="text-xl">{getStatusCharacter()}</span>
          </motion.div>
          <div>
            <motion.h2 className="text-base font-bold text-gray-800">
              Good {getTimeOfDay()}! {getGreetingEmoji()}
            </motion.h2>
            <p className="text-xs text-gray-600">
              {status.message || "Ready to start?"}
            </p>
          </div>
        </div>
      </motion.div>
      {/* Time & Status Display */}
      <div className="p-3 border-b border-pink-100">
        <div className="grid grid-cols-2 gap-2">
          {/* Current Time */}
          <motion.div
            className="bg-white p-3 rounded-lg shadow-sm"
            whileHover={{ y: -1 }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-pink-500" />
              <span className="text-xs text-gray-500">Current Time</span>
            </div>
            <div className="text-lg font-bold text-gray-800">
              {moment().format("h:mm")}
              <span className="text-sm ml-1 text-gray-500">
                {moment().format("A")}
              </span>
            </div>
          </motion.div>

          {/* Status Card */}
          <motion.div
            className="bg-white p-3 rounded-lg shadow-sm"
            whileHover={{ y: -1 }}
          >
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-xs text-gray-500">Status</span>
            </div>
            <div className="text-sm font-medium text-gray-800">
              {status.isCheckedIn
                ? "Working"
                : status.lastCheckOutTime
                ? "Day Complete"
                : "Not Started"}
            </div>
          </motion.div>
        </div>
      </div>
      {status.isHolidayOrSunday && (
        <div className="px-3 pb-3">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex items-center gap-3 p-4 rounded-lg border shadow-sm ${
              status.isCheckedIn
                ? "bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-50 border-amber-200"
                : "bg-gradient-to-r from-pink-50 via-purple-50 to-pink-50 border-pink-200"
            }`}
          >
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shadow-sm ${
                status.isCheckedIn
                  ? "bg-gradient-to-br from-amber-400 to-yellow-500"
                  : "bg-gradient-to-br from-pink-400 to-purple-500"
              }`}
            >
              <Coffee className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold flex items-center gap-2">
                {status.dayType}
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    status.isCheckedIn
                      ? "bg-amber-100 text-amber-700"
                      : "bg-pink-100 text-pink-700"
                  }`}
                >
                  Special Day
                </span>
              </div>
              <div className="text-sm mt-0.5">
                {status.isCheckedIn ? (
                  <span className="text-amber-700">
                    Working on holiday • {status.coffBalance} COMP OFF
                    {status.coffBalance !== 1 ? "s" : ""} available
                  </span>
                ) : (
                  <span className="text-pink-600">
                    Check in now to earn a Compensatory Off! ✨
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
      {/* Check-in/out Times */}
      {/* Check-in/out Times */}
      <div className="p-3">
        <div className="grid grid-cols-2 gap-2">
          {/* Check-in Time */}
          <div className="bg-white p-2 rounded-lg shadow-sm relative group">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-green-50 rounded-md flex items-center justify-center">
                <Send className="w-3.5 h-3.5 text-green-600" />
              </div>
              <div className="flex-1">
                <div className="text-xs text-gray-500">Check-in</div>
                <div className="text-sm font-medium flex items-center gap-2">
                  {status.lastCheckInTime
                    ? moment(status.lastCheckInTime).format("h:mm A")
                    : "-"}
                  {status.lastCheckInTime && (
                    <button
                      onClick={() => {
                        setEditType("checkIn");
                        setShowEditModal(true);
                      }}
                      className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <Pencil className="w-3 h-3 text-gray-400 hover:text-gray-600" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Check-out Time */}
          <div className="bg-white p-2 rounded-lg shadow-sm relative group">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-blue-50 rounded-md flex items-center justify-center">
                <LogOut className="w-3.5 h-3.5 text-blue-600" />
              </div>
              <div className="flex-1">
                <div className="text-xs text-gray-500">Check-out</div>
                <div className="text-sm font-medium flex items-center gap-2">
                  {status.lastCheckOutTime
                    ? moment(status.lastCheckOutTime).format("h:mm A")
                    : "-"}
                  {status.lastCheckOutTime && (
                    <button
                      onClick={() => {
                        setEditType("checkOut");
                        setShowEditModal(true);
                      }}
                      className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <Pencil className="w-3 h-3 text-gray-400 hover:text-gray-600" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for editing times */}
      <AttendanceEditModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSave={handleTimeEdit}
        currentTime={
          editType === "checkIn"
            ? status.lastCheckInTime
            : status.lastCheckOutTime
        }
        type={editType}
      />
      {/* Location Selection */}
      {!status.isCheckedIn && !status.lastCheckOutTime && (
        <div className="px-3 pb-3">
          <div className="grid grid-cols-2 gap-2">
            {attendanceTypes.map((type) => (
              <motion.div
                key={type.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <input
                  type="radio"
                  name="attendance-type"
                  id={`type-${type.id}`}
                  value={type.id.toString()}
                  checked={selectedType === type.id.toString()}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="peer sr-only"
                />
                <label
                  htmlFor={`type-${type.id}`}
                  className="flex items-center gap-2 p-2 bg-white rounded-lg cursor-pointer
                           border border-transparent peer-checked:border-pink-400
                           hover:bg-pink-50 shadow-sm transition-all"
                >
                  <div
                    className="w-7 h-7 bg-gradient-to-br from-indigo-50 to-pink-50
                               rounded-md flex items-center justify-center"
                  >
                    {type.shortLeaveType === "WFH" ? (
                      <Home className="w-4 h-4 text-indigo-600" />
                    ) : (
                      <Building2 className="w-4 h-4 text-pink-600" />
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-800">
                      {type.shortLeaveType}
                    </div>
                    <div className="text-xs text-gray-500">
                      {type.natureType}
                    </div>
                  </div>
                </label>
              </motion.div>
            ))}
          </div>
        </div>
      )}
      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="px-3 pb-2"
          >
            <div className="flex items-center gap-2 p-2 bg-red-50 rounded-lg text-red-600 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Action Buttons */}
      <div className="p-3 bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCheckIn}
            disabled={status.isCheckedIn || isLoading || !selectedType}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all
              ${
                status.isCheckedIn || !selectedType
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-sm hover:shadow-md"
              }`}
          >
            <div className="flex items-center justify-center gap-1">
              <Send className="w-4 h-4" />
              <span>{isLoading ? "Starting..." : "Start"}</span>
            </div>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCheckOut}
            disabled={!status.isCheckedIn || isLoading}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all
              ${
                !status.isCheckedIn
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-sm hover:shadow-md"
              }`}
          >
            <div className="flex items-center justify-center gap-1">
              <LogOut className="w-4 h-4" />
              <span>{isLoading ? "Ending..." : "End"}</span>
            </div>
          </motion.button>
        </div>
      </div>

      {/* Time Entry Section - Add this right after the action buttons */}
      {status.canAddTimeEntry && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="px-3 pb-3"
          >
            {/* Time Entry Section */}
            {status.canAddTimeEntry && (
              <AnimatePresence>
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="px-3 pb-3"
                >
                  {status.canAddTimeEntry && (
                    <AnimatePresence>
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="px-3 pb-3"
                      >
                        <TimeEntry />
                      </motion.div>
                    </AnimatePresence>
                  )}{" "}
                </motion.div>
              </AnimatePresence>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </motion.div>
  );
};

export default AttendanceCheckInOut;
