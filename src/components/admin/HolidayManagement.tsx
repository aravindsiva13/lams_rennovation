import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Plus,
  Edit2,
  Trash2,
  AlertCircle,
  ChevronDown,
  Search,
  Filter,
  Target,
  Activity,
  CalendarDays,
  Clock,
} from "lucide-react";
import api from "../../utils/api";

interface Holiday {
  id: number;
  date: string;
  displayString: string;
  returnValue: string;
  day: string;
  name: string;
  type: string;
  shortType: string;
}

const HolidayManagement: React.FC = () => {
  // state and handlers
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [selectedYear, setSelectedYear] = useState<string>(
    new Date().getFullYear().toString()
  );
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFormExpanded, setIsFormExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const defaultHoliday = {
    date: "",
    displayString: "",
    returnValue: "",
    day: "",
    name: "",
    type: "",
    shortType: "",
  };

  const [newHoliday, setNewHoliday] = useState(defaultHoliday);

  useEffect(() => {
    fetchHolidays();
  }, [selectedYear]);

  useEffect(() => {
    if (editingHoliday) {
      setIsFormExpanded(true);
    }
  }, [editingHoliday]);

  // Keep all your original API calls and handlers
  const fetchHolidays = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/holidays/year/${selectedYear}`);
      setHolidays(response.data);
      setError(null);
    } catch (error: any) {
      console.error("Error fetching holidays:", error);
      setError(error.response?.data?.message || "Failed to fetch holidays");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (editingHoliday) {
      setEditingHoliday({ ...editingHoliday, [name]: value });
    } else {
      setNewHoliday({ ...newHoliday, [name]: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingHoliday) {
        await api.put(`/holidays/${editingHoliday.id}`, editingHoliday);
      } else {
        await api.post("/holidays", newHoliday);
        setNewHoliday(defaultHoliday);
      }
      fetchHolidays();
      setEditingHoliday(null);
      setIsFormExpanded(false);
      setError(null);
    } catch (error: any) {
      console.error("Error saving holiday:", error);
      setError(error.response?.data?.message || "Failed to save holiday");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this holiday?"))
      return;

    try {
      await api.delete(`/holidays/${id}`);
      fetchHolidays();
      setError(null);
    } catch (error: any) {
      console.error("Error deleting holiday:", error);
      setError(error.response?.data?.message || "Failed to delete holiday");
    }
  };

  const handleCancel = () => {
    setEditingHoliday(null);
    setNewHoliday(defaultHoliday);
    setIsFormExpanded(false);
  };

  const holidayTypes = [
    { value: "PUBLIC", label: "Public Holiday" },
    { value: "RESTRICTED", label: "Restricted Holiday" },
    { value: "COMPANY", label: "Company Holiday" },
  ];

  // Consistent input styling
  const inputStyles =
    "w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all";

  // Updated UI with original functionality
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
            <Calendar className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">
              Holiday Management
            </h2>
            <p className="text-gray-600">Manage your organizational holidays</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-500" />
            <span className="text-sm text-gray-600">
              {holidays.length} Holidays
            </span>
          </div>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className={inputStyles}
          >
            {Array.from({ length: 5 }, (_, i) => {
              const year = new Date().getFullYear() - 2 + i;
              return (
                <option key={year} value={year}>
                  {year}
                </option>
              );
            })}
          </select>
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
            {editingHoliday ? "Edit Holiday" : "Add New Holiday"}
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    name="date"
                    value={
                      (editingHoliday?.date || newHoliday.date).split("T")[0]
                    }
                    onChange={handleInputChange}
                    className={inputStyles}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Holiday Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={editingHoliday?.name || newHoliday.name}
                    onChange={handleInputChange}
                    className={inputStyles}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type
                  </label>
                  <select
                    name="type"
                    value={editingHoliday?.type || newHoliday.type}
                    onChange={handleInputChange}
                    className={inputStyles}
                    required
                  >
                    <option value="">Select Type</option>
                    {holidayTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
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
                        {editingHoliday ? "Update Holiday" : "Add Holiday"}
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
            {holidays.map((holiday) => (
              <motion.div
                key={holiday.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white border border-gray-200 rounded-xl p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <CalendarDays className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">
                        {new Date(holiday.date).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-gray-500">{holiday.day}</div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      holiday.type === "PUBLIC"
                        ? "bg-green-100 text-green-700 border border-green-200"
                        : holiday.type === "RESTRICTED"
                        ? "bg-yellow-100 text-yellow-700 border border-yellow-200"
                        : "bg-blue-100 text-blue-700 border border-blue-200"
                    }`}
                  >
                    {holiday.type}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="font-medium text-gray-800">
                    {holiday.name}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setEditingHoliday(holiday)}
                    className="p-2 bg-indigo-50 rounded-lg text-indigo-600 hover:bg-indigo-100"
                    title="Edit Holiday"
                  >
                    <Edit2 className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDelete(holiday.id)}
                    className="p-2 bg-red-50 rounded-lg text-red-600 hover:bg-red-100"
                    title="Delete Holiday"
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
                      Date
                    </th>
                    <th className="text-left p-4 font-medium text-gray-600">
                      Name
                    </th>
                    <th className="text-left p-4 font-medium text-gray-600">
                      Type
                    </th>
                    <th className="text-right p-4 font-medium text-gray-600">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {holidays.map((holiday) => (
                    <tr
                      key={holiday.id}
                      className="border-t border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                            <CalendarDays className="w-4 h-4 text-indigo-600" />
                          </div>
                          <span className="font-medium text-gray-800">
                            {new Date(holiday.date).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 font-medium text-gray-800">
                        {holiday.name}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            holiday.type === "PUBLIC"
                              ? "bg-green-100 text-green-700 border border-green-200"
                              : holiday.type === "RESTRICTED"
                              ? "bg-yellow-100 text-yellow-700 border border-yellow-200"
                              : "bg-blue-100 text-blue-700 border border-blue-200"
                          }`}
                        >
                          {holiday.type}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setEditingHoliday(holiday)}
                            className="p-2 bg-indigo-50 rounded-lg text-indigo-600 hover:bg-indigo-100"
                            title="Edit Holiday"
                          >
                            <Edit2 className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDelete(holiday.id)}
                            className="p-2 bg-red-50 rounded-lg text-red-600 hover:bg-red-100"
                            title="Delete Holiday"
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
          {holidays.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <Calendar className="w-8 h-8 text-gray-400" />
              </div>
              <div className="text-gray-500 text-sm text-center mb-2">
                No holidays have been scheduled for {selectedYear}
              </div>
              <button
                onClick={() => setIsFormExpanded(true)}
                className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
              >
                Schedule your first holiday
              </button>
            </div>
          )}
        </div>
      )}

      {/* Status Bar */}
      <div className="px-4 md:px-6 pb-4 md:pb-6 flex items-center justify-between text-xs md:text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <Filter className="w-3 h-3 md:w-4 md:h-4" />
          <span>
            Showing {holidays.length}{" "}
            {holidays.length === 1 ? "holiday" : "holidays"} for {selectedYear}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-3 h-3 md:w-4 md:h-4 text-indigo-500" />
          <span>Calendar Status: Active</span>
        </div>
      </div>
    </motion.div>
  );
};

export default HolidayManagement;
