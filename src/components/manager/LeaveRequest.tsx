import React, { useState, useEffect, useCallback } from "react";
import {
  Calendar,
  AlertCircle,
  Plus,
  FileText,
  Calculator,
  Check,
  Sun,
  Moon,
  ChevronDown,
  ChevronRight,
  X,
} from "lucide-react";
import api from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";
import moment from "moment";

// Interfaces
interface LeaveType {
  id: number;
  type: string;
  shortLeaveType: string;
  noOfDays: number;
  natureOfLeave: string;
}

interface Holiday {
  id: number;
  date: string;
  name: string;
  type: string;
}

interface LeaveBalance {
  id: number;
  empId: number;
  leaveTypeId: number;
  balance: number;
  leaveType: LeaveType;
}

interface LeaveRequest {
  id: number;
  date: string;
  endDate: string | null;
  leaveType: string;
  leaveStatus: string;
  approvedByManager: boolean;
  approvedByHR: boolean;
  expectedActions: string;
  empId: number;
  numberOfDays: number;
  isRetrospective?: boolean;
  retroReason?: string;
  startDateType: "WHOLE_DAY" | "FIRST_HALF" | "SECOND_HALF";
  endDateType: "WHOLE_DAY" | "FIRST_HALF" | "SECOND_HALF";
  isHalfDay?: boolean;
  halfDayPortion?: "FIRST_HALF" | "SECOND_HALF";
}

