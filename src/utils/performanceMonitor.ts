// src/utils/performanceMonitor.ts
export const setupPerformanceMonitor = () => {
  const clearPerformanceLogs = () => {
    console.log("Clearing performance logs...");

    // Clear browser performance entries
    if (window.performance && window.performance.clearResourceTimings) {
      window.performance.clearResourceTimings();
    }

    // Force garbage collection (if supported)
    if ((window as any).gc) {
      (window as any).gc();
    }
  };

  // Clear logs every minute
  setInterval(clearPerformanceLogs, 60000);
};
