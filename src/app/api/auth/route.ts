import axiosInstance from '@api/axios';
import axios from 'axios';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const response = await axiosInstance.post('/jwt/sso-login/', body);
        const responseData = response?.data;
        return Response.json(responseData, {
            status: 200,
        });
    } catch (error) {
        if (axios.isAxiosError(error)) {
            return Response.json(error.response?.data || {}, {
                status: error.response?.status || 500,
            });
        } else {
            return Response.json(error, {
                status: 500,
            });
        }
    }
}
