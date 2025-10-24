import { BeEndPoints, EndPoints } from '@common/enum';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';
import axiosInstance from '@api/axios';
import { NextRequest } from 'next/server';

export async function GET() {
    try {
        const response = await axiosInstance.get(BeEndPoints.LOGIN_BANNER);
        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const response = await axiosInstance.post(BeEndPoints.LOGIN_BANNER, formData, {
            headers: {
                ...requestHeader(request),
                'Content-Type': 'multipart/form-data',
            },
        });
        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
