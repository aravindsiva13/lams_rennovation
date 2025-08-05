// import React, { useState, useEffect } from "react";
// import { motion } from "framer-motion";
// import {
//   Clock,
//   Users,
//   CheckCircle,
//   XCircle,
//   AlertTriangle,
//   Search,
//   Calendar,
//   RefreshCcw,
//   User,
//   Download,
//   Upload,
//   ArrowLeft,
//   PanelsTopBottom,
//   Trees,
// } from "lucide-react";
// import api from "../../utils/api";
// import moment from "moment-timezone";
// import DateFilters from "./DateFilters";
// import MonthlyAttendanceView from "./MonthlyAttendanceView";
// import BulkAttendanceManagement from "./BulkAttendanceManagement";
// // import BulkAttendanceUpload from "./BulkAttendanceUpload";
// // import RetroactiveUpdate from "./RetroactiveUpdate";
// // Types and Interfaces
// interface Department {
//   id: number;
//   name: string;
// }

// interface Employee {
//   id: string;
//   firstName: string;
//   lastName: string;
//   email: string;
//   Department?: {
//     id: number;
//     name: string;
//   };
// }

// interface AttendanceRecord {
//   id: number;
//   empId: string;
//   date: string;
//   actualCheckIn: string | null;
//   actualCheckOut: string | null;
//   workingToday: boolean;
//   workDuration: string | null;
//   employee?: Employee;
//   regularizationType?: string;
//   regularizationStatus?: string;
// }

// interface DateRange {
//   start: string;
//   end: string;
// }

// interface AttendanceFilters {
//   department: string;
//   status: string;
//   search: string;
// }

// interface AttendanceStats {
//   present: number;
//   absent: number;
//   late: number;
//   total: number;
//   regularizationsPending: number;
// }

// const AttendanceManagement: React.FC = () => {
//   // State Management
//   const [dateFilter, setDateFilter] = useState<"today" | "monthly" | "custom">(
//     "today"
//   );
//   const [dateRange, setDateRange] = useState<DateRange>({
//     start: moment().format("YYYY-MM-DD"),
//     end: moment().format("YYYY-MM-DD"),
//   });
//   const [currentView, setCurrentView] = useState<
//     "main" | "upload" | "bulk" | "retroactive"
//   >("main");
//   const [selectedMonth, setSelectedMonth] = useState(moment().month() + 1);
//   const [selectedYear, setSelectedYear] = useState(moment().year());
//   const [departments, setDepartments] = useState<Department[]>([]);
//   const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
//   const [filteredData, setFilteredData] = useState<AttendanceRecord[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [filters, setFilters] = useState<AttendanceFilters>({
//     department: "all",
//     status: "all",
//     search: "",
//   });
//   const [stats, setStats] = useState<AttendanceStats>({
//     present: 0,
//     absent: 0,
//     late: 0,
//     total: 0,
//     regularizationsPending: 0,
//   });

//   // Effects
//   useEffect(() => {
//     if (dateFilter === "today") {
//       setDateRange({
//         start: moment().format("YYYY-MM-DD"),
//         end: moment().format("YYYY-MM-DD"),
//       });
//     } else if (dateFilter === "monthly") {
//       setDateRange({
//         start: moment(`${selectedYear}-${selectedMonth}-01`).format(
//           "YYYY-MM-DD"
//         ),
//         end: moment(`${selectedYear}-${selectedMonth}-01`)
//           .endOf("month")
//           .format("YYYY-MM-DD"),
//       });
//     }
//   }, [dateFilter, selectedMonth, selectedYear]);

//   useEffect(() => {
//     fetchAttendanceData();
//     fetchDepartments();
//   }, [dateRange]);

//   useEffect(() => {
//     filterAttendanceData();
//   }, [attendanceData, filters]);

//   // API Calls and Data Fetching
//   const fetchDepartments = async () => {
//     try {
//       const response = await api.get("/departments");
//       setDepartments(response.data);
//     } catch (error) {
//       console.error("Error fetching departments:", error);
//     }
//   };

//   const fetchAttendanceData = async () => {
//     try {
//       setLoading(true);
//       const formattedStartDate = moment(dateRange.start).format("YYYY-MM-DD");
//       const formattedEndDate = moment(dateRange.end).format("YYYY-MM-DD");

