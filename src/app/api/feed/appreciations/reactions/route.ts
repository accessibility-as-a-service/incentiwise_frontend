import { NextRequest } from 'next/server';
import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function GET(request: NextRequest) {
    try {
        const url = new URL(request.url);
        const id = url.searchParams.get('id');
        const page = url.searchParams.get('page');

        const response = await axiosInstance.get(
            BeEndPoints.FEED_APPRECIATIONS_REACTION_USERS + '/' + id + '/reactions/',
            {
                headers: requestHeader(request),
                params: {
                    page,
                },
            },
        );

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
