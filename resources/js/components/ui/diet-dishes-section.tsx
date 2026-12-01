import ClientCardGridLayout from "@/layouts/app/client-card-grid-layout";
import DietDishCard from "./diet-dish-card";
import { DietDish } from "@/types";

interface DietDishesSectionProps {
    dishes: DietDish[]
}

export default function DietDishesSection({
    dishes
} : DietDishesSectionProps) {

    return (
        <ClientCardGridLayout>
            {dishes.map((d, i) => (
                <DietDishCard
                    key={`${d} ${i}`}
                    recipe={d.recipe}
                    heading={d.heading}
                    index={i}
                    imageUrl={d.imageUrl}
                    preparationTime={d.preparationTime}
                    fat={d.fat}
                    calories={d.calories}
                    protein={d.protein}
                    carbohydrates={d.carbohydrates}
                />
            ))}
        </ClientCardGridLayout>
    )
}