import React, { useState, useEffect } from "react";
import { Clock, Calendar, User, AlertCircle } from "lucide-react";
import api from "../../utils/api";

interface Manager {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  department: {
    id: number;
    name: string;
  };
}

interface DelegationStatus {
  id: number;
  fromManagerId: number;
  toManagerId: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

const DelegateManager: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [managers, setManagers] = useState<Manager[]>([]);
  const [selectedManager, setSelectedManager] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [error, setError] = useState("");
  const [currentDelegation, setCurrentDelegation] =
    useState<DelegationStatus | null>(null);

  useEffect(() => {
    fetchManagers();
    fetchCurrentDelegation();
  }, []);

  const fetchManagers = async () => {
    try {
      const response = await api.get("/employee-managers/available-managers");
      setManagers(response.data);
    } catch (err) {
      setError("Failed to fetch available managers");
    }
  };

  const fetchCurrentDelegation = async () => {
    try {
      const response = await api.get("/employee-managers/delegation-status");
      setCurrentDelegation(response.data);
    } catch (err) {
      // Ignore error as there might not be any current delegation
    }
  };

  const handleDelegate = async () => {
    try {
      await api.post("/employee-managers/delegate", {
        toManagerId: selectedManager,
        startDate,
        endDate,
      });
      fetchCurrentDelegation();
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delegate manager");
    }
  };

  const handleRevokeDelegation = async () => {
    try {
      await api.post("/employee-managers/revoke-delegation");
      setCurrentDelegation(null);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to revoke delegation");
    }
  };

  return (
    <div className="bg-white rounded-lg p-6 shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold flex items-center">
          <User className="w-5 h-5 mr-2 text-blue-600" />
          Delegate Approval Rights
        </h2>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 rounded-xl p-4 flex items-center">
          <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
          <span className="text-red-600">{error}</span>
        </div>
      )}

      {currentDelegation ? (
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-medium text-blue-700">Current Delegation</h3>
              <p className="text-sm text-blue-600 mt-1">
                Delegated to:{" "}
                {
                  managers.find((m) => m.id === currentDelegation.toManagerId)
                    ?.firstName
                }{" "}
                {
                  managers.find((m) => m.id === currentDelegation.toManagerId)
                    ?.lastName
                }
              </p>
              <p className="text-sm text-blue-600">
                Period:{" "}
                {new Date(currentDelegation.startDate).toLocaleDateString()} -{" "}
                {new Date(currentDelegation.endDate).toLocaleDateString()}
              </p>
            </div>
            <button
              onClick={handleRevokeDelegation}
              className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
            >
              Revoke Delegation
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Manager
            </label>
            <select
              value={selectedManager}
              onChange={(e) => setSelectedManager(e.target.value)}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="">Select a manager</option>
              {managers.map((manager) => (
                <option key={manager.id} value={manager.id}>
                  {manager.firstName} {manager.lastName} -{" "}
                  {manager.department.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleDelegate}
              disabled={!selectedManager || !startDate || !endDate}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-300"
            >
              Delegate Approval Rights
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DelegateManager;
