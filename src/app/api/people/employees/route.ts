import axiosInstance from '@api/axios';
import { BeEndPoints as EndPoints } from '@common/enum';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function POST(request: Request) {
    try {
        const formData = await request.json();
        const response = await axiosInstance.post(`${EndPoints.PEOPLE_EMPLOYEES}/`, formData, {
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

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;
        const id = searchParams.get('id');
        const transaction = searchParams.get('transaction');
        if (id) searchParams.delete('id');
        if (transaction) searchParams.delete('transaction');

        let EndPoint = id
            ? `${EndPoints.PEOPLE_EMPLOYEES}/${id}/`
            : `${EndPoints.PEOPLE_EMPLOYEES}/`;

        if (transaction) {
            EndPoint = `${EndPoints.USER_TRANSACTION}/${id}/transactions/`;
        }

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
        const response = await axiosInstance.put(`${EndPoints.PEOPLE_EMPLOYEES}/`, formData, {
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

export async function PATCH(request: Request) {
    try {
        const formData = await request.json();
        // const profileImage = formData.get('profile_image'); // This is a Blob (or File)
        const id = formData.id;
        const url = `${EndPoints.PEOPLE_EMPLOYEES}/${id}`;
        const response = await axiosInstance.patch(url, formData, {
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

export async function DELETE(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;
        const id = searchParams.get('id');

        const response = await axiosInstance.delete(`${EndPoints.PEOPLE_EMPLOYEES}/${id}/`, {
            headers: requestHeader(request),
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
