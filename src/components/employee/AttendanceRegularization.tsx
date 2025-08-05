// // import React, { useState, useEffect } from "react";
// // import { motion } from "framer-motion";
// // import { Clock, AlertCircle, Calendar, FileText, Send } from "lucide-react";
// // import api from "../../utils/api";
// // import { useAuth } from "../../contexts/AuthContext";
// // import moment from "moment-timezone";

// // interface RegularizationRequest {
// //   id: number;
// //   empId: number;
// //   date: string;
// //   requestType: "CHECK_IN" | "CHECK_OUT";
// //   requestedTime: string;
// //   reason: string;
// //   status: "PENDING" | "APPROVED" | "REJECTED";
// //   comments?: string;
// // }

// // const AttendanceRegularization: React.FC = () => {
// //   const [requests, setRequests] = useState<RegularizationRequest[]>([]);
// //   const [loading, setLoading] = useState(true);
// //   const [error, setError] = useState<string | null>(null);
// //   const { user } = useAuth();

// //   // Form state
// //   const [date, setDate] = useState(moment().format("YYYY-MM-DD"));
// //   const [requestType, setRequestType] = useState<"CHECK_IN" | "CHECK_OUT">(
// //     "CHECK_IN"
// //   );
// //   const [requestedTime, setRequestedTime] = useState(moment().format("HH:mm"));
// //   const [reason, setReason] = useState("");

// //   useEffect(() => {
// //     if (user) {
// //       fetchRequests();
// //     }
// //   }, [user]);

