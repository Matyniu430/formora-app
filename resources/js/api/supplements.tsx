import { adminBaseURL, remove, post } from "@/lib/fetch";
import { FetchReturnT, UpsertMode } from "@/types";
import { AdminSupplement, BareAdminSupplement, RequiredAdminSupplement } from "@/types/admin/supplement";

interface UserUpsert {
    customerId: number,
    supplementIds: number[],
    mode: UpsertMode
}

interface AdminUpsert {
    supplement: RequiredAdminSupplement,
    mode: UpsertMode
}

export const supplementsAPI = {
    userUpsert: async ({
        customerId,
        supplementIds,
        mode
    }: UserUpsert): FetchReturnT<any> => {
        const formData = new FormData();
        formData.append('customerId', `${customerId}`);
        formData.append('supplementIds',JSON.stringify(supplementIds));

        return await post({
            body: formData,
            url: `${adminBaseURL}user-supplements/${mode === "create" ? 'store' : 'update'}`,
            method: "POST"
        });
    },
    adminUpsert: async ({ supplement, mode }: AdminUpsert): FetchReturnT<AdminSupplement> => {
        const formData = new FormData();
        for (const [key, value] of Object.entries(supplement)) {
            if (key === "imageFileSource") {
                if (typeof (value) !== "string") {
                    formData.append('supplement-preview-image-file', value);
                }
                else if (mode === "edit") {
                    formData.append('imageUrl', value);
                }
            }
            else formData.append(key, value);
        }
        return await post({
            body: formData,
            url: `${adminBaseURL}supplements/${mode === "create" ? 'store' : 'update'}`,
            method: "POST"
        });
    },
    delete: async (id: number): FetchReturnT => {
        return await remove({
            url: `${adminBaseURL}supplements/${id}`
        })
    },
    all: async (): FetchReturnT<BareAdminSupplement[]> => {
        return await post({
            url: `${adminBaseURL}supplements/all`,
            method: "POST",
        });
    }

}