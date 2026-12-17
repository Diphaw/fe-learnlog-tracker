import type {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from "axios";
import axios from "axios";
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  saveAuthTokens,
  type AuthTokenPayload,
} from "@/utils/token";
import type { ApiResult } from "./types";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const AUTH_ENDPOINTS = ["/api/v1/auth/login", "/api/v1/auth/register", "/api/v1/auth/refresh"];

export class Http {
  private api: AxiosInstance;
  private baseURL: string;
  private refreshPromise: Promise<string> | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL ?? "";

    this.api = axios.create({
      baseURL: this.baseURL,
      headers: {
        "Content-Type": "application/json",
      },
    });

    this.setupInterceptors();
  }

  private async refreshAccessToken(): Promise<string> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      throw new Error("Missing refresh token");
    }

    this.refreshPromise = axios
      .post<ApiResult<AuthTokenPayload>>(
        `${this.baseURL}/api/v1/auth/refresh`,
        { refreshToken },
        { headers: { "Content-Type": "application/json" } }
      )
      .then((res) => {
        const tokens = res.data.data;
        saveAuthTokens(tokens);
        return tokens.access_token;
      })
      .finally(() => {
        this.refreshPromise = null;
      });

    return this.refreshPromise;
  }

  private redirectToLogin() {
    clearAuthTokens();
    if (typeof window !== "undefined") {
      const path = window.location.pathname;
      if (path !== "/login" && path !== "/register") {
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- Axios interceptor runs outside React router context
        window.location.href = "/login";
      }
    }
  }

  private setupInterceptors() {
    /**
     * ===== REQUEST INTERCEPTOR =====
     */
    this.api.interceptors.request.use((config) => {
      const accessToken = getAccessToken();

      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }

      return config;
    });

    /**
     * ===== RESPONSE INTERCEPTOR =====
     */
    this.api.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalConfig = error.config as RetryableRequestConfig | undefined;
        const requestUrl = originalConfig?.url ?? "";
        const isAuthEndpoint = AUTH_ENDPOINTS.some((path) =>
          requestUrl.includes(path)
        );

        if (
          error.response?.status === 401 &&
          originalConfig &&
          !originalConfig._retry &&
          !isAuthEndpoint
        ) {
          if (getRefreshToken()) {
            originalConfig._retry = true;
            try {
              const nextAccessToken = await this.refreshAccessToken();
              originalConfig.headers.Authorization = `Bearer ${nextAccessToken}`;
              return this.api.request(originalConfig);
            } catch {
              this.redirectToLogin();
              return Promise.reject(error.response?.data || error);
            }
          }

          this.redirectToLogin();
        }

        return Promise.reject(error.response?.data || error);
      }
    );
  }

  /**
   * ===================== HTTP METHODS =====================
   */
  public async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.api.get<T>(url, config);
    return response.data;
  }

  public async post<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.api.post<T>(url, data, config);
    return response.data;
  }

  public async put<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.api.put<T>(url, data, config);
    return response.data;
  }

  public async patch<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.api.patch<T>(url, data, config);
    return response.data;
  }

  public async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.api.delete<T>(url, config);
    return response.data;
  }
}
