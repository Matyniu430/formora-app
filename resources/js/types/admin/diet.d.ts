import { SearchBarModalItemT } from "@/components/ui/search-modal";

export type AdminMealChangeRequest = {
    id: number,
    name: string,
    dayIndex: number,
    index: number,
    reason: string
}

export type AdminDiet = {
    dayDishesAmountIndexes: DayIndex[],
    searchBarAddedDishes: SearchBarAdminDish[],
    goal: string,
    type: string,
    hydration: string,
    mealChangeRequests: AdminMealChangeRequest[],
    proteinIntake: string,
    indexedSearchBarAddedDishes: IndexedSearchBarAdminDish[]
}

export type AdminUpdatedDiet = {
    customerId: number,
    diet: AdminDiet
}

export type FetchedSearchBarBareAdminDish = (SearchBarModalItemT & {
    preparationTime: number,
    imageUrl: string,
    calories: number,
    carbohydrates: string,
    recipe: RecipeT,
    fat: string,
    protein: string,
    isFullyFetched: true
});

export interface AdminDayDietDishModalToggleIndex {
    dayIndex: number,
    index: number
}

export interface IndexedSearchBarAdminDish {
    dish: FetchedSearchBarBareAdminDish,
    index: number,
    dayIndex: number
}

export interface SearchBarAdminDish {
    dish: FetchedSearchBarBareAdminDish,
}

export interface AdminDayDietDish {
    spoonacularId: number,
    dayIndex: number,
    index: number,
}