// src/utils/axiosInterceptor.ts
import axios from "axios";

const setupAxiosCacheInterceptor = () => {
  const responseCache = new Map();

  // Clear cache every 1 minute (60000 milliseconds)
  setInterval(() => {
    responseCache.clear();
    console.log("Axios cache cleared");
  }, 60000);

  axios.interceptors.request.use(
    async (config) => {
      if (
        ["post", "put", "delete"].includes(config.method?.toLowerCase() || "")
      ) {
        return config;
      }

      const cacheKey = config.url;

      if (responseCache.has(cacheKey)) {
        const { data, timestamp } = responseCache.get(cacheKey);

        if (Date.now() - timestamp < 60000) {
          return { ...config, data, cached: true };
        }
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  axios.interceptors.response.use(
    (response) => {
      if (
        response.config.cached ||
        response.config.method?.toLowerCase() !== "get"
      ) {
        return response;
      }

      responseCache.set(response.config.url, {
        data: response.data,
        timestamp: Date.now(),
      });

      return response;
    },
    (error) => Promise.reject(error)
  );
};

export default setupAxiosCacheInterceptor;
