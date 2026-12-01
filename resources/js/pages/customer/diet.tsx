import NotAvailableCard from "@/components/not-available-card";
import CrudStatusInfoPopup from "@/components/ui/crud-status-info-popup";
import DietDishesSection from "@/components/ui/diet-dishes-section";
import DietTopSection from "@/components/ui/diet-top-section";
import InfoPopup from "@/components/ui/info-popup";
import InfoPopupsContainer from "@/components/ui/info-popups-container";
import LoadingOverlay from "@/components/ui/loading-overlay";
import { useDayFilter } from "@/hooks/use-day-filter";
import AppLayout from "@/layouts/app/app-layout";
import { DietDish } from "@/types";
import { OwnDietDayDish } from "@/types/customer";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface CustomerDietProps {
    initialDishes: DietDish[],
    initialOwnDishes?: OwnDietDayDish[],
    dietGoal: string,
    dietType: string,
    dietHydration: string,
    dietProteinIntake: string,
    NEATCaloriesCount?: number
}

export default function Diet({
    initialDishes,
    initialOwnDishes,
    dietGoal,
    dietType,
    dietHydration,
    dietProteinIntake,
    NEATCaloriesCount
}: CustomerDietProps) {
    const {
        items: dishes,
        listCurrentIndex,
        setListCurrentIndex,
        days
    } = useDayFilter<DietDish>({
        initialItems: initialDishes
    })
    const [crudInfo, setCrudInfo] = useState<string>();
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [selectedDayCaloriesCount, setSelectedDayCaloriesCount] = useState<number>(0);
    const [ownDishes, setOwnDishes] = useState<OwnDietDayDish[]>(initialOwnDishes ?? []);
    const [ownDishesMsg, setOwnDishesMsg] = useState<string>('');
    const [neatActivityMsg, setNeatActivityMsg] = useState<string>('');
    const updateOwnDishes = (updatedDishes: OwnDietDayDish[]) => {
        setOwnDishes(updatedDishes);
    }

    useEffect(() => {
        if (NEATCaloriesCount) {
            let msg = `spaliłeś ${NEATCaloriesCount} kalorii z dodanej własnej aktywności fizycznej. uzupełnij
            ten deficyt spożywając większą porcję następnego posiłku z planu, lub spożywając własne produkty, jednocześnie dodając je przyciskiem - "dodaj własny posiłek". <br/>`
            setNeatActivityMsg(msg);
        }
    }, []);

    useEffect(() => {
        let caloriesCount = 0;
        for (const dish of dishes) {
            caloriesCount += dish.calories;
        }
        setSelectedDayCaloriesCount(caloriesCount);
    }, [dishes]);

    useEffect(() => {
        if (ownDishes.length === 0 || !dishes) return;
        const closestDishesToOwnDishes: (DietDish & {
            ownDishId: number,
        })[] = [];
        const usedHeadings = new Set<string>();

        const dayIndex = listCurrentIndex === -1 ? 0 : listCurrentIndex;
        const dayDishes = dishes.filter(d => d.dayIndex === dayIndex);

        const findClosestDish = (ownDish: OwnDietDayDish) => {
            return dayDishes.reduce((closest, current) => {
                const ownCalories = ownDish.calories;
                const currentDiff = Math.abs(current.calories - ownCalories);
                const closestDiff = Math.abs(closest.calories - ownCalories);

                if (
                    currentDiff < closestDiff &&
                    !usedHeadings.has(current.heading)
                ) {
                    return current;
                }
                return closest;
            }, dayDishes[0]);
        };

        for (const ownDish of ownDishes) {
            if (dayDishes.length === 0) continue;
            const closestDish = findClosestDish(ownDish);
            if (!usedHeadings.has(closestDish.heading)) {
                closestDishesToOwnDishes.push({
                    ownDishId: ownDish.id!,
                    ...closestDish
                });
                usedHeadings.add(closestDish.heading);
            }
        }

        if (closestDishesToOwnDishes.length === 0) return;

        const proteinConsumedFromOwnDishes = ownDishes.reduce(
            (sum, d) => sum + d.protein,
            0
        );
        const ownCaloriesCount = ownDishes.reduce(
            (sum, d) => sum + d.calories,
            0
        );

        let proteinToBeConsumedFromClosestDishes = 0;
        let msg = `Z racji spożycia własnych posiłków o łącznej ilości kalorii - ${ownCaloriesCount}, w wyznaczonym dniu nie spożywaj poniższych dań, lub zjedz ich mniejszą porcję, jeśli różnica kalorii wynosi ponad 200kcal na danie <br/> <ul>`;

        for (const dish of closestDishesToOwnDishes) {
            proteinToBeConsumedFromClosestDishes += parseInt(
                dish.protein.toString().replace("g", ""),
                10
            );
            const ownDishMatch = ownDishes.filter(d => d.id === dish.ownDishId)[0];
            const caloriesDiff = Math.abs(dish.calories - ownDishMatch.calories);
            msg += `<br/> <li>${dish.heading} - różnica ${caloriesDiff} kalorii </li>`;
        }
        msg += "</ul>";

        const proteinDiff =
            proteinToBeConsumedFromClosestDishes - proteinConsumedFromOwnDishes;

        if (proteinDiff > 0) {
            msg += `<br/> Jednak dodatkowo uzupełnij różnicę ilości białka między wyznaczonymi posiłkami a twoimi, która wynosi ${proteinDiff}g. Najskuteczniej uzupełnisz go z odżywki białkowej, bądź produktami high-protein.`;
        }
   
        setOwnDishesMsg(msg);
    }, [ownDishes, dishes, listCurrentIndex]);

    return (
        <AppLayout sidebarVariant="client">
            <div className="flex relative flex-col gap-4">
                {initialDishes.length === 0 ? <NotAvailableCard text="Nie masz przypisanego żadnego planu dietetycznego" /> :
                    <>
                        <DietTopSection
                            setCrudInfo={setCrudInfo}
                            setIsLoading={setIsLoading}
                            listCurrentIndex={listCurrentIndex}
                            days={days}
                            availableDishesToChange={dishes.map(d => {
                                return {
                                    id: d.id!,
                                    heading: d.heading,
                                    dayIndex: d.dayIndex,
                                    index: d.index
                                }
                            })}
                            ownDishes={ownDishes}
                            updateOwnDishes={updateOwnDishes}
                            caloriesCount={selectedDayCaloriesCount}
                            dietGoal={dietGoal!}
                            dietType={dietType!}
                            dietHydration={dietHydration!}
                            dietProteinIntake={dietProteinIntake}
                            setListCurrentIndex={setListCurrentIndex}
                        />
                        <DietDishesSection
                            dishes={dishes}
                        />
                        <CrudStatusInfoPopup setInfo={setCrudInfo} info={crudInfo} />
                        <InfoPopupsContainer>
                            {ownDishes.length > 0 && ownDishesMsg ?
                                <InfoPopup
                                    msg={ownDishesMsg}
                                    setIsMsgClosed={() => setOwnDishesMsg('')}
                                    isChildren={true}
                                /> : null
                            }
                            {
                                NEATCaloriesCount && neatActivityMsg ?
                                    <InfoPopup
                                        msg={neatActivityMsg}
                                        setIsMsgClosed={() => setNeatActivityMsg('')}
                                        isChildren={true}
                                    /> : null
                            }
                        </InfoPopupsContainer>
                    </>
                }
            </div>
            {createPortal(<LoadingOverlay isLoading={isLoading} />, document.body)}
        </AppLayout>
    )
}