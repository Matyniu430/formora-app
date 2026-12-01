import { adminBaseURL, post } from "@/lib/fetch"
import { FetchReturnT } from "@/types"
import { AdminUpdatedTraining, AdminDayTrainingExercise } from "@/types/admin/training"

export type AdminUpsertTrainingType = {
    dayIndex: number,
    name: string
}

export type UpsertAdminTraining = {
    daysIndexes: number[],
    exercises: AdminDayTrainingExercise[],
    customerId: number,
    trainingGoal?: string,
    trainingTypes: AdminUpsertTrainingType[]
}

type Upsert = UpsertAdminTraining & {
    mode: "create" | "edit"
}

export const trainingsAPI = {
    upsert: async ({
        daysIndexes,
        exercises,
        customerId,
        trainingTypes,
        trainingGoal,
        mode
    }: Upsert) : FetchReturnT<AdminUpdatedTraining> => {
        const formData = new FormData();
        formData.append('customerId',`${customerId}`);
        formData.append('trainingTypes',JSON.stringify(trainingTypes));
        formData.append('exercises',JSON.stringify(exercises));
        formData.append('daysIndexes',JSON.stringify(daysIndexes));
        if (trainingGoal) {
            formData.append('trainingGoal',trainingGoal);
        }
        return await post({
            body: formData,
            url: `${adminBaseURL}trainings/${mode === "create" ? "store" : "update"}`,
            method: "POST"
        });
    }
}