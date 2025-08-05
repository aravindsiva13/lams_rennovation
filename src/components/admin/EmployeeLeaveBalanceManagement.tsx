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
import AdvancedBalanceCalculator from "./AdvancedBalanceCalculator";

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

const EmployeeLeaveBalanceManagement: React.FC = () => {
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
  const [editFormData, setEditFormData] = useState<EditBalanceFormData>({
    balance: 0,
  });

  // New state for advanced calculator
  const [showAdvancedCalculator, setShowAdvancedCalculator] = useState(false);
  const [calculatedStats, setCalculatedStats] =
    useState<CalculatedStats | null>(null);

  const [bulkAdditionForm, setBulkAdditionForm] = useState({
    leaveTypeId: "",
    balance: "",
  });

  const { user } = useAuth();

  // Effects
  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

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

  // Filtering Functions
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

  // Calculator Handlers
  const handleCalculationComplete = (results: {
    overall: number;
    byDepartment: Record<string, number>;
    byLeaveType: Record<string, { average: number }>;
  }) => {
    setCalculatedStats({
      overallAverage: parseFloat(results.overall),
      departmentAverages: results.byDepartment,
      leaveTypeAverages: Object.entries(results.byLeaveType).reduce(
        (acc, [key, value]) => ({
          ...acc,
          [key]: parseFloat(value.average),
        }),
        {}
      ),
    });
  };

  // Bulk Addition Functions
  const handleBulkAddition = async () => {
    if (
      !bulkAdditionForm.leaveTypeId ||
      !bulkAdditionForm.balance ||
      selectedEmployees.length === 0
    ) {
      setError("Please select employees, leave type and balance");
      return;
    }

    const balance = parseFloat(bulkAdditionForm.balance);
    if (isNaN(balance) || balance < 0) {
      setError("Please enter a valid balance amount");
      return;
    }

    setIsBulkProcessing(true);
    setBulkAdditionProgress(0);
    setError(null);

    try {
      const records: BulkAdditionRecord[] = selectedEmployees.map((empId) => ({
        empId,
        leaveTypeId: parseInt(bulkAdditionForm.leaveTypeId),
        balance: parseFloat(bulkAdditionForm.balance),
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

      if (failed.length > 0) {
        setError(`Failed to add balance for: ${failed.join(", ")}`);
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

  const clearBulkSelection = () => {
    setSelectedEmployees([]);
    setSelectAll(false);
    setBulkAdditionForm({
      leaveTypeId: "",
      balance: "",
    });
  };

  // Selection Handlers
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

  // Form Handlers
  const handleBulkFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setBulkAdditionForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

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

  // Calculate Stats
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
        className="w-20 px-2 py-1 border border-gray-300 rounded"
        step="1"
        min="0"
      />
      <button
        onClick={onSubmit}
        className="p-1 text-green-600 hover:text-green-800"
      >
        <CheckCircle className="w-5 h-5" />
      </button>
      <button
        onClick={onCancel}
        className="p-1 text-red-600 hover:text-red-800"
      >
        <XCircle className="w-5 h-5" />
      </button>
    </div>
  );

  // BulkAdditionModal Component
  const BulkAdditionModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
  }> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-lg">
          <h3 className="text-lg font-semibold mb-4">Bulk Add Leave Balance</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Leave Type
              </label>
              <select
                name="leaveTypeId"
                value={bulkAdditionForm.leaveTypeId}
                onChange={handleBulkFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Balance to Add
              </label>
              <input
                type="number"
                name="balance"
                value={bulkAdditionForm.balance}
                onChange={handleBulkFormChange}
                step="0.5"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter balance amount"
              />
            </div>

            <div className="bg-gray-50 p-3 rounded">
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                Selected Employees: {selectedEmployees.length}
              </h4>
              <div className="max-h-40 overflow-y-auto text-sm">
                {selectedEmployees.map((empId) => {
                  const emp = employees.find((e) => e.id === empId);
                  return (
                    <div
                      key={empId}
                      className="flex items-center justify-between py-1"
                    >
                      <span>
                        {emp?.firstName} {emp?.lastName}
                      </span>
                      <button
                        onClick={() => handleEmployeeSelect(empId)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {isBulkProcessing && (
              <div className="space-y-2">
                <div className="h-2 bg-gray-200 rounded">
                  <div
                    className="h-full bg-indigo-600 rounded transition-all duration-300"
                    style={{ width: `${bulkAdditionProgress}%` }}
                  />
                </div>
                <p className="text-sm text-gray-600 text-center">
                  Processing... {Math.round(bulkAdditionProgress)}%
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
              disabled={isBulkProcessing}
            >
              Cancel
            </button>
            <button
              onClick={handleBulkAddition}
              disabled={isBulkProcessing || selectedEmployees.length === 0}
              className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:bg-gray-400"
            >
              {isBulkProcessing ? "Processing..." : "Add Balance"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">
              Leave Balance Management
            </h2>
            <p className="text-gray-600 mt-1">
              Manage and update employee leave balances
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowAdvancedCalculator(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm hover:bg-gray-50"
            >
              <Calculator className="w-4 h-4" />
              Advanced Calculator
            </button>
            <button
              onClick={() => fetchData()}
              className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm hover:bg-gray-50"
            >
              <RefreshCcw className="w-4 h-4" />
              Refresh
            </button>
            <button
              onClick={() => setShowBulkAddition(true)}
              disabled={selectedEmployees.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
            >
              <Plus className="w-4 h-4" />
              Add Balance ({selectedEmployees.length})
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Total Employees</p>
                <h4 className="text-2xl font-semibold mt-2">
                  {stats.totalEmployees}
                </h4>
              </div>
              <div className="p-3 rounded-full bg-blue-50">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Selected</p>
                <h4 className="text-2xl font-semibold mt-2">
                  {stats.selectedEmployees}
                </h4>
              </div>
              <div className="p-3 rounded-full bg-green-50">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Leave Types</p>
                <h4 className="text-2xl font-semibold mt-2">
                  {stats.totalLeaveTypes}
                </h4>
              </div>
              <div className="p-3 rounded-full bg-yellow-50">
                <Calendar className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          {/* <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Average Balance</p>
                <h4 className="text-2xl font-semibold mt-2">
                  {calculatedStats
                    ? calculatedStats.overallAverage.toFixed(1)
                    : stats.averageBalance}
                </h4>
              </div>
              <div className="p-3 rounded-full bg-purple-50">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div> */}
        </div>

        {/* Detailed Stats When Available */}
        {calculatedStats && (
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h3 className="text-sm font-medium text-gray-700 mb-3">
                Department Averages
              </h3>
              <div className="space-y-2">
                {Object.entries(calculatedStats.departmentAverages).map(
                  ([dept, avg]) => (
                    <div
                      key={dept}
                      className="flex justify-between items-center"
                    >
                      <span className="text-gray-600">{dept}</span>
                      <span className="font-medium">{avg.toFixed(1)} days</span>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h3 className="text-sm font-medium text-gray-700 mb-3">
                Leave Type Averages
              </h3>
              <div className="space-y-2">
                {Object.entries(calculatedStats.leaveTypeAverages).map(
                  ([typeId, avg]) => {
                    const leaveType = leaveTypes.find(
                      (t) => t.id === parseInt(typeId)
                    );
                    return (
                      <div
                        key={typeId}
                        className="flex justify-between items-center"
                      >
                        <span className="text-gray-600">
                          {leaveType?.type || "Unknown"}
                        </span>
                        <span className="font-medium">
                          {avg.toFixed(1)} days
                        </span>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
            <span className="text-red-700">{error}</span>
          </div>
        </div>
      )}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search employees..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="relative">
            <Filter className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <select
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg appearance-none"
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
          </div>

          <div className="flex items-center">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectAll}
                onChange={handleSelectAll}
                className="form-checkbox h-5 w-5 text-indigo-600 rounded"
              />
              <span className="text-gray-700">Select All Filtered</span>
            </label>
          </div>
        </div>
      </div>

      {/* Employees Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="w-12 px-6 py-3">
                  <label className="flex items-center justify-center">
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={handleSelectAll}
                      className="form-checkbox h-4 w-4 text-indigo-600 rounded"
                    />
                  </label>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Current Balances
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <RefreshCcw className="w-5 h-5 animate-spin text-indigo-600" />
                      <span className="text-gray-500">Loading...</span>
                    </div>
                  </td>
                </tr>
              ) : getFilteredEmployees().length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-center">
                    <div className="text-gray-500">No employees found</div>
                  </td>
                </tr>
              ) : (
                getFilteredEmployees().map((employee) => {
                  const employeeBalances = leaveBalances.filter(
                    (balance) => balance.empId === employee.id
                  );

                  return (
                    <tr
                      key={employee.id}
                      className={`hover:bg-gray-50 ${
                        selectedEmployees.includes(employee.id)
                          ? "bg-indigo-50"
                          : ""
                      }`}
                    >
                      <td className="px-6 py-4">
                        <label className="flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={selectedEmployees.includes(employee.id)}
                            onChange={() => handleEmployeeSelect(employee.id)}
                            className="form-checkbox h-4 w-4 text-indigo-600 rounded"
                          />
                        </label>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {employee.firstName} {employee.lastName}
                            </div>
                            <div className="text-sm text-gray-500">
                              {employee.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {employee.Department?.name || "-"}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-2">
                          {employeeBalances.map((balance) => (
                            <span
                              key={balance.id}
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 gap-1"
                            >
                              <span>{balance.leaveType.shortLeaveType}:</span>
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
                                <>
                                  <span>{balance.balance}</span>
                                  <div className="flex items-center gap-1 ml-1">
                                    <button
                                      onClick={() =>
                                        handleEdit(
                                          balance.id.toString(),
                                          balance.balance
                                        )
                                      }
                                      className="p-1 text-blue-600 hover:text-blue-800"
                                    >
                                      <Edit2 className="w-3 h-3" />
                                    </button>
                                    <button
                                      onClick={() =>
                                        handleDelete(balance.id.toString())
                                      }
                                      className="p-1 text-red-600 hover:text-red-800"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </>
                              )}
                            </span>
                          ))}
                          {/* Add Leave Balance Button */}
                          {employeeBalances.length < leaveTypes.length && (
                            <button
                              onClick={() => {
                                setSelectedEmployees([employee.id]);
                                setShowBulkAddition(true);
                              }}
                              className="inline-flex items-center px-2 py-1 rounded text-xs font-medium 
                                   bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
                            >
                              <Plus className="w-3 h-3 mr-1" />
                              Add Leave Balance
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer with Summary */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Users className="w-4 h-4" />
                <span>
                  Showing {getFilteredEmployees().length} of {employees.length}{" "}
                  employees
                </span>
              </div>
              {selectedEmployees.length > 0 && (
                <div className="flex items-center gap-2 text-sm text-indigo-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>{selectedEmployees.length} selected</span>
                </div>
              )}
            </div>

            {/* Summary Section */}
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{leaveTypes.length} Leave Types</span>
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4" />
                <span>
                  {filterDepartment === "all"
                    ? "All Departments"
                    : `Filtered: ${filterDepartment}`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile View Enhancement for Small Screens */}
      <div className="md:hidden mt-4">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="space-y-4">
            {getFilteredEmployees().map((employee) => {
              const employeeBalances = leaveBalances.filter(
                (balance) => balance.empId === employee.id
              );

              return (
                <div
                  key={employee.id}
                  className={`border rounded-lg p-4 ${
                    selectedEmployees.includes(employee.id)
                      ? "border-indigo-200 bg-indigo-50"
                      : "border-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="font-medium text-gray-900">
                        {employee.firstName} {employee.lastName}
                      </h3>
                      <p className="text-sm text-gray-500">{employee.email}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={selectedEmployees.includes(employee.id)}
                      onChange={() => handleEmployeeSelect(employee.id)}
                      className="form-checkbox h-5 w-5 text-indigo-600 rounded"
                    />
                  </div>

                  <div className="text-sm text-gray-500 mb-3">
                    {employee.Department?.name || "No Department"}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {employeeBalances.map((balance) => (
                      <span
                        key={balance.id}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full 
                             text-xs font-medium bg-gray-100 text-gray-800 gap-1"
                      >
                        <span>{balance.leaveType.shortLeaveType}:</span>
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
                          <>
                            <span>{balance.balance}</span>
                            <div className="flex items-center gap-1 ml-1">
                              <button
                                onClick={() =>
                                  handleEdit(
                                    balance.id.toString(),
                                    balance.balance
                                  )
                                }
                                className="p-1 text-blue-600 hover:text-blue-800"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() =>
                                  handleDelete(balance.id.toString())
                                }
                                className="p-1 text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Advanced Balance Calculator Modal */}
      {showAdvancedCalculator && (
        <AdvancedBalanceCalculator
          isOpen={showAdvancedCalculator}
          onClose={() => setShowAdvancedCalculator(false)}
          employees={employees}
          leaveTypes={leaveTypes}
          leaveBalances={leaveBalances}
          onCalculationComplete={handleCalculationComplete}
        />
      )}

      {/* Bulk Addition Modal */}
      {showBulkAddition && (
        <BulkAdditionModal
          isOpen={showBulkAddition}
          onClose={() => setShowBulkAddition(false)}
        />
      )}
    </div>
  );
};

export default EmployeeLeaveBalanceManagement;
