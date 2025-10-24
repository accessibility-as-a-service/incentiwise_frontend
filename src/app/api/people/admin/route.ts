import { BeEndPoints as EndPoints } from '@common/enum';
import axiosInstance from '@api/axios';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;
        2;
        const id = searchParams.get('id');
        const transaction = searchParams.get('transaction');
        if (id) searchParams.delete('id');
        if (transaction) searchParams.delete('transaction');

        let EndPoint = id ? EndPoints.PEOPLE_ADMIN + `/${id}/` : EndPoints.PEOPLE_ADMIN + '/';

        if (transaction) {
            EndPoint += 'transactions/';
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

export async function POST(request: Request) {
    try {
        const formData = await request.json();
        const Endpoint = EndPoints.PEOPLE_ADMIN + '/';

        const response = await axiosInstance.post(Endpoint, formData, {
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

export async function PUT(request: Request) {
    try {
        const formData = await request.json();
        const endpoint = EndPoints.PEOPLE_ADMIN + '/' + formData.id + '/';

        const response = await axiosInstance.put(endpoint, formData, {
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