//       const response = await api.get("/employee-attendances", {
//         params: {
//           startDate: formattedStartDate,
//           endDate: formattedEndDate,
//           includeLeave: true, // Add this parameter to include leave records
//         },
//       });

//       // Process attendance data to mark leave days
//       const processedData = response.data.map((record: any) => ({
//         ...record,
//         workingToday:
//           record.AttendanceType?.shortLeaveType === "ABS"
//             ? false
//             : record.workingToday,
//       }));

//       setAttendanceData(processedData);
//       const stats = calculateStats(processedData);
//       setStats(stats);
//     } catch (error) {
//       console.error("Error fetching attendance data:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const filterAttendanceData = () => {
//     let filtered = [...attendanceData];

//     if (filters.search) {
//       const searchTerm = filters.search.toLowerCase();
//       filtered = filtered.filter((record) => {
//         const fullName =
//           `${record.employee?.firstName} ${record.employee?.lastName}`.toLowerCase();
//         const email = record.employee?.email?.toLowerCase() || "";
//         return fullName.includes(searchTerm) || email.includes(searchTerm);
//       });
//     }

//     if (filters.department !== "all") {
//       filtered = filtered.filter(
//         (record) => record.employee?.Department?.name === filters.department
//       );
//     }

//     if (filters.status !== "all") {
//       filtered = filtered.filter((record) => {
//         const status = getAttendanceStatus(record).toLowerCase();
//         return status === filters.status.toLowerCase();
//       });
//     }

//     setFilteredData(filtered);
//   };

//   const calculateStats = (data: AttendanceRecord[]) => {
//     return {
//       present: data.filter((a) => a.actualCheckIn).length,
//       absent: data.filter((a) => !a.workingToday).length,
//       late: data.filter((a) => isLateCheckIn(a.actualCheckIn)).length,
//       total: data.length,
//       regularizationsPending: data.filter(
//         (a) => a.regularizationStatus === "PENDING"
//       ).length,
//     };
//   };

//   const isLateCheckIn = (checkInTime: string | null): boolean => {
//     if (!checkInTime) return false;
//     const cutoffTime = moment(checkInTime).set({ hour: 9, minute: 45 });
//     return moment(checkInTime).isAfter(cutoffTime);
//   };

//   const getAttendanceStatus = (record: AttendanceRecord): string => {
//     if (!record.workingToday) return "Absent";
//     if (!record.actualCheckIn) return "Not Checked In";
//     if (!record.actualCheckOut) return "Working";
//     return isLateCheckIn(record.actualCheckIn) ? "Late" : "Present";
//   };

//   const handleDateFilterChange = (filter: "today" | "monthly" | "custom") => {
//     setDateFilter(filter);
//   };

//   const handleExportData = () => {
//     const csv = generateCSV(filteredData);
//     const blob = new Blob([csv], { type: "text/csv" });
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `attendance_report_${dateRange.start}_${dateRange.end}.csv`;
//     a.click();
//   };

//   const generateCSV = (data: AttendanceRecord[]): string => {
//     const headers = [
//       "Employee",
//       "Department",
//       "Date",
//       "Check In",
//       "Check Out",
//       "Status",
//       "Duration",
//     ];
//     const rows = data.map((record) => [
//       `${record.employee?.firstName} ${record.employee?.lastName}`,
//       record.employee?.Department?.name || "-",
//       moment(record.date).format("DD/MM/YYYY"),
//       record.actualCheckIn ? moment(record.actualCheckIn).format("HH:mm") : "-",
//       record.actualCheckOut
//         ? moment(record.actualCheckOut).format("HH:mm")
//         : "-",
//       getAttendanceStatus(record),
//       record.workDuration || "-",
//     ]);
//     return [headers, ...rows].map((row) => row.join(",")).join("\n");
//   };

//   // Render
//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <motion.div
//         initial={{ opacity: 0, y: -20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="flex justify-between items-center"
//       >
//         <h1 className="text-2xl font-semibold text-gray-800">
//           {currentView === "main"
//             ? "Attendance Management"
//             : currentView === "bulk"
//             ? "Bulk Attendance"
//             : "Retroactive Attendance"}
//         </h1>
//         {currentView === "main" ? (
//           <div className="flex space-x-3">
//             <button
//               onClick={() => setCurrentView("bulk")}
//               className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
//             >
//               <Users className="w-4 h-4 mr-2" />
//               Bulk Attendance
//             </button>
//             {/* <button
//               onClick={() => setCurrentView("retroactive")}
//               className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
//             >
//               <Trees className="w-4 h-4 mr-2" />
//               Retroactive Updates
//             </button> */}
//           </div>
//         ) : (
//           <button
//             onClick={() => setCurrentView("main")}
//             className="flex items-center px-6 py-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-lg"
//           >
//             <ArrowLeft className="w-5 h-5 mr-2" />
//             Back
//           </button>
//         )}
//       </motion.div>

