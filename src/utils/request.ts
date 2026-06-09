import axios, { type AxiosRequestConfig } from "axios";

export interface ApiResponse<T = unknown> {
    code: number;
    message: string;
    data: T;
}

export class ApiError extends Error {
    code: number;
    data: unknown;

    constructor(code: number, message: string, data?: unknown) {
        super(message);
        this.name = "ApiError";
        this.code = code;
        this.data = data;
    }
}

const instance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api",
    timeout: 10_000,
});

instance.interceptors.response.use(
    (response) => {
        const body = response.data as ApiResponse;

        if (body.code === undefined) return response;

        if (body.code === 200) {
            response.data = body.data;
            return response;
        }

        return Promise.reject(new ApiError(body.code, body.message, body.data));
    },
    (error) => {
        if (!error.response) {
            if (error.code === "ECONNABORTED") {
                return Promise.reject(new ApiError(-1, "请求超时，请稍后重试"));
            }
            return Promise.reject(new ApiError(-1, "网络异常，请检查网络连接"));
        }

        const status = error.response.status;
        const body = error.response.data as ApiResponse | undefined;
        if (body?.code !== undefined) {
            return Promise.reject(
                new ApiError(body.code, body.message, body.data),
            );
        }

        const httpMessages: Record<number, string> = {
            403: "没有权限访问",
            404: "请求的资源不存在",
            500: "服务器内部错误",
            502: "网关错误",
            503: "服务暂不可用",
        };
        return Promise.reject(
            new ApiError(
                status,
                httpMessages[status] ?? `请求失败 (${status})`,
            ),
        );
    },
);

type RequestParams = Record<string, unknown>;

async function request<T>(config: AxiosRequestConfig): Promise<T> {
    const response = await instance.request<T>(config);
    return response.data;
}

export async function get<T = unknown>(
    url: string,
    params?: RequestParams,
    config?: AxiosRequestConfig,
): Promise<T> {
    return request<T>({ method: "GET", url, params, ...config });
}

export async function post<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
): Promise<T> {
    return request<T>({ method: "POST", url, data, ...config });
}

export default instance;
