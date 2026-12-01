import { adminBaseURL, customerBaseURL, post } from "@/lib/fetch";
import { RecipeT } from "@/types";
import { FetchReturnT } from "@/types";
import { AdminUpdatedDiet } from "@/types/admin/diet";
import { OwnDietDayDish } from "@/types/customer";

export type AdminUpsertMeal = {
    name: string,
    spoonacularId: number,
    imageUrl: string,
    calories: number,
    carbohydrates: string,
    protein: string,
    fat: string,
    recipe: RecipeT
    preparationTime: number,
    index: number,
    dayIndex: number,
}

export type AdminUpsertDietDay = {
    mealCount: number,
    calories: number,
    index: number
}

type AddOwnDishResT = {
    dishes: OwnDietDayDish[]
}

interface Upsert {
    customerId: number,
    meals: AdminUpsertMeal[],
    dietType: string,
    dietGoal: string,
    dietDays: AdminUpsertDietDay[],
    dietHydration: string,
    dietProteinIntake: string,
    mode: 'create' | 'edit'
}

export const dietsAPI = {
    upsert: async ({
        meals,
        dietDays,
        mode,
        dietGoal,
        dietType,
        dietHydration,
        dietProteinIntake,
        customerId
    }: Upsert): FetchReturnT<AdminUpdatedDiet> => {
        const formData = new FormData();
        formData.append('meals', JSON.stringify(meals));
        formData.append('dietDays', JSON.stringify(dietDays));
        formData.append('customerId', `${customerId}`);
        formData.append('dietGoal', dietGoal);
        formData.append('dietType', dietType);
        formData.append('dietHydration', dietHydration);
        formData.append('dietProteinIntake',dietProteinIntake);
        return await post({
            body: formData,
            url: `${adminBaseURL}diets/${mode === "create" ? "store" : "update"}`,
            method: "POST"
        });
    },
    addOwnDish: async ({
        calories,
        protein,
        carbohydrates,
        fat
    } : OwnDietDayDish) : FetchReturnT<AddOwnDishResT> => {
        const formData = new FormData();
        formData.append('calories', typeof(calories) === "string" ? calories : calories.toString());
        formData.append('carbohydrates',carbohydrates.toString());
        formData.append('protein', protein.toString());
        formData.append('fat', fat.toString());
        return await post<AddOwnDishResT>({
            url: `${customerBaseURL}diet/own-diet-day-dish/store`,
            body: formData,
            method: "POST"
        });
    }
}