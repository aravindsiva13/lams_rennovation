import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit2,
  Trash2,
  AlertCircle,
  Users,
  Search,
  RefreshCcw,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Filter,
  Calculator,
} from "lucide-react";
import api from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";
import AdvancedBalanceCalculator from "../admin/AdvancedBalanceCalculator";

// Interfaces
interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  Department?: {
    id: number;
    name: string;
  };
}

interface LeaveType {
  id: number;
  type: string;
  shortLeaveType: string;
  noOfDays: number;
  natureOfLeave: string;
}

interface LeaveBalance {
  id: number;
  empId: string;
  leaveTypeId: number;
  balance: number;
  employee: User;
  leaveType: LeaveType;
}

interface BulkAdditionRecord {
  empId: string;
  leaveTypeId: number;
  balance: number;
  accumulate: boolean;
}

interface Department {
  id: number;
  name: string;
}

interface EditBalanceFormData {
  balance: number;
}

interface CalculatedStats {
  overallAverage: number;
  departmentAverages: Record<string, number>;
  leaveTypeAverages: Record<string, number>;
}
// Reusable Components
const StatsCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}> = ({ title, value, icon, color }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="bg-white p-4 sm:p-6 rounded-lg shadow-sm"
  >
    <div className="flex justify-between items-center">
      <div>
        <p className="text-xs sm:text-sm text-gray-600">{title}</p>
        <h4 className="text-lg sm:text-2xl font-semibold mt-1 sm:mt-2">
          {value}
        </h4>
      </div>
      <div className={`p-2 sm:p-3 rounded-full ${color}`}>
        {React.cloneElement(icon as React.ReactElement, {
          className: "w-4 h-4 sm:w-6 sm:h-6",
        })}
      </div>
    </div>
  </motion.div>
);

// EditBalanceForm Component
const EditBalanceForm: React.FC<{
  balance: number;
  onSubmit: () => void;
  onCancel: () => void;
  onChange: (value: number) => void;
}> = ({ balance, onSubmit, onCancel, onChange }) => (
  <div className="flex items-center gap-2">
    <input
      type="number"
      value={balance}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-16 sm:w-20 px-2 py-1 text-xs sm:text-sm border border-gray-300 rounded"
      step="1"
      min="0"
    />
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onSubmit}
      className="p-1 text-green-600 hover:text-green-800"
    >
      <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />
    </motion.button>
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onCancel}
      className="p-1 text-red-600 hover:text-red-800"
    >
      <XCircle className="w-4 h-4 sm:w-5 sm:h-5" />
    </motion.button>
  </div>
);

