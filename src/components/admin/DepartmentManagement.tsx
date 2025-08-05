//2 mbl

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  AlertCircle,
  Plus,
  Edit2,
  Trash2,
  Users,
  ChevronDown,
  Shield,
  Zap,
  Target,
  Activity,
  Search,
  Filter,
} from "lucide-react";
import api from "../../utils/api";

interface Department {
  id: number;
  name: string;
  departmentHeadId: number;
  DepartmentHead?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
}

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

const DepartmentManagement: React.FC = () => {
  // State Management
  const [departments, setDepartments] = useState<Department[]>([]);
  const [filteredDepartments, setFilteredDepartments] = useState<Department[]>(
    []
  );
  const [newDepartment, setNewDepartment] = useState({
    name: "",
    departmentHeadId: "",
  });
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(
    null
  );
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFormExpanded, setIsFormExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Initial Data Fetch
  useEffect(() => {
    fetchDepartments();
    fetchUsers();
  }, []);

  // Search Filter
  useEffect(() => {
    const filtered = departments.filter(
      (dept) =>
        dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dept.DepartmentHead?.firstName
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        dept.DepartmentHead?.lastName
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
    );
    setFilteredDepartments(filtered);
  }, [searchTerm, departments]);

  // Auto-expand form when editing
  useEffect(() => {
    if (editingDepartment) {
      setIsFormExpanded(true);
    }
  }, [editingDepartment]);

  // API Calls
  const fetchDepartments = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/departments");
      setDepartments(response.data);
      setFilteredDepartments(response.data);
      setError(null);
    } catch (error: any) {
      console.error("Error fetching departments:", error);
      setError(
        error.response?.data?.message ||
          "Unable to fetch department data. Please verify your connection."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get("/admin/users");
      setUsers(response.data);
    } catch (error: any) {
      console.error("Error fetching users:", error);
      setError(
        error.response?.data?.message ||
          "Unable to fetch user data. Please verify your connection."
      );
    }
  };

  // Form Handlers
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (editingDepartment) {
      setEditingDepartment({ ...editingDepartment, [name]: value });
    } else {
      setNewDepartment({ ...newDepartment, [name]: value });
    }
  };

  const handleAddDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await api.post("/departments", newDepartment);
      setNewDepartment({ name: "", departmentHeadId: "" });
      await fetchDepartments();
      setError(null);
      setIsFormExpanded(false);
    } catch (error: any) {
      console.error("Error adding department:", error);
      setError(
        error.response?.data?.message ||
          "Unable to create department. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDepartment) return;
    setIsLoading(true);
    try {
      await api.put(`/departments/${editingDepartment.id}`, editingDepartment);
      setEditingDepartment(null);
      await fetchDepartments();
      setError(null);
      setIsFormExpanded(false);
    } catch (error: any) {
      console.error("Error updating department:", error);
      setError(
        error.response?.data?.message ||
          "Unable to update department. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteDepartment = async (id: number) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this department?"
    );

    if (confirmDelete) {
      setIsLoading(true);
      try {
        await api.delete(`/departments/${id}`);
        await fetchDepartments();
        setError(null);
      } catch (error: any) {
        console.error("Error deleting department:", error);
        setError(
          error.response?.data?.message ||
            "Unable to remove department. Please try again."
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleCancel = () => {
    setEditingDepartment(null);
    setNewDepartment({ name: "", departmentHeadId: "" });
    setIsFormExpanded(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg"
    >
      {/* Header */}
      <div className="p-4 md:p-6 border-b border-indigo-100">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 md:w-6 md:h-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-semibold text-gray-800">
                Department Management
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 md:w-5 md:h-5 text-indigo-500" />
            <span className="text-xs md:text-sm text-gray-600">
              {departments.length} Active{" "}
              {departments.length === 1 ? "Unit" : "Units"}
            </span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-4 md:px-6 pt-4 md:pt-6">
        <div className="relative">
          <input
            type="text"
            placeholder="Search departments or leaders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-2 md:p-3 pl-9 md:pl-10 bg-gray-50 border border-gray-200 rounded-lg 
               text-sm md:text-base text-gray-800 placeholder-gray-400 
               focus:outline-none focus:border-indigo-500 focus:ring-1 
               focus:ring-indigo-500 transition-all"
          />
          <Search className="w-4 h-4 md:w-5 md:h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
        </div>
      </div>

      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-6 mt-6 bg-red-50 border border-red-200 text-red-600 
                     px-4 py-3 rounded-lg flex items-center"
          >
            <AlertCircle className="w-5 h-5 mr-2" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expandable Form */}
      <div className="p-6">
        <motion.button
          onClick={() => setIsFormExpanded(!isFormExpanded)}
          className="w-full flex items-center justify-between p-4 bg-indigo-50 
                   rounded-xl text-indigo-600 hover:bg-indigo-100 transition-colors"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          <span className="flex items-center">
            <Plus className="w-5 h-5 mr-2" />
            {editingDepartment ? "Update Department " : "Add New Department"}
          </span>
          <motion.div
            animate={{ rotate: isFormExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-5 h-5" />
          </motion.div>
        </motion.button>

        <AnimatePresence>
          {isFormExpanded && (
            <motion.form
              onSubmit={
                editingDepartment ? handleUpdateDepartment : handleAddDepartment
              }
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department Name
                </label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter department name"
                  value={editingDepartment?.name || newDepartment.name}
                  onChange={handleInputChange}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg 
                           text-gray-800 placeholder-gray-400 focus:outline-none 
                           focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 
                           transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department Head
                </label>
                <select
                  name="departmentHeadId"
                  value={
                    editingDepartment?.departmentHeadId ||
                    newDepartment.departmentHeadId
                  }
                  onChange={handleInputChange}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg 
                           text-gray-800 placeholder-gray-400 focus:outline-none 
                           focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 
                           transition-all"
                  required
                >
                  <option value="">Select Department Leader</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {`${user.firstName} ${user.lastName}`}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-gradient-to-r from-indigo-600 to-blue-600 
                           text-white py-3 px-6 rounded-lg hover:from-indigo-700 
                           hover:to-blue-700 transition-all duration-300 flex 
                           items-center justify-center gap-2 shadow-lg"
                >
                  {isLoading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full"
                    />
                  ) : (
                    <>
                      <Target className="w-5 h-5" />
                      <span>
                        {editingDepartment
                          ? "Update Department"
                          : "Add Department"}
                      </span>
                    </>
                  )}
                </motion.button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-6 py-3 bg-gray-100 text-gray-600 rounded-lg 
                           hover:bg-gray-200 transition-all duration-300"
                >
                  Cancel
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* Table Section */}
      {/* Replace the Table Section with this responsive version */}
      {isLoading ? (
        <div className="flex justify-center items-center py-8 md:py-12">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-6 h-6 md:w-8 md:h-8 border-2 border-indigo-500 border-t-transparent rounded-full"
          />
        </div>
      ) : (
        <div className="px-4 md:px-6 pb-4 md:pb-6">
          {/* Mobile View - Card Layout */}
          <div className="md:hidden space-y-4">
            {filteredDepartments.map((department) => (
              <motion.div
                key={department.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white border border-gray-200 rounded-xl p-4"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <Briefcase className="w-4 h-4 text-indigo-600" />
                  </div>
                  <span className="font-medium text-gray-800">
                    {department.name}
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
                    <Users className="w-4 h-4 text-indigo-500" />
                  </div>
                  {department.DepartmentHead ? (
                    <div className="flex flex-col">
                      <span className="font-medium text-sm">
                        {`${department.DepartmentHead.firstName} ${department.DepartmentHead.lastName}`}
                      </span>
                      <span className="text-xs text-gray-500">
                        {department.DepartmentHead.email}
                      </span>
                    </div>
                  ) : (
                    <span className="text-sm text-gray-400">
                      Awaiting Assignment
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setEditingDepartment(department)}
                    className="p-2 bg-indigo-50 rounded-lg text-indigo-600 hover:bg-indigo-100"
                  >
                    <Edit2 className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDeleteDepartment(department.id)}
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
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left p-4 font-medium text-gray-600">
                      Department Name
                    </th>
                    <th className="text-left p-4 font-medium text-gray-600">
                      Department Head
                    </th>
                    <th className="text-right p-4 font-medium text-gray-600">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDepartments.map((department) => (
                    <tr
                      key={department.id}
                      className="border-t border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                            <Briefcase className="w-4 h-4 text-indigo-600" />
                          </div>
                          <span className="font-medium text-gray-800">
                            {department.name}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-gray-600">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
                            <Users className="w-4 h-4 text-indigo-500" />
                          </div>
                          {department.DepartmentHead ? (
                            <div className="flex flex-col">
                              <span className="font-medium">
                                {`${department.DepartmentHead.firstName} ${department.DepartmentHead.lastName}`}
                              </span>
                              <span className="text-xs text-gray-500">
                                {department.DepartmentHead.email}
                              </span>
                            </div>
                          ) : (
                            <span className="text-gray-400">
                              Awaiting Assignment
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setEditingDepartment(department)}
                            className="p-2 bg-indigo-50 rounded-lg text-indigo-600 hover:bg-indigo-100"
                          >
                            <Edit2 className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() =>
                              handleDeleteDepartment(department.id)
                            }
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
          </div>

          {/* Empty State */}
          {filteredDepartments.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <div className="text-gray-500 text-sm text-center mb-2">
                {searchTerm
                  ? "No departments match your search criteria"
                  : "No departments have been established yet"}
              </div>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setIsFormExpanded(true);
                }}
                className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
              >
                {searchTerm ? "Clear search" : "Create your first department"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Status Bar */}
      <div className="px-6 pb-6 flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4" />
          <span>
            Showing {filteredDepartments.length} of {departments.length}{" "}
            departments
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-indigo-500" />
          {/* <span>System Status: Operational</span> */}
        </div>
      </div>
    </motion.div>
  );
};

export default DepartmentManagement;
