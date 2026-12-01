import { post, customerBaseURL } from "@/lib/fetch";
import { DefaultResT, FetchReturnT, UpsertMode } from "@/types";
import { CustomerMeasurements, Measurements } from "@/types/customer";

interface Upsert {
    measurements: Measurements
}

interface InitialStore {
    measurements: Measurements
}

export const measurementsApi = {
    upsert: async ({
        measurements,
    } : Upsert) : FetchReturnT<Measurements> => {
        const formData = new FormData();
        formData.append('measurements',JSON.stringify(measurements));
        return await post({
            body: formData,
            url: `${customerBaseURL}measurements/update`,
            method: "POST"
        })
    },
    initialStore: async({
        measurements
    } : InitialStore) : FetchReturnT<DefaultResT> => {
        const formData = new FormData();
        formData.append('measurements',JSON.stringify(measurements));
        return await post({
            body: formData,
            url: `${customerBaseURL}measurements/store`,
            method: "POST"
        });
    }
}