//       {/* Content */}
//       {currentView === "main" ? (
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           className="space-y-6"
//         >
//           {/* Stats Cards : will work on this later */}

//           {/* Filters */}
//           <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-lg shadow-sm">
//             <DateFilters
//               onFilterChange={handleDateFilterChange}
//               currentFilter={dateFilter}
//             />

//             {dateFilter === "monthly" && (
//               <div className="flex space-x-2">
//                 <select
//                   className="p-2 border rounded-lg"
//                   value={selectedMonth}
//                   onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
//                 >
//                   {Array.from({ length: 12 }, (_, i) => (
//                     <option key={i + 1} value={i + 1}>
//                       {moment().month(i).format("MMMM")}
//                     </option>
//                   ))}
//                 </select>
//                 <select
//                   className="p-2 border rounded-lg"
//                   value={selectedYear}
//                   onChange={(e) => setSelectedYear(parseInt(e.target.value))}
//                 >
//                   {Array.from({ length: 5 }, (_, i) => {
//                     const year = moment().year() - 2 + i;
//                     return (
//                       <option key={year} value={year}>
//                         {year}
//                       </option>
//                     );
//                   })}
//                 </select>
//               </div>
//             )}

//             {dateFilter === "custom" && (
//               <div className="flex items-center space-x-2">
//                 <input
//                   type="date"
//                   className="p-2 border rounded-lg"
//                   value={dateRange.start}
//                   onChange={(e) =>
//                     setDateRange({ ...dateRange, start: e.target.value })
//                   }
//                 />
//                 <span className="text-gray-500">to</span>
//                 <input
//                   type="date"
//                   className="p-2 border rounded-lg"
//                   value={dateRange.end}
//                   onChange={(e) =>
//                     setDateRange({ ...dateRange, end: e.target.value })
//                   }
//                 />
//               </div>
//             )}

//             <div className="flex-1 relative">
//               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
//               <input
//                 type="text"
//                 placeholder="Search by name or email..."
//                 className="pl-10 w-full p-2 border rounded-lg"
//                 value={filters.search}
//                 onChange={(e) =>
//                   setFilters({ ...filters, search: e.target.value })
//                 }
//               />
//             </div>

//             <select
//               className="p-2 border rounded-lg"
//               value={filters.department}
//               onChange={(e) =>
//                 setFilters({ ...filters, department: e.target.value })
//               }
//             >
//               <option value="all">All Departments</option>
//               {departments.map((dept) => (
//                 <option key={dept.id} value={dept.name}>
//                   {dept.name}
//                 </option>
//               ))}
//             </select>

//             <button
//               onClick={() => fetchAttendanceData()}
//               className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100"
//             >
//               <RefreshCcw className="w-5 h-5" />
//             </button>
//           </div>

//           {/* Main Content */}
//           <div className="bg-white rounded-lg shadow-sm overflow-hidden">
//             {dateFilter === "monthly" ? (
//               <MonthlyAttendanceView
//                 attendanceData={filteredData}
//                 month={selectedMonth}
//                 year={selectedYear}
//               />
//             ) : (
//               <DailyAttendanceTable
//                 data={filteredData}
//                 loading={loading}
//                 getAttendanceStatus={getAttendanceStatus}
//                 isLateCheckIn={isLateCheckIn}
//               />
//             )}
//           </div>
//         </motion.div>
//       ) : currentView === "upload" ? (
//         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
//           <BulkAttendanceUpload />
//         </motion.div>
//       ) : currentView === "bulk" ? (
//         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
//           <BulkAttendanceManagement />
//         </motion.div>
//       ) : (
//         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
//           <RetroactiveUpdate />
//         </motion.div>
//       )}
//     </div>
//   );
// };