// Enhanced Mobile-Friendly DateSelector Component
const DateSelector: React.FC<{
  label: string;
  date: string;
  dateType: "WHOLE_DAY" | "FIRST_HALF" | "SECOND_HALF";
  onDateChange: (date: string) => void;
  onTypeChange: (type: "WHOLE_DAY" | "FIRST_HALF" | "SECOND_HALF") => void;
  minDate: string;
  disabled?: boolean;
}> = ({
  label,
  date,
  dateType,
  onDateChange,
  onTypeChange,
  minDate,
  disabled,
}) => (
  <div className="space-y-2 w-full">
    <label className="block text-sm font-medium text-gray-700">{label}</label>
    <div className="space-y-2">
      <input
        type="date"
        value={date}
        onChange={(e) => onDateChange(e.target.value)}
        min={minDate}
        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
        required
        disabled={disabled}
      />
      <div className="grid grid-cols-3 gap-2">
        {[
          { type: "WHOLE_DAY", label: "Whole Day" },
          { type: "FIRST_HALF", label: "First Half" },
          { type: "SECOND_HALF", label: "Second Half" },
        ].map((option) => (
          <button
            key={option.type}
            type="button"
            onClick={() => onTypeChange(option.type as any)}
            className={`p-2 rounded text-sm sm:text-base transition-colors ${
              dateType === option.type
                ? "bg-blue-100 border-blue-300 text-blue-700"
                : "bg-gray-50 border-gray-200 text-gray-600"
            } border hover:bg-opacity-90`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  </div>
);

// Main Component
const LeaveRequest: React.FC = () => {
  // State Management
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [hasManager, setHasManager] = useState(false);
  const [managerDetails, setManagerDetails] = useState<{
    name: string;
    email: string;
  } | null>(null);
  const [hasHR, setHasHR] = useState(false);
  const [hrDetails, setHRDetails] = useState<{
    name: string;
    email: string;
  } | null>(null);

  // Mobile specific states
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Form State
  const [newRequest, setNewRequest] = useState({
    startDate: "",
    endDate: "",
    leaveTypeId: "",
    reason: "",
    isRetrospective: false,
    retroReason: "",
    retroReasonDetail: "",
    isHalfDay: false,
    halfDayPortion: "FIRST_HALF" as "FIRST_HALF" | "SECOND_HALF",
    startDateType: "WHOLE_DAY" as "WHOLE_DAY" | "FIRST_HALF" | "SECOND_HALF",
    endDateType: "WHOLE_DAY" as "WHOLE_DAY" | "FIRST_HALF" | "SECOND_HALF",
  });

  const retroReasons = [
    { id: "EMERGENCY", label: "Emergency" },
    { id: "MEDICAL", label: "Medical Issue" },
    { id: "FAMILY", label: "Family Emergency" },
    { id: "TECHNICAL", label: "Technical Issue" },
    { id: "OTHER", label: "Other" },
  ];

  // Calculate available balance
  const getAvailableBalance = useCallback(
    (leaveTypeId: string) => {
      if (!leaveTypeId) return 0;
      const balance = leaveBalances.find(
        (b) => b.leaveTypeId === parseInt(leaveTypeId)
      );
      return balance?.balance || 0;
    },
    [leaveBalances]
  );
  const BalancePreview = () => {
    if (!newRequest.leaveTypeId || !newRequest.startDate || !newRequest.endDate)
      return null;

    const leaveTypeId = parseInt(newRequest.leaveTypeId);
    const availableBalance = getEffectiveBalance(leaveTypeId);
    const { workingDays, nonWorkingDays, breakdown } = calculateDuration(
      newRequest.startDate,
      newRequest.startDateType || "WHOLE_DAY",
      newRequest.endDate,
      newRequest.endDateType || "WHOLE_DAY"
    );

    // Adjust for half-day calculations
    const effectiveWorkingDays = newRequest.isHalfDay ? 0.5 : workingDays;
    const remainingBalance = availableBalance - effectiveWorkingDays;
    const isBalanceSufficient = remainingBalance >= 0;

    const selectedLeaveType = leaveTypes.find(
      (type) => type.id === leaveTypeId
    );

    return (
      <div className="space-y-4">
        {/* Summary Card */}
        <div
          className={`p-4 rounded-lg ${
            isBalanceSufficient
              ? "bg-green-50 border border-green-100"
              : "bg-red-50 border border-red-100"
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-gray-900">
                Leave Duration Calculation
              </h3>
              <span
                className={`px-3 py-1 rounded-full text-sm ${
                  isBalanceSufficient
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {isBalanceSufficient
                  ? "Balance Sufficient"
                  : "Insufficient Balance"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-white bg-opacity-50 rounded-lg p-3">
              <div>
                <p className="text-sm text-gray-600">Selected Leave Type</p>
                <p className="font-medium text-gray-900">
                  {selectedLeaveType?.type}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Duration</p>
                <p className="font-medium text-gray-900">
                  {newRequest.startDateType !== "WHOLE_DAY" ||
                  newRequest.endDateType !== "WHOLE_DAY" ? (
                    <>
                      {workingDays} working day{workingDays !== 1 ? "s" : ""}
                      {newRequest.startDateType !== "WHOLE_DAY" && (
                        <span className="text-sm text-blue-600 ml-1">
                          (Start:{" "}
                          {newRequest.startDateType === "FIRST_HALF"
                            ? "Morning"
                            : "Afternoon"}
                          )
                        </span>
                      )}
                      {newRequest.endDateType !== "WHOLE_DAY" &&
                        newRequest.startDate !== newRequest.endDate && (
                          <span className="text-sm text-blue-600 ml-1">
                            (End:{" "}
                            {newRequest.endDateType === "FIRST_HALF"
                              ? "Morning"
                              : "Afternoon"}
                            )
                          </span>
                        )}
                    </>
                  ) : (
                    `${workingDays + nonWorkingDays} days total`
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Working Days</p>
                <p className="font-medium text-gray-900">
                  {workingDays} day{workingDays === 1 ? "" : "s"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Non-Working Days</p>
                <p className="font-medium text-gray-900">
                  {nonWorkingDays} day{nonWorkingDays === 1 ? "" : "s"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-white bg-opacity-50 rounded-lg p-3">
              <div>
                <p className="text-sm text-gray-600">Available Balance</p>
                <p className="font-medium text-gray-900">
                  {availableBalance} day{availableBalance === 1 ? "" : "s"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Remaining After</p>
                <p
                  className={`font-medium ${
                    isBalanceSufficient ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {remainingBalance} day{remainingBalance === 1 ? "" : "s"}
                </p>
              </div>
            </div>
            {workingDays > 0 && (
              <div className="p-3 bg-yellow-50 border border-yellow-100 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-yellow-800">
                  <AlertCircle className="w-4 h-4" />
                  <span>
                    Your leave balance will be reduced by {workingDays} day
                    {workingDays === 1 ? "" : "s"}.
                    {nonWorkingDays > 0 &&
                      ` (${nonWorkingDays} non-working day${
                        nonWorkingDays === 1 ? "" : "s"
                      } will not affect your balance)`}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Breakdown */}

        {/* Detailed Breakdown */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-200">
            <h4 className="font-medium text-gray-700">Daily Breakdown</h4>
          </div>
          <div className="divide-y divide-gray-200 max-h-64 overflow-y-auto">
            {breakdown.map((day) => (
              <div
                key={day.date}
                className={`p-3 flex items-center justify-between ${
                  day.isWorkingDay ? "bg-white" : "bg-gray-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      day.type === "working"
                        ? "bg-green-500"
                        : day.type === "half-day"
                        ? "bg-yellow-500"
                        : day.type === "holiday"
                        ? "bg-blue-500"
                        : "bg-gray-500"
                    }`}
                  />
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">
                      {moment(day.date).format("DD MMM YYYY")}
                    </span>
                    <span className="text-xs text-gray-500">
                      {moment(day.date).format("dddd")}
                    </span>
                  </div>
                </div>
                <span
                  className={`text-sm px-2 py-1 rounded-full ${
                    day.type === "working"
                      ? "bg-green-100 text-green-800"
                      : day.type === "half-day"
                      ? "bg-yellow-100 text-yellow-800"
                      : day.type === "holiday"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {day.type === "half-day" ? (
                    <>
                      Half Day -{" "}
                      {day.halfDayType === "FIRST_HALF"
                        ? "Morning"
                        : "Afternoon"}
                    </>
                  ) : (
                    day.description
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };
  // Get effective balance
  const getEffectiveBalance = useCallback(
    (leaveTypeId: number) => {
      const balance = leaveBalances.find((b) => b.leaveTypeId === leaveTypeId);
      const leaveType = leaveTypes.find((lt) => lt.id === leaveTypeId);
      if (!balance || !leaveType) return 0;
      return balance.balance;
    },
    [leaveBalances, leaveTypes]
  );

  // Duration calculation
  const calculateDuration = useCallback(
    (
      startDate: string,
      startDateType: "WHOLE_DAY" | "FIRST_HALF" | "SECOND_HALF",
      endDate: string,
      endDateType: "WHOLE_DAY" | "FIRST_HALF" | "SECOND_HALF"
    ) => {
      if (!startDate || !endDate) {
        return {
          workingDays: 0,
          nonWorkingDays: 0,
          breakdown: [] as any[],
          holidays: [] as Holiday[],
          holidayCount: 0,
          weekendCount: 0,
        };
      }

      const start = moment(startDate).startOf("day");
      const end = moment(endDate).startOf("day");
      let workingDays = 0;
      let nonWorkingDays = 0;
      let holidayCount = 0;
      let weekendCount = 0;
      const holidaysInRange: Holiday[] = [];

      const breakdown: Array<{
        date: string;
        formattedDate: string;
        dayName: string;
        isWorkingDay: boolean;
        type: "working" | "half-day" | "holiday" | "weekend";
        description: string;
        holiday?: Holiday;
        isHalfDay?: boolean;
        halfDayType?: "FIRST_HALF" | "SECOND_HALF";
      }> = [];

      // Holiday lookup map
      const holidayMap = new Map(
        holidays.map((holiday) => [
          moment(holiday.date).format("YYYY-MM-DD"),
          holiday,
        ])
      );

      // Iterate through days
      for (
        let current = moment(start);
        current.isSameOrBefore(end);
        current.add(1, "day")
      ) {
        const dateString = current.format("YYYY-MM-DD");
        const formattedDate = current.format("DD MMM YYYY");
        const dayName = current.format("dddd");
        const dayOfWeek = current.day();
        const isWeekend = dayOfWeek === 0;
        const holiday = holidayMap.get(dateString);
        const isFirstDay = current.isSame(start, "day");
        const isLastDay = current.isSame(end, "day");

        if (isWeekend) {
          nonWorkingDays++;
          weekendCount++;
          breakdown.push({
            date: dateString,
            formattedDate,
            dayName,
            isWorkingDay: false,
            type: "weekend",
            description: "Sunday - Weekend",
          });
        } else if (holiday) {
          nonWorkingDays++;
          holidayCount++;
          holidaysInRange.push(holiday);
          breakdown.push({
            date: dateString,
            formattedDate,
            dayName,
            isWorkingDay: false,
            type: "holiday",
            description: `Holiday - ${holiday.name}`,
            holiday,
          });
        } else {
          // Working day calculation
          if (isFirstDay && isLastDay) {
            workingDays += startDateType === "WHOLE_DAY" ? 1.0 : 0.5;
          } else if (isFirstDay) {
            workingDays += startDateType === "WHOLE_DAY" ? 1.0 : 0.5;
          } else if (isLastDay) {
            workingDays += endDateType === "WHOLE_DAY" ? 1.0 : 0.5;
          } else {
            workingDays += 1.0;
          }

          let dayType: "working" | "half-day" = "working";
          let description = "Working Day";
          let isHalfDayValue = false;
          let halfDayTypeValue: "FIRST_HALF" | "SECOND_HALF" | undefined;

          if (
            (isFirstDay && startDateType !== "WHOLE_DAY") ||
            (isLastDay && endDateType !== "WHOLE_DAY")
          ) {
            dayType = "half-day";
            const type = isFirstDay ? startDateType : endDateType;
            description = `Half Day (${
              type === "FIRST_HALF" ? "Morning" : "Afternoon"
            })`;
            isHalfDayValue = true;
            halfDayTypeValue = type;
          }

          breakdown.push({
            date: dateString,
            formattedDate,
            dayName,
            isWorkingDay: true,
            type: dayType,
            description,
            isHalfDay: isHalfDayValue,
            halfDayType: halfDayTypeValue,
          });
        }
      }

      return {
        workingDays,
        nonWorkingDays,
        breakdown,
        totalDays: workingDays + nonWorkingDays,
        holidayCount,
        weekendCount,
        holidays: holidaysInRange,
      };
    },
    [holidays]
  );

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setNewRequest((prev) => ({ ...prev, [name]: value }));
  };

  const validateLeaveBalance = (request: typeof newRequest) => {
    if (!request.startDate || !request.endDate || !request.leaveTypeId)
      return null;

    const durationInfo = calculateDuration(
      request.startDate,
      request.startDateType || "WHOLE_DAY",
      request.endDate,
      request.endDateType || "WHOLE_DAY"
    );

    const availableBalance = getEffectiveBalance(parseInt(request.leaveTypeId));

    return {
      workingDays: durationInfo.workingDays,
      nonWorkingDays: durationInfo.nonWorkingDays,
      availableBalance,
      remainingBalance: availableBalance - durationInfo.workingDays,
      isValid: durationInfo.workingDays <= availableBalance,
      breakdown: durationInfo.breakdown,
    };
  };
  // API Calls
  const fetchLeaveTypes = async () => {
    try {
      const response = await api.get("/leave-types");
      setLeaveTypes(response.data);
      setError(null);
    } catch (error: any) {
      console.error("Error fetching leave types:", error);
      setError(error.response?.data?.message || "Failed to fetch leave types");
    }
  };

  const checkManagerAssignment = async () => {
    if (!user?.id) return;
    try {
      const response = await api.get(`/employee-managers/employee/${user.id}`);
      const managerData = response.data && response.data.Manager;
      const hasAssignedManager = Boolean(managerData);
      setHasManager(hasAssignedManager);

      if (hasAssignedManager && managerData) {
        setManagerDetails({
          name: `${managerData.firstName} ${managerData.lastName}`,
          email: managerData.email,
        });
      } else {
        setManagerDetails(null);
      }
    } catch (error) {
      console.error("Error checking manager assignment:", error);
      setHasManager(false);
      setManagerDetails(null);
    }
  };

  const checkHRAssignment = async () => {
    if (!user?.id) return;
    try {
      const response = await api.get(`/employee-hr/employee/${user.id}`);
      const hr = response.data && response.data.HR;
      setHasHR(Boolean(hr));
      if (hr) {
        setHRDetails({
          name: `${hr.firstName} ${hr.lastName}`,
          email: hr.email,
        });
      }
    } catch (error) {
      console.error("Error checking HR assignment:", error);
      setHasHR(false);
    }
  };

  const fetchLeaveRequests = async () => {
    if (!user?.id) return;
    try {
      const response = await api.get(`/employee-leaves/employee/${user.id}`);
      setLeaveRequests(response.data);
      setError(null);
    } catch (error: any) {
      console.error("Error fetching leave requests:", error);
      setError(
        error.response?.data?.message || "Failed to fetch leave requests"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaveBalances = async () => {
    if (!user?.id) return;
    try {
      const response = await api.get(
        `/employee-leave-balances/employee/${user.id}`
      );
      setLeaveBalances(response.data);
      setError(null);
    } catch (error: any) {
      console.error("Error fetching leave balances:", error);
      setError(
        error.response?.data?.message || "Failed to fetch leave balances"
      );
    }
  };

  const fetchHolidays = async () => {
    try {
      const currentYear = new Date().getFullYear();
      const fetchYearHolidays = async (year: number) => {
        try {
          const response = await api.get(`/holidays/year/${year}`);
          return response.data || [];
        } catch (error) {
          console.error(`Error fetching holidays for ${year}:`, error);
          return [];
        }
      };

      const [prevYearHolidays, currentYearHolidays, nextYearHolidays] =
        await Promise.all([
          fetchYearHolidays(currentYear - 1),
          fetchYearHolidays(currentYear),
          fetchYearHolidays(currentYear + 1),
        ]);

      const allHolidays = [
        ...prevYearHolidays,
        ...currentYearHolidays,
        ...nextYearHolidays,
      ]
        .map((holiday) => ({
          ...holiday,
          date: moment(holiday.date).format("YYYY-MM-DD"),
        }))
        .sort((a, b) => moment(a.date).valueOf() - moment(b.date).valueOf());

      setHolidays(allHolidays);
    } catch (error: any) {
      console.error("Error in fetchHolidays:", error);
      setError(error.response?.data?.message || "Failed to fetch holidays");
    }
  };

  // Initial data loading
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        await Promise.all([
          fetchLeaveTypes(),
          fetchHolidays(),
          checkManagerAssignment(),
          checkHRAssignment(),
        ]);

        if (user?.id) {
          await Promise.all([fetchLeaveRequests(), fetchLeaveBalances()]);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  // Additional holiday fetch for retrospective dates
  useEffect(() => {
    if (newRequest.startDate && holidays.length > 0) {
      const requestYear = moment(newRequest.startDate).year();
      const holidayYears = new Set(holidays.map((h) => moment(h.date).year()));

      if (!holidayYears.has(requestYear)) {
        api.get(`/holidays/year/${requestYear}`).then((response) => {
          const newHolidays = response.data.map((holiday) => ({
            ...holiday,
            date: moment(holiday.date).format("YYYY-MM-DD"),
          }));
          setHolidays((prev) => [...prev, ...newHolidays]);
        });
      }
    }
  }, [newRequest.startDate]);

  // Status Display Components
  const LeaveStatusExplanation: React.FC<{ status: string }> = ({ status }) => {
    switch (status.toLowerCase()) {
      case "pending":
        return (
          <div className="text-xs sm:text-sm text-blue-600">
            Balance temporarily deducted
          </div>
        );
      case "rejected":
        return (
          <div className="text-xs sm:text-sm text-red-600">
            Balance restored
          </div>
        );
      case "completed":
        return (
          <div className="text-xs sm:text-sm text-green-600">
            Balance deduction confirmed
          </div>
        );
      default:
        return null;
    }
  };

  const getStatusBadgeColor = (status: string) => {
    if (!status) return "bg-gray-100 text-gray-800";

    switch (status.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "partially approved":
        return "bg-yellow-100 text-yellow-800";
      case "pending":
        return "bg-blue-100 text-blue-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    console.log("Submit Values:", {
      hasManager,
      hasHR,
      managerDetails,
      hrDetails,
      user,
    });

    // Check for manager and HR assignment
    if (!hasManager || !hasHR) {
      let errorMessage = [];
      if (!hasManager) {
        errorMessage.push("a manager");
      }
      if (!hasHR) {
        errorMessage.push("an HR representative");
      }
      setError(
        `You must have ${errorMessage.join(
          " and "
        )} assigned to submit leave requests. Please contact HR.`
      );
      setIsSubmitting(false);
      return;
    }

    try {
      // Form validation
      if (
        !newRequest.startDate ||
        !newRequest.endDate ||
        !newRequest.leaveTypeId ||
        !newRequest.reason
      ) {
        setError("Please fill in all required fields");
        setIsSubmitting(false);
        return;
      }

      if (newRequest.isHalfDay && newRequest.startDate !== newRequest.endDate) {
        setError("Half-day leave can only be requested for a single day");
        setIsSubmitting(false);
        return;
      }

      if (newRequest.isRetrospective && !newRequest.retroReason) {
        setError("Please select a reason for retrospective leave");
        setIsSubmitting(false);
        return;
      }

      // Validate leave balance
      const balanceInfo = validateLeaveBalance(newRequest);

      if (!balanceInfo?.isValid) {
        setError(
          `Insufficient leave balance. Available: ${balanceInfo?.availableBalance} days, Required: ${balanceInfo?.workingDays} days`
        );
        setIsSubmitting(false);
        return;
      }

      const selectedLeaveType = leaveTypes.find(
        (type) => type.id.toString() === newRequest.leaveTypeId
      );
      if (!selectedLeaveType) {
        setError("Invalid leave type selected");
        setIsSubmitting(false);
        return;
      }

      // Submit request
      const response = await api.post("/employee-leaves", {
        empId: user?.id,
        date: newRequest.startDate,
        endDate: newRequest.endDate,
        leaveType: selectedLeaveType.type,
        expectedActions: newRequest.reason,
        isRetrospective: newRequest.isRetrospective,
        retroReason: newRequest.retroReason,
        numberOfDays: balanceInfo.workingDays,
        startDateType: newRequest.startDateType,
        endDateType: newRequest.endDateType,
      });

      // Handle retrospective attendance update
      if (newRequest.isRetrospective && response.data.id) {
        try {
          await api.post("/attendance/update-for-leave", {
            startDate: newRequest.startDate,
            endDate: newRequest.endDate,
            empId: user?.id,
            leaveRequestId: response.data.id,
          });
        } catch (attendanceError: any) {
          console.error("Error updating attendance:", attendanceError);
          setSuccess(
            "Leave request submitted successfully, but attendance update failed. HR will handle this manually."
          );
          await fetchLeaveRequests();
          setIsSubmitting(false);
          return;
        }
      }

      // Reset form
      setNewRequest({
        startDate: "",
        endDate: "",
        leaveTypeId: "",
        reason: "",
        isRetrospective: false,
        retroReason: "",
        retroReasonDetail: "",
        isHalfDay: false,
        halfDayPortion: "FIRST_HALF",
        startDateType: "WHOLE_DAY",
        endDateType: "WHOLE_DAY",
      });

      // Show success message
      setSuccess(
        `Leave request submitted successfully. ${balanceInfo.workingDays} working days will be deducted.`
      );
      setError(null);

      // Refresh leave requests
      await fetchLeaveRequests();
    } catch (error: any) {
      console.error("Leave request error:", error);
      let errorMessage = "Failed to submit leave request";

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.status === 400) {
        errorMessage = "Invalid request data. Please check your inputs.";
      } else if (error.response?.status === 401) {
        errorMessage = "Session expired. Please login again.";
      } else if (error.response?.status === 403) {
        errorMessage = "You don't have permission to perform this action.";
      } else if (error.response?.status === 404) {
        errorMessage = "Leave service not found. Please contact support.";
      } else if (error.response?.status >= 500) {
        errorMessage = "Server error. Please try again later.";
      } else if (error.message) {
        errorMessage = error.message;
      }

      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };
  // Mobile-friendly leave request card
  const LeaveRequestCard: React.FC<{ request: LeaveRequest }> = ({
    request,
  }) => (
    <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100 space-y-3">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <div className="text-sm font-medium text-gray-900 flex items-center gap-1">
            {moment(request.date).format("DD MMM YYYY")}
            {request.startDateType !== "WHOLE_DAY" && (
              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded">
                {request.startDateType === "FIRST_HALF"
                  ? "Morning"
                  : "Afternoon"}
              </span>
            )}
          </div>
          {request.endDate && request.date !== request.endDate && (
            <div className="text-sm text-gray-500">
              to {moment(request.endDate).format("DD MMM YYYY")}
            </div>
          )}
        </div>
        <span
          className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(
            request.leaveStatus
          )}`}
        >
          {request.leaveStatus}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <div className="text-gray-500">Type</div>
          <div className="font-medium">{request.leaveType}</div>
        </div>
        <div>
          <div className="text-gray-500">Duration</div>
          <div className="font-medium">
            {parseFloat(request.numberOfDays)}
            {parseFloat(request.numberOfDays) === 1 ||
            parseFloat(request.numberOfDays) === 0.5
              ? " day"
              : " days"}
          </div>
        </div>
        <div>
          <div className="text-gray-500">Manager</div>
          <div className="font-medium">
            {request.approvedByManager ? (
              <span className="text-green-600">Approved</span>
            ) : request.approvedByManager === false ? (
              <span className="text-red-600">Rejected</span>
            ) : (
              <span className="text-yellow-600">Pending</span>
            )}
          </div>
        </div>
        <div>
          <div className="text-gray-500">HR</div>
          <div className="font-medium">
            {request.approvedByHR ? (
              <span className="text-green-600">Approved</span>
            ) : request.approvedByHR === false ? (
              <span className="text-red-600">Rejected</span>
            ) : (
              <span className="text-yellow-600">Pending</span>
            )}
          </div>
        </div>
      </div>

      <div className="text-sm text-gray-500 border-t pt-2 mt-2">
        <div className="font-medium text-gray-600 mb-1">Reason:</div>
        <div className="line-clamp-2">{request.expectedActions}</div>
      </div>
    </div>
  );

  // Handle loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-2 px-0 sm:px-6 max-w-10xl mx-auto">
      {/* Submit Leave Request Card */}
      <div className="bg-white rounded-2xl shadow-lg p-10 sm:p-8 border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Plus className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
                Submit Leave Request
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Plan your time off efficiently
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 p-4 rounded-xl">
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
              <span className="text-green-700 text-sm">{success}</span>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Retrospective Leave Option */}
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={newRequest.isRetrospective}
                  onChange={(e) =>
                    setNewRequest((prev) => ({
                      ...prev,
                      isRetrospective: e.target.checked,
                    }))
                  }
                  className="rounded border-gray-300 text-blue-600"
                />
                <span className="text-sm text-gray-600">
                  Request Leave for Past Days
                </span>
              </label>
              <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                Available for the last 365 days
              </span>
            </div>
          </div>

          {/* Retrospective Reason */}
          {newRequest.isRetrospective && (
            <div className="p-4 bg-yellow-50 rounded-lg space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Reason for Retrospective Request
              </label>
              <select
                name="retroReason"
                value={newRequest.retroReason}
                onChange={handleInputChange}
                className="w-full p-3 border rounded-lg text-sm"
                required
              >
                <option value="">Select Reason</option>
                {retroReasons.map((reason) => (
                  <option key={reason.id} value={reason.id}>
                    {reason.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Date Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <DateSelector
              label="Start Date"
              date={newRequest.startDate}
              dateType={newRequest.startDateType}
              onDateChange={(date) =>
                setNewRequest((prev) => ({ ...prev, startDate: date }))
              }
              onTypeChange={(type) =>
                setNewRequest((prev) => ({ ...prev, startDateType: type }))
              }
              minDate={
                newRequest.isRetrospective
                  ? moment().subtract(365, "days").format("YYYY-MM-DD")
                  : moment().format("YYYY-MM-DD")
              }
              disabled={isSubmitting}
            />
            <DateSelector
              label="End Date"
              date={newRequest.endDate}
              dateType={newRequest.endDateType}
              onDateChange={(date) =>
                setNewRequest((prev) => ({ ...prev, endDate: date }))
              }
              onTypeChange={(type) =>
                setNewRequest((prev) => ({ ...prev, endDateType: type }))
              }
              minDate={newRequest.startDate || moment().format("YYYY-MM-DD")}
              disabled={isSubmitting || !newRequest.startDate}
            />
          </div>
          {/* Balance Preview */}
          <BalancePreview />
          {/* Leave Type Selection */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Leave Type
            </label>
            <select
              name="leaveTypeId"
              value={newRequest.leaveTypeId}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm"
              required
              disabled={isSubmitting}
            >
              <option value="">Select Leave Type</option>
              {leaveTypes.map((type) => {
                const balance = getAvailableBalance(type.id.toString());
                return (
                  <option key={type.id} value={type.id} disabled={balance <= 0}>
                    {type.type} ({type.shortLeaveType}) - Balance: {balance}{" "}
                    days
                  </option>
                );
              })}
            </select>
          </div>

          {/* Reason Input */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Reason
            </label>
            <textarea
              name="reason"
              value={newRequest.reason}
              onChange={handleInputChange}
              rows={4}
              className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 resize-none text-sm"
              required
              disabled={isSubmitting}
              placeholder="Please provide a reason for your leave request..."
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || !!error}
            className={`w-full px-6 py-3 rounded-xl flex items-center justify-center gap-3 transition-all duration-200
              ${
                isSubmitting || !!error
                  ? "bg-gray-300 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              }`}
          >
            <Calendar className="w-5 h-5" />
            <span className="font-medium">
              {isSubmitting ? "Submitting..." : "Submit Leave Request"}
            </span>
          </button>
        </form>
      </div>

      {/* Leave Request History */}
      <div className="bg-white rounded-1xl shadow-lg p-4 sm:p-8 border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-purple-100 p-3 rounded-lg">
              <FileText className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
                Leave Request History
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {leaveRequests.length} Request
                {leaveRequests.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>

        {leaveRequests.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-gray-50 rounded-2xl p-6 inline-block mb-4">
              <FileText className="w-12 h-12 text-gray-400 mx-auto" />
            </div>
            <h3 className="text-gray-800 font-medium">No Leave Requests Yet</h3>
            <p className="text-sm text-gray-500 mt-2">
              Start by submitting your first leave request above
            </p>
          </div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="sm:hidden space-y-4">
              {leaveRequests.map((request) => (
                <LeaveRequestCard key={request.id} request={request} />
              ))}
            </div>

            {/* Desktop View */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {[
                      "Date",
                      "Leave Type",
                      "Days",
                      "Status",
                      "Manager",
                      "HR",
                      "Reason",
                    ].map((header) => (
                      <th
                        key={header}
                        className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {leaveRequests.map((request) => (
                    <tr key={request.id} className="hover:bg-gray-50">
                      {/* Date */}
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="text-sm font-medium text-gray-900 flex items-center gap-1">
                            {moment(request.date).format("DD MMM YYYY")}
                            {request.startDateType !== "WHOLE_DAY" && (
                              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded">
                                {request.startDateType === "FIRST_HALF"
                                  ? "Morning"
                                  : "Afternoon"}
                              </span>
                            )}
                          </div>
                          {request.endDate &&
                            request.date !== request.endDate && (
                              <div className="text-sm text-gray-500 flex items-center gap-1">
                                to{" "}
                                {moment(request.endDate).format("DD MMM YYYY")}
                                {request.endDateType !== "WHOLE_DAY" && (
                                  <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded">
                                    {request.endDateType === "FIRST_HALF"
                                      ? "Morning"
                                      : "Afternoon"}
                                  </span>
                                )}
                              </div>
                            )}
                        </div>
                      </td>

                      {/* Leave Type */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {request.leaveType}
                        </div>
                      </td>

                      {/* Days */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {parseFloat(request.numberOfDays)}{" "}
                          {parseFloat(request.numberOfDays) === 1 ||
                          parseFloat(request.numberOfDays) === 0.5
                            ? "day"
                            : "days"}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <span
                            className={`px-3 py-1 inline-flex text-xs font-semibold rounded-full ${getStatusBadgeColor(
                              request.leaveStatus
                            )}`}
                          >
                            {request.leaveStatus}
                          </span>
                          <LeaveStatusExplanation
                            status={request.leaveStatus}
                          />
                        </div>
                      </td>

                      {/* Manager Approval */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm">
                          {request.approvedByManager ? (
                            <span className="text-green-600 font-medium">
                              Approved
                            </span>
                          ) : request.approvedByManager === false ? (
                            <span className="text-red-600 font-medium">
                              Rejected
                            </span>
                          ) : (
                            <span className="text-yellow-600 font-medium">
                              Pending
                            </span>
                          )}
                        </div>
                      </td>

                      {/* HR Approval */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm">
                          {request.approvedByHR ? (
                            <span className="text-green-600 font-medium">
                              Approved
                            </span>
                          ) : request.approvedByHR === false ? (
                            <span className="text-red-600 font-medium">
                              Rejected
                            </span>
                          ) : (
                            <span className="text-yellow-600 font-medium">
                              Pending
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Reason */}
                      <td className="px-6 py-4 whitespace-nowrap max-w-xs">
                        <div className="text-sm text-gray-500 truncate">
                          {request.expectedActions}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LeaveRequest;
