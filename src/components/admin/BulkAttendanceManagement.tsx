import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Users,
  Clock,
  Save,
  X,
  Check,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import moment from "moment-timezone";
import api from "../../utils/api";

// Types
interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  Department?: {
    id: number;
    name: string;
  };
}

interface AttendanceType {
  id: number;
  shortLeaveType: string;
  natureType: string;
}

interface DateRange {
  start: string;
  end: string;
}

interface TimeRange {
  checkIn: string;
  checkOut: string;
}

const BulkAttendanceManagement = () => {
  // State Management
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<DateRange>({
    start: moment().format("YYYY-MM-DD"),
    end: moment().format("YYYY-MM-DD"),
  });
  const [times, setTimes] = useState<TimeRange>({
    checkIn: "09:30",
    checkOut: "18:30",
  });
  const [selectedAttendanceType, setSelectedAttendanceType] =
    useState<string>("");
  const [attendanceTypes, setAttendanceTypes] = useState<AttendanceType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showTypeInfo, setShowTypeInfo] = useState(false);

  // Fetch Data
  useEffect(() => {
    fetchEmployees();
    fetchAttendanceTypes();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await api.get("/admin/users");
      setEmployees(response.data);
    } catch (err) {
      setError("Failed to fetch employees");
    }
  };

  const fetchAttendanceTypes = async () => {
    try {
      const response = await api.get("/attendance-types");
      setAttendanceTypes(response.data);
    } catch (err) {
      setError("Failed to fetch attendance types");
    }
  };

  // Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedEmployees.length === 0) {
      setError("Please select at least one employee");
      return;
    }

    if (!selectedAttendanceType) {
      setError("Please select an attendance type");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const payload = {
        employees: selectedEmployees,
        startDate: dateRange.start,
        endDate: dateRange.end,
        checkIn: times.checkIn,
        checkOut: times.checkOut,

        attendanceTypeId: selectedAttendanceType,
      };

      await api.post("/employee-attendances/bulk-calendar", payload);
      setSuccess("Attendance records updated successfully");
      setSelectedEmployees([]);
      setSelectedAttendanceType("");
    } catch (error: any) {
      console.error("Error updating attendance:", error);
      setError(
        error.response?.data?.message || "Failed to update attendance records"
      );
    } finally {
      setLoading(false);
    }
  };

  // Employee Selection Handlers
  const toggleAllEmployees = () => {
    setSelectedEmployees(
      selectedEmployees.length === employees.length
        ? []
        : employees.map((emp) => emp.id)
    );
  };

  const toggleEmployee = (empId: string) => {
    setSelectedEmployees((prev) =>
      prev.includes(empId)
        ? prev.filter((id) => id !== empId)
        : [...prev, empId]
    );
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Messages */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
              <span className="text-red-700">{error}</span>
            </div>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
            <div className="flex items-center">
              <Check className="w-5 h-5 text-green-500 mr-2" />
              <span className="text-green-700">{success}</span>
            </div>
          </div>
        )}

        {/* Attendance Type Selection */}
        <div className="bg-white p-6 rounded-lg shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-800">
              Attendance Type
            </h2>
            <button
              type="button"
              onClick={() => setShowTypeInfo(!showTypeInfo)}
              className="text-gray-500 hover:text-gray-700"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          </div>

          {showTypeInfo && (
            <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800">
              <h3 className="font-medium mb-2">Attendance Types Guide:</h3>
              <ul className="list-disc pl-5 space-y-1">
                {attendanceTypes.map((type) => (
                  <li key={type.id}>
                    <span className="font-medium">{type.shortLeaveType}</span>:{" "}
                    {type.natureType}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <select
            value={selectedAttendanceType}
            onChange={(e) => setSelectedAttendanceType(e.target.value)}
            className="w-full p-2 border rounded-lg"
            required
          >
            <option value="">Select Attendance Type</option>
            {attendanceTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.shortLeaveType} - {type.natureType}
              </option>
            ))}
          </select>
        </div>

        {/* Date and Time Selection */}
        <div className="bg-white p-6 rounded-lg shadow-sm space-y-4">
          <h2 className="text-lg font-medium text-gray-800">Date & Time</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={dateRange.start}
                // onChange={(e) =>
                //   setDateRange({ ...dateRange, start: e.target.value })
                // }

                onChange={(e) =>
                  setDateRange({
                    start: e.target.value,
                    end: e.target.value, // Set end date to match start date
                  })
                }
                className="w-full p-2 border rounded-lg"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) =>
                  setDateRange({ ...dateRange, end: e.target.value })
                }
                className="w-full p-2 border rounded-lg"
                required
              />
            </div>

            {selectedAttendanceType && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check-in Time
                  </label>
                  <input
                    type="time"
                    value={times.checkIn}
                    onChange={(e) =>
                      setTimes({ ...times, checkIn: e.target.value })
                    }
                    className="w-full p-2 border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check-out Time
                  </label>
                  <input
                    type="time"
                    value={times.checkOut}
                    onChange={(e) =>
                      setTimes({ ...times, checkOut: e.target.value })
                    }
                    className="w-full p-2 border rounded-lg"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Employee Selection */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-800 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" />
              Select Employees
            </h2>
          </div>

          <div className="p-4">
            <div className="flex items-center mb-4">
              <input
                type="checkbox"
                checked={selectedEmployees.length === employees.length}
                onChange={toggleAllEmployees}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="ml-2 text-sm text-gray-600">Select All</span>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {employees.map((employee) => (
                <div
                  key={employee.id}
                  className="flex items-center p-2 hover:bg-gray-50 rounded"
                >
                  <input
                    type="checkbox"
                    checked={selectedEmployees.includes(employee.id)}
                    onChange={() => toggleEmployee(employee.id)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">
                      {employee.firstName} {employee.lastName}
                    </p>
                    <p className="text-sm text-gray-500">{employee.email}</p>
                  </div>
                  {employee.Department && (
                    <span className="ml-auto text-sm text-gray-500">
                      {employee.Department.name}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={
              loading ||
              selectedEmployees.length === 0 ||
              !selectedAttendanceType
            }
            className={`
              flex items-center gap-2 px-6 py-3 rounded-lg text-white
              ${
                loading ||
                selectedEmployees.length === 0 ||
                !selectedAttendanceType
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700"
              }
            `}
          >
            {loading ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
                <span>Updating...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>Update Attendance</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BulkAttendanceManagement;
