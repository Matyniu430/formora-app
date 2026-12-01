import { OptionInputPropsPartial } from "@/types";
import Input, { InputProps, NonFileInputProps } from "./input";
import OptionInput from "./option-input";
import React from "react";
import { UpsertUserTrainingAction } from "./upsert-user-training-modal";
import { SelectedDayTrainingTypeOptionIndex, TrainingExercisesAmount } from "@/types/admin/training";

interface UpsertUserTrainingModalInputsProps {
    optionInput: OptionInputPropsPartial,
    exercisesAmountInput: InputProps
    exercisesAmount: TrainingExercisesAmount | undefined,
    dayExercisesAmountArr: TrainingExercisesAmount[],
    dayIndex: number,
    selectedDayTrainingTypeOptionIndexes: SelectedDayTrainingTypeOptionIndex[],
    dispatch: React.Dispatch<UpsertUserTrainingAction>
}

export default function UpsertUserTrainingModalInputs({
    optionInput,
    exercisesAmountInput,
    exercisesAmount,
    dayExercisesAmountArr,
    dayIndex,
    dispatch,
    selectedDayTrainingTypeOptionIndexes
}: UpsertUserTrainingModalInputsProps) {
    const inputValue = (exercisesAmount ? (exercisesAmount.value > 0 ? exercisesAmount.value : exercisesAmountInput.value) : exercisesAmountInput.value)?.toString() || "";
    return (
        <>
            <Input
                {...exercisesAmountInput as NonFileInputProps}
                value={inputValue}
                setValue={(value: string) => {
                    const arr = [...dayExercisesAmountArr];
                    const exercisesAmountIndex = arr.findIndex(a => a.dayIndex === dayIndex);
                    arr[exercisesAmountIndex].value = parseInt(value);
                    dispatch({ type: "SET_DAY_EXERCISES_AMOUNT", payload: arr });
                }}
            />
            <OptionInput
                heading={optionInput.heading}
                err={optionInput.err}
                options={optionInput.options}
                selectedOptionIndexes={selectedDayTrainingTypeOptionIndexes.find(i => i.dayIndex === dayIndex)!.indexes}
                setSelectedOptionIndexes={(indexes: number[]) => {
                    const arr = [...selectedDayTrainingTypeOptionIndexes];
                    const selectedDayTrainingTypeOptionIndex = arr.findIndex(a => a.dayIndex === dayIndex);
                    arr[selectedDayTrainingTypeOptionIndex].indexes = indexes;
                    dispatch({ type: "SET_SELECTED_TYPE_INDEXES", payload: arr });
                }}
                type="single"
            />
        </>
    )
}