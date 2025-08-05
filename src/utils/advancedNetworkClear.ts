// src/utils/advancedNetworkClear.ts
export const clearNetworkLog = () => {
  try {
    // Basic performance clearing
    window.performance?.clearResourceTimings();
    window.performance?.clearMarks();
    window.performance?.clearMeasures();

    // IndexedDB cleanup with type-safe approach
    if (window.indexedDB) {
      const databases = indexedDB.databases();
      databases.then((dbs) => {
        dbs.forEach((db) => {
          if (db.name) {
            indexedDB.deleteDatabase(db.name);
          }
        });
      });
    }

    // Service worker cleanup
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((registration) => {
          registration.unregister();
        });
      });
    }
  } catch (error) {
    console.error("Network clearing failed:", error);
  }
};
