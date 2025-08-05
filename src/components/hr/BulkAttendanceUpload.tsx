// import React, { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   Upload,
//   AlertCircle,
//   Check,
//   FileSpreadsheet,
//   Download,
//   RefreshCw,
// } from "lucide-react";
// import { read, utils, writeFile } from "xlsx";
// import api from "../../utils/api";
// import moment from "moment";

// interface UploadError {
//   row: number;
//   message: string;
// }

// const BulkAttendanceUpload = () => {
//   const [file, setFile] = useState<File | null>(null);
//   const [uploading, setUploading] = useState(false);
//   const [progress, setProgress] = useState(0);
//   const [errors, setErrors] = useState<UploadError[]>([]);
//   const [successMessage, setSuccessMessage] = useState("");

//   const formatTimeValue = (time: any): string | null => {
//     if (!time) return null;

//     // Handle Excel time value (decimal)
//     if (typeof time === "number") {
//       const totalMinutes = Math.round(time * 24 * 60);
//       const hours = Math.floor(totalMinutes / 60);
//       const minutes = totalMinutes % 60;
//       return `${hours.toString().padStart(2, "0")}:${minutes
//         .toString()
//         .padStart(2, "0")}`;
//     }

//     // Handle string time value
//     if (typeof time === "string") {
//       // Remove any extra spaces
//       time = time.trim();

//       // Match HH:mm or H:mm pattern
//       const match = time.match(/^(\d{1,2}):(\d{2})$/);
//       if (match) {
//         const hours = parseInt(match[1]);
//         const minutes = parseInt(match[2]);

//         // Validate hours and minutes
//         if (hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60) {
//           return `${hours.toString().padStart(2, "0")}:${minutes
//             .toString()
//             .padStart(2, "0")}`;
//         }
//       }
//     }

//     return null;
//   };

//   const processExcelFile = async (file: File) => {
//     return new Promise((resolve, reject) => {
//       const reader = new FileReader();

//       reader.onload = (e) => {
//         try {
//           const data = new Uint8Array(e.target?.result as ArrayBuffer);
//           const workbook = read(data, { type: "array", cellDates: true });
//           const sheetName = workbook.SheetNames[0];
//           const worksheet = workbook.Sheets[sheetName];
//           let jsonData = utils.sheet_to_json(worksheet);

//           // Preprocess the data
//           jsonData = (jsonData as any[]).map((row) => ({
//             ...row,
//             checkIn: formatTimeValue(row.checkIn),
//             checkOut: formatTimeValue(row.checkOut),
//             date: moment(row.date).format("YYYY-MM-DD"),
//           }));

//           resolve(jsonData);
//         } catch (error) {
//           reject(error);
//         }
//       };
//       reader.onerror = (error) => reject(error);
//       reader.readAsArrayBuffer(file);
//     });
//   };

//   const validateExcelData = (data: any[]) => {
//     const errors: UploadError[] = [];
//     const requiredColumns = ["empId", "date", "checkIn", "checkOut"];

//     if (!data.length) {
//       errors.push({ row: 0, message: "Excel file is empty" });
//       return errors;
//     }

//     const headers = Object.keys(data[0]);
//     const missingColumns = requiredColumns.filter(
//       (col) => !headers.includes(col)
//     );

//     if (missingColumns.length > 0) {
//       errors.push({
//         row: 0,
//         message: `Missing required columns: ${missingColumns.join(", ")}`,
//       });
//       return errors;
//     }

//     data.forEach((row, index) => {
//       const rowNum = index + 1;

//       // Basic field validation
//       if (!row.empId || !row.date) {
//         errors.push({
//           row: rowNum,
//           message: "Employee ID and Date are required",
//         });
//       }

//       // Validate check-in time
//       if (!row.checkIn) {
//         errors.push({
//           row: rowNum,
//           message: "Check-in time is required",
//         });
//       }

//       // Validate check-out time
//       if (!row.checkOut) {
//         errors.push({
//           row: rowNum,
//           message: "Check-out time is required",
//         });
//       }

//       try {
//         // Create moment objects for check-in and check-out times
//         const dateStr = moment(row.date).format("YYYY-MM-DD");
//         const checkIn = moment(`${dateStr} ${row.checkIn}`, "YYYY-MM-DD HH:mm");
//         const checkOut = moment(
//           `${dateStr} ${row.checkOut}`,
//           "YYYY-MM-DD HH:mm"
//         );

//         // Validate time format
//         if (!checkIn.isValid()) {
//           errors.push({
//             row: rowNum,
//             message: "Invalid check-in time format. Use HH:mm (e.g., 09:30)",
//           });
//         }

//         if (!checkOut.isValid()) {
//           errors.push({
//             row: rowNum,
//             message: "Invalid check-out time format. Use HH:mm (e.g., 18:30)",
//           });
//         }

//         // Check sequence only if both times are valid
//         if (checkIn.isValid() && checkOut.isValid()) {
//           // Check if check-out is after check-in
//           if (checkOut.isSameOrBefore(checkIn)) {
//             errors.push({
//               row: rowNum,
//               message: "Check-out time must be after check-in time",
//             });
//           }

//           // Calculate duration
//           const duration = moment.duration(checkOut.diff(checkIn));
//           const hours = duration.asHours();

//           // Check work duration
//           if (hours > 16) {
//             errors.push({
//               row: rowNum,
//               message: `Work duration cannot exceed 16 hours (current: ${Math.round(
//                 hours
//               )} hours)`,
//             });
//           }
//         }
//       } catch (error) {
//         errors.push({
//           row: rowNum,
//           message: "Error processing date/time values",
//         });
//       }
//     });

//     return errors;
//   };

