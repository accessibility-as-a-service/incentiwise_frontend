import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: `${process.env.PROTOCOL}://${process.env.DOMAIN}${process.env.BASE_PATH}`,
    maxBodyLength: Infinity,
    withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
    const [abc, path] = config.headers.get('Referer')?.toString().split('//') ?? [];

    const newCom = path?.split('.')?.[0];

    let backendUrl = '';
    if (newCom && !newCom?.includes('localhost')) {
        backendUrl = `${process.env.PROTOCOL}://api.${newCom}.${process.env.DOMAIN}${process.env.BASE_PATH}`;
    } else {
        backendUrl = `${process.env.PROTOCOL}://${process.env.DOMAIN}${process.env.BASE_PATH}`;
    }
    config.baseURL = backendUrl;
    return config;
});

export default axiosInstance;

// PROTOCOL=http
// DOMAIN=127.0.0.1:8000
// BASE_PATH=/api
