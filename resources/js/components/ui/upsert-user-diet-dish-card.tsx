import { DietDish } from "@/types";
import DietDishCard from "./diet-dish-card";

export default function UpsertUserDietDishCard({...props} : Omit<DietDish,"dayIndex">) {
    return (
        <DietDishCard
            {...props}
        />
    )
}