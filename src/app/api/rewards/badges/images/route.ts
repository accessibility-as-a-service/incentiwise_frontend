import axiosInstance from '@api/axios';
import { EndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;

        const badge = searchParams.get('badge');

        const beUrl = badge
            ? `${EndPoints.BADGES_IMAGES}/${badge}/`
            : `${EndPoints.BADGES_IMAGES}/`;

        const response = await axiosInstance.get(beUrl, {
            headers: {
                ...requestHeader(request),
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
