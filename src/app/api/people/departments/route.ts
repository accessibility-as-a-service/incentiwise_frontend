import axiosInstance from '@api/axios';
import { BeEndPoints as EndPoints } from '@common/enum';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function POST(request: Request) {
    try {
        const formData = await request.json();
        const response = await axiosInstance.post(
            `${EndPoints.PEOPLE_DEPARTMENTS}${EndPoints.ROOT}`,
            formData,
            {
                headers: {
                    'Content-Type': request.headers.get('content-type'),
                    ...requestHeader(request),
                },
            },
        );

        const responseData = response?.data;
        return new Response(JSON.stringify(responseData), {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function PATCH(request: Request) {
    try {
        const formData = await request.json();
        const response = await axiosInstance.patch(
            `${EndPoints.PEOPLE_DEPARTMENTS}${EndPoints.ROOT}${formData.id}${EndPoints.ROOT}`,
            formData,
            {
                headers: {
                    'Content-Type': request.headers.get('content-type'),
                    ...requestHeader(request),
                },
            },
        );

        const responseData = response?.data;
        return new Response(JSON.stringify(responseData), {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}

// export async function GET(request: Request) {
//     try {
//         const response = await axiosInstance.get(EndPoints.PEOPLE_DEPARTMENTS + '/', {
//             headers: requestHeader(request),
//         });
//
//         const responseData = response?.data;
//         return new Response(JSON.stringify(responseData), {
//             status: 200,
//         });
//     } catch (error) {
//         return handleAxiosError(error);
//     }
// }

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;
        const id = searchParams.get('id');
        const transaction = searchParams.get('transaction');
        if (id) searchParams.delete('id');
        if (transaction) searchParams.delete('transaction');

        let EndPoint = id
            ? `${EndPoints.PEOPLE_DEPARTMENTS}/${id}/`
            : `${EndPoints.PEOPLE_DEPARTMENTS}/`;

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

export async function PUT(request: Request) {
    try {
        const formData = await request.formData();
        const response = await axiosInstance.put(`${EndPoints.PEOPLE_DEPARTMENTS}/`, formData, {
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
        const response = await axiosInstance.delete(`${EndPoints.PEOPLE_DEPARTMENTS}/`, {
            headers: requestHeader(request),
        });

        const responseData = response?.data;
        return new Response(JSON.stringify(responseData), {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}
