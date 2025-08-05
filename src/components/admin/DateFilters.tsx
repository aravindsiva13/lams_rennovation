import React from "react";
import { Calendar, BarChart2, Clock } from "lucide-react";

interface DateFiltersProps {
  onFilterChange: (filter: "today" | "monthly" | "custom") => void;
  currentFilter: string;
}

const DateFilters: React.FC<DateFiltersProps> = ({
  onFilterChange,
  currentFilter,
}) => {
  return (
    <div className="flex space-x-2">
      <button
        onClick={() => onFilterChange("today")}
        className={`px-4 py-2 rounded-lg transition-colors duration-200 flex items-center ${
          currentFilter === "today"
            ? "bg-indigo-600 text-white"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        <Clock className="w-4 h-4 mr-2" />
        Today
      </button>
      <button
        onClick={() => onFilterChange("monthly")}
        className={`px-4 py-2 rounded-lg transition-colors duration-200 flex items-center ${
          currentFilter === "monthly"
            ? "bg-indigo-600 text-white"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        <BarChart2 className="w-4 h-4 mr-2" />
        Monthly View
      </button>
      <button
        onClick={() => onFilterChange("custom")}
        className={`px-4 py-2 rounded-lg transition-colors duration-200 flex items-center ${
          currentFilter === "custom"
            ? "bg-indigo-600 text-white"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        <Calendar className="w-4 h-4 mr-2" />
        Custom Range
      </button>
    </div>
  );
};

export default DateFilters;