// const StatCard: React.FC<{
//   title: string;
//   value: number;
//   icon: React.FC<any>;
//   color: string;
// }> = ({ title, value, icon: Icon, color }) => (
//   <motion.div
//     whileHover={{ scale: 1.02 }}
//     className="bg-white p-6 rounded-lg shadow-sm"
//   >
//     <div className="flex justify-between items-start">
//       <div>
//         <p className="text-sm text-gray-600">{title}</p>
//         <p className="text-2xl font-semibold mt-2">{value}</p>
//       </div>
//       <div className={`p-3 rounded-full ${color}`}>
//         <Icon className="w-6 h-6" />
//       </div>
//     </div>
//   </motion.div>
// );

// const AttendanceStatus: React.FC<{ status: string }> = ({ status }) => {
//   const getStatusColor = () => {
//     switch (status.toLowerCase()) {
//       case "present":
//         return "bg-green-100 text-green-800";
//       case "late":
//         return "bg-yellow-100 text-yellow-800";
//       case "working":
//         return "bg-blue-100 text-blue-800";
//       case "absent":
//         return "bg-red-100 text-red-800";
//       default:
//         return "bg-gray-100 text-gray-800";
//     }
//   };

//   return (
//     <span
//       className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor()}`}
//     >
//       {status}
//     </span>
//   );
// };

// const DailyAttendanceTable: React.FC<{
//   data: AttendanceRecord[];
//   loading: boolean;
//   getAttendanceStatus: (record: AttendanceRecord) => string;
//   isLateCheckIn: (checkInTime: string | null) => boolean;
// }> = ({ data, loading, getAttendanceStatus, isLateCheckIn }) => (
//   <div className="overflow-x-auto">
//     <table className="min-w-full divide-y divide-gray-200">
//       <thead className="bg-gray-50">
//         <tr>
//           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//             Employee
//           </th>
//           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//             Department
//           </th>
//           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//             Check In
//           </th>
//           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//             Check Out
//           </th>
//           <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//             Status
//           </th>
//         </tr>
//       </thead>
//       <tbody className="bg-white divide-y divide-gray-200">
//         {loading ? (
//           <tr>
//             <td colSpan={6} className="text-center py-4">
//               <motion.div
//                 animate={{ rotate: 360 }}
//                 transition={{ duration: 1, repeat: Infinity }}
//                 className="inline-block w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full"
//               />
//             </td>
//           </tr>
//         ) : data.length === 0 ? (
//           <tr>
//             <td colSpan={6} className="text-center py-8 text-gray-500">
//               <User className="w-12 h-12 mx-auto text-gray-400 mb-2" />
//               <p>No attendance records found</p>
//             </td>
//           </tr>
//         ) : (
//           data.map((record, index) => (
//             <motion.tr
//               key={record.id}
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               transition={{ delay: index * 0.05 }}
//               className="hover:bg-gray-50"
//             >
//               <td className="px-6 py-4 whitespace-nowrap">
//                 <div className="flex items-center">
//                   <div className="ml-4">
//                     <div className="text-sm font-medium text-gray-900">
//                       {record.employee?.firstName} {record.employee?.lastName}
//                     </div>
//                     <div className="text-sm text-gray-500">
//                       {record.employee?.email}
//                     </div>
//                   </div>
//                 </div>
//               </td>
//               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                 {record.employee?.Department?.name || "-"}
//               </td>
//               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                 <span
//                   className={
//                     isLateCheckIn(record.actualCheckIn) ? "text-red-600" : ""
//                   }
//                 >
//                   {record.actualCheckIn
//                     ? moment(record.actualCheckIn).format("HH:mm")
//                     : "-"}
//                 </span>
//               </td>
//               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                 {record.actualCheckOut
//                   ? moment(record.actualCheckOut).format("HH:mm")
//                   : "-"}
//               </td>
//               <td className="px-6 py-4 whitespace-nowrap">
//                 <AttendanceStatus status={getAttendanceStatus(record)} />
//               </td>
//               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                 {record.workDuration || "-"}
//               </td>
//             </motion.tr>
//           ))
//         )}
//       </tbody>
//     </table>
//   </div>
// );

// export default AttendanceManagement;

