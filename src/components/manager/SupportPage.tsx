import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  Send,
  Loader2,
  LifeBuoy,
  Clock,
  CheckCircle2,
  Timer,
  MessageSquare,
  ChevronDown,
  Users,
  Ticket,
  RefreshCcw,
} from "lucide-react";
import api from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 },
};

// Badge utilities
const getStatusBadge = (status) => {
  const badges = {
    PENDING: { bg: "bg-yellow-50", text: "text-yellow-600", icon: Clock },
    IN_PROGRESS: { bg: "bg-blue-50", text: "text-blue-600", icon: Timer },
    RESOLVED: { bg: "bg-green-50", text: "text-green-600", icon: CheckCircle2 },
  };

  const {
    bg,
    text,
    icon: Icon,
  } = badges[status] || {
    bg: "bg-gray-50",
    text: "text-gray-600",
    icon: AlertCircle,
  };

  return (
    <span
      className={`px-3 py-1.5 rounded-full ${bg} ${text} text-sm font-medium flex items-center gap-1.5`}
    >
      <Icon className="w-4 h-4" />
      {status}
    </span>
  );
};

const getPriorityBadge = (priority) => {
  const badges = {
    LOW: { bg: "bg-green-50", text: "text-green-600", icon: "🟢" },
    MEDIUM: { bg: "bg-yellow-50", text: "text-yellow-600", icon: "🟡" },
    HIGH: { bg: "bg-red-50", text: "text-red-600", icon: "🔴" },
  };

  const { bg, text, icon } = badges[priority] || {
    bg: "bg-gray-50",
    text: "text-gray-600",
    icon: "⚪",
  };

  return (
    <span
      className={`px-3 py-1.5 rounded-full ${bg} ${text} text-sm font-medium flex items-center gap-1.5`}
    >
      {icon} {priority}
    </span>
  );
};

