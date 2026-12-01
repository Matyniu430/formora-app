import { HTTPSuccessfulStatusCodes } from "@/data/fetch";
import { FetchErrData, FetchReturnT } from "@/types";
import { getErrorMessage } from "@/utils/errors";
import { getCookie } from "@/utils/misc";

export const adminBaseURL = `http://127.0.0.1:8000/admin/`;
export const customerBaseURL = `http://127.0.0.1:8000/customer/`;

export async function post<T>({
    url,
    body,
    method
}: {
    url: string;
    body?: any;
    method: "POST" | "PUT";
}): FetchReturnT<T> {
    const XSRF_TOKEN = getCookie("XSRF-TOKEN");
    return await fetch(url, {
        method: method,
        body: body,
        headers: {
            "X-XSRF-Token": XSRF_TOKEN,
        }
    })
        .then(async res => {
            if (HTTPSuccessfulStatusCodes.includes(res.status)) {
                const data: T = await res.json();
                return data;
            }
            else {
                const data: FetchErrData = await res.json();
                return data.err;
            }
        })
        .catch(err => {
            return getErrorMessage(err);
        });
}

export const remove = async ({
    url,
}: {
    url: string
}) => {
    const XSRF_TOKEN = getCookie("XSRF-TOKEN");
    return await fetch(url, {
        method: "DELETE",
        headers: {
            "X-XSRF-Token": XSRF_TOKEN,
        }
    })
        .then(async res => {
            if (HTTPSuccessfulStatusCodes.includes(res.status)) {
                return true;
            }
        })
        .catch(err => {
            return getErrorMessage(err);
        })
}


