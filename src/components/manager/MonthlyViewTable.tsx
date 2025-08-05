// import React, { useMemo } from "react";
// import moment from "moment-timezone";
// import { motion } from "framer-motion";
// import { Building } from "lucide-react";

// interface Department {
//   id: number;
//   name: string;
// }

// interface Employee {
//   id: string;
//   firstName: string;
//   lastName: string;
//   email: string;
//   Department?: Department;
// }

// interface Attendance {
//   date: string;
//   actualCheckIn: string | null;
//   actualCheckOut: string | null;
//   workingToday: boolean;
// }

// interface AttendanceRecord {
//   employee: Employee;
//   attendances: Attendance[];
// }

// interface MonthlyViewTableProps {
//   data: AttendanceRecord[];
//   selectedDate: moment.Moment;
// }

// const MonthlyViewTable: React.FC<MonthlyViewTableProps> = ({
//   data,
//   selectedDate,
// }) => {
//   const today = useMemo(() => moment().startOf("day"), []);
//   const days = useMemo(() => {
//     return Array.from({ length: selectedDate.daysInMonth() }, (_, i) => i + 1);
//   }, [selectedDate]);

//   const findAttendanceForDate = (record: AttendanceRecord, day: number) => {
//     const date = moment(selectedDate).date(day).format("YYYY-MM-DD");
//     const attendance = record.attendances.find(
//       (att) => moment(att.date).format("YYYY-MM-DD") === date
//     );
//     return attendance;
//   };

//   const isLateCheckIn = (checkInTime: string | null): boolean => {
//     if (!checkInTime) return false;
//     const checkIn = moment(checkInTime);
//     const cutoffTime = moment(checkInTime).set({
//       hour: 9,
//       minute: 45,
//       second: 0,
//     });
//     return checkIn.isAfter(cutoffTime);
//   };

//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case "P":
//         return "bg-green-100 text-green-800 border border-green-200";
//       case "A":
//         return "bg-red-100 text-red-800 border border-red-200";
//       case "L":
//         return "bg-yellow-100 text-yellow-800 border border-yellow-200";
//       case "WO":
//         return "bg-gray-100 text-gray-600 border border-gray-200";
//       case "-":
//         return "bg-gray-50 text-gray-400 border border-gray-100";
//       default:
//         return "bg-gray-50 text-gray-400 border border-gray-100";
//     }
//   };

//   const generateTooltip = (
//     status: string,
//     date: moment.Moment,
//     attendance?: Attendance
//   ) => {
//     const dateStr = date.format("DD MMM YYYY");
//     const isCurrentDay = date.isSame(today, "day");

//     switch (status) {
//       case "P":
//       case "L":
//         return `${dateStr}
// Check In: ${
//           attendance?.actualCheckIn
//             ? moment(attendance.actualCheckIn).format("HH:mm")
//             : "N/A"
//         }
// Check Out: ${
//           attendance?.actualCheckOut
//             ? moment(attendance.actualCheckOut).format("HH:mm")
//             : "N/A"
//         }`;
//       case "WO":
//         return `${dateStr} - Sunday`;
//       case "-":
//         return `${dateStr} - Upcoming`;
//       case "A":
//         return `${dateStr} - ${isCurrentDay ? "Not Checked In" : "Absent"}`;
//       default:
//         return dateStr;
//     }
//   };

//   const getDateStatus = (date: moment.Moment, attendance?: Attendance) => {
//     const isSunday = date.day() === 0;
//     const isFutureDate = date.isAfter(today);
//     const isPastDate = date.isBefore(today, "day");
//     const isToday = date.isSame(today, "day");

//     if (isSunday) {
//       return "WO";
//     }

//     if (isFutureDate) {
//       return "-";
//     }

//     if (attendance) {
//       if (attendance.actualCheckIn) {
//         return isLateCheckIn(attendance.actualCheckIn) ? "L" : "P";
//       } else if (!attendance.workingToday) {
//         return "A";
//       }
//     }

//     // For today and past dates without attendance
//     return isPastDate ? "A" : attendance?.workingToday === false ? "A" : "L";
//   };

