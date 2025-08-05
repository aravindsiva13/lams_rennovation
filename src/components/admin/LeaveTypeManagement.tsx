import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  AlertCircle,
  Plus,
  Edit2,
  Trash2,
  ChevronDown,
  Calendar,
  Target,
  Award,
  Clock,
  Activity,
  Flag,
  Search,
  Filter,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import api from "../../utils/api";

interface LeaveType {
  id: number;
  type: string;
  shortLeaveType: string;
  noOfDays: number;
  natureOfLeave: string;
}

// Loading Shield Animation Component
const LoadingShield = () => (
  <div className="relative">
    <motion.div
      animate={{ rotate: [0, 360] }}
      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
      className="w-12 h-12"
    >
      <Shield className="w-full h-full text-indigo-500" />
    </motion.div>
    <motion.div
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ duration: 1, repeat: Infinity }}
      className="absolute inset-0 bg-indigo-500 rounded-full opacity-20"
    />
  </div>
);

// Status Badge Component
const StatusBadge: React.FC<{ active: boolean }> = ({ active }) => (
  <div
    className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium
    ${
      active
        ? "bg-green-100 text-green-700 border border-green-200"
        : "bg-gray-100 text-gray-600 border border-gray-200"
    }`}
  >
    <motion.div
      animate={{ scale: active ? [1, 1.2, 1] : 1 }}
      transition={{ duration: 1, repeat: Infinity }}
      className={`w-1.5 h-1.5 rounded-full ${
        active ? "bg-green-500" : "bg-gray-400"
      }`}
    />
    {active ? "Active" : "Inactive"}
  </div>
);

const LeaveTypeManagement: React.FC = () => {
  // Original state management
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [filteredTypes, setFilteredTypes] = useState<LeaveType[]>([]);
  const [newLeaveType, setNewLeaveType] = useState<Partial<LeaveType>>({});
  const [editingLeaveType, setEditingLeaveType] = useState<LeaveType | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFormExpanded, setIsFormExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState<{
    key: keyof LeaveType;
    direction: "asc" | "desc";
  } | null>(null);

  // Effect for filtering and sorting
  useEffect(() => {
    let result = [...leaveTypes];

    // Apply search filter
    if (searchTerm) {
      result = result.filter(
        (type) =>
          type.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
          type.natureOfLeave.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply sorting
    if (sortConfig) {
      result.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === "asc" ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === "asc" ? 1 : -1;
        }
        return 0;
      });
    }

    setFilteredTypes(result);
  }, [leaveTypes, searchTerm, sortConfig]);

  // Original useEffects maintained
  useEffect(() => {
    fetchLeaveTypes();
  }, []);

  useEffect(() => {
    if (editingLeaveType) {
      setIsFormExpanded(true);
    }
  }, [editingLeaveType]);

  // Sort handling
  const handleSort = (key: keyof LeaveType) => {
    setSortConfig((current) => {
      if (!current || current.key !== key) {
        return { key, direction: "asc" };
      }
      if (current.direction === "asc") {
        return { key, direction: "desc" };
      }
      return null;
    });
  };

  // Original functionality maintained
  const fetchLeaveTypes = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/leave-types");
      setLeaveTypes(response.data);
      setFilteredTypes(response.data);
      setError(null);
    } catch (error) {
      setError("Unable to retrieve leave type data. .");
      console.error("Error fetching leave types:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (editingLeaveType) {
      setEditingLeaveType({ ...editingLeaveType, [name]: value });
    } else {
      setNewLeaveType({ ...newLeaveType, [name]: value });
    }
    setError(null); // Clear any existing errors
  };

  const handleAddLeaveType = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await api.post("/leave-types", newLeaveType);
      setNewLeaveType({});
      await fetchLeaveTypes();
      setIsFormExpanded(false);
      setError(null);
    } catch (error) {
      setError(
        "Operation failed: Unable to establish new leave type. Please verify and retry."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateLeaveType = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLeaveType) return;
    setIsLoading(true);
    try {
      await api.put(`/leave-types/${editingLeaveType.id}`, editingLeaveType);
      setEditingLeaveType(null);
      await fetchLeaveTypes();
      setIsFormExpanded(false);
      setError(null);
    } catch (error) {
      setError("Operation failed: Unable to modify leave type configuration.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteLeaveType = async (id: number) => {
    if (
      window.confirm("Are you sure do you want to delete this leave type ?")
    ) {
      setIsLoading(true);
      try {
        await api.delete(`/leave-types/${id}`);
        await fetchLeaveTypes();
        setError(null);
      } catch (error) {
        setError("Operation failed: Unable to delete leave type.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleCancel = () => {
    setEditingLeaveType(null);
    setNewLeaveType({});
    setIsFormExpanded(false);
    setError(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg"
    >
      {/* Command Header */}
      <div className="p-4 md:p-6 border-b border-indigo-100">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 md:w-6 md:h-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-semibold text-gray-800">
                Leave Types Management
              </h2>
            </div>
          </div>
          <StatusBadge active={!isLoading && !error} />
        </div>
      </div>

      {/* Search and Controls */}
      <div className="p-4 md:p-6 border-b border-indigo-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Search leave types..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg 
                 text-sm md:text-base text-gray-800 placeholder-gray-400 
                 focus:outline-none focus:border-indigo-500 
                 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
            <Search className="w-4 h-4 md:w-5 md:h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => fetchLeaveTypes()}
            className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 
               transition-colors flex items-center gap-2 text-sm md:text-base"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </motion.button>
        </div>
      </div>

      {/* Error Alert */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-6 mt-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 
                     rounded-lg flex items-center gap-2"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expandable Form Section */}
      <div className="p-6">
        <motion.button
          onClick={() => setIsFormExpanded(!isFormExpanded)}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="w-full flex items-center justify-between p-4 bg-indigo-50 
                   rounded-xl text-indigo-600 hover:bg-indigo-100 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Plus className="w-5 h-5 mr-2" />
            {editingLeaveType ? "Update Leave Type" : "Add New Leave Type"}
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
                editingLeaveType ? handleUpdateLeaveType : handleAddLeaveType
              }
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-4 bg-white border border-indigo-100 rounded-xl overflow-hidden"
            >
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {/* Type Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Leave Type
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="type"
                        placeholder="Enter leave type "
                        value={
                          editingLeaveType?.type || newLeaveType.type || ""
                        }
                        onChange={handleInputChange}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg 
                                text-gray-800 placeholder-gray-400 focus:outline-none 
                                focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 
                                transition-all pl-10"
                        required
                      />
                      <Flag className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    </div>
                  </div>

                  {/* Short Type Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Short Type
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="shortLeaveType"
                        placeholder="Enter Short leave type "
                        value={
                          editingLeaveType?.shortLeaveType ||
                          newLeaveType.shortLeaveType ||
                          ""
                        }
                        onChange={handleInputChange}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg 
                                text-gray-800 placeholder-gray-400 focus:outline-none 
                                focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 
                                transition-all pl-10"
                        required
                      />
                      <Award className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    </div>
                  </div>

                  {/* Days Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Number of Days
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        name="noOfDays"
                        placeholder="Enter number of days"
                        value={
                          editingLeaveType?.noOfDays ||
                          newLeaveType.noOfDays ||
                          ""
                        }
                        onChange={handleInputChange}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg 
                                text-gray-800 placeholder-gray-400 focus:outline-none 
                                focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 
                                transition-all pl-10"
                        required
                      />
                      <Clock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    </div>
                  </div>

                  {/* Nature Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nature of Leave
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="natureOfLeave"
                        placeholder="Enter  nature"
                        value={
                          editingLeaveType?.natureOfLeave ||
                          newLeaveType.natureOfLeave ||
                          ""
                        }
                        onChange={handleInputChange}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg 
                                text-gray-800 placeholder-gray-400 focus:outline-none 
                                focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 
                                transition-all pl-10"
                        required
                      />
                      <Activity className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    </div>
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex gap-3 pt-4">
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
                      <LoadingShield />
                    ) : (
                      <>
                        <Target className="w-5 h-5" />
                        <span>
                          {editingLeaveType
                            ? "Update Leave Type"
                            : "Add LeaveType "}
                        </span>
                      </>
                    )}
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={handleCancel}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="px-6 py-3 bg-gray-100 text-gray-600 rounded-lg 
                            hover:bg-gray-200 transition-all duration-300"
                  >
                    Cancel
                  </motion.button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
      {/* Table Section */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-8 md:py-12 gap-4">
          <LoadingShield />
          <p className="text-gray-600 text-sm md:text-base">Loading Data...</p>
        </div>
      ) : (
        <div className="px-4 md:px-6 pb-4 md:pb-6">
          {/* Mobile View - Card Layout */}
          <div className="md:hidden space-y-4">
            {filteredTypes.map((leaveType) => (
              <motion.div
                key={leaveType.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white border border-gray-200 rounded-xl p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
                      <Flag className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div>
                      <span className="font-medium text-gray-800">
                        {leaveType.type}
                      </span>
                      <div className="text-xs text-gray-500">
                        {leaveType.shortLeaveType}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 mt-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-indigo-400" />
                    <span className="text-gray-600">
                      {leaveType.noOfDays} days
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Activity className="w-4 h-4 text-indigo-400" />
                    <span className="text-gray-600">
                      {leaveType.natureOfLeave}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setEditingLeaveType(leaveType)}
                    className="p-2 bg-indigo-50 rounded-lg text-indigo-600 hover:bg-indigo-100"
                  >
                    <Edit2 className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDeleteLeaveType(leaveType.id)}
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
                    {[
                      { key: "type", label: "Type" },
                      { key: "shortLeaveType", label: "Short Leave Type" },
                      { key: "noOfDays", label: "No Of Days" },
                      { key: "natureOfLeave", label: "Nature Of Leave" },
                    ].map(({ key, label }) => (
                      <th
                        key={key}
                        onClick={() => handleSort(key as keyof LeaveType)}
                        className="text-left p-4 font-medium text-gray-600 cursor-pointer 
                           hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <span>{label}</span>
                          {sortConfig?.key === key && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ duration: 0.2 }}
                            >
                              <TrendingUp
                                className={`w-4 h-4 ${
                                  sortConfig.direction === "asc"
                                    ? "transform rotate-0"
                                    : "transform rotate-180"
                                }`}
                              />
                            </motion.div>
                          )}
                        </div>
                      </th>
                    ))}
                    <th className="text-right p-4 font-medium text-gray-600">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTypes.map((leaveType) => (
                    <tr
                      key={leaveType.id}
                      className="border-t border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
                            <Flag className="w-4 h-4 text-indigo-600" />
                          </div>
                          <span className="font-medium text-gray-800">
                            {leaveType.type}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4 text-indigo-400" />
                          <span className="text-gray-600">
                            {leaveType.shortLeaveType}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-indigo-400" />
                          <span className="text-gray-600">
                            {leaveType.noOfDays} days
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Activity className="w-4 h-4 text-indigo-400" />
                          <span className="text-gray-600">
                            {leaveType.natureOfLeave}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setEditingLeaveType(leaveType)}
                            className="p-2 bg-indigo-50 rounded-lg text-indigo-600 hover:bg-indigo-100"
                          >
                            <Edit2 className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDeleteLeaveType(leaveType.id)}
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
          {filteredTypes.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-600 text-sm md:text-base text-center">
                {searchTerm
                  ? "No protocols match your search parameters"
                  : "No leave protocols have been established"}
              </p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setIsFormExpanded(true);
                }}
                className="text-indigo-600 hover:text-indigo-700 text-sm font-medium mt-2"
              >
                {searchTerm ? "Clear search" : "Deploy first protocol"}
              </button>
            </div>
          )}

          {/* Status Footer */}
          <div className="mt-4 flex items-center justify-between text-xs md:text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <Filter className="w-3 h-3 md:w-4 md:h-4" />
              <span>
                Showing {filteredTypes.length} of {leaveTypes.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-3 h-3 md:w-4 md:h-4 text-indigo-500" />
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default LeaveTypeManagement;
