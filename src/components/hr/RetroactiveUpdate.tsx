// import React, { useState, useEffect } from "react";
// import {
//   RefreshCcw,
//   Calendar,
//   Check,
//   AlertCircle,
//   History,
//   Search,
//   User,
// } from "lucide-react";
// import api from "../../utils/api";
// import moment from "moment-timezone";

// interface Employee {
//   id: number;
//   firstName: string;
//   lastName: string;
//   email: string;
//   Department?: {
//     id: number;
//     name: string;
//   };
// }

// const RetroactiveUpdate = () => {
//   const [loading, setLoading] = useState(false);
//   const [message, setMessage] = useState<{
//     type: "success" | "error";
//     text: string;
//     details?: any;
//   } | null>(null);
//   const [updateType, setUpdateType] = useState<"historical" | "batch">(
//     "historical"
//   );
//   const [dateRange, setDateRange] = useState({
//     startDate: moment().subtract(30, "days").format("YYYY-MM-DD"),
//     endDate: moment().format("YYYY-MM-DD"),
//   });
//   const [employees, setEmployees] = useState<Employee[]>([]);
//   const [selectedEmployees, setSelectedEmployees] = useState<number[]>([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);

//   // Fetch employees on component mount
//   useEffect(() => {
//     fetchEmployees();
//   }, []);

//   // Filter employees based on search term
//   useEffect(() => {
//     if (!searchTerm.trim()) {
//       setFilteredEmployees(employees);
//       return;
//     }

//     const filtered = employees.filter((emp) => {
//       const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
//       const email = emp.email.toLowerCase();
//       const searchLower = searchTerm.toLowerCase();
//       return fullName.includes(searchLower) || email.includes(searchLower);
//     });

//     setFilteredEmployees(filtered);
//   }, [searchTerm, employees]);

//   const fetchEmployees = async () => {
//     try {
//       const response = await api.get("/admin/users");
//       setEmployees(response.data);
//       setFilteredEmployees(response.data);
//     } catch (error) {
//       console.error("Error fetching employees:", error);
//     }
//   };

//   const handleHistoricalUpdate = async () => {
//     try {
//       setLoading(true);
//       setMessage(null);

//       const response = await api.post(
//         "/employee-attendances/update-historical"
//       );

