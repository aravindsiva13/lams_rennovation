import React, { useState, useEffect } from "react";
import {
  Calculator,
  X,
  ChevronDown,
  Calculator as CalculatorIcon,
  Users,
  Calendar,
  CheckSquare,
} from "lucide-react";

interface AdvancedBalanceCalculatorProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Array<{
    id: string;
    firstName: string;
    lastName: string;
    Department?: {
      name: string;
    };
  }>;
  leaveTypes: Array<{
    id: number;
    type: string;
    shortLeaveType: string;
  }>;
  leaveBalances: Array<{
    empId: string;
    leaveTypeId: number;
    balance: number;
  }>;
  onCalculationComplete?: (results: {
    overall: number;
    byDepartment: Record<string, number>;
    byLeaveType: Record<string, { average: number }>;
  }) => void;
}

const AdvancedBalanceCalculator: React.FC<AdvancedBalanceCalculatorProps> = ({
  isOpen,
  onClose,
  employees,
  leaveTypes,
  leaveBalances,
  onCalculationComplete,
}) => {
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [selectedLeaveTypes, setSelectedLeaveTypes] = useState<number[]>([]);
  const [calculatedResults, setCalculatedResults] = useState<{
    overall: number;
    byLeaveType: Record<
      string,
      { name: string; shortName: string; average: number }
    >;
    byDepartment: Record<string, number>;
  } | null>(null);
  const [selectAllEmployees, setSelectAllEmployees] = useState(false);
  const [selectAllLeaveTypes, setSelectAllLeaveTypes] = useState(false);

  // Handle select all employees
  const handleSelectAllEmployees = () => {
    if (selectAllEmployees) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(employees.map((emp) => emp.id));
    }
    setSelectAllEmployees(!selectAllEmployees);
  };

  // Handle select all leave types
  const handleSelectAllLeaveTypes = () => {
    if (selectAllLeaveTypes) {
      setSelectedLeaveTypes([]);
    } else {
      setSelectedLeaveTypes(leaveTypes.map((type) => type.id));
    }
    setSelectAllLeaveTypes(!selectAllLeaveTypes);
  };

  // Handle employee selection
  const handleEmployeeSelect = (empId: string) => {
    setSelectedEmployees((prev) => {
      if (prev.includes(empId)) {
        const newSelection = prev.filter((id) => id !== empId);
        setSelectAllEmployees(false);
        return newSelection;
      }
      const newSelection = [...prev, empId];
      setSelectAllEmployees(newSelection.length === employees.length);
      return newSelection;
    });
  };

  // Handle leave type selection
  const handleLeaveTypeSelect = (typeId: number) => {
    setSelectedLeaveTypes((prev) => {
      if (prev.includes(typeId)) {
        const newSelection = prev.filter((id) => id !== typeId);
        setSelectAllLeaveTypes(false);
        return newSelection;
      }
      const newSelection = [...prev, typeId];
      setSelectAllLeaveTypes(newSelection.length === leaveTypes.length);
      return newSelection;
    });
  };

  // Reset selections when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSelectedEmployees([]);
      setSelectedLeaveTypes([]);
      setSelectAllEmployees(false);
      setSelectAllLeaveTypes(false);
      setCalculatedResults(null);
    }
  }, [isOpen]);

  // Calculate averages
  const calculateAverages = () => {
    const results = {
      overall: 0,
      byLeaveType: {} as Record<
        string,
        { name: string; shortName: string; average: number }
      >,
      byDepartment: {} as Record<string, number>,
    };

    // Filter relevant balances
    const relevantBalances = leaveBalances.filter(
      (balance) =>
        selectedEmployees.includes(balance.empId) &&
        selectedLeaveTypes.includes(balance.leaveTypeId)
    );

    // Calculate overall average
    if (relevantBalances.length > 0) {
      results.overall = parseFloat(
        (
          relevantBalances.reduce((sum, bal) => sum + bal.balance, 0) /
          relevantBalances.length
        ).toFixed(1)
      );
    }

    // Calculate averages by leave type
    selectedLeaveTypes.forEach((typeId) => {
      const typeBalances = relevantBalances.filter(
        (bal) => bal.leaveTypeId === typeId
      );
      if (typeBalances.length > 0) {
        const leaveType = leaveTypes.find((type) => type.id === typeId);
        if (leaveType) {
          results.byLeaveType[typeId] = {
            name: leaveType.type,
            shortName: leaveType.shortLeaveType,
            average: parseFloat(
              (
                typeBalances.reduce((sum, bal) => sum + bal.balance, 0) /
                typeBalances.length
              ).toFixed(1)
            ),
          };
        }
      }
    });

    // Calculate averages by department
    const departmentBalances: Record<string, { sum: number; count: number }> =
      {};
    relevantBalances.forEach((balance) => {
      const employee = employees.find((emp) => emp.id === balance.empId);
      const deptName = employee?.Department?.name || "Unassigned";

      if (!departmentBalances[deptName]) {
        departmentBalances[deptName] = {
          sum: 0,
          count: 0,
        };
      }
      departmentBalances[deptName].sum += balance.balance;
      departmentBalances[deptName].count++;
    });

    Object.entries(departmentBalances).forEach(([dept, data]) => {
      results.byDepartment[dept] = parseFloat(
        (data.sum / data.count).toFixed(1)
      );
    });

    setCalculatedResults(results);
    if (onCalculationComplete) {
      onCalculationComplete(results);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-4xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <Calculator className="w-6 h-6 text-indigo-600" />
            <h2 className="text-xl font-semibold">
              Advanced Balance Calculator
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Employee Selection */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium flex items-center gap-2">
                <Users className="w-4 h-4" />
                Select Employees
              </h3>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-500">
                  {selectedEmployees.length} selected
                </span>
                <button
                  onClick={handleSelectAllEmployees}
                  className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                >
                  <CheckSquare className="w-4 h-4" />
                  {selectAllEmployees ? "Deselect All" : "Select All"}
                </button>
              </div>
            </div>
            <div className="h-64 overflow-y-auto border rounded-lg p-2">
              {employees.map((emp) => (
                <div
                  key={emp.id}
                  onClick={() => handleEmployeeSelect(emp.id)}
                  className={`flex items-center p-2 rounded cursor-pointer ${
                    selectedEmployees.includes(emp.id)
                      ? "bg-indigo-50 text-indigo-700"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedEmployees.includes(emp.id)}
                    onChange={() => {}}
                    className="mr-2"
                  />
                  <div>
                    <div className="font-medium">
                      {emp.firstName} {emp.lastName}
                    </div>
                    <div className="text-sm text-gray-500">
                      {emp.Department?.name || "No Department"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Leave Type Selection */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Select Leave Types
              </h3>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-500">
                  {selectedLeaveTypes.length} selected
                </span>
                <button
                  onClick={handleSelectAllLeaveTypes}
                  className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                >
                  <CheckSquare className="w-4 h-4" />
                  {selectAllLeaveTypes ? "Deselect All" : "Select All"}
                </button>
              </div>
            </div>
            <div className="h-64 overflow-y-auto border rounded-lg p-2">
              {leaveTypes.map((type) => (
                <div
                  key={type.id}
                  onClick={() => handleLeaveTypeSelect(type.id)}
                  className={`flex items-center p-2 rounded cursor-pointer ${
                    selectedLeaveTypes.includes(type.id)
                      ? "bg-indigo-50 text-indigo-700"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedLeaveTypes.includes(type.id)}
                    onChange={() => {}}
                    className="mr-2"
                  />
                  <div>
                    <div className="font-medium">{type.type}</div>
                    <div className="text-sm text-gray-500">
                      {type.shortLeaveType}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Calculate Button */}
        <div className="mt-6 flex justify-center">
          <button
            onClick={calculateAverages}
            disabled={
              selectedEmployees.length === 0 || selectedLeaveTypes.length === 0
            }
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg 
                     hover:bg-indigo-700 disabled:bg-gray-400 
                     disabled:cursor-not-allowed flex items-center gap-2"
          >
            <CalculatorIcon className="w-4 h-4" />
            Calculate Averages
          </button>
        </div>

        {/* Results Section */}
        {calculatedResults && (
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Overall Average */}
              <div className="bg-indigo-50 p-4 rounded-lg">
                <div className="text-sm text-indigo-600 font-medium">
                  Overall Average
                </div>
                <div className="text-2xl font-bold text-indigo-700">
                  {calculatedResults.overall} days
                </div>
              </div>

              {/* Leave Type Averages */}
              {Object.entries(calculatedResults.byLeaveType).map(
                ([typeId, data]) => (
                  <div key={typeId} className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600 font-medium">
                      {data.name}
                    </div>
                    <div className="text-2xl font-bold text-gray-700">
                      {data.average} days
                    </div>
                  </div>
                )
              )}
            </div>

            {/* Department Averages */}
            {Object.keys(calculatedResults.byDepartment).length > 0 && (
              <div className="mt-4">
                <h4 className="font-medium mb-2">Department Averages</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(calculatedResults.byDepartment).map(
                    ([dept, avg]) => (
                      <div key={dept} className="bg-gray-50 p-4 rounded-lg">
                        <div className="text-sm text-gray-600 font-medium">
                          {dept}
                        </div>
                        <div className="text-2xl font-bold text-gray-700">
                          {avg} days
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdvancedBalanceCalculator;
