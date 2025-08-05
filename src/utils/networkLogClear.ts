// src/utils/networkLogClear.ts
export const clearNetworkLog = () => {
  if (window.performance && window.performance.clearResourceTimings) {
    window.performance.clearResourceTimings();
    console.log("Network performance entries cleared");
  }
};
