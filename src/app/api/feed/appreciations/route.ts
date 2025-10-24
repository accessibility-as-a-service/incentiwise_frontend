import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function POST(request: Request) {
    try {
        const formData = await request.formData(); // ⬅️ Required for `multipart/form-data`

        const response = await axiosInstance.post(`${BeEndPoints.FEED_APPRECIATIONS}/`, formData, {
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
        const id = url.searchParams.get('id');
        if (id) searchParams.delete('id');
        const EndPoint = id
            ? `${BeEndPoints.FEED_APPRECIATIONS}/${id}/`
            : `${BeEndPoints.FEED_APPRECIATIONS}/`;

        const response = await axiosInstance.get(EndPoint, {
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
        const response = await axiosInstance.put(`${BeEndPoints.FEED_APPRECIATIONS}/`, formData, {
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
        const response = await axiosInstance.delete(`${BeEndPoints.FEED_APPRECIATIONS}/`, {
            headers: requestHeader(request),
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
