import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Shield, AlertCircle } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Simulate checking user session and role validation
    const validateSession = async () => {
      try {
        // Add a small delay to prevent flash of loading state
        await new Promise((resolve) => setTimeout(resolve, 500));

        if (!user) {
          throw new Error("User session not found");
        }

        if (!user.role) {
          throw new Error("User role not assigned");
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "An unknown error occurred"
        );
      } finally {
        setIsLoading(false);
      }
    };

    validateSession();
  }, [user]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin"></div>
            <Shield className="w-8 h-8 text-blue-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="mt-4 text-sm text-gray-500">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return <Navigate to="/login" />;
  }

  // Role-based routing with type safety
  const roleRoutes: Record<string, string> = {
    ADMIN: "/admin",
    HR: "/hr",
    MANAGER: "/manager",
    EMPLOYEE: "/employee",
  };

  const targetRoute = roleRoutes[user.role];

  if (!targetRoute) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mb-4">
            <AlertCircle className="w-6 h-6 text-red-600" />
          </div>
          <h2 className="text-lg font-medium text-gray-900 text-center mb-2">
            Invalid Role Assignment
          </h2>
          <p className="text-gray-500 text-center">
            Your account doesn't have a valid role assigned. Please contact your
            system administrator.
          </p>
          <div className="mt-4 bg-gray-50 rounded-md p-3">
            <p className="text-xs text-gray-500">
              Current role:{" "}
              <span className="font-mono">{user.role || "undefined"}</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <Navigate to={targetRoute} />;
};

export default Dashboard;
