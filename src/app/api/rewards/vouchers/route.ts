import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;

        const categoryFilter = searchParams.get('categoryFilter');
        const id = searchParams.get('id');
        const search = searchParams.get('search');
        const categories = searchParams.get('categories');
        const currency_code = searchParams.get('currency_code');
        const min_price = searchParams.get('min_price');
        const page = searchParams.get('page');
        const max_price = searchParams.get('max_price');
        const country = searchParams.get('country');
        const value_type = searchParams.get('value_type');
        const delivery_type = searchParams.get('delivery_type');
        const ordering = searchParams.get('ordering');

        const params = {
            ordering: ordering?.length === 0 ? null : (ordering ?? null),
            categories: categories?.length === 0 ? null : (categories ?? null),
            search: search?.length === 0 ? null : (search ?? null),
            currency_code: currency_code?.length === 0 ? null : (currency_code ?? null),
            min_price: min_price?.length === 0 ? null : (min_price ?? null),
            page: page,
            country: country?.length === 0 ? null : (country ?? null),
            max_price: max_price?.length === 0 ? null : (max_price ?? null),
            value_type: value_type?.length === 0 ? null : (value_type ?? null),
            delivery_type: delivery_type?.length === 0 ? null : (delivery_type ?? null),
        };

        let beUrl;
        if (categoryFilter) {
            beUrl = `/rewards/voucher-categories/`;
        } else {
            beUrl = id
                ? `${BeEndPoints.REWARDS_VOUCHERS}/${id}/`
                : BeEndPoints.REWARDS_VOUCHERS + '/';
        }

        const response = await axiosInstance.get(beUrl, {
            headers: {
                ...requestHeader(request),
            },
            params: params,
            // {
            // ordering,
            // categories,
            // search,
            // currency_code,
            // min_price,
            // page,
            // country,
            // max_price,
            // value_type,
            // delivery_type,
            // },
        });

        const responseData = response?.data;
        return Response.json(responseData, {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}
