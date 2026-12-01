import { adminBaseURL, post } from "@/lib/fetch";
import { FetchReturnT } from "@/types";
import { AddPeriodizationTrainingModalTraining, AdminUpdatedPeriodization } from "@/types/admin/periodization";
import { RequestTrainings } from "@/types/admin/training";

type Upsert = {
    customerId: number,
    periodizationStartDate: string,
    clientTrainings: AddPeriodizationTrainingModalTraining[],
    periodizationEndDate: string,
    hasMuscleImbalance: string,
    periodizationType: string,
    trainings: RequestTrainings[],
    mesocycles: {
        index: number,
        name: string
    }[],
    microcyles: {
        mesocycleIndex: number,
        amount: number,
    }[],
    mode: "create" | "edit"
}

export const periodizationsAPI = {
    upsert: async ({
        customerId,
        periodizationEndDate,
        periodizationStartDate,
        hasMuscleImbalance,
        trainings,
        mesocycles,
        clientTrainings,
        microcyles,
        periodizationType,
        mode
    }: Upsert) : FetchReturnT<AdminUpdatedPeriodization> => {
        const formData = new FormData();
        formData.append('customerId',`${customerId}`);
        formData.append('periodizationStartDate',periodizationStartDate);
        formData.append('periodizationEndDate',periodizationEndDate);
        formData.append('periodizationType',periodizationType);
        formData.append('trainings',JSON.stringify(trainings));
        formData.append('hasMuscleImbalance',hasMuscleImbalance)
        formData.append('mesocycles',JSON.stringify(mesocycles));
        formData.append('microcycles',JSON.stringify(microcyles));
        formData.append('clientTrainings',JSON.stringify(clientTrainings))
        return await post({
            body: formData,
            url: `${adminBaseURL}periodizations/${mode === "create" ? "store" : "update"}`,
            method: "POST"
        });
    }
}