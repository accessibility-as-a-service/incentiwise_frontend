import axiosInstance from '@api/axios';
import { BeEndPoints as EndPoints } from '@common/enum';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function POST(request: Request) {
    try {
        const formData = await request.json();
        const response = await axiosInstance.post(
            `${EndPoints.PEOPLE_TEAMS}${EndPoints.ROOT}`,
            formData,
            {
                headers: {
                    'Content-Type': request.headers.get('content-type'),
                    ...requestHeader(request),
                },
            },
        );

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;
        const id = searchParams.get('id');
        const transaction = searchParams.get('transaction');
        if (id) searchParams.delete('id');
        if (transaction) searchParams.delete('transaction');

        const EndPoint = id ? `${EndPoints.PEOPLE_TEAMS}/${id}/` : `${EndPoints.PEOPLE_TEAMS}/`;

        const response = await axiosInstance.get(EndPoint, {
            headers: requestHeader(request),
            params: searchParams,
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function PATCH(request: Request) {
    try {
        const formData = await request.json();
        const response = await axiosInstance.patch(
            `${EndPoints.PEOPLE_TEAMS}/${formData.id}`,
            formData,
            {
                headers: {
                    'Content-Type': request.headers.get('content-type'),
                    ...requestHeader(request),
                },
            },
        );

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function DELETE(request: Request) {
    try {
        const response = await axiosInstance.delete(`${EndPoints.PEOPLE_TEAMS}/`, {
            headers: requestHeader(request),
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