// Mobile Card Component
const EmployeeCard: React.FC<{
  employee: User;
  balances: LeaveBalance[];
  isSelected: boolean;
  onSelect: () => void;
  onEdit: (id: string, balance: number) => void;
  onDelete: (id: string) => void;
  editingId: string | null;
  editFormData: EditBalanceFormData;
  onEditSubmit: (id: string) => void;
  setEditFormData: (data: EditBalanceFormData) => void;
  setEditingId: (id: string | null) => void;
}> = ({
  employee,
  balances,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
  editingId,
  editFormData,
  onEditSubmit,
  setEditFormData,
  setEditingId,
}) => (
  <div
    className={`bg-white p-4 rounded-lg shadow-sm border ${
      isSelected ? "border-indigo-200 bg-indigo-50" : "border-gray-200"
    }`}
  >
    <div className="flex justify-between items-start mb-3">
      <div>
        <h3 className="font-medium text-gray-900">
          {employee.firstName} {employee.lastName}
        </h3>
        <p className="text-xs text-gray-500">{employee.email}</p>
        <p className="text-xs text-gray-500 mt-1">
          {employee.Department?.name || "No Department"}
        </p>
      </div>
      <input
        type="checkbox"
        checked={isSelected}
        onChange={onSelect}
        className="form-checkbox h-5 w-5 text-indigo-600 rounded"
      />
    </div>

    <div className="flex flex-wrap gap-2">
      {balances.map((balance) => (
        <span
          key={balance.id}
          className="inline-flex items-center px-2 py-1 rounded-full text-xs 
                   bg-gray-100 text-gray-800"
        >
          <span className="mr-1">{balance.leaveType.shortLeaveType}:</span>
          {editingId === balance.id.toString() ? (
            <EditBalanceForm
              balance={editFormData.balance}
              onSubmit={() => onEditSubmit(balance.id.toString())}
              onCancel={() => setEditingId(null)}
              onChange={(value) => setEditFormData({ balance: value })}
            />
          ) : (
            <div className="flex items-center">
              <span>{balance.balance}</span>
              <div className="flex items-center gap-1 ml-2">
                <button
                  onClick={() => onEdit(balance.id.toString(), balance.balance)}
                  className="p-1 text-blue-600 hover:text-blue-800"
                >
                  <Edit2 className="w-3 h-3" />
                </button>
                <button
                  onClick={() => onDelete(balance.id.toString())}
                  className="p-1 text-red-600 hover:text-red-800"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </span>
      ))}
    </div>
  </div>
);

const LeaveBalanceManagement: React.FC = () => {
  // State Management
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [filterDepartment, setFilterDepartment] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showBulkAddition, setShowBulkAddition] = useState(false);
  const [bulkAdditionProgress, setBulkAdditionProgress] = useState(0);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [selectAll, setSelectAll] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<EditBalanceFormData>({
    balance: 0,
  });

  const [showAdvancedCalculator, setShowAdvancedCalculator] = useState(false);
  const [calculatedStats, setCalculatedStats] =
    useState<CalculatedStats | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const [bulkAdditionForm, setBulkAdditionForm] = useState({
    leaveTypeId: "",
    balance: "",
    accumulate: true,
  });

  const { user } = useAuth();

  // Responsive handler
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Initial data fetch
  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  // Select all effect
  useEffect(() => {
    if (selectAll) {
      const filteredEmployees = getFilteredEmployees();
      setSelectedEmployees(filteredEmployees.map((emp) => emp.id));
    }
  }, [selectAll, filterDepartment, searchTerm]);

  // Data Fetching Functions
  const fetchData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchLeaveBalances(),
        fetchEmployees(),
        fetchLeaveTypes(),
        fetchDepartments(),
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await api.get("/departments");
      setDepartments(response.data);
    } catch (error: any) {
      console.error("Error fetching departments:", error);
    }
  };

  const fetchLeaveBalances = async () => {
    try {
      const response = await api.get("/employee-leave-balances");
      setLeaveBalances(response.data);
      setError(null);
    } catch (error: any) {
      console.error("Error fetching leave balances:", error);
      setError(
        error.response?.data?.message || "Failed to fetch leave balances"
      );
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await api.get("/admin/users");
      setEmployees(response.data);
    } catch (error: any) {
      console.error("Error fetching employees:", error);
    }
  };

  const fetchLeaveTypes = async () => {
    try {
      const response = await api.get("/leave-types");
      setLeaveTypes(response.data);
    } catch (error: any) {
      console.error("Error fetching leave types:", error);
    }
  };

  // Filtering and Selection Functions
  const getFilteredEmployees = () => {
    return employees.filter((employee) => {
      const matchesSearch =
        `${employee.firstName} ${employee.lastName}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        employee.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDepartment =
        filterDepartment === "all" ||
        employee.Department?.name === filterDepartment;

      return matchesSearch && matchesDepartment;
    });
  };

  const handleEmployeeSelect = (empId: string) => {
    if (selectedEmployees.includes(empId)) {
      setSelectedEmployees((prev) => prev.filter((id) => id !== empId));
      setSelectAll(false);
    } else {
      setSelectedEmployees((prev) => [...prev, empId]);
    }
  };

  const handleSelectAll = () => {
    setSelectAll(!selectAll);
    if (!selectAll) {
      const filteredEmployees = getFilteredEmployees();
      setSelectedEmployees(filteredEmployees.map((emp) => emp.id));
    } else {
      setSelectedEmployees([]);
    }
  };

  // Balance Management Functions
  const handleEdit = async (balanceId: string, currentBalance: number) => {
    setEditingId(balanceId);
    setEditFormData({ balance: currentBalance });
  };

  const handleDelete = async (balanceId: string) => {
    if (
      !window.confirm("Are you sure you want to delete this leave balance?")
    ) {
      return;
    }

    try {
      await api.delete(`/employee-leave-balances/${balanceId}`);
      await fetchLeaveBalances();
      setError(null);
    } catch (error: any) {
      console.error("Error deleting leave balance:", error);
      setError(
        error.response?.data?.message || "Failed to delete leave balance"
      );
    }
  };

  const handleEditSubmit = async (balanceId: string) => {
    try {
      await api.put(`/employee-leave-balances/${balanceId}`, {
        balance: editFormData.balance,
        updatedBy: user?.id,
      });
      await fetchLeaveBalances();
      setEditingId(null);
      setError(null);
    } catch (error: any) {
      console.error("Error updating leave balance:", error);
      setError(
        error.response?.data?.message || "Failed to update leave balance"
      );
    }
  };

  const clearBulkSelection = () => {
    setSelectedEmployees([]);
    setSelectAll(false);
    setBulkAdditionForm({ leaveTypeId: "", balance: "", accumulate: true });
  };

  const handleBulkAddition = async () => {
    if (
      !bulkAdditionForm.leaveTypeId ||
      !bulkAdditionForm.balance ||
      selectedEmployees.length === 0
    ) {
      setError("Please select employees, leave type and balance");
      return;
    }

    setIsBulkProcessing(true);
    setBulkAdditionProgress(0);
    setError(null);

    try {
      const records = selectedEmployees.map((empId) => ({
        empId,
        leaveTypeId: parseInt(bulkAdditionForm.leaveTypeId),
        balance: parseFloat(bulkAdditionForm.balance),
        accumulate: bulkAdditionForm.accumulate, // Add this line
      }));

      let processed = 0;
      const failed: string[] = [];

      for (const record of records) {
        try {
          await api.post("/employee-leave-balances", {
            ...record,
            createdBy: user?.id,
            updatedBy: user?.id,
          });
        } catch (error: any) {
          const employeeName = employees.find(
            (emp) => emp.id === record.empId
          )?.firstName;
          failed.push(employeeName || record.empId);
        }

        processed++;
        setBulkAdditionProgress((processed / records.length) * 100);
      }

      await fetchData();
      setShowBulkAddition(false);
      clearBulkSelection();

      if (failed.length === 0) {
        const action = bulkAdditionForm.accumulate ? "accumulated" : "updated";
        setSuccessMessage(
          `Successfully ${action} leave balances for ${selectedEmployees.length} employees`
        );
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        setError(`Failed to update balance for: ${failed.join(", ")}`);
      }
    } catch (error: any) {
      console.error("Error in bulk addition:", error);
      setError(
        error.response?.data?.message || "Failed to process bulk addition"
      );
    } finally {
      setIsBulkProcessing(false);
      setBulkAdditionProgress(0);
    }
  };
  const handleCalculationComplete = (results: {
    overall: number;
    byDepartment: Record<string, number>;
    byLeaveType: Record<string, { average: number }>;
  }) => {
    setCalculatedStats({
      overallAverage: results.overall,
      departmentAverages: results.byDepartment,
      leaveTypeAverages: Object.entries(results.byLeaveType).reduce(
        (acc, [key, value]) => ({
          ...acc,
          [key]: value.average,
        }),
        {}
      ),
    });
    setShowAdvancedCalculator(false); // Close the calculator after completion
  };
  // Stats Calculation
  const stats = {
    totalEmployees: employees.length,
    totalLeaveTypes: leaveTypes.length,
    selectedEmployees: selectedEmployees.length,
    averageBalance:
      leaveBalances.length > 0
        ? (
            leaveBalances.reduce((acc, curr) => acc + curr.balance, 0) /
            leaveBalances.length
          ).toFixed(1)
        : 0,
  };

  return (
    <div className="space-y-4 sm:space-y-6 p-4">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
            Leave Balance Management
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Manage and update employee leave balances
          </p>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <button
            onClick={() => setShowAdvancedCalculator(true)}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-white rounded-lg shadow-sm hover:bg-gray-50 flex-1 sm:flex-none"
          >
            <Calculator className="w-4 h-4" />
            <span className="text-sm">Calculator</span>
          </button>
          <button
            onClick={fetchData}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-white rounded-lg shadow-sm hover:bg-gray-50 flex-1 sm:flex-none"
          >
            <RefreshCcw className="w-4 h-4" />
            <span className="text-sm">Refresh</span>
          </button>
          <button
            onClick={() => setShowBulkAddition(true)}
            disabled={selectedEmployees.length === 0}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex-1 sm:flex-none"
          >
            <Plus className="w-4 h-4" />
            <span className="text-sm">
              Add Balance ({selectedEmployees.length})
            </span>
          </button>
        </div>
      </div>
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatsCard
          title="Total Employees"
          value={stats.totalEmployees}
          icon={<Users />}
          color="bg-blue-50 text-blue-600"
        />
        <StatsCard
          title="Selected"
          value={stats.selectedEmployees}
          icon={<CheckCircle />}
          color="bg-green-50 text-green-600"
        />
        <StatsCard
          title="Leave Types"
          value={stats.totalLeaveTypes}
          icon={<Calendar />}
          color="bg-yellow-50 text-yellow-600"
        />
      </div>
      {/* Error Alert */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg"
          >
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
              <span className="text-sm text-red-700">{error}</span>
            </div>
          </motion.div>
        )}
        {successMessage && (
          <motion.div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
              <span className="text-sm text-green-700">{successMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search employees..."
              className="w-full pl-9 pr-4 py-2 text-sm border rounded-lg"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-4">
            <select
              className="w-full sm:w-40 p-2 text-sm border rounded-lg"
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.name}>
                  {dept.name}
                </option>
              ))}
            </select>
            <label className="hidden sm:flex items-center space-x-2 whitespace-nowrap">
              <input
                type="checkbox"
                checked={selectAll}
                onChange={handleSelectAll}
                className="form-checkbox h-5 w-5 text-indigo-600 rounded"
              />
              <span className="text-sm text-gray-700">Select All</span>
            </label>
          </div>
        </div>
      </div>
      {/* Mobile View */}
      <div className="block sm:hidden space-y-4">
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <RefreshCcw className="w-6 h-6 animate-spin text-indigo-600" />
          </div>
        ) : getFilteredEmployees().length === 0 ? (
          <div className="text-center py-8 bg-white rounded-lg">
            <p className="text-gray-500">No employees found</p>
          </div>
        ) : (
          getFilteredEmployees().map((employee) => {
            const employeeBalances = leaveBalances.filter(
              (balance) => balance.empId === employee.id
            );

            return (
              <EmployeeCard
                key={employee.id}
                employee={employee}
                balances={employeeBalances}
                isSelected={selectedEmployees.includes(employee.id)}
                onSelect={() => handleEmployeeSelect(employee.id)}
                onEdit={handleEdit}
                onDelete={handleDelete}
                editingId={editingId}
                editFormData={editFormData}
                onEditSubmit={handleEditSubmit}
                setEditFormData={setEditFormData}
                setEditingId={setEditingId}
              />
            );
          })
        )}
      </div>
      {/* Desktop View */}
      <div className="hidden sm:block">
        {/* Employee List */}
        <div className="bg-white rounded-lg shadow-sm">
          {loading ? (
            <div className="flex justify-center items-center h-48">
              <RefreshCcw className="w-6 h-6 animate-spin text-indigo-600" />
            </div>
          ) : getFilteredEmployees().length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No employees found</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {getFilteredEmployees().map((employee) => {
                const employeeBalances = leaveBalances.filter(
                  (balance) => balance.empId === employee.id
                );

                return (
                  <div key={employee.id} className="p-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <input
                          type="checkbox"
                          checked={selectedEmployees.includes(employee.id)}
                          onChange={() => handleEmployeeSelect(employee.id)}
                          className="form-checkbox h-5 w-5 text-indigo-600 rounded"
                        />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {employee.firstName} {employee.lastName}
                          </div>
                          <div className="text-xs text-gray-500">
                            {employee.email}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {employee.Department?.name || "No Department"}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {employeeBalances.map((balance) => (
                          <span
                            key={balance.id}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                          >
                            {balance.leaveType.shortLeaveType}:
                            {editingId === balance.id.toString() ? (
                              <EditBalanceForm
                                balance={editFormData.balance}
                                onSubmit={() =>
                                  handleEditSubmit(balance.id.toString())
                                }
                                onCancel={() => setEditingId(null)}
                                onChange={(value) =>
                                  setEditFormData({ balance: value })
                                }
                              />
                            ) : (
                              <div className="flex items-center ml-1">
                                <span>{balance.balance}</span>
                                <div className="flex items-center ml-2">
                                  <button
                                    onClick={() =>
                                      handleEdit(
                                        balance.id.toString(),
                                        balance.balance
                                      )
                                    }
                                    className="text-blue-600 hover:text-blue-800 p-1"
                                  >
                                    <Edit2 className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleDelete(balance.id.toString())
                                    }
                                    className="text-red-600 hover:text-red-800 p-1"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            )}
                          </span>
                        ))}
                        {employeeBalances.length < leaveTypes.length && (
                          <button
                            onClick={() => {
                              setSelectedEmployees([employee.id]);
                              setShowBulkAddition(true);
                            }}
                            className="inline-flex items-center px-2 py-1 rounded text-xs font-medium 
                               bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            Add Balance
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      {/* Bulk Addition Modal */}
      <AnimatePresence>
        {showBulkAddition && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40"
              onClick={() => setShowBulkAddition(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 flex items-center justify-center p-4 z-50"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-lg w-full max-w-md"
              >
                <div className="p-6 space-y-4">
                  <h3 className="text-lg font-semibold">Add Leave Balance</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Leave Type
                      </label>
                      <select
                        name="leaveTypeId"
                        value={bulkAdditionForm.leaveTypeId}
                        onChange={(e) =>
                          setBulkAdditionForm((prev) => ({
                            ...prev,
                            leaveTypeId: e.target.value,
                          }))
                        }
                        className="w-full p-2 border rounded-lg"
                      >
                        <option value="">Select Leave Type</option>
                        {leaveTypes.map((type) => (
                          <option key={type.id} value={type.id}>
                            {type.type} ({type.shortLeaveType})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Balance
                      </label>
                      <input
                        type="number"
                        name="balance"
                        value={bulkAdditionForm.balance}
                        onChange={(e) =>
                          setBulkAdditionForm((prev) => ({
                            ...prev,
                            balance: e.target.value,
                          }))
                        }
                        className="w-full p-2 border rounded-lg"
                        step="0.5"
                        min="0"
                      />

                      {/* Add this new preview section */}
                      {bulkAdditionForm.leaveTypeId &&
                        bulkAdditionForm.balance && (
                          <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                            <h4 className="text-sm font-medium text-gray-700 mb-2">
                              Balance Preview
                            </h4>
                            {selectedEmployees.map((empId) => {
                              const employee = employees.find(
                                (e) => e.id === empId
                              );
                              const existingBalance = leaveBalances.find(
                                (b) =>
                                  b.empId === empId &&
                                  b.leaveTypeId ===
                                    parseInt(bulkAdditionForm.leaveTypeId)
                              );
                              const newBalance = bulkAdditionForm.accumulate
                                ? (existingBalance?.balance || 0) +
                                  parseFloat(bulkAdditionForm.balance)
                                : parseFloat(bulkAdditionForm.balance);

                              return (
                                <div
                                  key={empId}
                                  className="flex justify-between items-center py-1 text-sm"
                                >
                                  <span className="text-gray-600">
                                    {employee?.firstName} {employee?.lastName}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    {existingBalance && (
                                      <>
                                        <span className="text-gray-500">
                                          {existingBalance.balance}{" "}
                                          {bulkAdditionForm.accumulate
                                            ? "+"
                                            : "→"}{" "}
                                          {bulkAdditionForm.balance}
                                        </span>
                                        <span className="text-gray-400">=</span>
                                      </>
                                    )}
                                    <span className="font-medium text-indigo-600">
                                      {newBalance.toFixed(1)}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                            {selectedEmployees.length > 3 && (
                              <div className="text-center text-sm text-gray-500 mt-2">
                                And {selectedEmployees.length - 3} more
                                employees...
                              </div>
                            )}
                          </div>
                        )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="accumulate"
                        checked={bulkAdditionForm.accumulate}
                        onChange={(e) =>
                          setBulkAdditionForm((prev) => ({
                            ...prev,
                            accumulate: e.target.checked,
                          }))
                        }
                        className="form-checkbox h-4 w-4 text-indigo-600 rounded"
                      />
                      <label
                        htmlFor="accumulate"
                        className="text-sm text-gray-700"
                      >
                        Add to existing balance
                      </label>
                    </div>

                    {bulkAdditionForm.accumulate && (
                      <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded">
                        <p>
                          The new balance will be added to any existing balance.
                        </p>
                      </div>
                    )}

                    {isBulkProcessing && (
                      <div className="space-y-2">
                        <div className="h-2 bg-gray-200 rounded">
                          <div
                            className="h-full bg-indigo-600 rounded transition-all duration-300"
                            style={{ width: `${bulkAdditionProgress}%` }}
                          />
                        </div>
                        <p className="text-sm text-center text-gray-600">
                          Processing... {Math.round(bulkAdditionProgress)}%
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end gap-3 mt-6">
                    <button
                      onClick={() => setShowBulkAddition(false)}
                      className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleBulkAddition}
                      disabled={isBulkProcessing}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
                    >
                      {isBulkProcessing ? "Processing..." : "Add Balance"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      {/* Advanced Calculator Modal */}
      {showAdvancedCalculator && (
        <AdvancedBalanceCalculator
          isOpen={showAdvancedCalculator}
          onClose={() => setShowAdvancedCalculator(false)}
          employees={employees}
          leaveTypes={leaveTypes}
          leaveBalances={leaveBalances}
          onCalculationComplete={handleCalculationComplete}
          departments={departments} // Add this if needed by your calculator component
        />
      )}
    </div>
  );
};

export default LeaveBalanceManagement;
