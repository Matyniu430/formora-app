import ClientTopBtnFlexLayout from "@/layouts/app/client-top-btn-flex-layout";
import { useState } from "react";
import ActionBtn from "./action-btn";
import AddExerciseModal from "./upsert-exercise-modal";
import ExercisesFilterTopSectionBtns from "./exercises-filter-top-section-btns";
import { SetCrudInfo, SetIsLoading } from "@/types";
import { UpdateAdminExercises } from "@/types/admin/exercise";

interface BaseProps {
    isAdmin?: false;
}

interface AdminProps {
    isAdmin: true;
    updateExercises: UpdateAdminExercises,
    setIsLoading: SetIsLoading,
    setCrudInfo: SetCrudInfo
}

type ExercisesFilterTopSectionProps = BaseProps | AdminProps;


export default function ExercisesFilterTopSection({
    ...props
}: ExercisesFilterTopSectionProps) {
    const { isAdmin } = props;
    if (isAdmin === true) {
        var { setIsLoading, setCrudInfo, updateExercises } = props;
    }
    const [addExerciseModalToggle, setAddExerciseModalToggle] = useState<boolean>();
    return (
        <ClientTopBtnFlexLayout>
            <ExercisesFilterTopSectionBtns />
            {isAdmin ? <ActionBtn action={() => { setAddExerciseModalToggle(true) }} text="Dodaj" /> : null}
            {addExerciseModalToggle && isAdmin ?
                <AddExerciseModal
                    setIsLoading={setIsLoading!}
                    updateExercises={updateExercises!}
                    setCrudInfo={setCrudInfo!}
                    mode="create"
                    setModalToggle={() => { setAddExerciseModalToggle(false) }}
                    modalType="default-exercise"
                /> : null}
        </ClientTopBtnFlexLayout>
    );
}