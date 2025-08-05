// import React, { useState, useEffect } from "react";
// import { Check, X, Loader, Search } from "lucide-react";
// import api from "../../utils/api";
// import moment from "moment";

// const HRRegularizationManagement = () => {
//   const [requests, setRequests] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [processingIds, setProcessingIds] = useState(new Set());

//   useEffect(() => {
//     fetchRegularizationRequests();
//   }, []);

//   const fetchRegularizationRequests = async () => {
//     try {
//       setLoading(true);
//       const response = await api.get(
//         "/employee-attendances/regularizations/pending"
//       );
//       setRequests(response.data);
//       setError(null);
//     } catch (err) {
//       setError("Failed to fetch regularization requests");
//       console.error("Error fetching requests:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleRequest = async (id, status, comments = "") => {
//     try {
//       setProcessingIds((prev) => new Set(prev).add(id));
//       await api.put(`/employee-attendances/attendance-regularization/${id}`, {
//         status,
//         comments,
//       });

//       setRequests((prev) => prev.filter((req) => req.id !== id));
//       setError(null);
//     } catch (err) {
//       setError(`Failed to ${status.toLowerCase()} request`);
//       console.error("Error handling request:", err);
//     } finally {
//       setProcessingIds((prev) => {
//         const newSet = new Set(prev);
//         newSet.delete(id);
//         return newSet;
//       });
//     }
//   };

//   const filteredRequests = requests.filter((request) => {
//     const searchStr = searchTerm.toLowerCase();
//     const employeeName =
//       `${request.employee?.firstName} ${request.employee?.lastName}`.toLowerCase();
//     return employeeName.includes(searchStr);
//   });

//   const getStatusColor = (status) => {
//     switch (status) {
//       case "PENDING":
//         return "bg-yellow-100 text-yellow-800";
//       case "APPROVED":
//         return "bg-green-100 text-green-800";
//       case "REJECTED":
//         return "bg-red-100 text-red-800";
//       default:
//         return "bg-gray-100 text-gray-800";
//     }
//   };

//   if (loading) {
//     return (
//       <div className="flex justify-center items-center min-h-[400px]">
//         <Loader className="w-8 h-8 animate-spin text-blue-500" />
//       </div>
//     );
//   }

//   return (
//     <div className="bg-white rounded-lg shadow-lg p-6">
//       <div className="mb-6">
//         <h2 className="text-xl font-semibold text-gray-800">
//           Regularization Requests
//         </h2>
//       </div>

//       {error && (
//         <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 rounded">
//           <p className="text-red-700">{error}</p>
//         </div>
//       )}

//       <div className="mb-4 relative">
//         <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
//         <input
//           type="text"
//           placeholder="Search by employee name..."
//           className="w-full pl-10 p-2 border rounded-lg focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
//           value={searchTerm}
//           onChange={(e) => setSearchTerm(e.target.value)}
//         />
//       </div>

//       <div className="overflow-x-auto">
//         <table className="min-w-full divide-y divide-gray-200">
//           <thead className="bg-gray-50">
//             <tr>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                 Employee
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                 Date
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                 Type
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                 Requested Time
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                 Status
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
//                 Actions
//               </th>
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-200">
//             {filteredRequests.length === 0 ? (
//               <tr>
//                 <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
//                   No pending regularization requests found
//                 </td>
//               </tr>
//             ) : (
//               filteredRequests.map((request) => (
//                 <tr key={request.id} className="hover:bg-gray-50">
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <div className="text-sm font-medium text-gray-900">
//                       {request.employee?.firstName} {request.employee?.lastName}
//                     </div>
//                     <div className="text-sm text-gray-500">
//                       {request.employee?.email}
//                     </div>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     {moment(request.date).format("MMM D, YYYY")}
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     {request.regularizationType === "CHECK_IN"
//                       ? "Check In"
//                       : "Check Out"}
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     {moment(request.requestedTime).format("hh:mm A")}
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <span
//                       className={`px-2 py-1 text-xs rounded-full ${getStatusColor(
//                         request.regularizationStatus
//                       )}`}
//                     >
//                       {request.regularizationStatus}
//                     </span>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm">
//                     <div className="flex space-x-2">
//                       <button
//                         onClick={() => handleRequest(request.id, "APPROVED")}
//                         disabled={processingIds.has(request.id)}
//                         className="p-2 rounded-full bg-green-100 text-green-600 hover:bg-green-200 disabled:opacity-50 transition-colors"
//                         title="Approve"
//                       >
//                         <Check className="h-4 w-4" />
//                       </button>
//                       <button
//                         onClick={() => handleRequest(request.id, "REJECTED")}
//                         disabled={processingIds.has(request.id)}
//                         className="p-2 rounded-full bg-red-100 text-red-600 hover:bg-red-200 disabled:opacity-50 transition-colors"
//                         title="Reject"
//                       >
//                         <X className="h-4 w-4" />
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// };

// export default HRRegularizationManagement;
