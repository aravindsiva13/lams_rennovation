// src/utils/axiosCacheManager.ts
import axios, { AxiosRequestConfig, AxiosResponse } from "axios";

interface CachedData {
  data: unknown;
  timestamp: number;
}

class AxiosCacheManager {
  private static instance: AxiosCacheManager;
  private responseCache = new Map<string, CachedData>();

  private constructor() {
    this.startAutoClear();
  }

  public static getInstance(): AxiosCacheManager {
    if (!AxiosCacheManager.instance) {
      AxiosCacheManager.instance = new AxiosCacheManager();
    }
    return AxiosCacheManager.instance;
  }

  private startAutoClear() {
    setInterval(() => {
      this.clearCache();
    }, 60000);

    this.setupInterceptors();
  }

  private clearCache() {
    this.responseCache.clear();
    console.log("Axios cache cleared completely");
  }

  private setupInterceptors() {
    axios.interceptors.request.use(
      (config: AxiosRequestConfig) => {
        if (
          ["post", "put", "delete"].includes(config.method?.toLowerCase() || "")
        ) {
          return config;
        }

        const cacheKey = config.url || "";
        const cachedResponse = this.responseCache.get(cacheKey);

        if (cachedResponse && Date.now() - cachedResponse.timestamp < 60000) {
          return { ...config, data: cachedResponse.data };
        }

        return config;
      },
      (error) => Promise.reject(error)
    );

    axios.interceptors.response.use(
      (response: AxiosResponse) => {
        if (response.config.method?.toLowerCase() !== "get") {
          return response;
        }

        const cacheKey = response.config.url || "";
        this.responseCache.set(cacheKey, {
          data: response.data,
          timestamp: Date.now(),
        });

        return response;
      },
      (error) => Promise.reject(error)
    );
  }

  public clearCacheManually(): void {
    this.clearCache();
  }
}

export const axiosCacheManager = AxiosCacheManager.getInstance();
