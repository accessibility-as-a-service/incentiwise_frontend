import axiosInstance from '@api/axios';
import { BeEndPoints as EndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;

        const search = searchParams.get('search');
        const ordering = searchParams.get('ordering');
        const page = searchParams.get('page');

        const beUrl = `${EndPoints.BADGES}/${id}/transactions/`;
        const response = await axiosInstance.get(beUrl, {
            headers: {
                ...requestHeader(request),
            },
            params: {
                search,
                page,
                ordering,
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
