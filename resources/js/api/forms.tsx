
import { post, customerBaseURL } from "@/lib/fetch";
import { DefaultResT, FetchReturnT } from "@/types"

interface CustomerQuestionnaireUpsert {
    likedFoods: string,
    dislikedFoods: string,
    dailyRoutine: string,
    bodyWeight: string,
    cookingLevel: string,
    preferredMealCount: string,
    intolerances?: string[],
    preferredDietType?: string[],
    preferredCuisines?: string[],
    dietGoal: string
}

export const formsApi = {
    upsertCustomerQuestionnaire: async ({
        likedFoods,
        dislikedFoods,
        dailyRoutine,
        bodyWeight,
        cookingLevel,
        preferredMealCount,
        intolerances,
        preferredDietType,
        preferredCuisines,
        dietGoal
    }: CustomerQuestionnaireUpsert): FetchReturnT<DefaultResT> => {
        const formData = new FormData();
        console.log(preferredDietType);
        Object.entries({
            likedFoods,
            dislikedFoods,
            dailyRoutine,
            bodyWeight,
            cookingLevel,
            preferredMealCount,
            intolerances,
            preferredDietType,
            preferredCuisines,
            dietGoal
        }).forEach(([key, value]) => {
            if (value && (typeof(value) === 'object' ? (value as string[]).length > 0 : true)) {
                formData.append(
                    key,
                    typeof value === 'object' ? JSON.stringify(value) : value.toString()
                );
            }
        });
        return await post<DefaultResT>({
            url: `${customerBaseURL}questionnaire/upsert`,
            method: "POST",
            body: formData
        });
    }
}