//       setMessage({
//         type: "success",
//         text: "Historical attendance records updated successfully",
//         details: response.data.details,
//       });
//     } catch (error: any) {
//       setMessage({
//         type: "error",
//         text:
//           error.response?.data?.message ||
//           "Failed to update attendance records",
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleBatchUpdate = async () => {
//     if (selectedEmployees.length === 0) {
//       setMessage({
//         type: "error",
//         text: "Please select at least one employee",
//       });
//       return;
//     }

//     try {
//       setLoading(true);
//       setMessage(null);

//       const response = await api.post("/employee-attendances/batch-update", {
//         startDate: dateRange.startDate,
//         endDate: dateRange.endDate,
//         empIds: selectedEmployees,
//         updateType: "LEAVE",
//       });

//       setMessage({
//         type: "success",
//         text: "Batch update completed successfully",
//         details: response.data.details,
//       });
//     } catch (error: any) {
//       setMessage({
//         type: "error",
//         text: error.response?.data?.message || "Failed to process batch update",
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const toggleEmployeeSelection = (employeeId: number) => {
//     setSelectedEmployees((prev) =>
//       prev.includes(employeeId)
//         ? prev.filter((id) => id !== employeeId)
//         : [...prev, employeeId]
//     );
//   };

//   const handleSelectAll = () => {
//     if (selectedEmployees.length === filteredEmployees.length) {
//       setSelectedEmployees([]);
//     } else {
//       setSelectedEmployees(filteredEmployees.map((emp) => emp.id));
//     }
//   };

//   return (
//     <div className="space-y-6">
//       {/* Update Type Selection */}
//       <div className="grid grid-cols-2 gap-4 p-4 bg-white rounded-lg shadow-sm">
//         <button
//           onClick={() => setUpdateType("historical")}
//           className={`p-4 rounded-lg border-2 flex items-center space-x-3 ${
//             updateType === "historical"
//               ? "border-blue-500 bg-blue-50"
//               : "border-gray-200 hover:border-blue-200"
//           }`}
//         >
//           <History
//             className={
//               updateType === "historical" ? "text-blue-500" : "text-gray-400"
//             }
//           />
//           <div className="text-left">
//             <h3 className="font-medium">Full Historical Update</h3>
//             <p className="text-sm text-gray-500">
//               Update all historical records based on approved leaves
//             </p>
//           </div>
//         </button>

//         <button
//           onClick={() => setUpdateType("batch")}
//           className={`p-4 rounded-lg border-2 flex items-center space-x-3 ${
//             updateType === "batch"
//               ? "border-blue-500 bg-blue-50"
//               : "border-gray-200 hover:border-blue-200"
//           }`}
//         >
//           <Calendar
//             className={
//               updateType === "batch" ? "text-blue-500" : "text-gray-400"
//             }
//           />
//           <div className="text-left">
//             <h3 className="font-medium">Batch Update</h3>
//             <p className="text-sm text-gray-500">
//               Update specific date range records
//             </p>
//           </div>
//         </button>
//       </div>

//       {/* Update Configuration */}
//       <div className="bg-white p-6 rounded-lg shadow-sm space-y-6">
//         {updateType === "batch" && (
//           <>
//             <div className="space-y-4">
//               <h3 className="font-medium text-gray-900">
//                 Date Range Selection
//               </h3>
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Start Date
//                   </label>
//                   <input
//                     type="date"
//                     value={dateRange.startDate}
//                     onChange={(e) =>
//                       setDateRange((prev) => ({
//                         ...prev,
//                         startDate: e.target.value,
//                       }))
//                     }
//                     className="w-full p-2 border rounded-lg"
//                     max={moment().format("YYYY-MM-DD")}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     End Date
//                   </label>
//                   <input
//                     type="date"
//                     value={dateRange.endDate}
//                     onChange={(e) =>
//                       setDateRange((prev) => ({
//                         ...prev,
//                         endDate: e.target.value,
//                       }))
//                     }
//                     className="w-full p-2 border rounded-lg"
//                     max={moment().format("YYYY-MM-DD")}
//                   />
//                 </div>
//               </div>
//             </div>

//             {/* Employee Selection */}
//             <div className="space-y-4">
//               <div className="flex justify-between items-center">
//                 <h3 className="font-medium text-gray-900">Select Employees</h3>
//                 <button
//                   onClick={handleSelectAll}
//                   className="text-sm text-blue-600 hover:text-blue-800"
//                 >
//                   {selectedEmployees.length === filteredEmployees.length
//                     ? "Deselect All"
//                     : "Select All"}
//                 </button>
//               </div>

//               <div className="relative">
//                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
//                 <input
//                   type="text"
//                   placeholder="Search employees..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   className="w-full pl-10 p-2 border rounded-lg"
//                 />
//               </div>

//               <div className="max-h-60 overflow-y-auto border rounded-lg divide-y">
//                 {filteredEmployees.map((employee) => (
//                   <div
//                     key={employee.id}
//                     onClick={() => toggleEmployeeSelection(employee.id)}
//                     className="flex items-center p-3 hover:bg-gray-50 cursor-pointer"
//                   >
//                     <input
//                       type="checkbox"
//                       checked={selectedEmployees.includes(employee.id)}
//                       onChange={() => {}}
//                       className="mr-3"
//                     />
//                     <div>
//                       <div className="font-medium">
//                         {employee.firstName} {employee.lastName}
//                       </div>
//                       <div className="text-sm text-gray-500">
//                         {employee.email}
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>

//               <div className="text-sm text-gray-600">
//                 Selected: {selectedEmployees.length} employees
//               </div>
//             </div>
//           </>
//         )}

//         <button
//           onClick={
//             updateType === "historical"
//               ? handleHistoricalUpdate
//               : handleBatchUpdate
//           }
//           disabled={
//             loading ||
//             (updateType === "batch" &&
//               (!dateRange.startDate ||
//                 !dateRange.endDate ||
//                 selectedEmployees.length === 0))
//           }
//           className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
//         >
//           {loading ? (
//             <RefreshCcw className="w-5 h-5 mr-2 animate-spin" />
//           ) : (
//             <Check className="w-5 h-5 mr-2" />
//           )}
//           {updateType === "historical"
//             ? "Update All Historical Records"
//             : "Process Batch Update"}
//         </button>
//       </div>

//       {/* Status Messages */}
//       {message && (
//         <div
//           className={`p-4 rounded-lg ${
//             message.type === "success"
//               ? "bg-green-50 border border-green-200"
//               : "bg-red-50 border border-red-200"
//           }`}
//         >
//           <div className="flex items-start">
//             {message.type === "success" ? (
//               <Check className="w-5 h-5 text-green-500 mt-0.5 mr-3" />
//             ) : (
//               <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 mr-3" />
//             )}
//             <div>
//               <p
//                 className={`font-medium ${
//                   message.type === "success" ? "text-green-800" : "text-red-800"
//                 }`}
//               >
//                 {message.text}
//               </p>
//               {message.details && (
//                 <div className="mt-2 text-sm space-y-1">
//                   {message.details.processedLeaves && (
//                     <p>Processed Leaves: {message.details.processedLeaves}</p>
//                   )}
//                   {message.details.totalDaysProcessed && (
//                     <p>
//                       Total Days Updated: {message.details.totalDaysProcessed}
//                     </p>
//                   )}
//                   {message.details.processedRejectedLeaves && (
//                     <p>
//                       Rejected Leaves Processed:{" "}
//                       {message.details.processedRejectedLeaves}
//                     </p>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default RetroactiveUpdate;
