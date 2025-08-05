// import React, { useState, useEffect } from "react";
// import api from "../../utils/api";
// import moment from "moment-timezone";

// const LeaveStatusCell = ({ attendance, date, isSunday }) => {
//   const [leaveTypes, setLeaveTypes] = useState({});
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     const fetchLeaveTypes = async () => {
//       try {
//         const response = await api.get("/leave-types");
//         const leaveTypeMap = response.data.reduce((acc, type) => {
//           acc[type.shortLeaveType] = {
//             color: getColorForLeaveType(type.shortLeaveType),
//             name: type.name,
//             description: type.description,
//           };
//           return acc;
//         }, {});
//         setLeaveTypes(leaveTypeMap);
//       } catch (error) {
//         console.error("Error fetching leave types:", error);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchLeaveTypes();
//   }, []);

//   const getColorForLeaveType = (shortLeaveType) => {
//     const colors = {
//       PL: "bg-blue-100 text-blue-800 border border-blue-200",
//       SL: "bg-red-100 text-red-800 border border-red-200",
//       CL: "bg-yellow-100 text-yellow-800 border border-yellow-200",
//       COM: "bg-purple-100 text-purple-800 border border-purple-200",
//       WO: "bg-gray-100 text-gray-600 border border-gray-200",
//     };
//     return (
//       colors[shortLeaveType] ||
//       "bg-gray-50 text-gray-400 border border-gray-100"
//     );
//   };

//   const getStatus = () => {
//     if (isSunday) return { display: "WO", color: getColorForLeaveType("WO") };
//     if (!attendance)
//       return {
//         display: "-",
//         color: "bg-gray-50 text-gray-400 border border-gray-100",
//       };

//     if (attendance.AttendanceType?.shortLeaveType) {
//       return {
//         display: attendance.AttendanceType.shortLeaveType,
//         color:
//           leaveTypes[attendance.AttendanceType.shortLeaveType]?.color ||
//           "bg-gray-50",
//       };
//     }

//     if (attendance.actualCheckIn) {
//       const checkInTime = moment(attendance.actualCheckIn);
//       const cutoffTime = moment(attendance.actualCheckIn).set({
//         hour: 9,
//         minute: 45,
//         second: 0,
//       });
//       const isLate = checkInTime.isAfter(cutoffTime);

//       return {
//         display: isLate ? "L" : "P",
//         color: isLate
//           ? "bg-yellow-100 text-yellow-800 border border-yellow-200"
//           : "bg-green-100 text-green-800 border border-green-200",
//       };
//     }

//     return {
//       display: "A",
//       color: "bg-red-100 text-red-800 border border-red-200",
//     };
//   };

//   const getTooltipContent = () => {
//     const dateStr = date.format("DD MMM YYYY");

//     if (isSunday) return `${dateStr} - Sunday`;
//     if (!attendance) return `${dateStr} - No Record`;

//     if (attendance.AttendanceType) {
//       const leaveType = leaveTypes[attendance.AttendanceType.shortLeaveType];
//       return `${dateStr}\n${
//         leaveType?.name || attendance.AttendanceType.shortLeaveType
//       }\n${attendance.AttendanceType.natureType || ""}`;
//     }

//     if (attendance.actualCheckIn) {
//       return `${dateStr}\nCheck In: ${moment(attendance.actualCheckIn).format(
//         "HH:mm"
//       )}\n${
//         attendance.actualCheckOut
//           ? `Check Out: ${moment(attendance.actualCheckOut).format("HH:mm")}`
//           : "Not Checked Out"
//       }`;
//     }

//     return `${dateStr} - Absent`;
//   };

//   if (isLoading) {
//     return (
//       <div className="w-7 h-7 bg-gray-50 rounded-full flex items-center justify-center">
//         ...
//       </div>
//     );
//   }

//   const status = getStatus();

//   return (
//     <div className="relative group">
//       <div
//         className={`w-7 h-7 ${status.color} rounded-full flex items-center justify-center cursor-help mx-auto text-xs font-medium`}
//       >
//         {status.display}
//       </div>

//       <div className="invisible group-hover:visible absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg whitespace-pre-line z-50 min-w-[150px]">
//         {getTooltipContent()}
//         <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900"></div>
//       </div>
//     </div>
//   );
// };

// export default LeaveStatusCell;
