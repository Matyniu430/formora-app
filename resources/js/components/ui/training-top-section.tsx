import ClientTopBtnFlexLayout from "@/layouts/app/client-top-btn-flex-layout"
import DropdownBtn from "./dropdown-btn"
import ActionBtn from "./action-btn"
import OwnActivityModal from "./own-activity-modal"
import TrainingPlanChangeModal from "./training-plan-change-modal"
import { useState } from "react"
import { topActionBtnsStyle } from "@/data/style"
import { SetCrudInfo, SetIsLoading, TopSectionProps, UpdateOwnActivityMessage } from "@/types"

export default function TrainingTopSection({
    listCurrentIndex,
    days,
    setListCurrentIndex,
    setIsLoading,
    setCrudInfo,
    updateOwnActivityMessage
}: TopSectionProps & {
    setIsLoading: SetIsLoading,
    setCrudInfo: SetCrudInfo,
    updateOwnActivityMessage: UpdateOwnActivityMessage
}) {
    const initialTrainingDaysList = days.map(d => `dzien ${d + 1}`);
    const [ownActivityModalToggle, setOwnActivityModalToggle] = useState<boolean>(false);
    const [trainingPlanChangeModalToggle, setTrainingPlanChangeModalToggle] = useState<boolean>(false);
    return (
        <ClientTopBtnFlexLayout>
            <DropdownBtn
                list={initialTrainingDaysList}
                selectedIndex={listCurrentIndex}
                initialValue="dzień"
                setListIndex={setListCurrentIndex}
            />
            <ActionBtn className={topActionBtnsStyle} text="dodaj własną aktywność" action={() => { setOwnActivityModalToggle(!ownActivityModalToggle) }} />
            {ownActivityModalToggle ? <OwnActivityModal
                setCrudInfo={setCrudInfo}
                setIsLoading={setIsLoading}
                setModalToggle={setOwnActivityModalToggle}
                updateOwnActivityMessage={updateOwnActivityMessage}
            /> : null}
            <ActionBtn className={topActionBtnsStyle} text="Poproś o zmianę planu" action={() => { setTrainingPlanChangeModalToggle(true) }} />
            {trainingPlanChangeModalToggle ?
                <TrainingPlanChangeModal
                    setModalToggle={setTrainingPlanChangeModalToggle}
                    setIsLoading={setIsLoading}
                    setCrudInfo={setCrudInfo}
                /> : null
            }
        </ClientTopBtnFlexLayout>
    )
}