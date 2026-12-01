import { ChatMessage } from "..";
import { AdminDiet } from "./diet";
import { AdminPeriodization } from "./periodization";
import { AdminSupplementId } from "./supplement";
import { AdminTraining } from "./training";

export type AdminTypePageShopPosition = {
    id: number,
    name: string,
    image: string,
    description: string,
    availability: number,
    price: number,
    reference: string,
}

export type AdminTableSetModalToggle = (modalType: string, index: number | null) => void;

export type AdminTypePageUser = {
    id: number,
    userId: number,
    email: string,
    name: string,
    phoneNumber: string,
    trainingPlanChangeRequest?: PlanChangeRequest,
    dietChangeRequest?: PlanChangeRequest
    training?: AdminTraining,
    periodization?: AdminPeriodization,
    diet?: AdminDiet,
    supplementIds?: AdminSupplementId[],
    questionnaire: AdminUserQuestionnaire
}

export type AdminUserQuestionnaire = {
    allergies?: string[],
    dislikedFoods: string,
    likedFoods: string,
    dailyRoutine: string,
    dietGoal: string,
    preferredDietType?: string,
    preferredCuisines?: string[]
    preferredMealCount: number
    cookingLevel: number,
    headings: FormHeadingT[]
}

type FormHeadingT = {
    key: string,
    value: string
}

export type PlanChangeRequest = {
    id: number,
    reason: string,
    newGoal: string,
    newType: string
}

export type AdminDeletedPlanChangeRequest = {
    requestId: number,
    customerId: number
}