// Contact Form Component
const ContactSupportForm = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    subject: "",
    message: "",
    priority: "MEDIUM",
    category: "GENERAL",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await api.post("/contact", formData);
      setFormData({
        subject: "",
        message: "",
        priority: "MEDIUM",
        category: "GENERAL",
      });
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit ticket");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="space-y-4"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants}>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Subject
        </label>
        <input
          type="text"
          value={formData.subject}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, subject: e.target.value }))
          }
          className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          placeholder="Brief description of your issue"
          required
        />
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div variants={itemVariants}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            value={formData.category}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, category: e.target.value }))
            }
            className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          >
            <option value="GENERAL">📋 General</option>
            <option value="TECHNICAL">💻 Technical</option>
            <option value="HR">👥 HR Related</option>
            <option value="ACCESS">🔑 Access Issues</option>
            <option value="OTHER">📦 Other</option>
          </select>
        </motion.div>

        <motion.div variants={itemVariants}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <select
            value={formData.priority}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, priority: e.target.value }))
            }
            className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          >
            <option value="LOW">🟢 Low</option>
            <option value="MEDIUM">🟡 Medium</option>
            <option value="HIGH">🔴 High</option>
          </select>
        </motion.div>
      </div>

      <motion.div variants={itemVariants}>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Message
        </label>
        <textarea
          value={formData.message}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, message: e.target.value }))
          }
          className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors min-h-[150px] resize-y"
          placeholder="Describe your issue in detail..."
          required
        />
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-xl"
          >
            <AlertCircle className="w-5 h-5" />
            <p className="text-sm">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        variants={itemVariants}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={isLoading}
        className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Submitting...</span>
          </>
        ) : (
          <>
            <Send className="w-5 h-5" />
            <span>Submit Ticket</span>
          </>
        )}
      </motion.button>
    </motion.form>
  );
};
const SupportPage = () => {
  const { user } = useAuth();
  const [userTickets, setUserTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const fetchUserTickets = async () => {
    try {
      if (!user) return;
      const response = await api.get(`/contact/user/${user.id}`);
      setUserTickets(response.data.data);
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUserTickets();
  }, []);

  return (
    <div className="max-w-10xl mx-auto p-4 md:p-6 space-y-6">
      {/* Header Section */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl shadow-xl overflow-hidden"
      >
        <div className="relative p-6 md:p-8">
          <div className="absolute inset-0 bg-white/10 backdrop-blur-xl"></div>
          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
                <LifeBuoy className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Support Center
                </h1>
                <p className="text-white/80 mt-1">
                  Need help? Our support team is here to assist you.
                </p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowForm(!showForm)}
              className="px-6 py-3 bg-white text-blue-600 rounded-xl font-medium shadow-sm hover:shadow-md transition-all flex items-center gap-2"
            >
              {showForm ? (
                <>
                  <ChevronDown className="w-5 h-5" />
                  <span>Close Form</span>
                </>
              ) : (
                <>
                  <MessageSquare className="w-5 h-5" />
                  <span>Create New Ticket</span>
                </>
              )}
            </motion.button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <motion.div
              variants={itemVariants}
              className="bg-white/10 backdrop-blur-xl rounded-xl p-4"
            >
              <Ticket className="w-6 h-6 text-white/80 mb-2" />
              <div className="text-2xl font-bold text-white">
                {userTickets.length}
              </div>
              <div className="text-white/80 text-sm">Total Tickets</div>
            </motion.div>
            <motion.div
              variants={itemVariants}
              className="bg-white/10 backdrop-blur-xl rounded-xl p-4"
            >
              <Clock className="w-6 h-6 text-white/80 mb-2" />
              <div className="text-2xl font-bold text-white">
                {userTickets.filter((t) => t.status === "PENDING").length}
              </div>
              <div className="text-white/80 text-sm">Pending</div>
            </motion.div>
            <motion.div
              variants={itemVariants}
              className="bg-white/10 backdrop-blur-xl rounded-xl p-4"
            >
              <Timer className="w-6 h-6 text-white/80 mb-2" />
              <div className="text-2xl font-bold text-white">
                {userTickets.filter((t) => t.status === "IN_PROGRESS").length}
              </div>
              <div className="text-white/80 text-sm">In Progress</div>
            </motion.div>
            <motion.div
              variants={itemVariants}
              className="bg-white/10 backdrop-blur-xl rounded-xl p-4"
            >
              <CheckCircle2 className="w-6 h-6 text-white/80 mb-2" />
              <div className="text-2xl font-bold text-white">
                {userTickets.filter((t) => t.status === "RESOLVED").length}
              </div>
              <div className="text-white/80 text-sm">Resolved</div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Support Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6 md:p-8"
          >
            <h3 className="text-xl font-semibold text-gray-800 mb-6">
              New Support Ticket
            </h3>
            <ContactSupportForm
              onSuccess={() => {
                setShowForm(false);
                fetchUserTickets();
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tickets List */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-800">Your Tickets</h3>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={fetchUserTickets}
            className="p-2 text-gray-500 hover:text-gray-700 rounded-lg transition-colors"
          >
            <RefreshCcw className="w-5 h-5" />
          </motion.button>
        </div>

        {isLoading ? (
          <div className="text-center p-12 bg-white rounded-2xl shadow-sm">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full mx-auto"
            />
            <p className="mt-4 text-gray-600">Loading your tickets...</p>
          </div>
        ) : userTickets.length === 0 ? (
          <motion.div
            variants={itemVariants}
            className="text-center p-12 bg-white rounded-2xl shadow-sm"
          >
            <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg mb-2">No tickets found</p>
            <p className="text-gray-500 text-sm">
              Need help? Create a new support ticket above.
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {userTickets.map((ticket, index) => (
              <motion.div
                key={ticket.id}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow p-6"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-3">
                      <div
                        className={`p-2 rounded-xl ${
                          ticket.status === "RESOLVED"
                            ? "bg-green-50"
                            : ticket.status === "IN_PROGRESS"
                            ? "bg-blue-50"
                            : "bg-yellow-50"
                        }`}
                      >
                        {ticket.status === "RESOLVED" ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                        ) : ticket.status === "IN_PROGRESS" ? (
                          <Timer className="w-5 h-5 text-blue-500" />
                        ) : (
                          <Clock className="w-5 h-5 text-yellow-500" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold text-gray-800 mb-1">
                          {ticket.subject}
                        </h4>
                        <div className="text-sm text-gray-500 flex items-center gap-2">
                          <span>Ticket #{ticket.ticketNumber}</span>
                          <span className="text-gray-300">•</span>
                          <span>
                            {new Date(ticket.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {getStatusBadge(ticket.status)}
                    {getPriorityBadge(ticket.priority)}
                  </div>
                </div>

                <div className="pl-14">
                  <p className="text-gray-600 mb-4 line-clamp-2">
                    {ticket.message}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div className="flex items-center gap-2 text-gray-500">
                      <Users className="w-4 h-4" />
                      <span>{ticket.category || "General"}</span>
                    </div>
                    {ticket.status === "RESOLVED" && (
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          Resolved on{" "}
                          {new Date(ticket.resolvedAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default SupportPage;
