/**
 * @file useApiRequest.ts
 * @description This file contains a custom React hook, `useApiRequest`, for
 * handling API requests. The hook abstracts the logic for making HTTP requests
 * and managing loading, error, and response states, providing an easy-to-use
 * interface for components that need to interact with APIs.
 *
 * @returns An object containing the response data, error message, and loading state.
 */
'use client';

import { useEffect, useState } from 'react';
import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';

export interface UseAxiosOptions {
    axiosInstance?: AxiosInstance;
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'; // Specify the allowed HTTP methods
    url: string;
    requestConfig?: AxiosRequestConfig;
    fetch?: boolean;
    update?: boolean;
}

const defaultAxiosInstance = axios.create({
    baseURL: '/api',
    withCredentials: true,
});

export const resetToken = async () => {
    // const router = useRouter();
    const refresh_token = Cookies.get('refresh_token');
    try {
        // const url = `${window.location.origin}/api/auth/refresh/`;
        const url = '/api/auth/refresh/';
        const response = await axios.post(
            url,
            { refresh: refresh_token },
            {
                headers: {
                    'Content-Type': 'application/json',
                },

                withCredentials: true,
            },
        );

        if (response.status === 200) {
            Cookies.set('access_token', response.data.access);
            return response.data.access;
        }
    } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
            Cookies.remove('refresh_token');
            Cookies.remove('access_token');
            if (typeof window !== 'undefined') {
                window.location.reload();
            }
        }
    }
};

export const makeApiRequest = async <T>({
    axiosInstance = defaultAxiosInstance,
    method,
    url,
    requestConfig,
}: UseAxiosOptions): Promise<[T | undefined, AxiosError | undefined]> => {
    let response: T | undefined;
    let error: AxiosError | undefined;
    const config = {
        method,
        url,
        headers: {
            Authorization: `Bearer ${Cookies.get('access_token')}`,
            Referer: window.location.href,
        },
        ...requestConfig,
    };

    try {
        const res = await axiosInstance.request(config);
        response = res.data;
    } catch (err) {
        if (
            axios.isAxiosError(err) &&
            (err.response?.statusText === 'Unauthorized' || err.response?.status === 401)
        ) {
            try {
                const accessToken = await resetToken();
                const newRequestConfig: AxiosRequestConfig = {
                    ...config,
                    headers: {
                        Authorization: `Bearer ${Cookies.get('access_token')}`,
                    },
                };
                const res = await axiosInstance.request(newRequestConfig);
                response = res.data;
            } catch (e) {
                error = e as AxiosError;
            }
        } else {
            error = err as AxiosError;
        }
    }
    return [response, error];
};

export default function useApi<T>({
    method = 'GET',
    url,
    requestConfig,
    fetch = true,
    update,
}: UseAxiosOptions) {
    const [response, setResponse] = useState<T>(); // Adjust the type of response
    const [error, setError] = useState<AxiosError>();
    const [loading, setLoading] = useState<boolean>(true);
    const [reFresh, setReFresh] = useState(true);
    const [updatingLoading, setUpdating] = useState(false);

    const reload = () => {
        setReFresh(!reFresh);
    };

    const fetchData = async () => {
        // setLoading(true);

        const [data, err] = await makeApiRequest<T>({
            method,
            url,
            requestConfig,
        });

        setError(err);
        setResponse(data);

        setLoading(false);
    };

    useEffect(() => {
        if (fetch) {
            setLoading(true);
            makeApiRequest<T>({
                method,
                url,
                requestConfig,
            }).then(([data, err]) => {
                setResponse(data);
                setError(err);
                setLoading(false);
            });
        } else {
            setLoading(false);
        }
    }, [reFresh]);

    useEffect(() => {
        if (updatingLoading) return;
        let interval: NodeJS.Timeout;
        if (update) {
            interval = setInterval(fetchData, 4500);
        }

        return () => {
            if (interval) {
                clearInterval(interval);
            }
        };
        //eslint-disable-next-line
    }, [update, updatingLoading]);

    return [response, loading, error, setResponse, reload] as const;
}
