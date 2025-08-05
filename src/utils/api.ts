import axios from "axios";

let baseURL: string = "";

if (
  document.location.hostname === "localhost" ||
  document.location.hostname === " 10.4.32.102"
) {
  baseURL = "http://localhost:8000";
} else {
  baseURL =
    document.location.protocol + "//" + document.location.hostname + "/api";
}

console.log(baseURL, "Base URL");

const api = axios.create({
  baseURL, // Update this with your backend URL
});

api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  if (user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// export const getDashboardData = {
//   users: () => api.get("/admin/users"),
//   departments: () => api.get("/departments"),
//   leaves: () => api.get("/employee-leaves"),
//   holidays: () => api.get("/holidays"),
//   leaveTypes: () => api.get("/leave-types"),
//   attendance: () => api.get("/employee-attendances"),
// };
// // Attendance API functions
export const getAttendanceStatus = () =>
  api.get("/employee-attendances/status");
export const checkIn = (data: any) =>
  api.post("/employee-attendances/check-in", data);
export const checkOut = () => api.post("/employee-attendances/check-out");
export const getAllAttendances = () => api.get("/employee-attendances");
export const getEmployeeAttendance = (empId: number) =>
  api.get(`/employee-attendances/employee/${empId}`);

export const getAdminOverview = () => api.get("/admin/overview");

export default api;
