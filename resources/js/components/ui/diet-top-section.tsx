import ClientTopBtnFlexLayout from "@/layouts/app/client-top-btn-flex-layout"
import InfoCard from "./info-card"
import DropdownBtn from "./dropdown-btn"
import ActionBtn from "./action-btn"
import DietPlanChangeModal from "./diet-plan-change-modal"
import { useState } from "react"
import ChangeDishModal from "./change-dish-modal"
import UpsertOwnDishModal from "./upsert-own-dish-modal"
import { TopSectionProps } from "@/types"
import { DishToChange, OwnDietDayDish } from "@/types/customer"

export default function DietTopSection({
    days,
    setListCurrentIndex,
    listCurrentIndex,
    setCrudInfo,
    setIsLoading,
    dietHydration,
    dietType,
    dietGoal,
    dietProteinIntake,
    ownDishes,
    updateOwnDishes,
    availableDishesToChange,
    caloriesCount
}: TopSectionProps & {
    ownDishes: OwnDietDayDish[],
    updateOwnDishes: (updatedDishes: OwnDietDayDish[]) => void,
    dietType: string,
    dietHydration: string,
    dietGoal: string,
    caloriesCount: number,
    dietProteinIntake: string,
    availableDishesToChange: DishToChange[]
}) {
    const [dietChangeModalToggle, setDietChangeModalToggle] = useState<boolean>(false);
    const daysList = days.map(d => `dzień ${d + 1}`);
    const [changeDishModalToggle, setChangeDishModalToggle] = useState<boolean>(false);
    const [addOwnDishModalToggle, setAddOwnDishModalToggle] = useState<boolean>(false);
    const isAddOwnDishModalActive = ownDishes.length !== 2 ? true : false
    return (
        <ClientTopBtnFlexLayout>
            <div className="grid grid-cols-[1fr] md:max-xl:grid-cols-[1fr_1fr] xl:grid-cols-[1fr_1fr_1fr] justify-beetween gap-4 w-full">
                <InfoCard heading="nawodnienie" content={`${dietHydration}l`} />
                <InfoCard heading="ilość kalorii w wybranym dniu" content={`${caloriesCount} kcal`} />
                <InfoCard heading="rodzaj diety" content={dietType} />
                <InfoCard heading="cel diety" content={dietGoal} />
                <InfoCard heading="minimalna ilość białka w dniu" content={`${dietProteinIntake}g`} />
                <DropdownBtn
                    initialValue="dzień"
                    width="w-full"
                    list={daysList}
                    selectedIndex={listCurrentIndex}
                    setListIndex={setListCurrentIndex}
                ></DropdownBtn>
                <ActionBtn disabled={!isAddOwnDishModalActive ? true : false} className={`${!isAddOwnDishModalActive ? 'bg-btn-blocked' : ''}`} text="dodaj własny posiłek" action={() => { setAddOwnDishModalToggle(true) }} />
                <ActionBtn text="zmień posiłek" action={() => { setChangeDishModalToggle(true) }} />
                <ActionBtn text="poproś o zmianę diety" action={() => { setDietChangeModalToggle(true) }} />
                {dietChangeModalToggle ? <DietPlanChangeModal
                    setCrudInfo={setCrudInfo}
                    setIsLoading={setIsLoading}
                    setModalToggle={setDietChangeModalToggle} /> : null
                }
                {changeDishModalToggle ? <ChangeDishModal
                    setCrudInfo={setCrudInfo}
                    setIsLoading={setIsLoading}
                    availableDishesToChange={availableDishesToChange}
                    setModalToggle={setChangeDishModalToggle}
                /> : null}
                {addOwnDishModalToggle ? <UpsertOwnDishModal
                    updateOwnDishes={updateOwnDishes}
                    setIsLoading={setIsLoading}
                    setCrudInfo={setCrudInfo}
                    setModalToggle={setAddOwnDishModalToggle} /> :
                    null
                }
            </div>
        </ClientTopBtnFlexLayout>
    )
}