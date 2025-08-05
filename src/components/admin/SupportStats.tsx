import React from "react";
import { MessageSquare, AlertCircle, CheckCircle, Clock } from "lucide-react";

interface StatsProps {
  stats: {
    total: number;
    pending: number;
    inProgress: number;
    resolved: number;
    highPriority: number;
  };
}

const SupportStats: React.FC<StatsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Tickets */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-lg">
            <MessageSquare className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Total Tickets</p>
            <h3 className="text-2xl font-bold text-gray-800">{stats.total}</h3>
          </div>
        </div>
      </div>

      {/* Pending Tickets */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-yellow-50 rounded-lg">
            <Clock className="w-6 h-6 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Pending</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {stats.pending}
            </h3>
          </div>
        </div>
      </div>

      {/* In Progress */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-lg">
            <AlertCircle className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-600">In Progress</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {stats.inProgress}
            </h3>
          </div>
        </div>
      </div>

      {/* Resolved */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-green-50 rounded-lg">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Resolved</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {stats.resolved}
            </h3>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportStats;
