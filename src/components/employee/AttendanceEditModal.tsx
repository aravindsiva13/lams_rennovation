import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Clock, AlertCircle } from "lucide-react";
import moment from "moment-timezone";

interface AttendanceEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { time: string; reason: string }) => void;
  currentTime: string | null;
  type: "checkIn" | "checkOut";
}

const AttendanceEditModal: React.FC<AttendanceEditModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentTime,
  type,
}) => {
  const [time, setTime] = useState(
    currentTime ? moment(currentTime).format("HH:mm") : ""
  );
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setTime(currentTime ? moment(currentTime).format("HH:mm") : "");
      setReason("");
      setError("");
    }
  }, [isOpen, currentTime]);

  const handleSave = () => {
    if (!time) {
      setError("Please select a time");
      return;
    }

    if (!reason.trim()) {
      setError("Please provide a reason for the modification");
      return;
    }

    // Create a moment object for today with the selected time
    const [hours, minutes] = time.split(":");
    const timeObj = moment()
      .startOf("day")
      .hours(parseInt(hours))
      .minutes(parseInt(minutes));

    // Validate time range (between 6 AM and 11 PM)
    const hour = timeObj.hour();
    if (hour < 6 || hour > 23) {
      setError("Time must be between 6 AM and 11 PM");
      return;
    }

    onSave({
      time: timeObj.format("YYYY-MM-DD HH:mm:ss"),
      reason: reason.trim(),
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-lg w-full max-w-md mx-4 overflow-hidden shadow-xl"
      >
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-800">
            Edit {type === "checkIn" ? "Check-in" : "Check-out"} Time
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Time
            </label>
            <div className="relative">
              <input
                type="time"
                value={time}
                onChange={(e) => {
                  setTime(e.target.value);
                  setError("");
                }}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              />
              <Clock className="absolute right-3 top-2.5 w-5 h-5 text-gray-400" />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Reason for Modification
            </label>
            <textarea
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setError("");
              }}
              placeholder="Please provide a reason for modifying the time"
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 resize-none"
              rows={3}
            />
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 text-red-600 text-sm bg-red-50 p-2 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex-1 py-2 px-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg hover:shadow-md transition-all"
            >
              Save Changes
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AttendanceEditModal;
