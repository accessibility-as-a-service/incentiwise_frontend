import axiosInstance from '@api/axios';
import { EndPoints } from '@common/enum';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function POST(request: Request) {
    try {
        const formData = await request.json();
        const response = await axiosInstance.post(`${EndPoints.ME}/`, formData, {
            headers: {
                ...requestHeader(request),
            },
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;

        const response = await axiosInstance.get(`${EndPoints.ME}/`, {
            headers: requestHeader(request),
            params: searchParams,
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function PUT(request: Request) {
    try {
        const formData = await request.formData();
        const response = await axiosInstance.put(`${EndPoints.ME}/`, formData, {
            headers: {
                'Content-Type': request.headers.get('content-type'),
                ...requestHeader(request),
            },
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function DELETE(request: Request) {
    try {
        const response = await axiosInstance.delete(`${EndPoints.ME}/`, {
            headers: requestHeader(request),
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function PATCH(request: Request) {
    try {
        const formData = await request.formData();
        const response = await axiosInstance.patch(`${EndPoints.ME}/`, formData, {
            headers: {
                'Content-Type': request.headers.get('content-type'),
                ...requestHeader(request),
            },
        });

        const responseData = response?.data;
        return new Response(JSON.stringify(responseData), {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}
