import { DropdownBtnsContext } from "@/contexts/dropdownBtnsContext";
import ExercisesFilterTopSection from "./exercises-filter-top-section";
import { SetCrudInfo, SetIsLoading } from "@/types";
import { AdminExercise, UpdateAdminExercises } from "@/types/admin/exercise";
import { ExerciseLibraryExercise } from "./exercise-library-exercise-card";

interface BaseProps {
    exercises: (ExerciseLibraryExercise | AdminExercise)[];
    applyFilter: (key: string, value: string) => void;
}

type AdminProps = BaseProps & {
    isAdmin: true;
    setIsLoading: SetIsLoading;
    setCrudInfo: SetCrudInfo;
    updateExercises: UpdateAdminExercises;
}

type ExercisesFilterTopSectionContainerProps  = (BaseProps & {isAdmin?:false}) | AdminProps;

export default function ExercisesFilterTopSectionContainer({
    ...props
}: ExercisesFilterTopSectionContainerProps) {
    const { isAdmin, exercises, applyFilter } = props;
    if (props.isAdmin === true) {
        var {setIsLoading, setCrudInfo, updateExercises} = props;
    }
    return (
        <DropdownBtnsContext value={{
            items: exercises,
            setItems: applyFilter,
            indexes: [
                {
                    label: "partia mięśniowa",
                    key: "primaryMuscles"
                },
                {
                    label: "obciążenie un",
                    key: "nervousLoad"
                },
                {
                    label: "wzorzec ruchowy",
                    key: "movementPattern"
                },
                {
                    label: "typ",
                    key: "type"
                }
            ]
        }}>
            <ExercisesFilterTopSection
                isAdmin={isAdmin}
                setIsLoading={setIsLoading!}
                setCrudInfo={setCrudInfo!}
                updateExercises={updateExercises!}
            />
        </DropdownBtnsContext>
    )

}