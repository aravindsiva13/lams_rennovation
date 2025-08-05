import React from "react";
import { motion } from "framer-motion";
import { Building2, Home, Timer } from "lucide-react";
import moment from "moment-timezone";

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
  id: number;
  shortLeaveType: string;
  natureType: string;
}

interface Attendance {
  date: string;
  actualCheckIn: string | null;
  actualCheckOut: string | null;
  workingToday: boolean;
  workLocation?: string;
  AttendanceType?: AttendanceType;
}

interface AttendanceRecord {
  employee: Employee;
  attendances: Attendance[];
}

interface DailyViewTableProps {
  data: AttendanceRecord[];
  loading: boolean;
  selectedDate: moment.Moment;
}

interface AttendanceStatusProps {
  status: string;
}

// Helper Functions
const isLateCheckIn = (checkInTime: string | null): boolean => {
  if (!checkInTime) return false;
  const checkIn = moment(checkInTime);
  const cutoffTime = moment(checkInTime).set({
    hour: 9,
    minute: 45,
    second: 0,
  });
  return checkIn.isAfter(cutoffTime);
};

const getAttendanceStatus = (
  record: AttendanceRecord,
  currentDate: string
): string => {
  const attendance = record.attendances.find(
    (att) => moment(att.date).format("YYYY-MM-DD") === currentDate
  );

  if (!attendance?.workingToday) return "Absent";
  if (!attendance?.actualCheckIn) return "Not Checked In";
  if (!attendance?.actualCheckOut) {
    if (isLateCheckIn(attendance.actualCheckIn)) {
      return "Late";
    }
    return "Working";
  }
  return isLateCheckIn(attendance.actualCheckIn) ? "Late" : "Present";
};

const getAttendanceTypeDisplay = (type?: AttendanceType) => {
  if (!type) return null;

  return (
    <div className="flex items-center gap-2">
      <div
        className={`w-2 h-2 rounded-full ${
          type.shortLeaveType === "WFH" ? "bg-indigo-400" : "bg-emerald-400"
        }`}
      />
      <span className="text-sm font-medium">{type.shortLeaveType}</span>
      <span className="text-xs text-gray-500">({type.natureType})</span>
    </div>
  );
};

