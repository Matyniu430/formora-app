import { DropdownBtnConfig } from "@/types";
import DropdownBtns from "./dropdown-btns";
import { exerciseMovementPatterns, exerciseMuscleGroups, exerciseNervousLoads } from "@/data/exercise";

export default function ExercisesFilterTopSectionBtns() {
    const dropdownConfigs : DropdownBtnConfig[] = [
        {
            label: "partia mięśniowa",
            list: exerciseMuscleGroups
        },
        {
            label: "obciążenie un",
            list: exerciseNervousLoads
        },
        {
            label: "wzorzec ruchowy",
            list: exerciseMovementPatterns
        },
        {
            label: "typ",
            list: ['złożone','izolowane']
        }
    ];

    return (
        <DropdownBtns dropdownConfigs={dropdownConfigs}/>
    );

}