import { NextRequest } from 'next/server';
import axiosInstance from '@api/axios';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';
import { BeEndPoints, EndPoints } from '@common/enum';

export async function POST(request: NextRequest) {
    try {
        const formData = await request.json();
        const response = await axiosInstance.post(`${EndPoints.LOGIN}/`, formData, {
            headers: {
                ...requestHeader(request),
            },
        });
        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function GET() {
    try {
        const response = await axiosInstance.get(BeEndPoints.LOGIN_BANNER);
        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
