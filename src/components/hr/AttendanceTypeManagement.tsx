import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Plus,
  Edit2,
  Trash2,
  AlertCircle,
  ChevronDown,
  Filter,
  Target,
  Activity,
  Building,
} from "lucide-react";
import api from "../../utils/api";

interface AttendanceType {
  id: number;
  shortLeaveType: string;
  natureType: string;
}

const AttendanceTypeManagement: React.FC = () => {
  const [attendanceTypes, setAttendanceTypes] = useState<AttendanceType[]>([]);
  const [editingType, setEditingType] = useState<AttendanceType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFormExpanded, setIsFormExpanded] = useState(false);

  const defaultAttendanceType = {
    shortLeaveType: "",
    natureType: "",
  };

  const [newAttendanceType, setNewAttendanceType] = useState(
    defaultAttendanceType
  );

  useEffect(() => {
    fetchAttendanceTypes();
  }, []);

  useEffect(() => {
    if (editingType) {
      setIsFormExpanded(true);
    }
  }, [editingType]);

  const fetchAttendanceTypes = async () => {
    try {
      setLoading(true); // Set loading to true before the request
      const response = await api.get("/attendance-types");
      setAttendanceTypes(response.data);
      setLoading(false); // Set loading to false after successful request
    } catch (error) {
      console.error("Error fetching attendance types:", error);
      setError("Failed to fetch attendance types"); // Add error handling
      setLoading(false); // Set loading to false even if there's an error
    }
  };
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (editingType) {
      setEditingType({ ...editingType, [name]: value });
    } else {
      setNewAttendanceType({ ...newAttendanceType, [name]: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingType) {
        await api.put(`/attendance-types/${editingType.id}`, editingType);
      } else {
        await api.post("/attendance-types", newAttendanceType);
        setNewAttendanceType(defaultAttendanceType);
      }
      fetchAttendanceTypes();
      setEditingType(null);
      setIsFormExpanded(false);
      setError(null);
    } catch (error: any) {
      console.error("Error saving attendance type:", error);
      setError("Failed to save attendance type. Please try again.");
    }
  };

  const handleDelete = async (id: number) => {
    if (
      !window.confirm("Are you sure you want to delete this attendance type?")
    )
      return;

    try {
      await api.delete(`/attendance-types/${id}`);
      fetchAttendanceTypes();
      setError(null);
    } catch (error: any) {
      console.error("Error deleting attendance type:", error);
      setError(
        error.response?.data?.message || "Failed to delete attendance type"
      );
    }
  };

  const handleCancel = () => {
    setEditingType(null);
    setNewAttendanceType(defaultAttendanceType);
    setIsFormExpanded(false);
  };

  // Consistent input styling
  const inputStyles =
    "w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg"
    >
      {/* Header */}
      <div className="p-6 border-b border-indigo-100 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
            <Building className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">
              Attendance Type Management
            </h2>
            <p className="text-gray-600">Manage work attendance types</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-500" />
          <span className="text-sm text-gray-600">
            {attendanceTypes.length} Types
          </span>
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
            {editingType ? "Edit Attendance Type" : "Add New Attendance Type"}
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
              onSubmit={handleSubmit}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-4 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Attendance Type
                  </label>
                  <input
                    type="text"
                    name="shortLeaveType"
                    value={
                      editingType?.shortLeaveType ||
                      newAttendanceType.shortLeaveType
                    }
                    onChange={handleInputChange}
                    placeholder="e.g., Work from Home, Office, Warehouse"
                    className={inputStyles}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    name="natureType"
                    value={
                      editingType?.natureType || newAttendanceType.natureType
                    }
                    onChange={handleInputChange}
                    placeholder="Brief description of the attendance type"
                    className={inputStyles}
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-indigo-600 to-blue-600 
                           text-white py-3 px-6 rounded-lg hover:from-indigo-700 
                           hover:to-blue-700 transition-all duration-300 flex 
                           items-center justify-center gap-2 shadow-lg"
                >
                  {loading ? (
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
                        {editingType
                          ? "Update attendance type"
                          : "Add attendance type"}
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
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full"
          />
        </div>
      ) : (
        <div className="px-6 pb-6">
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left p-4 font-medium text-gray-600">
                    Attendance Type
                  </th>
                  <th className="text-left p-4 font-medium text-gray-600">
                    Description
                  </th>
                  <th className="text-right p-4 font-medium text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {attendanceTypes.map((type) => (
                  <motion.tr
                    key={type.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-t border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                          <MapPin className="w-4 h-4 text-indigo-600" />
                        </div>
                        <span className="font-medium text-gray-800">
                          {type.shortLeaveType}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-gray-600">{type.natureType}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setEditingType(type)}
                          className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center
                                   text-indigo-600 hover:bg-indigo-100 transition-colors"
                          title="Edit Location Type"
                        >
                          <Edit2 className="w-4 h-4" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleDelete(type.id)}
                          className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center
                                   text-red-600 hover:bg-red-100 transition-colors"
                          title="Delete Location Type"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                {attendanceTypes.length === 0 && (
                  <tr>
                    <td colSpan={3} className="p-8 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                          <Building className="w-8 h-8 text-gray-400" />
                        </div>
                        <div className="text-gray-500">
                          No Attendance types defined yet
                        </div>
                        <button
                          onClick={() => setIsFormExpanded(true)}
                          className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                        >
                          Add your first Attendance type
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Status Bar */}
      <div className="px-6 pb-6 flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4" />
          <span>
            Showing {attendanceTypes.length} Attendance{" "}
            {attendanceTypes.length === 1 ? "type" : "types"}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default AttendanceTypeManagement;