//2 mbl
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Clock,
  Users,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Search,
  Calendar,
  RefreshCcw,
  User,
  Download,
  Upload,
  ArrowLeft,
  PanelsTopBottom,
  Trees,
} from "lucide-react";
import api from "../../utils/api";
import moment from "moment-timezone";
import DateFilters from "./DateFilters";
import MonthlyAttendanceView from "./MonthlyAttendanceView";
import BulkAttendanceManagement from "./BulkAttendanceManagement";
// import BulkAttendanceUpload from "./BulkAttendanceUpload";
// import RetroactiveUpdate from "./RetroactiveUpdate";
// Types and Interfaces
interface Department {
  id: number;
  name: string;
}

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

interface AttendanceRecord {
  id: number;
  empId: string;
  date: string;
  actualCheckIn: string | null;
  actualCheckOut: string | null;
  workingToday: boolean;
  workDuration: string | null;
  employee?: Employee;
  regularizationType?: string;
  regularizationStatus?: string;
}

interface DateRange {
  start: string;
  end: string;
}

interface AttendanceFilters {
  department: string;
  status: string;
  search: string;
}

interface AttendanceStats {
  present: number;
  absent: number;
  late: number;
  total: number;
  regularizationsPending: number;
}

const AttendanceManagement: React.FC = () => {
  // State Management
  const [dateFilter, setDateFilter] = useState<"today" | "monthly" | "custom">(
    "today"
  );
  const [dateRange, setDateRange] = useState<DateRange>({
    start: moment().format("YYYY-MM-DD"),
    end: moment().format("YYYY-MM-DD"),
  });
  const [currentView, setCurrentView] = useState<
    "main" | "upload" | "bulk" | "retroactive"
  >("main");
  const [selectedMonth, setSelectedMonth] = useState(moment().month() + 1);
  const [selectedYear, setSelectedYear] = useState(moment().year());
  const [departments, setDepartments] = useState<Department[]>([]);
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
  const [filteredData, setFilteredData] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<AttendanceFilters>({
    department: "all",
    status: "all",
    search: "",
  });
  const [stats, setStats] = useState<AttendanceStats>({
    present: 0,
    absent: 0,
    late: 0,
    total: 0,
    regularizationsPending: 0,
  });

  // Effects
  useEffect(() => {
    if (dateFilter === "today") {
      setDateRange({
        start: moment().format("YYYY-MM-DD"),
        end: moment().format("YYYY-MM-DD"),
      });
    } else if (dateFilter === "monthly") {
      setDateRange({
        start: moment(`${selectedYear}-${selectedMonth}-01`).format(
          "YYYY-MM-DD"
        ),
        end: moment(`${selectedYear}-${selectedMonth}-01`)
          .endOf("month")
          .format("YYYY-MM-DD"),
      });
    }
  }, [dateFilter, selectedMonth, selectedYear]);

  useEffect(() => {
    fetchAttendanceData();
    fetchDepartments();
  }, [dateRange]);

  useEffect(() => {
    filterAttendanceData();
  }, [attendanceData, filters]);

  // API Calls and Data Fetching
  const fetchDepartments = async () => {
    try {
      const response = await api.get("/departments");
      setDepartments(response.data);
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };

  const fetchAttendanceData = async () => {
    try {
      setLoading(true);
      const formattedStartDate = moment(dateRange.start).format("YYYY-MM-DD");
      const formattedEndDate = moment(dateRange.end).format("YYYY-MM-DD");

      const response = await api.get("/employee-attendances", {
        params: {
          startDate: formattedStartDate,
          endDate: formattedEndDate,
          includeLeave: true, // Add this parameter to include leave records
        },
      });

      // Process attendance data to mark leave days
      const processedData = response.data.map((record: any) => ({
        ...record,
        workingToday:
          record.AttendanceType?.shortLeaveType === "ABS"
            ? false
            : record.workingToday,
      }));

      setAttendanceData(processedData);
      const stats = calculateStats(processedData);
      setStats(stats);
    } catch (error) {
      console.error("Error fetching attendance data:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterAttendanceData = () => {
    let filtered = [...attendanceData];

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter((record) => {
        const fullName =
          `${record.employee?.firstName} ${record.employee?.lastName}`.toLowerCase();
        const email = record.employee?.email?.toLowerCase() || "";
        return fullName.includes(searchTerm) || email.includes(searchTerm);
      });
    }

    if (filters.department !== "all") {
      filtered = filtered.filter(
        (record) => record.employee?.Department?.name === filters.department
      );
    }

    if (filters.status !== "all") {
      filtered = filtered.filter((record) => {
        const status = getAttendanceStatus(record).toLowerCase();
        return status === filters.status.toLowerCase();
      });
    }

    setFilteredData(filtered);
  };

  const calculateStats = (data: AttendanceRecord[]) => {
    return {
      present: data.filter((a) => a.actualCheckIn).length,
      absent: data.filter((a) => !a.workingToday).length,
      late: data.filter((a) => isLateCheckIn(a.actualCheckIn)).length,
      total: data.length,
      regularizationsPending: data.filter(
        (a) => a.regularizationStatus === "PENDING"
      ).length,
    };
  };

  const isLateCheckIn = (checkInTime: string | null): boolean => {
    if (!checkInTime) return false;
    const cutoffTime = moment(checkInTime).set({ hour: 9, minute: 45 });
    return moment(checkInTime).isAfter(cutoffTime);
  };

  const getAttendanceStatus = (record: AttendanceRecord): string => {
    if (!record.workingToday) return "Absent";
    if (!record.actualCheckIn) return "Not Checked In";
    if (!record.actualCheckOut) return "Working";
    return isLateCheckIn(record.actualCheckIn) ? "Late" : "Present";
  };

  const handleDateFilterChange = (filter: "today" | "monthly" | "custom") => {
    setDateFilter(filter);
  };

  const handleExportData = () => {
    const csv = generateCSV(filteredData);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance_report_${dateRange.start}_${dateRange.end}.csv`;
    a.click();
  };

  const generateCSV = (data: AttendanceRecord[]): string => {
    const headers = [
      "Employee",
      "Department",
      "Date",
      "Check In",
      "Check Out",
      "Status",
      "Duration",
    ];
    const rows = data.map((record) => [
      `${record.employee?.firstName} ${record.employee?.lastName}`,
      record.employee?.Department?.name || "-",
      moment(record.date).format("DD/MM/YYYY"),
      record.actualCheckIn ? moment(record.actualCheckIn).format("HH:mm") : "-",
      record.actualCheckOut
        ? moment(record.actualCheckOut).format("HH:mm")
        : "-",
      getAttendanceStatus(record),
      record.workDuration || "-",
    ]);
    return [headers, ...rows].map((row) => row.join(",")).join("\n");
  };

  // Render
  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <h1 className="text-2xl font-semibold text-gray-800">
          {currentView === "main"
            ? "Attendance Management"
            : currentView === "bulk"
            ? "Bulk Attendance"
            : "Retroactive Attendance"}
        </h1>
        {currentView === "main" ? (
          <div className="flex space-x-3">
            <button
              onClick={() => setCurrentView("bulk")}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Users className="w-4 h-4 mr-2" />
              Bulk Attendance
            </button>
          </div>
        ) : (
          <button
            onClick={() => setCurrentView("main")}
            className="flex items-center px-6 py-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-lg"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </button>
        )}
      </motion.div>

      {/* Content */}
      {currentView === "main" ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          {/* Stats Cards : will work on this later */}

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-lg shadow-sm">
            <DateFilters
              onFilterChange={handleDateFilterChange}
              currentFilter={dateFilter}
            />

            {dateFilter === "monthly" && (
              <div className="flex space-x-2">
                <select
                  className="p-2 border rounded-lg"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {moment().month(i).format("MMMM")}
                    </option>
                  ))}
                </select>
                <select
                  className="p-2 border rounded-lg"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                >
                  {Array.from({ length: 5 }, (_, i) => {
                    const year = moment().year() - 2 + i;
                    return (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            {dateFilter === "custom" && (
              <div className="flex items-center space-x-2">
                <input
                  type="date"
                  className="p-2 border rounded-lg"
                  value={dateRange.start}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, start: e.target.value })
                  }
                />
                <span className="text-gray-500">to</span>
                <input
                  type="date"
                  className="p-2 border rounded-lg"
                  value={dateRange.end}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, end: e.target.value })
                  }
                />
              </div>
            )}

            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or email..."
                className="pl-10 w-full p-2 border rounded-lg"
                value={filters.search}
                onChange={(e) =>
                  setFilters({ ...filters, search: e.target.value })
                }
              />
            </div>

            <select
              className="p-2 border rounded-lg"
              value={filters.department}
              onChange={(e) =>
                setFilters({ ...filters, department: e.target.value })
              }
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.name}>
                  {dept.name}
                </option>
              ))}
            </select>

            <button
              onClick={() => fetchAttendanceData()}
              className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100"
            >
              <RefreshCcw className="w-5 h-5" />
            </button>
          </div>

          {/* Main Content */}
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            {dateFilter === "monthly" ? (
              <MonthlyAttendanceView
                attendanceData={filteredData}
                month={selectedMonth}
                year={selectedYear}
              />
            ) : (
              <DailyAttendanceTable
                data={filteredData}
                loading={loading}
                getAttendanceStatus={getAttendanceStatus}
                isLateCheckIn={isLateCheckIn}
              />
            )}
          </div>
        </motion.div>
      ) : currentView === "upload" ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <BulkAttendanceUpload />
        </motion.div>
      ) : currentView === "bulk" ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <BulkAttendanceManagement />
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <RetroactiveUpdate />
        </motion.div>
      )}
    </div>
  );
};

const StatCard: React.FC<{
  title: string;
  value: number;
  icon: React.FC<any>;
  color: string;
}> = ({ title, value, icon: Icon, color }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="bg-white p-6 rounded-lg shadow-sm"
  >
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm text-gray-600">{title}</p>
        <p className="text-2xl font-semibold mt-2">{value}</p>
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  </motion.div>
);

const AttendanceStatus: React.FC<{ status: string }> = ({ status }) => {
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

// Update DailyAttendanceTable component with responsive design
const DailyAttendanceTable: React.FC<{
  data: AttendanceRecord[];
  loading: boolean;
  getAttendanceStatus: (record: AttendanceRecord) => string;
  isLateCheckIn: (checkInTime: string | null) => boolean;
}> = ({ data, loading, getAttendanceStatus, isLateCheckIn }) => (
  <div>
    {/* Mobile View - Card Layout */}
    <div className="md:hidden space-y-4 px-4">
      {loading ? (
        <div className="flex justify-center py-8">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity }}
            className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full"
          />
        </div>
      ) : data.length === 0 ? (
        <div className="text-center py-8">
          <User className="w-12 h-12 mx-auto text-gray-400 mb-2" />
          <p className="text-gray-500">No attendance records found</p>
        </div>
      ) : (
        data.map((record, index) => (
          <motion.div
            key={record.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white rounded-lg border border-gray-200 p-4 space-y-3"
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="font-medium text-gray-900">
                  {record.employee?.firstName} {record.employee?.lastName}
                </div>
                <div className="text-xs text-gray-500">
                  {record.employee?.email}
                </div>
              </div>
              <AttendanceStatus status={getAttendanceStatus(record)} />
            </div>

            <div className="text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">Department:</span>
                <span className="font-medium">
                  {record.employee?.Department?.name || "-"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Check In:</span>
                <span
                  className={
                    isLateCheckIn(record.actualCheckIn)
                      ? "text-red-600 font-medium"
                      : "font-medium"
                  }
                >
                  {record.actualCheckIn
                    ? moment(record.actualCheckIn).format("HH:mm")
                    : "-"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Check Out:</span>
                <span className="font-medium">
                  {record.actualCheckOut
                    ? moment(record.actualCheckOut).format("HH:mm")
                    : "-"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Duration:</span>
                <span className="font-medium">
                  {record.workDuration || "-"}
                </span>
              </div>
            </div>
          </motion.div>
        ))
      )}
    </div>

    {/* Desktop View - Table Layout */}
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
              Check In
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Check Out
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Duration
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {loading ? (
            <tr>
              <td colSpan={6} className="text-center py-4">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="inline-block w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full"
                />
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={6} className="text-center py-8 text-gray-500">
                <User className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                <p>No attendance records found</p>
              </td>
            </tr>
          ) : (
            data.map((record) => (
              <tr key={record.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {record.employee?.firstName} {record.employee?.lastName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {record.employee?.email}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {record.employee?.Department?.name || "-"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <span
                    className={
                      isLateCheckIn(record.actualCheckIn) ? "text-red-600" : ""
                    }
                  >
                    {record.actualCheckIn
                      ? moment(record.actualCheckIn).format("HH:mm")
                      : "-"}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {record.actualCheckOut
                    ? moment(record.actualCheckOut).format("HH:mm")
                    : "-"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <AttendanceStatus status={getAttendanceStatus(record)} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {record.workDuration || "-"}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);

export default AttendanceManagement;