// //   const fetchRequests = async () => {
// //     try {
// //       const response = await api.get("/attendance-regularization/employee");
// //       setRequests(response.data);
// //       setError(null);
// //     } catch (error: any) {
// //       console.error("Error fetching regularization requests:", error);
// //       setError(error.response?.data?.message || "Failed to fetch requests");
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const handleSubmit = async (e: React.FormEvent) => {
// //     e.preventDefault();
// //     try {
// //       const requestData = {
// //         date,
// //         requestType,
// //         requestedTime: `${date}T${requestedTime}:00`,
// //         reason,
// //       };

// //       await api.post("/attendance-regularization", requestData);
// //       fetchRequests();

// //       // Reset form
// //       setDate(moment().format("YYYY-MM-DD"));
// //       setRequestType("CHECK_IN");
// //       setRequestedTime(moment().format("HH:mm"));
// //       setReason("");

// //       setError(null);
// //     } catch (error: any) {
// //       console.error("Error submitting regularization request:", error);
// //       setError(error.response?.data?.message || "Failed to submit request");
// //     }
// //   };

// //   const getStatusBadgeColor = (status: string) => {
// //     switch (status) {
// //       case "APPROVED":
// //         return "bg-green-100 text-green-800 border border-green-200";
// //       case "REJECTED":
// //         return "bg-red-100 text-red-800 border border-red-200";
// //       default:
// //         return "bg-yellow-100 text-yellow-800 border border-yellow-200";
// //     }
// //   };

// //   if (loading) {
// //     return (
// //       <div className="flex justify-center items-center min-h-[400px]">
// //         <motion.div
// //           animate={{ rotate: 360 }}
// //           transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
// //           className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"
// //         />
// //       </div>
// //     );
// //   }

// //   return (
// //     <div className="space-y-6">
// //       {/* New Request Form */}
// //       <motion.div
// //         initial={{ opacity: 0, y: 20 }}
// //         animate={{ opacity: 1, y: 0 }}
// //         className="bg-white rounded-xl shadow-lg p-6"
// //       >
// //         <h2 className="text-xl font-semibold mb-4 flex items-center">
// //           <Clock className="w-5 h-5 mr-2 text-blue-500" />
// //           Request Attendance Regularization
// //         </h2>

// //         {error && (
// //           <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded">
// //             <div className="flex items-center">
// //               <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
// //               <span className="text-red-700">{error}</span>
// //             </div>
// //           </div>
// //         )}

// //         <form onSubmit={handleSubmit} className="space-y-4">
// //           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
// //             <div>
// //               <label className="block text-sm font-medium text-gray-700 mb-1">
// //                 Date
// //               </label>
// //               <input
// //                 type="date"
// //                 value={date}
// //                 onChange={(e) => setDate(e.target.value)}
// //                 className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-200"
// //                 required
// //               />
// //             </div>

// //             <div>
// //               <label className="block text-sm font-medium text-gray-700 mb-1">
// //                 Request Type
// //               </label>
// //               <select
// //                 value={requestType}
// //                 onChange={(e) =>
// //                   setRequestType(e.target.value as "CHECK_IN" | "CHECK_OUT")
// //                 }
// //                 className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-200"
// //                 required
// //               >
// //                 <option value="CHECK_IN">Check In</option>
// //                 <option value="CHECK_OUT">Check Out</option>
// //               </select>
// //             </div>

// //             <div>
// //               <label className="block text-sm font-medium text-gray-700 mb-1">
// //                 Requested Time
// //               </label>
// //               <input
// //                 type="time"
// //                 value={requestedTime}
// //                 onChange={(e) => setRequestedTime(e.target.value)}
// //                 className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-200"
// //                 required
// //               />
// //             </div>
// //           </div>

// //           <div>
// //             <label className="block text-sm font-medium text-gray-700 mb-1">
// //               Reason
// //             </label>
// //             <textarea
// //               value={reason}
// //               onChange={(e) => setReason(e.target.value)}
// //               rows={3}
// //               className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-200"
// //               required
// //             />
// //           </div>

// //           <button
// //             type="submit"
// //             className="w-full bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center justify-center gap-2"
// //           >
// //             <Send className="w-4 h-4" />
// //             Submit Request
// //           </button>
// //         </form>
// //       </motion.div>

// //       {/* Request History */}
// //       <motion.div
// //         initial={{ opacity: 0, y: 20 }}
// //         animate={{ opacity: 1, y: 0 }}
// //         className="bg-white rounded-xl shadow-lg p-6"
// //       >
// //         <h2 className="text-xl font-semibold mb-4 flex items-center">
// //           <FileText className="w-5 h-5 mr-2 text-blue-500" />
// //           Regularization History
// //         </h2>

// //         {requests.length === 0 ? (
// //           <div className="text-center py-8 text-gray-500">
// //             No regularization requests found
// //           </div>
// //         ) : (
// //           <div className="overflow-x-auto">
// //             <table className="min-w-full divide-y divide-gray-200">
// //               <thead className="bg-gray-50">
// //                 <tr>
// //                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
// //                     Date
// //                   </th>
// //                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
// //                     Type
// //                   </th>
// //                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
// //                     Requested Time
// //                   </th>
// //                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
// //                     Status
// //                   </th>
// //                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
// //                     Comments
// //                   </th>
// //                 </tr>
// //               </thead>
// //               <tbody className="bg-white divide-y divide-gray-200">
// //                 {requests.map((request) => (
// //                   <tr key={request.id}>
// //                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
// //                       {moment(request.date).format("MMM D, YYYY")}
// //                     </td>
// //                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
// //                       {request.requestType === "CHECK_IN"
// //                         ? "Check In"
// //                         : "Check Out"}
// //                     </td>
// //                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
// //                       {moment(request.requestedTime).format("hh:mm A")}
// //                     </td>
// //                     <td className="px-6 py-4 whitespace-nowrap">
// //                       <span
// //                         className={`px-2 py-1 text-xs rounded-full ${getStatusBadgeColor(
// //                           request.status
// //                         )}`}
// //                       >
// //                         {request.status}
// //                       </span>
// //                     </td>
// //                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
// //                       {request.comments || "-"}
// //                     </td>
// //                   </tr>
// //                 ))}
// //               </tbody>
// //             </table>
// //           </div>
// //         )}
// //       </motion.div>
// //     </div>
// //   );
// // };

// // export default AttendanceRegularization;

// import React, { useState, useEffect } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   Clock,
//   AlertCircle,
//   Calendar,
//   FileText,
//   Send,
//   X,
//   Loader,
//   Filter,
//   Check,
//   XCircle,
//   CalendarDays,
// } from "lucide-react";
// import api from "../../utils/api";
// import { useAuth } from "../../contexts/AuthContext";
// import moment from "moment-timezone";

// // Types and Interfaces
// interface RegularizationRequest {
//   id: number;
//   empId: number;
//   dates: string[];
//   requestType: "CHECK_IN" | "CHECK_OUT" | "BOTH";
//   requestedInTime?: string;
//   requestedOutTime?: string;
//   status: "PENDING" | "APPROVED" | "REJECTED";
//   comments?: string;
//   reviewedBy?: number;
//   reviewedAt?: string;
// }

// interface SelectedDate {
//   date: string;
//   enabled: boolean;
// }

// interface ErrorState {
//   message: string;
//   type: "error" | "warning" | "info";
// }

// const AttendanceRegularization: React.FC = () => {
//   // State Management
//   const [requests, setRequests] = useState<RegularizationRequest[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState<ErrorState | null>(null);
//   const [notification, setNotification] = useState<{
//     message: string;
//     type: "success" | "error" | "warning";
//     show: boolean;
//   } | null>(null);
//   const { user } = useAuth();

//   // Form State
//   const [selectedDates, setSelectedDates] = useState<SelectedDate[]>([]);
//   const [requestType, setRequestType] = useState<
//     "CHECK_IN" | "CHECK_OUT" | "BOTH"
//   >("BOTH");
//   const [requestedInTime, setRequestedInTime] = useState("09:45");
//   const [requestedOutTime, setRequestedOutTime] = useState("18:30");
//   const [calendarVisible, setCalendarVisible] = useState(false);

//   // Constants
//   const MAX_DAYS_SELECTION = 14;
//   const STANDARD_CHECK_IN = "09:45";
//   const STANDARD_CHECK_OUT = "18:30";

//   // Initialize calendar dates
//   useEffect(() => {
//     const today = moment();
//     const dates: SelectedDate[] = [];

//     for (let i = 6; i >= 0; i--) {
//       const date = today.clone().subtract(i, "days");
//       dates.push({
//         date: date.format("YYYY-MM-DD"),
//         enabled: false,
//       });
//     }

//     setSelectedDates(dates);
//   }, []);

//   // Notification Component
//   const Notification: React.FC<{
//     notification: {
//       message: string;
//       type: "success" | "error" | "warning";
//       show: boolean;
//     } | null;
//   }> = ({ notification }) => {
//     if (!notification?.show) return null;

//     const bgColor = {
//       success: "bg-green-100 border-green-500 text-green-700",
//       error: "bg-red-100 border-red-500 text-red-700",
//       warning: "bg-yellow-100 border-yellow-500 text-yellow-700",
//     }[notification.type];

//     return (
//       <motion.div
//         initial={{ opacity: 0, y: -20 }}
//         animate={{ opacity: 1, y: 0 }}
//         exit={{ opacity: 0, y: -20 }}
//         className={`fixed top-4 right-4 p-4 rounded-lg border-l-4 shadow-lg ${bgColor} z-50`}
//       >
//         <div className="flex items-center">
//           {notification.type === "success" && (
//             <Check className="w-5 h-5 mr-2" />
//           )}
//           {notification.type === "error" && (
//             <XCircle className="w-5 h-5 mr-2" />
//           )}
//           {notification.type === "warning" && (
//             <AlertCircle className="w-5 h-5 mr-2" />
//           )}
//           <p>{notification.message}</p>
//         </div>
//       </motion.div>
//     );
//   };

//   // Calendar Component
//   const Calendar: React.FC<{
//     dates: SelectedDate[];
//     onToggleDate: (date: string) => void;
//     onClose: () => void;
//   }> = ({ dates, onToggleDate, onClose }) => {
//     return (
//       <motion.div
//         initial={{ opacity: 0, scale: 0.95 }}
//         animate={{ opacity: 1, scale: 1 }}
//         exit={{ opacity: 0, scale: 0.95 }}
//         className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
//       >
//         <div className="bg-white rounded-xl shadow-lg p-6 max-w-md w-full mx-4">
//           <div className="flex justify-between items-center mb-4">
//             <h3 className="text-lg font-medium">Select Dates</h3>
//             <button
//               onClick={onClose}
//               className="text-gray-400 hover:text-gray-500"
//             >
//               <X className="w-5 h-5" />
//             </button>
//           </div>

//           <div className="grid grid-cols-7 gap-1 mb-4">
//             {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
//               <div
//                 key={day}
//                 className="text-center text-sm font-medium text-gray-500"
//               >
//                 {day}
//               </div>
//             ))}
//           </div>

//           <div className="grid grid-cols-7 gap-1">
//             {dates.map((date, index) => {
//               const momentDate = moment(date.date);
//               const isDisabled = momentDate.isAfter(moment());

//               return (
//                 <button
//                   key={date.date}
//                   onClick={() => !isDisabled && onToggleDate(date.date)}
//                   className={`
//                     p-2 rounded-lg text-sm
//                     ${
//                       isDisabled
//                         ? "text-gray-300 cursor-not-allowed"
//                         : date.enabled
//                         ? "bg-blue-500 text-white hover:bg-blue-600"
//                         : "hover:bg-gray-100"
//                     }
//                   `}
//                   disabled={isDisabled}
//                 >
//                   {momentDate.format("D")}
//                 </button>
//               );
//             })}
//           </div>

//           <div className="mt-4 text-sm text-gray-500">
//             Selected: {dates.filter((d) => d.enabled).length} day(s)
//           </div>

//           <div className="mt-4 flex justify-end">
//             <button
//               onClick={onClose}
//               className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
//             >
//               Done
//             </button>
//           </div>
//         </div>
//       </motion.div>
//     );
//   };

//   // Form Component
//   const RegularizationForm: React.FC<{
//     selectedDates: SelectedDate[];
//     requestType: string;
//     requestedInTime: string;
//     requestedOutTime: string;
//     submitting: boolean;
//     onSubmit: (e: React.FormEvent) => void;
//     onToggleCalendar: () => void;
//   }> = ({
//     selectedDates,
//     requestType,
//     requestedInTime,
//     requestedOutTime,
//     submitting,
//     onSubmit,
//     onToggleCalendar,
//   }) => (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       className="bg-white rounded-xl shadow-lg p-6"
//     >
//       <h2 className="text-xl font-semibold mb-4 flex items-center">
//         <Clock className="w-5 h-5 mr-2 text-blue-500" />
//         Request Attendance Regularization
//       </h2>

//       <form onSubmit={onSubmit} className="space-y-4">
//         {/* Date Selection */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Select Dates
//             <span className="text-red-500 ml-1">*</span>
//           </label>
//           <button
//             type="button"
//             onClick={onToggleCalendar}
//             className="w-full flex items-center justify-between px-4 py-2 border rounded-lg hover:bg-gray-50"
//           >
//             <div className="flex items-center">
//               <CalendarDays className="w-5 h-5 text-gray-400 mr-2" />
//               <span>
//                 {selectedDates.filter((d) => d.enabled).length === 0
//                   ? "Select dates"
//                   : `${
//                       selectedDates.filter((d) => d.enabled).length
//                     } date(s) selected`}
//               </span>
//             </div>
//             {/* <Calendar className="w-5 h-5 text-gray-400" /> */}
//           </button>
//         </div>

//         {/* Selected Dates Display */}
//         {selectedDates.some((d) => d.enabled) && (
//           <div className="flex flex-wrap gap-2">
//             {selectedDates
//               .filter((d) => d.enabled)
//               .map((date) => (
//                 <div
//                   key={date.date}
//                   className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
//                 >
//                   {moment(date.date).format("MMM D, YYYY")}
//                 </div>
//               ))}
//           </div>
//         )}

//         {/* Request Type */}
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Request Type
//             <span className="text-red-500 ml-1">*</span>
//           </label>
//           <select
//             value={requestType}
//             onChange={(e) =>
//               setRequestType(
//                 e.target.value as "CHECK_IN" | "CHECK_OUT" | "BOTH"
//               )
//             }
//             className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-200"
//             required
//           >
//             <option value="BOTH">Both Check-in & Check-out</option>
//             <option value="CHECK_IN">Check-in Only</option>
//             <option value="CHECK_OUT">Check-out Only</option>
//           </select>
//         </div>

//         {/* Time Selection */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           {(requestType === "CHECK_IN" || requestType === "BOTH") && (
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Check-in Time
//                 <span className="text-red-500 ml-1">*</span>
//               </label>
//               <input
//                 type="time"
//                 value={requestedInTime}
//                 onChange={(e) => setRequestedInTime(e.target.value)}
//                 className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-200"
//                 required
//               />
//               <p className="text-xs text-gray-500 mt-1">
//                 Standard check-in time is {STANDARD_CHECK_IN}
//               </p>
//             </div>
//           )}

//           {(requestType === "CHECK_OUT" || requestType === "BOTH") && (
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Check-out Time
//                 <span className="text-red-500 ml-1">*</span>
//               </label>
//               <input
//                 type="time"
//                 value={requestedOutTime}
//                 onChange={(e) => setRequestedOutTime(e.target.value)}
//                 className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-200"
//                 required
//               />
//               <p className="text-xs text-gray-500 mt-1">
//                 Standard check-out time is {STANDARD_CHECK_OUT}
//               </p>
//             </div>
//           )}
//         </div>

//         {/* Submit Button */}
//         <button
//           type="submit"
//           disabled={
//             submitting || selectedDates.filter((d) => d.enabled).length === 0
//           }
//           className={`w-full py-3 px-4 rounded-lg flex items-center justify-center gap-2
//             ${
//               submitting || selectedDates.filter((d) => d.enabled).length === 0
//                 ? "bg-gray-300 cursor-not-allowed"
//                 : "bg-blue-500 hover:bg-blue-600 text-white"
//             }`}
//         >
//           {submitting ? (
//             <>
//               <Loader className="w-4 h-4 animate-spin" />
//               Processing...
//             </>
//           ) : (
//             <>
//               <Send className="w-4 h-4" />
//               Submit Request
//             </>
//           )}
//         </button>
//       </form>
//     </motion.div>
//   );

//   // Validation Functions
//   const validateRequest = (): boolean => {
//     // Check if any dates are selected
//     const selectedDateCount = selectedDates.filter((d) => d.enabled).length;
//     if (selectedDateCount === 0) {
//       showNotification("Please select at least one date", "error");
//       return false;
//     }

//     if (selectedDateCount > MAX_DAYS_SELECTION) {
//       showNotification(
//         `Cannot select more than ${MAX_DAYS_SELECTION} days`,
//         "error"
//       );
//       return false;
//     }

//     // Validate times based on request type
//     if (requestType === "CHECK_IN" || requestType === "BOTH") {
//       const inTime = moment(requestedInTime, "HH:mm");
//       if (!inTime.isValid()) {
//         showNotification("Invalid check-in time", "error");
//         return false;
//       }
//     }

//     if (requestType === "CHECK_OUT" || requestType === "BOTH") {
//       const outTime = moment(requestedOutTime, "HH:mm");
//       if (!outTime.isValid()) {
//         showNotification("Invalid check-out time", "error");
//         return false;
//       }
//     }

//     if (requestType === "BOTH") {
//       const inTime = moment(requestedInTime, "HH:mm");
//       const outTime = moment(requestedOutTime, "HH:mm");
//       if (outTime.isSameOrBefore(inTime)) {
//         showNotification("Check-out time must be after check-in time", "error");
//         return false;
//       }
//     }

//     return true;
//   };

//   // Notification Helper
//   const showNotification = (
//     message: string,
//     type: "success" | "error" | "warning"
//   ) => {
//     setNotification({ message, type, show: true });
//     setTimeout(() => {
//       setNotification(null);
//     }, 3000);
//   };
//   useEffect(() => {
//     console.log("Current Requests State:", requests);
//   }, [requests]);
//   // API Integration
//   useEffect(() => {
//     if (user) {
//       console.log("Fetching requests for user:", user);
//       fetchRequests();
//     }
//   }, [user]);
//   const validateRequestData = (request: RegularizationRequest): boolean => {
//     return !!(
//       request &&
//       Array.isArray(request.dates) &&
//       request.dates.length > 0 &&
//       request.requestType &&
//       request.status
//     );
//   };
//   const fetchRequests = async () => {
//     try {
//       setLoading(true);
//       const response = await api.get(
//         "/employee-attendances/attendance-regularization/employee"
//       );
//       console.log("Fetch response:", response.data); // Debug log

//       if (Array.isArray(response.data)) {
//         const formattedRequests = response.data.map((request: any) => ({
//           id: request.id,
//           empId: request.empId,
//           date: request.date,
//           requestType: request.regularizationType,
//           actualCheckIn: request.actualCheckIn,
//           actualCheckOut: request.actualCheckOut,
//           status: request.regularizationStatus || "PENDING",
//           comments: request.regularizationComments || "",
//           reason: request.reason || "",
//         }));
//         setRequests(formattedRequests);
//       } else {
//         console.error("Invalid response format:", response.data);
//         setRequests([]);
//       }
//     } catch (error: any) {
//       console.error("Error fetching requests:", error);
//       setRequests([]);
//       showNotification("Failed to fetch requests", "error");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!validateRequest()) return;

//     setSubmitting(true);
//     try {
//       const selectedDateStrings = selectedDates
//         .filter((d) => d.enabled)
//         .map((d) => d.date);

//       const baseDate = selectedDateStrings[0];

//       let requestData = {
//         empId: user?.id, // Add employee ID
//         date: baseDate,
//         regularizationType: requestType,
//         reason: "Attendance regularization", // Add reason field
//         regularizationStatus: "PENDING",
//         actualCheckIn: null,
//         actualCheckOut: null,
//       };

//       // Add times based on request type
//       if (requestType === "CHECK_IN" || requestType === "BOTH") {
//         requestData.actualCheckIn = `${baseDate}T${requestedInTime}:00`;
//       }
//       if (requestType === "CHECK_OUT" || requestType === "BOTH") {
//         requestData.actualCheckOut = `${baseDate}T${requestedOutTime}:00`;
//       }

//       console.log("Submitting request:", requestData); // Debug log

//       const response = await api.post(
//         "/employee-attendances/attendance-regularization",
//         requestData
//       );

//       console.log("Response:", response.data); // Debug log
//       showNotification(
//         "Regularization request submitted successfully",
//         "success"
//       );
//       resetForm();
//       await fetchRequests(); // Fetch updated history
//     } catch (error: any) {
//       console.error("Error details:", error.response?.data); // Log detailed error
//       showNotification(
//         error.response?.data?.message || "Failed to submit request",
//         "error"
//       );
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   // Form Handlers
//   const toggleDate = (date: string) => {
//     setSelectedDates((prev) =>
//       prev.map((d) => (d.date === date ? { ...d, enabled: !d.enabled } : d))
//     );
//   };

//   const resetForm = () => {
//     setSelectedDates((prev) => prev.map((d) => ({ ...d, enabled: false })));
//     setRequestType("BOTH");
//     setRequestedInTime(STANDARD_CHECK_IN);
//     setRequestedOutTime(STANDARD_CHECK_OUT);
//   };

//   const getStatusBadgeColor = (status: string) => {
//     switch (status) {
//       case "APPROVED":
//         return "bg-green-100 text-green-800 border-green-200";
//       case "REJECTED":
//         return "bg-red-100 text-red-800 border-red-200";
//       default:
//         return "bg-yellow-100 text-yellow-800 border-yellow-200";
//     }
//   };

//   // History Component
//   const RegularizationHistory: React.FC<{
//     requests: RegularizationRequest[];
//     loading: boolean;
//   }> = ({ requests = [], loading }) => {
//     console.log("History Component Requests:", requests); // Debug log

//     if (loading) {
//       return (
//         <div className="flex justify-center items-center h-48">
//           <Loader className="w-8 h-8 animate-spin text-blue-500" />
//         </div>
//       );
//     }
//     if (!requests || requests.length === 0) {
//       return (
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           className="bg-white rounded-xl shadow-lg p-6"
//         >
//           <h2 className="text-xl font-semibold mb-4 flex items-center">
//             <FileText className="w-5 h-5 mr-2 text-blue-500" />
//             Regularization History
//           </h2>
//           <div className="text-center py-8 text-gray-500">
//             No regularization requests found
//           </div>
//         </motion.div>
//       );
//     }
//     return (
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="bg-white rounded-xl shadow-lg p-6"
//       >
//         <h2 className="text-xl font-semibold mb-4 flex items-center">
//           <FileText className="w-5 h-5 mr-2 text-blue-500" />
//           Regularization History
//         </h2>

//         {requests.length === 0 ? (
//           <div className="text-center py-8 text-gray-500">
//             No regularization requests found
//           </div>
//         ) : (
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-gray-200">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Dates
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Request Type
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Times
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Status
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Comments
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {Array.isArray(requests) &&
//                   requests.map((request) => (
//                     <tr key={request.id} className="hover:bg-gray-50">
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                         {Array.isArray(request.dates) &&
//                         request.dates.length === 1 ? (
//                           moment(request.dates[0]).format("MMM D, YYYY")
//                         ) : (
//                           <div className="flex flex-col gap-1">
//                             <span>{request.dates?.length || 0} days</span>
//                             {Array.isArray(request.dates) &&
//                               request.dates.length > 0 && (
//                                 <span className="text-xs text-gray-500">
//                                   {moment(request.dates[0]).format("MMM D")} -
//                                   {moment(
//                                     request.dates[request.dates.length - 1]
//                                   ).format("MMM D, YYYY")}
//                                 </span>
//                               )}
//                           </div>
//                         )}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                         {request.requestType === "BOTH"
//                           ? "Both"
//                           : request.requestType === "CHECK_IN"
//                           ? "Check In"
//                           : "Check Out"}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                         {request.requestType !== "CHECK_OUT" && (
//                           <div>
//                             In:{" "}
//                             {moment(request.requestedInTime, "HH:mm").format(
//                               "hh:mm A"
//                             )}
//                           </div>
//                         )}
//                         {request.requestType !== "CHECK_IN" && (
//                           <div>
//                             Out:{" "}
//                             {moment(request.requestedOutTime, "HH:mm").format(
//                               "hh:mm A"
//                             )}
//                           </div>
//                         )}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap">
//                         <span
//                           className={`px-2 py-1 text-xs rounded-full ${getStatusBadgeColor(
//                             request.status
//                           )}`}
//                         >
//                           {request.status}
//                         </span>
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                         {request.comments || "-"}
//                       </td>
//                     </tr>
//                   ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </motion.div>
//     );
//   };

//   // Main Render
//   return (
//     <div className="space-y-6">
//       <AnimatePresence>
//         {notification && <Notification notification={notification} />}
//         {calendarVisible && (
//           <Calendar
//             dates={selectedDates}
//             onToggleDate={toggleDate}
//             onClose={() => setCalendarVisible(false)}
//           />
//         )}
//       </AnimatePresence>

//       <RegularizationForm
//         selectedDates={selectedDates}
//         requestType={requestType}
//         requestedInTime={requestedInTime}
//         requestedOutTime={requestedOutTime}
//         submitting={submitting}
//         onSubmit={handleSubmit}
//         onToggleCalendar={() => setCalendarVisible(true)}
//       />

//       <RegularizationHistory requests={requests} loading={loading} />
//     </div>
//   );
// };

// export default AttendanceRegularization;
