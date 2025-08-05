import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  MessageSquare,
  Clock,
  CheckCircle,
  AlertTriangle,
  Filter,
  RefreshCw,
  Search,
} from "lucide-react";
import api from "../../utils/api";

interface SupportTicket {
  id: number;
  ticketNumber: string;
  subject: string;
  message: string;
  status: string;
  priority: string;
  category: string;
  createdAt: string;
  requester: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

const SupportDashboard: React.FC = () => {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    category: "",
    search: "",
  });

  const fetchTickets = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/contact");
      if (response.data.success) {
        setTickets(response.data.data);
        setFilteredTickets(response.data.data);
        setError("");
      }
    } catch (err: any) {
      console.error("Error fetching tickets:", err);
      setError(
        err.response?.data?.message || "Failed to fetch support tickets"
      );
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    fetchTickets();
  }, []);

  useEffect(() => {
    let result = [...tickets];

    if (filters.status) {
      result = result.filter((ticket) => ticket.status === filters.status);
    }
    if (filters.priority) {
      result = result.filter((ticket) => ticket.priority === filters.priority);
    }
    if (filters.category) {
      result = result.filter((ticket) => ticket.category === filters.category);
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        (ticket) =>
          ticket.subject.toLowerCase().includes(searchLower) ||
          ticket.message.toLowerCase().includes(searchLower) ||
          ticket.ticketNumber.toLowerCase().includes(searchLower)
      );
    }

    setFilteredTickets(result);
  }, [filters, tickets]);

  const handleStatusUpdate = async (ticketId: number, newStatus: string) => {
    try {
      await api.put(`/contact/${ticketId}`, { status: newStatus });
      fetchTickets();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update status");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">
            Support Dashboard
          </h2>
          <button
            onClick={() => fetchTickets()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="Search tickets..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filters.status}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, status: e.target.value }))
            }
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
          <select
            value={filters.priority}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, priority: e.target.value }))
            }
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Priority</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {filteredTickets.map((ticket) => (
          <motion.div
            key={ticket.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-sm p-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {ticket.subject}
                  </h3>
                  <span className="text-sm text-gray-500">
                    ({ticket.ticketNumber})
                  </span>
                </div>
                <p className="text-gray-600 mt-2">{ticket.message}</p>
              </div>
              <div className="flex items-center gap-2">
                {getStatusBadge(ticket.status)}
                {getPriorityBadge(ticket.priority)}
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
              <div className="flex items-center gap-4">
                <span>
                  From: {ticket.requester.firstName} {ticket.requester.lastName}
                </span>
                <span>
                  Created: {new Date(ticket.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleStatusUpdate(ticket.id, "IN_PROGRESS")}
                  className="px-3 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                >
                  Take Action
                </button>
                <button
                  onClick={() => handleStatusUpdate(ticket.id, "RESOLVED")}
                  className="px-3 py-1 bg-green-50 text-green-600 rounded hover:bg-green-100"
                >
                  Resolve
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const getStatusBadge = (status: string) => {
  const badges = {
    PENDING: { bg: "bg-yellow-50", text: "text-yellow-600" },
    IN_PROGRESS: { bg: "bg-blue-50", text: "text-blue-600" },
    RESOLVED: { bg: "bg-green-50", text: "text-green-600" },
  };

  return (
    <span
      className={`px-2 py-1 rounded ${badges[status].bg} ${badges[status].text} text-sm`}
    >
      {status}
    </span>
  );
};

const getPriorityBadge = (priority: string) => {
  const badges = {
    LOW: { bg: "bg-gray-50", text: "text-gray-600" },
    MEDIUM: { bg: "bg-blue-50", text: "text-blue-600" },
    HIGH: { bg: "bg-red-50", text: "text-red-600" },
  };

  return (
    <span
      className={`px-2 py-1 rounded ${badges[priority].bg} ${badges[priority].text} text-sm`}
    >
      {priority}
    </span>
  );
};

export default SupportDashboard;
