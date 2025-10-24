import axiosInstance from '@api/axios';
import { BeEndPoints, EndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function POST(request: Request) {
    try {
        const formData = await request.formData();

        const response = await axiosInstance.post(
            `${BeEndPoints.BADGES}${EndPoints.ROOT}`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...requestHeader(request),
                },
            },
        );

        const responseData = response?.data;
        return Response.json(responseData, {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function PATCH(request: Request) {
    try {
        const formData = await request.formData();
        const url = new URL(request.url);
        const id = url.searchParams.get('id');
        const response = await axiosInstance.patch(
            `${BeEndPoints.BADGES}${EndPoints.ROOT}${id}${EndPoints.ROOT}`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...requestHeader(request),
                },
            },
        );

        const responseData = response?.data;
        return Response.json(responseData, {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;

        const badge = searchParams.get('badge');
        const search = searchParams.get('search');
        const badge_type = searchParams.get('badge_type');
        const ordering = searchParams.get('ordering');
        const dept_id = searchParams.get('dept_id');
        const page = searchParams.get('page');

        const beUrl = badge ? `${BeEndPoints.BADGES}/${badge}/` : `${BeEndPoints.BADGES}/`;

        const response = await axiosInstance.get(beUrl, {
            headers: {
                ...requestHeader(request),
            },
            params: {
                search,
                badge_type,
                ordering,
                dept_id,
                page,
            },
        });

        const responseData = response?.data;
        return Response.json(responseData, {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function DELETE(request: Request) {
    try {
        // const formData = request.json();
        const url = new URL(request.url);
        const id = url.searchParams.get('id');
        const response = await axiosInstance.delete(`${BeEndPoints.BADGES}/${id}/`, {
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