//   return (
//     <div className="overflow-hidden border border-gray-200 rounded-lg">
//       <div className="overflow-auto max-h-[calc(100vh-250px)]">
//         <table className="w-full border-collapse min-w-max">
//           <thead>
//             <tr className="bg-gray-50 border-b border-gray-200">
//               <th className="sticky left-0 z-20 bg-gray-50 px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[180px] border-r border-gray-200">
//                 Employee
//               </th>
//               {days.map((day) => {
//                 const date = moment(selectedDate).date(day);
//                 const isSunday = date.day() === 0;
//                 const isToday = date.isSame(today, "day");
//                 return (
//                   <th
//                     key={day}
//                     className={`px-1 py-3 text-center text-xs font-medium uppercase tracking-wider w-[36px] border-r border-gray-200
//                       ${isSunday ? "text-red-500" : ""}
//                       ${isToday ? "bg-blue-50" : ""}`}
//                   >
//                     <div className="flex flex-col">
//                       <span>{day}</span>
//                       <span className="text-[10px]">{date.format("ddd")}</span>
//                     </div>
//                   </th>
//                 );
//               })}
//               <th className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[70px] bg-gray-50 border-r border-gray-200">
//                 Present
//               </th>
//               <th className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[70px] bg-gray-50 border-r border-gray-200">
//                 Late
//               </th>
//               <th className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[70px] bg-gray-50 border-r border-gray-200">
//                 Absent
//               </th>
//               <th className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[70px] bg-gray-50">
//                 Sunday
//               </th>
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-200">
//             {data.map((record, index) => {
//               const monthlyStats = {
//                 present: 0,
//                 late: 0,
//                 absent: 0,
//                 sundays: 0,
//               };

//               return (
//                 <motion.tr
//                   key={record.employee.id}
//                   initial={{ opacity: 0 }}
//                   animate={{ opacity: 1 }}
//                   transition={{ duration: 0.3, delay: index * 0.05 }}
//                   className="hover:bg-gray-50"
//                 >
//                   <td className="sticky left-0 z-10 bg-white px-4 py-3 whitespace-nowrap border-r border-gray-200">
//                     <div className="flex flex-col">
//                       <span className="text-sm font-medium text-gray-900">
//                         {record.employee.firstName} {record.employee.lastName}
//                       </span>
//                       <div className="flex items-center text-xs text-gray-500">
//                         <Building className="w-3 h-3 mr-1" />
//                         {record.employee.Department?.name || "No Department"}
//                       </div>
//                     </div>
//                   </td>

//                   {days.map((day) => {
//                     const date = moment(selectedDate).date(day);
//                     const attendance = findAttendanceForDate(record, day);
//                     const status = getDateStatus(date, attendance);

//                     // Update stats
//                     if (status === "P") monthlyStats.present++;
//                     if (status === "L") monthlyStats.late++;
//                     if (status === "A") monthlyStats.absent++;
//                     if (status === "WO") monthlyStats.sundays++;

//                     return (
//                       <td
//                         key={day}
//                         className={`px-1 py-3 border-r border-gray-200
//                           ${date.isSame(today, "day") ? "bg-blue-50" : ""}`}
//                       >
//                         <div
//                           className={`text-center text-xs font-medium rounded-full w-7 h-7 flex items-center justify-center mx-auto cursor-help
//                             ${getStatusColor(status)}`}
//                           title={generateTooltip(status, date, attendance)}
//                         >
//                           {status}
//                         </div>
//                       </td>
//                     );
//                   })}

//                   <td className="px-2 py-3 text-center font-medium text-green-600 bg-gray-50 border-r border-gray-200">
//                     {monthlyStats.present}
//                   </td>
//                   <td className="px-2 py-3 text-center font-medium text-yellow-600 bg-gray-50 border-r border-gray-200">
//                     {monthlyStats.late}
//                   </td>
//                   <td className="px-2 py-3 text-center font-medium text-red-600 bg-gray-50 border-r border-gray-200">
//                     {monthlyStats.absent}
//                   </td>
//                   <td className="px-2 py-3 text-center font-medium text-gray-600 bg-gray-50">
//                     {monthlyStats.sundays}
//                   </td>
//                 </motion.tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// };

// export default MonthlyViewTable;