// Attendance Status Component
const AttendanceStatus: React.FC<AttendanceStatusProps> = ({ status }) => {
  const getStatusColor = () => {
    switch (status.toLowerCase()) {
      case "present":
        return "bg-green-100 text-green-800";
      case "late":
        return "bg-yellow-100 text-yellow-800";
      case "working":
        return "bg-blue-100 text-blue-800";
      case "absent":
        return "bg-red-100 text-red-800";
      case "not checked in":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <span
      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor()}`}
    >
      {status}
    </span>
  );
};

// Main Daily View Table Component

const DailyViewTable: React.FC<DailyViewTableProps> = ({
  data,
  loading,
  selectedDate,
}) => {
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

  const currentDate = selectedDate.format("YYYY-MM-DD");

  // Mobile Card View
  const MobileCard = ({
    record,
    attendance,
    index,
  }: {
    record: AttendanceRecord;
    attendance?: Attendance;
    index: number;
  }) => {
    const duration =
      attendance?.actualCheckIn && attendance?.actualCheckOut
        ? moment.duration(
            moment(attendance.actualCheckOut).diff(
              moment(attendance.actualCheckIn)
            )
          )
        : null;

    const formattedDuration = duration
      ? `${Math.floor(duration.asHours())}h ${duration.minutes()}m`
      : "-";

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: index * 0.05 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
      >
        <div className="p-4">
          {/* Employee Info */}
          <div className="mb-3">
            <h3 className="text-sm font-medium text-gray-900">
              {record.employee.firstName} {record.employee.lastName}
            </h3>
            <p className="text-xs text-gray-500">{record.employee.email}</p>
          </div>

          {/* Department and Work Type */}
          <div className="space-y-2 mb-3">
            <div className="flex items-center text-sm text-gray-500">
              <Building2 className="w-4 h-4 mr-2" />
              {record.employee.Department?.name || "-"}
            </div>
            <div>{getAttendanceTypeDisplay(attendance?.AttendanceType)}</div>
          </div>

          {/* Time Info */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="block text-xs text-gray-500 mb-1">Check In</span>
              <span
                className={
                  attendance?.actualCheckIn &&
                  isLateCheckIn(attendance.actualCheckIn)
                    ? "text-red-600"
                    : "text-gray-700"
                }
              >
                {attendance?.actualCheckIn
                  ? moment(attendance.actualCheckIn).format("HH:mm")
                  : "-"}
              </span>
            </div>
            <div>
              <span className="block text-xs text-gray-500 mb-1">
                Check Out
              </span>
              <span className="text-gray-700">
                {attendance?.actualCheckOut
                  ? moment(attendance.actualCheckOut).format("HH:mm")
                  : "-"}
              </span>
            </div>
            <div>
              <span className="block text-xs text-gray-500 mb-1">Duration</span>
              <div className="flex items-center gap-1">
                <Timer className="w-3 h-3 text-gray-400" />
                <span className="text-gray-700">{formattedDuration}</span>
              </div>
            </div>
            <div>
              <span className="block text-xs text-gray-500 mb-1">Status</span>
              <AttendanceStatus
                status={getAttendanceStatus(record, currentDate)}
              />
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  // Desktop Table View
  const DesktopTable = () => (
    <div className="hidden md:block overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Employee
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Department
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Work Type
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Check In
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Check Out
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Duration
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={7}
                className="px-6 py-4 text-center text-gray-500 text-sm"
              >
                No attendance records found
              </td>
            </tr>
          ) : (
            data.map((record, index) => {
              const attendance = record.attendances.find(
                (att) => moment(att.date).format("YYYY-MM-DD") === currentDate
              );

              const duration =
                attendance?.actualCheckIn && attendance?.actualCheckOut
                  ? moment.duration(
                      moment(attendance.actualCheckOut).diff(
                        moment(attendance.actualCheckIn)
                      )
                    )
                  : null;

              const formattedDuration = duration
                ? `${Math.floor(duration.asHours())}h ${duration.minutes()}m`
                : "-";

              return (
                <motion.tr
                  key={record.employee.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-gray-50"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {record.employee.firstName} {record.employee.lastName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {record.employee.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-500">
                      <Building2 className="w-4 h-4 mr-1 flex-shrink-0" />
                      {record.employee.Department?.name || "-"}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getAttendanceTypeDisplay(attendance?.AttendanceType)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span
                      className={
                        attendance?.actualCheckIn &&
                        isLateCheckIn(attendance.actualCheckIn)
                          ? "text-red-600"
                          : "text-gray-500"
                      }
                    >
                      {attendance?.actualCheckIn
                        ? moment(attendance.actualCheckIn).format("HH:mm")
                        : "-"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {attendance?.actualCheckOut
                      ? moment(attendance.actualCheckOut).format("HH:mm")
                      : "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Timer className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-500">
                        {formattedDuration}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <AttendanceStatus
                      status={getAttendanceStatus(record, currentDate)}
                    />
                  </td>
                </motion.tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="border border-gray-200 rounded-lg bg-white">
      {/* Mobile View */}
      <div className="md:hidden space-y-4 p-4">
        {data.length === 0 ? (
          <p className="text-center text-sm text-gray-500">
            No attendance records found
          </p>
        ) : (
          data.map((record, index) => {
            const attendance = record.attendances.find(
              (att) => moment(att.date).format("YYYY-MM-DD") === currentDate
            );
            return (
              <MobileCard
                key={record.employee.id}
                record={record}
                attendance={attendance}
                index={index}
              />
            );
          })
        )}
      </div>

      {/* Desktop View */}
      <DesktopTable />
    </div>
  );
};

export default DailyViewTable;
