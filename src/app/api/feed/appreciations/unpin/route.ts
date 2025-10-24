import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function POST(request: Request) {
    try {
        const formData = await request.json();
        const id = formData['id'];
        const url = `${BeEndPoints.FEED_APPRECIATIONS}/${id}${BeEndPoints.UNPIN}/`;
        const response = await axiosInstance.post(url, null, {
            headers: {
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
