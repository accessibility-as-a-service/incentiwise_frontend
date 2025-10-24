import axiosInstance from '@api/axios';
import { EndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        const formData = await request.json();

        const beUrl = `${EndPoints.PEOPLE_TEAMS}/${id}/deactivate-team-member/`;
        const response = await axiosInstance.post(beUrl, formData, {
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
