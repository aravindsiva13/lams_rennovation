export const clearNetworkLog = () => {
  try {
    // Clear performance entries
    if (window.performance && window.performance.clearResourceTimings) {
      window.performance.clearResourceTimings();
    }

    // Aggressive cache clearing
    if (window.caches) {
      caches.keys().then((names) => {
        names.forEach((name) => caches.delete(name));
      });
    }

    // Selective local storage clear
    const criticalKeys = ["authToken", "userProfile"];
    Object.keys(localStorage).forEach((key) => {
      if (!criticalKeys.includes(key)) {
        localStorage.removeItem(key);
      }
    });

    // Clear session storage
    sessionStorage.clear();

    // Force garbage collection if possible
    if ((window as any).gc) {
      (window as any).gc();
    }

    console.log("Network resources cleared");
  } catch (error) {
    console.error("Network clearing failed:", error);
  }
};

// In src/main.tsx
