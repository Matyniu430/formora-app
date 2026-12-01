import { DietDish, InfoCircleType } from "@/types"
import ContentCard from "./content-card"

interface MacroelementCountProps {
    macroelement: string,
    count: string
}

export default function DietDishCard({ ...props }: Omit<DietDish,"dayIndex">) {
    const infoCirclesArr: InfoCircleType[] = [{
        letter: "k",
        content: `ilość kalorii: ${props.calories}`
    }, {
        letter: "c",
        content: `czas przygotowania: ${props.preparationTime} minut`
    }, {
        letter: "p",
        content: "Przepis",
        recipe: props.recipe
    }];
    const macroElementsArr: MacroelementCountProps[] = [{
        macroelement: "węglowodany",
        count: props.carbohydrates
    }, {
        macroelement: "białko",
        count: props.protein
    }, {
        macroelement: "tłuszcz",
        count: props.fat
    }];

    return (
        <ContentCard
            heading={props.heading}
            index={props.index}
            recipe={props.recipe}
            imageUrl={props.imageUrl}
            infoCirclesItems={infoCirclesArr}
        >   
        <div className="flex flex-col gap-4">
            {macroElementsArr.map((e, i) => (
                <MacroelementCount
                    macroelement={e.macroelement}
                    count={e.count}
                    key={`${e} ${i}`}
                />
            ))}
        </div>
        </ContentCard>

    )
}

function MacroelementCount({ macroelement, count }: MacroelementCountProps) {
    return (
        <>
            <div className="card flex gap-4 justify-between min-sm:text-right">
                <p className="capitalize">{macroelement}:</p>
                <p className="card-heading">{count}</p>
            </div>
        </>
    )
}