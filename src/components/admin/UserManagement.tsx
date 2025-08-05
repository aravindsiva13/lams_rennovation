import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  AlertCircle,
  Plus,
  Edit2,
  Trash2,
  ChevronDown,
  UserCog,
  Search,
  Filter,
  Activity,
  Shield,
  Clock,
  HeartHandshake,
} from "lucide-react";
import api from "../../utils/api";

interface User {
  id: number;
  empId: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  dob: string;
  doj: string;
  designation: string;
  totalExperience: number;
  officeAddress: string;
  departmentId: number;
  roleName: string;
  password?: string;
}

interface Manager {
  id: number;
  firstName: string;
  lastName: string;
  empId: string;
  roleName: string;
}

interface EmployeeManager {
  id: number;
  empId: number;
  managerEmpId: number;
  Manager?: {
    id: number;
    firstName: string;
    lastName: string;
    empId: string;
  };
}

interface HR {
  id: number;
  firstName: string;
  lastName: string;
  empId: string;
  roleName: string;
}

interface EmployeeHR {
  id: number;
  empId: number;
  hrId: number;
  HR?: {
    id: number;
    firstName: string;
    lastName: string;
    empId: string;
  };
}

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [newUser, setNewUser] = useState<Partial<User>>({});
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [departments, setDepartments] = useState<
    { id: number; name: string }[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFormExpanded, setIsFormExpanded] = useState(false);
  const [activeSection, setActiveSection] = useState("personal");
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [managers, setManagers] = useState<Manager[]>([]);
  const [employeeManagers, setEmployeeManagers] = useState<{
    [key: number]: EmployeeManager;
  }>({});
  const [isAssigningManager, setIsAssigningManager] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedManagerId, setSelectedManagerId] = useState<string>("");
  const [hrRepresentatives, setHRRepresentatives] = useState<HR[]>([]);
  const [employeeHRs, setEmployeeHRs] = useState<{ [key: number]: EmployeeHR }>(
    {}
  );
  const [isAssigningHR, setIsAssigningHR] = useState(false);
  const [selectedHRId, setSelectedHRId] = useState<string>("");

  const sections = [
    { id: "personal", label: "Personal Info" },
    { id: "employment", label: "Employment" },
    { id: "account", label: "Account Details" },
  ];

  const inputStyles = `w-full p-3 bg-gray-50 border border-gray-200 rounded-lg 
    text-gray-800 placeholder-gray-400 focus:outline-none focus:border-indigo-500 
    focus:ring-1 focus:ring-indigo-500 transition-all text-sm md:text-base`;
  // Core functionality continued...

  useEffect(() => {
    fetchUsers();
    fetchDepartments();
    fetchManagers();
    fetchEmployeeManagers();
    fetchHRRepresentatives();
    fetchEmployeeHRs();
  }, []);

  useEffect(() => {
    if (editingUser) {
      setIsFormExpanded(true);
    }
  }, [editingUser]);

  useEffect(() => {
    const filtered = users.filter((user) => {
      const searchValue = searchTerm.toLowerCase();
      const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
      const email = user.email.toLowerCase();
      const empId = user.empId.toLowerCase();
      const role = user.roleName.toLowerCase();

      return (
        fullName.includes(searchValue) ||
        email.includes(searchValue) ||
        empId.includes(searchValue) ||
        role.includes(searchValue)
      );
    });

    setFilteredUsers(filtered);
  }, [searchTerm, users]);

  useEffect(() => {
    setFilteredUsers(users);
  }, [users]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/admin/users");
      setUsers(response.data);
      setError(null);
    } catch (error: any) {
      console.error("Error fetching users:", error);
      setError(
        `Failed to fetch users: ${
          error.response?.data?.message || error.message
        }`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await api.get("/departments");
      setDepartments(response.data);
    } catch (error: any) {
      console.error("Error fetching departments:", error);
      setError(
        `Failed to fetch departments: ${
          error.response?.data?.message || error.message
        }`
      );
    }
  };

  const fetchManagers = async () => {
    try {
      const response = await api.get("/admin/users");
      const managerUsers = response.data.filter((user: User) =>
        ["MANAGER", "HR"].includes(user.roleName)
      );
      setManagers(managerUsers);
    } catch (error: any) {
      console.error("Error fetching managers:", error);
      setError(
        `Failed to fetch managers: ${
          error.response?.data?.message || error.message
        }`
      );
    }
  };

  const fetchEmployeeManagers = async () => {
    try {
      const response = await api.get("/employee-managers");
      const mappings = response.data.reduce(
        (acc: any, mapping: EmployeeManager) => {
          acc[mapping.empId] = mapping;
          return acc;
        },
        {}
      );
      setEmployeeManagers(mappings);
    } catch (error: any) {
      console.error("Error fetching employee-manager mappings:", error);
      setError(
        `Failed to fetch employee-manager mappings: ${
          error.response?.data?.message || error.message
        }`
      );
    }
  };

  const fetchHRRepresentatives = async () => {
    try {
      const response = await api.get("/admin/users");
      const hrUsers = response.data.filter(
        (user: User) => user.roleName === "HR"
      );
      setHRRepresentatives(hrUsers);
    } catch (error: any) {
      console.error("Error fetching HR representatives:", error);
      setError(
        `Failed to fetch HR representatives: ${
          error.response?.data?.message || error.message
        }`
      );
    }
  };

  const fetchEmployeeHRs = async () => {
    try {
      const response = await api.get("/employee-hr");
      const mappings = response.data.reduce((acc: any, mapping: EmployeeHR) => {
        acc[mapping.empId] = mapping;
        return acc;
      }, {});
      setEmployeeHRs(mappings);
    } catch (error: any) {
      console.error("Error fetching employee-HR mappings:", error);
      setEmployeeHRs({});
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (editingUser) {
      setEditingUser({ ...editingUser, [name]: value });
    } else {
      setNewUser({ ...newUser, [name]: value });
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (
        !newUser.empId ||
        !newUser.username ||
        !newUser.email ||
        !newUser.password
      ) {
        setError("Please fill in all required fields");
        return;
      }

      const formattedUser = {
        ...newUser,
        dob: newUser.dob ? new Date(newUser.dob).toISOString() : null,
        doj: newUser.doj ? new Date(newUser.doj).toISOString() : null,
      };

      await api.post("/admin/users", formattedUser);
      await fetchManagers();
      await fetchHRRepresentatives();
      setNewUser({});
      fetchUsers();
      setError(null);
      setIsFormExpanded(false);
    } catch (error: any) {
      setError(error.response?.data?.message || "Error adding user");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setIsLoading(true);
    try {
      const updateData = { ...editingUser };
      if (!updateData.password || updateData.password.trim() === "") {
        delete updateData.password;
      }

      await api.put(`/admin/users/${editingUser.id}`, updateData);
      await fetchUsers();
      setEditingUser(null);
      setError(null);
      setIsFormExpanded(false);
    } catch (error: any) {
      setError(
        `Error updating user: ${error.response?.data?.message || error.message}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      setIsLoading(true);
      try {
        await api.delete(`/admin/users/${id}`);
        fetchUsers();
        setError(null);
      } catch (error: any) {
        setError(
          `Error deleting user: ${
            error.response?.data?.message || error.message
          }`
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleAssignManager = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !selectedManagerId) return;

    setIsLoading(true);
    try {
      const existingMapping = employeeManagers[selectedUserId];

      if (existingMapping) {
        await api.put(`/employee-managers/${existingMapping.id}`, {
          empId: selectedUserId,
          managerEmpId: selectedManagerId,
        });
      } else {
        await api.post("/employee-managers", {
          empId: selectedUserId,
          managerEmpId: selectedManagerId,
        });
      }

      await fetchEmployeeManagers();
      setIsAssigningManager(false);
      setSelectedUserId(null);
      setSelectedManagerId("");
      setError(null);
    } catch (error: any) {
      setError(
        `Error assigning manager: ${
          error.response?.data?.message || error.message
        }`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssignHR = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !selectedHRId) return;

    setIsLoading(true);
    try {
      const existingMapping = employeeHRs[selectedUserId];

      if (existingMapping) {
        await api.put(`/employee-hr/${existingMapping.id}`, {
          empId: selectedUserId,
          hrId: selectedHRId,
        });
      } else {
        await api.post("/employee-hr", {
          empId: selectedUserId,
          hrId: selectedHRId,
        });
      }

      await fetchEmployeeHRs();
      setIsAssigningHR(false);
      setSelectedUserId(null);
      setSelectedHRId("");
      setError(null);
    } catch (error: any) {
      setError(
        `Error assigning HR: ${error.response?.data?.message || error.message}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const validatePersonalSection = (userData: Partial<User>): boolean => {
    return !!(
      userData.firstName &&
      userData.lastName &&
      userData.dob &&
      userData.email
    );
  };

  const validateEmploymentSection = (userData: Partial<User>): boolean => {
    return !!(
      userData.empId &&
      userData.doj &&
      userData.designation &&
      userData.departmentId &&
      userData.totalExperience &&
      userData.officeAddress
    );
  };

  const validateAccountSection = (userData: Partial<User>): boolean => {
    return !!(userData.username && userData.password && userData.roleName);
  };

  const RequiredLabel = ({ children }: { children: React.ReactNode }) => (
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {children} <span className="text-red-500">*</span>
    </label>
  );

  const handleCancel = () => {
    setEditingUser(null);
    setNewUser({});
    setIsFormExpanded(false);
    setActiveSection("personal");
  };

  // Part 3: Responsive UI

  const getFormActionButton = () => {
    if (!editingUser) {
      if (activeSection === "personal") {
        return (
          <motion.button
            type="button"
            onClick={() => {
              if (!validatePersonalSection(newUser)) {
                setError(
                  "Please fill all required fields in Personal Information"
                );
                return;
              }
              setError(null);
              setActiveSection("employment");
            }}
            className="flex-1 bg-gradient-to-r from-indigo-600 to-blue-600
                      text-white py-2 md:py-3 px-4 md:px-6 rounded-lg text-sm md:text-base
                      hover:from-indigo-700 hover:to-blue-700 transition-all duration-300 
                      flex items-center justify-center gap-2 shadow-lg"
          >
            <span>Next</span>
          </motion.button>
        );
      } else if (activeSection === "employment") {
        return (
          <motion.button
            type="button"
            onClick={() => {
              if (!validateEmploymentSection(newUser)) {
                setError(
                  "Please fill all required fields in Employment Details"
                );
                return;
              }
              setError(null);
              setActiveSection("account");
            }}
            className="flex-1 bg-gradient-to-r from-indigo-600 to-blue-600
                      text-white py-2 md:py-3 px-4 md:px-6 rounded-lg text-sm md:text-base
                      hover:from-indigo-700 hover:to-blue-700 transition-all duration-300 
                      flex items-center justify-center gap-2 shadow-lg"
          >
            <span>Next</span>
          </motion.button>
        );
      } else {
        return (
          <motion.button
            type="submit"
            onClick={(e) => {
              if (!validateAccountSection(newUser)) {
                e.preventDefault();
                setError("Please fill all required fields in Account Details");
                return;
              }
              setError(null);
            }}
            className="flex-1 bg-gradient-to-r from-indigo-600 to-blue-600
                      text-white py-2 md:py-3 px-4 md:px-6 rounded-lg text-sm md:text-base
                      hover:from-indigo-700 hover:to-blue-700 transition-all duration-300 
                      flex items-center justify-center gap-2 shadow-lg"
          >
            <Plus className="w-4 h-4 md:w-5 md:h-5" />
            <span>Add User</span>
          </motion.button>
        );
      }
    } else {
      return (
        <motion.button
          type="submit"
          className="flex-1 bg-gradient-to-r from-indigo-600 to-blue-600
                    text-white py-2 md:py-3 px-4 md:px-6 rounded-lg text-sm md:text-base
                    hover:from-indigo-700 hover:to-blue-700 transition-all duration-300 
                    flex items-center justify-center gap-2 shadow-lg"
        >
          <Edit2 className="w-4 h-4 md:w-5 md:h-5" />
          <span>Update User</span>
        </motion.button>
      );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg w-full overflow-hidden"
    >
      {/* Responsive Header */}
      <div className="p-4 md:p-6 border-b border-indigo-100">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 md:w-6 md:h-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-lg md:text-2xl font-semibold text-gray-800">
                User Management
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 md:w-5 md:h-5 text-indigo-500" />
            <span className="text-xs md:text-sm text-gray-600">
              {users.length} Active Users
            </span>
          </div>
        </div>
      </div>

      {/* Responsive Search Bar */}
      <div className="px-4 md:px-6 pt-4 md:pt-6">
        <div className="relative">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`${inputStyles} pl-10`}
          />
          <Search className="w-4 h-4 md:w-5 md:h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
        </div>
      </div>

      {/* Responsive Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-4 md:mx-6 mt-4 md:mt-6 bg-red-50 border border-red-200 text-red-600
                     px-4 py-3 rounded-lg flex items-center"
          >
            <AlertCircle className="w-4 h-4 md:w-5 md:h-5 mr-2" />
            <span className="text-xs md:text-sm">{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Responsive Form Section */}
      <div className="p-4 md:p-6">
        <motion.button
          onClick={() => setIsFormExpanded(!isFormExpanded)}
          className="w-full flex items-center justify-between p-3 md:p-4 bg-indigo-50
                   rounded-xl text-indigo-600 hover:bg-indigo-100 transition-colors"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          <span className="flex items-center text-sm md:text-base">
            <Plus className="w-4 h-4 md:w-5 md:h-5 mr-2" />
            {editingUser ? "Edit User Details" : "Add New User"}
          </span>
          <motion.div
            animate={{ rotate: isFormExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-4 h-4 md:w-5 md:h-5" />
          </motion.div>
        </motion.button>

        {/* Form Fields */}
        <AnimatePresence>
          {isFormExpanded && (
            <motion.form
              onSubmit={editingUser ? handleUpdateUser : handleAddUser}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-4 space-y-4"
            >
              {/* Section Navigation */}
              <div className="flex flex-wrap gap-2 mb-4 md:mb-6">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSection(section.id)}
                    className={`px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm transition-all ${
                      activeSection === section.id
                        ? "bg-indigo-100 text-indigo-600 font-medium"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {section.label}
                  </button>
                ))}
              </div>

              {/* Personal Info Section */}
              <div
                className={activeSection === "personal" ? "block" : "hidden"}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <RequiredLabel>First Name</RequiredLabel>
                    <input
                      type="text"
                      name="firstName"
                      placeholder="Enter first name"
                      value={editingUser?.firstName || newUser.firstName || ""}
                      onChange={handleInputChange}
                      className={inputStyles}
                      required
                    />
                  </div>
                  <div>
                    <RequiredLabel>Last Name</RequiredLabel>
                    <input
                      type="text"
                      name="lastName"
                      placeholder="Enter last name"
                      value={editingUser?.lastName || newUser.lastName || ""}
                      onChange={handleInputChange}
                      className={inputStyles}
                      required
                    />
                  </div>
                  <div>
                    <RequiredLabel>Date of Birth</RequiredLabel>
                    <input
                      type="date"
                      name="dob"
                      value={
                        editingUser
                          ? new Date(editingUser.dob)
                              .toISOString()
                              .split("T")[0]
                          : newUser.dob || ""
                      }
                      onChange={handleInputChange}
                      className={inputStyles}
                      required
                    />
                  </div>
                  <div>
                    <RequiredLabel>Email</RequiredLabel>
                    <input
                      type="email"
                      name="email"
                      placeholder="Enter email address"
                      value={editingUser?.email || newUser.email || ""}
                      onChange={handleInputChange}
                      className={inputStyles}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Employment Section */}
              <div
                className={activeSection === "employment" ? "block" : "hidden"}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <RequiredLabel>Employee ID</RequiredLabel>
                    <input
                      type="text"
                      name="empId"
                      placeholder="Enter employee ID"
                      value={editingUser?.empId || newUser.empId || ""}
                      onChange={handleInputChange}
                      className={inputStyles}
                      required
                    />
                  </div>
                  <div>
                    <RequiredLabel>Date of Joining</RequiredLabel>
                    <input
                      type="date"
                      name="doj"
                      value={
                        editingUser
                          ? new Date(editingUser.doj)
                              .toISOString()
                              .split("T")[0]
                          : newUser.doj || ""
                      }
                      onChange={handleInputChange}
                      className={inputStyles}
                      required
                    />
                  </div>
                  <div>
                    <RequiredLabel>Designation</RequiredLabel>
                    <input
                      type="text"
                      name="designation"
                      placeholder="Enter designation"
                      value={
                        editingUser?.designation || newUser.designation || ""
                      }
                      onChange={handleInputChange}
                      className={inputStyles}
                      required
                    />
                  </div>
                  <div>
                    <RequiredLabel>Department</RequiredLabel>
                    <select
                      name="departmentId"
                      value={
                        editingUser?.departmentId || newUser.departmentId || ""
                      }
                      onChange={handleInputChange}
                      className={inputStyles}
                      required
                    >
                      <option value="">Select Department</option>
                      {departments.map((dept) => (
                        <option key={dept.id} value={dept.id}>
                          {dept.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <RequiredLabel>Total Experience (Years)</RequiredLabel>
                    <input
                      type="number"
                      name="totalExperience"
                      placeholder="Years of experience"
                      value={
                        editingUser?.totalExperience ||
                        newUser.totalExperience ||
                        ""
                      }
                      onChange={handleInputChange}
                      className={inputStyles}
                      required
                    />
                  </div>
                  <div>
                    <RequiredLabel>Office Address</RequiredLabel>
                    <input
                      type="text"
                      name="officeAddress"
                      placeholder="Enter office address"
                      value={
                        editingUser?.officeAddress ||
                        newUser.officeAddress ||
                        ""
                      }
                      onChange={handleInputChange}
                      className={inputStyles}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Account Details Section */}
              <div className={activeSection === "account" ? "block" : "hidden"}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <RequiredLabel>Username</RequiredLabel>
                    <input
                      type="text"
                      name="username"
                      placeholder="Enter username"
                      value={editingUser?.username || newUser.username || ""}
                      onChange={handleInputChange}
                      className={inputStyles}
                      required
                    />
                  </div>
                  <div>
                    <RequiredLabel>Password</RequiredLabel>
                    <input
                      type="password"
                      name="password"
                      placeholder={
                        editingUser ? "Enter new password" : "Enter password"
                      }
                      onChange={handleInputChange}
                      className={inputStyles}
                      required={!editingUser}
                    />
                    {editingUser && (
                      <p className="text-xs md:text-sm text-gray-500 mt-1">
                        * Leave empty to keep existing password
                      </p>
                    )}
                  </div>
                  <div>
                    <RequiredLabel>Role</RequiredLabel>
                    <select
                      name="roleName"
                      value={editingUser?.roleName || newUser.roleName || ""}
                      onChange={handleInputChange}
                      className={inputStyles}
                      required
                    >
                      <option value="">Select Role</option>
                      <option value="ADMIN">Admin</option>
                      <option value="EMPLOYEE">Employee</option>
                      <option value="MANAGER">Manager</option>
                      <option value="HR">HR</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex flex-col md:flex-row gap-3">
                {isLoading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full mx-auto"
                  />
                ) : (
                  getFormActionButton()
                )}
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 md:px-6 py-2 md:py-3 bg-gray-100 text-gray-600 rounded-lg
                           hover:bg-gray-200 transition-all duration-300 text-sm md:text-base"
                >
                  Cancel
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* Users Table Section */}
      {/* Users Table Section */}
      <div className="px-4 md:px-6 pb-4 md:pb-6">
        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full"
            />
          </div>
        ) : (
          <>
            {/* Mobile View - Card Layout */}
            <div className="md:hidden space-y-4">
              {filteredUsers.map((user) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white border border-gray-200 rounded-xl p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                        <Users className="w-4 h-4 text-indigo-600" />
                      </div>
                      <div>
                        <div className="font-medium text-sm">
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="text-xs text-gray-500">
                          {user.empId}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.roleName === "ADMIN"
                          ? "bg-purple-100 text-purple-700 border border-purple-200"
                          : user.roleName === "HR"
                          ? "bg-blue-100 text-blue-700 border border-blue-200"
                          : user.roleName === "MANAGER"
                          ? "bg-green-100 text-green-700 border border-green-200"
                          : "bg-gray-100 text-gray-700 border border-gray-200"
                      }`}
                    >
                      {user.roleName}
                    </span>
                  </div>

                  <div className="space-y-1 text-sm">
                    <div>Email: {user.email}</div>
                    <div>
                      Manager:{" "}
                      {employeeManagers[user.id]?.Manager
                        ? `${employeeManagers[user.id].Manager?.firstName} ${
                            employeeManagers[user.id].Manager?.lastName
                          }`
                        : "-"}
                    </div>
                    <div>
                      HR Rep:{" "}
                      {employeeHRs[user.id]?.HR
                        ? `${employeeHRs[user.id].HR?.firstName} ${
                            employeeHRs[user.id].HR?.lastName
                          }`
                        : "-"}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setEditingUser(user)}
                      className="p-2 bg-indigo-50 rounded-lg text-indigo-600 hover:bg-indigo-100"
                    >
                      <Edit2 className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setSelectedUserId(user.id);
                        setSelectedManagerId(
                          employeeManagers[user.id]?.managerEmpId?.toString() ||
                            ""
                        );
                        setIsAssigningManager(true);
                      }}
                      className="p-2 bg-green-50 rounded-lg text-green-600 hover:bg-green-100"
                    >
                      <UserCog className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setSelectedUserId(user.id);
                        setSelectedHRId(
                          employeeHRs[user.id]?.hrId?.toString() || ""
                        );
                        setIsAssigningHR(true);
                      }}
                      className="p-2 bg-blue-50 rounded-lg text-blue-600 hover:bg-blue-100"
                    >
                      <HeartHandshake className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDeleteUser(user.id)}
                      className="p-2 bg-red-50 rounded-lg text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Desktop View - Table Layout */}
            <div className="hidden md:block">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-4 font-medium text-gray-600">
                      Employee ID
                    </th>
                    <th className="text-left p-4 font-medium text-gray-600">
                      Name
                    </th>
                    <th className="text-left p-4 font-medium text-gray-600">
                      Email
                    </th>
                    <th className="text-left p-4 font-medium text-gray-600">
                      Role
                    </th>
                    <th className="text-left p-4 font-medium text-gray-600">
                      Manager
                    </th>
                    <th className="text-left p-4 font-medium text-gray-600">
                      HR Rep
                    </th>
                    <th className="text-right p-4 font-medium text-gray-600">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-t border-gray-200">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                            <Users className="w-4 h-4 text-indigo-600" />
                          </div>
                          <span className="font-medium">{user.empId}</span>
                        </div>
                      </td>
                      <td className="p-4 font-medium">
                        {user.firstName} {user.lastName}
                      </td>
                      <td className="p-4 text-gray-600">{user.email}</td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            user.roleName === "ADMIN"
                              ? "bg-purple-100 text-purple-700 border border-purple-200"
                              : user.roleName === "HR"
                              ? "bg-blue-100 text-blue-700 border border-blue-200"
                              : user.roleName === "MANAGER"
                              ? "bg-green-100 text-green-700 border border-green-200"
                              : "bg-gray-100 text-gray-700 border border-gray-200"
                          }`}
                        >
                          {user.roleName}
                        </span>
                      </td>
                      <td className="p-4 text-gray-600">
                        {employeeManagers[user.id]?.Manager
                          ? `${employeeManagers[user.id].Manager?.firstName} ${
                              employeeManagers[user.id].Manager?.lastName
                            }`
                          : "-"}
                      </td>
                      <td className="p-4 text-gray-600">
                        {employeeHRs[user.id]?.HR
                          ? `${employeeHRs[user.id].HR?.firstName} ${
                              employeeHRs[user.id].HR?.lastName
                            }`
                          : "-"}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setEditingUser(user)}
                            className="p-2 bg-indigo-50 rounded-lg text-indigo-600 hover:bg-indigo-100"
                          >
                            <Edit2 className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              setSelectedUserId(user.id);
                              setSelectedManagerId(
                                employeeManagers[
                                  user.id
                                ]?.managerEmpId?.toString() || ""
                              );
                              setIsAssigningManager(true);
                            }}
                            className="p-2 bg-green-50 rounded-lg text-green-600 hover:bg-green-100"
                          >
                            <UserCog className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              setSelectedUserId(user.id);
                              setSelectedHRId(
                                employeeHRs[user.id]?.hrId?.toString() || ""
                              );
                              setIsAssigningHR(true);
                            }}
                            className="p-2 bg-blue-50 rounded-lg text-blue-600 hover:bg-blue-100"
                          >
                            <HeartHandshake className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDeleteUser(user.id)}
                            className="p-2 bg-red-50 rounded-lg text-red-600 hover:bg-red-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Empty State */}
            {filteredUsers.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <div className="text-gray-500 text-sm text-center mb-2">
                  No users have been added yet
                </div>
                <button
                  onClick={() => setIsFormExpanded(true)}
                  className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                >
                  Add your first user
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Manager Assignment Modal */}
      <AnimatePresence>
        {isAssigningManager && selectedUserId && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              onClick={() => setIsAssigningManager(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 flex items-center justify-center p-4 z-50"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-lg border border-gray-200
                         w-full max-w-md mx-4"
              >
                <div className="p-4 md:p-6 border-b border-gray-200">
                  <h3 className="text-lg md:text-xl font-semibold text-gray-800">
                    Assign Manager to{" "}
                    {users.find((u) => u.id === selectedUserId)?.firstName}{" "}
                    {users.find((u) => u.id === selectedUserId)?.lastName}
                  </h3>
                </div>
                <form
                  onSubmit={handleAssignManager}
                  className="p-4 md:p-6 space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Select Manager
                    </label>
                    <select
                      value={selectedManagerId}
                      onChange={(e) => setSelectedManagerId(e.target.value)}
                      className={inputStyles}
                      required
                    >
                      <option value="">Select a Manager</option>
                      {managers.map((manager) => (
                        <option key={manager.id} value={manager.id}>
                          {`${manager.firstName} ${manager.lastName} (${manager.empId}) - ${manager.roleName}`}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      type="submit"
                      disabled={isLoading}
                      className="flex-1 bg-gradient-to-r from-green-600 to-green-500
                               text-white p-2 md:p-3 rounded-lg hover:from-green-500
                               hover:to-green-400 transition-all duration-300 text-sm md:text-base
                               disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          className="w-4 h-4 md:w-5 md:h-5 border-2 border-white/20 border-t-white rounded-full mx-auto"
                        />
                      ) : (
                        "Assign Manager"
                      )}
                    </motion.button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAssigningManager(false);
                        setSelectedUserId(null);
                        setSelectedManagerId("");
                      }}
                      className="px-3 md:px-4 py-2 bg-gray-100 text-gray-600 rounded-lg
                               hover:bg-gray-200 transition-all duration-300 text-sm md:text-base"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* HR Assignment Modal */}
      <AnimatePresence>
        {isAssigningHR && selectedUserId && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              onClick={() => setIsAssigningHR(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 flex items-center justify-center p-4 z-50"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-lg border border-gray-200
                         w-full max-w-md mx-4"
              >
                <div className="p-4 md:p-6 border-b border-gray-200">
                  <h3 className="text-lg md:text-xl font-semibold text-gray-800">
                    Assign HR Representative to{" "}
                    {users.find((u) => u.id === selectedUserId)?.firstName}{" "}
                    {users.find((u) => u.id === selectedUserId)?.lastName}
                  </h3>
                </div>
                <form
                  onSubmit={handleAssignHR}
                  className="p-4 md:p-6 space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Select HR Representative
                    </label>
                    <select
                      value={selectedHRId}
                      onChange={(e) => setSelectedHRId(e.target.value)}
                      className={inputStyles}
                      required
                    >
                      <option value="">Select an HR Representative</option>
                      {hrRepresentatives.map((hr) => (
                        <option key={hr.id} value={hr.id}>
                          {`${hr.firstName} ${hr.lastName} (${hr.empId})`}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      type="submit"
                      disabled={isLoading}
                      className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500
                               text-white p-2 md:p-3 rounded-lg hover:from-blue-500
                               hover:to-blue-400 transition-all duration-300 text-sm md:text-base
                               disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          className="w-4 h-4 md:w-5 md:h-5 border-2 border-white/20 border-t-white rounded-full mx-auto"
                        />
                      ) : (
                        "Assign HR Representative"
                      )}
                    </motion.button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAssigningHR(false);
                        setSelectedUserId(null);
                        setSelectedHRId("");
                      }}
                      className="px-3 md:px-4 py-2 bg-gray-100 text-gray-600 rounded-lg
                               hover:bg-gray-200 transition-all duration-300 text-sm md:text-base"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Status Bar */}
      <div className="px-4 md:px-6 pb-4 md:pb-6 flex items-center justify-between text-xs md:text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <Filter className="w-3 h-3 md:w-4 md:h-4" />
          <span>
            Showing {filteredUsers.length} of {users.length} users
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-3 h-3 md:w-4 md:h-4 text-indigo-500" />
          <span>{new Date().toLocaleDateString()}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default UserManagement;
