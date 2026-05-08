import {ApiError, ApiErrorResponse} from "@/types/api";

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface RequestOptions extends RequestInit {
    params?: Record<string, string | number | boolean>;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

async function request<T>(
    endpoint: string,
    method: HttpMethod = 'GET',
    options: RequestOptions = {}
): Promise<T> {
    const {params, headers, ...rest} = options;

    let url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

    if (params) {
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            searchParams.append(key, String(value));
        });
        url += (url.includes('?') ? '&' : '?') + searchParams.toString();
    }

    const defaultHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
    };

    try {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 10000)

        const response = await fetch(url, {
            method,
            signal: controller.signal,
            headers: {...defaultHeaders, ...headers},
            ...rest,
        });

        clearTimeout(timeout)

        if (!response.ok) {
            let errorData: ApiErrorResponse;
            try {
                errorData = await response.json();
            } catch (e) {
                console.error('Failed to parse error response:', e);
                errorData = {message: response.statusText || 'Unknown error occurred'};
            }
            throw new ApiError(errorData.message, response.status, errorData);
        }

        if (response.status === 204) {
            return {} as T;
        }

        const data = await response.json();

        // Normalize response: if it's supposed to be an array but comes back as null/undefined
        // Note: This is a general helper; specific normalization happens in API functions
        return data as T;
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        // Handle network errors (e.g., fetch failed due to offline or DNS)
        throw {
            type: 'NETWORK_ERROR',
            message: error instanceof Error ? error.message : 'Network error occurred',
        }
    }
}

export const api = {
    get: <T>(endpoint: string, options?: RequestOptions) =>
        request<T>(endpoint, 'GET', options),
    post: <T>(endpoint: string, body?: never, options?: RequestOptions) =>
        request<T>(endpoint, 'POST', {...options, body: body ? JSON.stringify(body) : undefined}),
    put: <T>(endpoint: string, body?: never, options?: RequestOptions) =>
        request<T>(endpoint, 'PUT', {...options, body: body ? JSON.stringify(body) : undefined}),
    patch: <T>(endpoint: string, body?: never, options?: RequestOptions) =>
        request<T>(endpoint, 'PATCH', {...options, body: body ? JSON.stringify(body) : undefined}),
    delete: <T>(endpoint: string, options?: RequestOptions) =>
        request<T>(endpoint, 'DELETE', options),
};