//   const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
//     const selectedFile = event.target.files?.[0];
//     if (selectedFile) {
//       setFile(selectedFile);
//       setErrors([]);
//       setSuccessMessage("");
//     }
//   };

//   const handleUpload = async () => {
//     if (!file) return;

//     try {
//       setUploading(true);
//       setProgress(0);
//       setErrors([]);
//       setSuccessMessage("");

//       const data = await processExcelFile(file);
//       const validationErrors = validateExcelData(data as any[]);

//       if (validationErrors.length > 0) {
//         setErrors(validationErrors);
//         return;
//       }

//       // Process in batches
//       const batchSize = 100;
//       for (let i = 0; i < (data as any[]).length; i += batchSize) {
//         const batch = (data as any[]).slice(i, i + batchSize);
//         const attendanceRecords = batch.map((record) => ({
//           empId: record.empId,
//           date: record.date,
//           checkIn: record.checkIn,
//           checkOut: record.checkOut,
//           workLocation: record.workLocation || "Office",
//         }));

//         await api.post("/employee-attendances/bulk", {
//           attendanceRecords,
//         });

//         setProgress(((i + batch.length) / (data as any[]).length) * 100);
//       }

//       setSuccessMessage("Attendance records uploaded successfully");
//       setFile(null);
//       const fileInput = document.getElementById(
//         "file-upload"
//       ) as HTMLInputElement;
//       if (fileInput) {
//         fileInput.value = "";
//       }
//     } catch (error: any) {
//       console.error("Upload error:", error);
//       setErrors([
//         {
//           row: 0,
//           message:
//             error.response?.data?.message ||
//             "Error uploading attendance records",
//         },
//       ]);
//     } finally {
//       setUploading(false);
//     }
//   };

//   const downloadTemplate = () => {
//     const template = [
//       {
//         empId: "EMP001",
//         date: "2024-01-01",
//         checkIn: "09:30",
//         checkOut: "18:30",
//         workLocation: "Office",
//       },
//     ];

//     const worksheet = utils.json_to_sheet(template);

//     // Set column widths
//     worksheet["!cols"] = [
//       { wch: 10 }, // empId
//       { wch: 12 }, // date
//       { wch: 8 }, // checkIn
//       { wch: 8 }, // checkOut
//       { wch: 15 }, // workLocation
//     ];

//     const workbook = utils.book_new();
//     utils.book_append_sheet(workbook, worksheet, "Template");
//     writeFile(workbook, "attendance_template.xlsx");
//   };

//   return (
//     <div className="space-y-6">
//       <div className="flex justify-between items-center">
//         <h2 className="text-2xl font-semibold text-gray-800">
//           Bulk Attendance Upload
//         </h2>
//         <button
//           onClick={downloadTemplate}
//           className="flex items-center px-4 py-2 text-sm bg-green-50 text-green-600 rounded-lg hover:bg-green-100"
//         >
//           <Download className="w-4 h-4 mr-2" />
//           Download Template
//         </button>
//       </div>

//       <div className="bg-white p-6 rounded-xl shadow-sm">
//         <div className="border-2 border-dashed border-gray-200 rounded-lg p-8">
//           <div className="flex flex-col items-center text-center">
//             <FileSpreadsheet className="w-12 h-12 text-gray-400 mb-4" />
//             <h3 className="text-lg font-medium mb-2">
//               Upload Attendance Excel File
//             </h3>
//             <p className="text-sm text-gray-500 mb-4">
//               Upload Excel file containing attendance records
//             </p>
//             <input
//               id="file-upload"
//               type="file"
//               accept=".xlsx,.xls"
//               onChange={handleFileSelect}
//               className="hidden"
//             />
//             <button
//               onClick={() => document.getElementById("file-upload")?.click()}
//               className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100"
//             >
//               Select File
//             </button>
//           </div>
//         </div>

//         {file && (
//           <div className="mt-4 p-4 bg-gray-50 rounded-lg">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center">
//                 <FileSpreadsheet className="w-5 h-5 text-gray-400 mr-2" />
//                 <span className="text-sm font-medium">{file.name}</span>
//               </div>
//               <button
//                 onClick={handleUpload}
//                 disabled={uploading}
//                 className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
//               >
//                 {uploading ? (
//                   <div className="flex items-center">
//                     <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
//                     Uploading...
//                   </div>
//                 ) : (
//                   <div className="flex items-center">
//                     <Upload className="w-4 h-4 mr-2" />
//                     Upload
//                   </div>
//                 )}
//               </button>
//             </div>
//           </div>
//         )}

//         {uploading && (
//           <div className="mt-4">
//             <div className="w-full bg-gray-200 rounded-full h-2">
//               <motion.div
//                 className="bg-indigo-600 h-2 rounded-full"
//                 initial={{ width: 0 }}
//                 animate={{ width: `${progress}%` }}
//               />
//             </div>
//             <p className="text-sm text-gray-500 mt-2">
//               Uploading... {Math.round(progress)}%
//             </p>
//           </div>
//         )}

//         {successMessage && (
//           <div className="mt-4 p-4 bg-green-50 text-green-600 rounded-lg flex items-center">
//             <Check className="w-5 h-5 mr-2" />
//             {successMessage}
//           </div>
//         )}

//         {errors.length > 0 && (
//           <div className="mt-4 p-4 bg-red-50 rounded-lg">
//             <div className="flex items-center mb-2">
//               <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
//               <span className="font-medium text-red-600">
//                 Validation Errors
//               </span>
//             </div>
//             <ul className="space-y-2">
//               {errors.map((error, index) => (
//                 <li key={index} className="text-sm text-red-600">
//                   {error.row > 0 ? `Row ${error.row}: ` : ""}
//                   {error.message}
//                 </li>
//               ))}
//             </ul>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default BulkAttendanceUpload;
