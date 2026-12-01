import { AdminTrainingExercise, IndexedSearchBarAdminExercise, SearchBarAdminExercise } from "./exercise";
import { OptionInputPropsPartial } from "..";
import { InputProps } from "@/components/ui/input";
import { UpsertAdminTraining } from "@/api/trainings";
import { AddPeriodizationTrainingModalTraining } from "./periodization";

export interface TrainingExercisesAmount {
    dayIndex: number,
    value: number
}

export type AdminTraining = {
    trainingFrequency: number,
    weekAmountOfTrainings: number,
    dayExercisesAmountArr: TrainingExercisesAmount[],
    dayTrainingExercisesArr: AdminDayTrainingExercise[],
    blockedDaysIndexes: number[],
    trainingDaysIndexes: number[],
    searchBarAddedExercises: SearchBarAdminExercise[],
    indexedSearchBarAddedExercises: IndexedSearchBarAdminExercise[],
    trainingGoal?: string,
    dayTrainingTypes?: {
        dayIndex: number,
        value: string
    }[];
}

export interface TrainingExerciseModalToggleIndex {
    dayIndex: number,
    index: number
}

export interface TrainingDaysInputData {
    optionInput: OptionInputPropsPartial,
    exercisesAmountInput: InputProps,
    dayIndex: number
}

export interface AdminDayTrainingExercise {
    exercise: AdminTrainingExercise,
    dayIndex: number,
    index: number,
}

export type RequestTrainings = UpsertAdminTraining & {
    mesocycleIndex: number,
    microcycleIndex: number
};

export type UpsertRequestTrainings = (trainings: RequestTrainings) => void;
export type UpsertClientTrainings = (trainings: AddPeriodizationTrainingModalTraining) => void;

export type AdminUpdatedTraining = {
    customerId: number,
    training: AdminTraining
}

export type UpsertMode = "create" | "edit";

export interface SelectedDayTrainingTypeOptionIndex {
    dayIndex: number,
    indexes: number[]
}

export type UpsertUserTrainingModalTraining = AdminTraining & {
    selectedDayTrainingTypeOptionIndexes: SelectedDayTrainingTypeOptionIndex[],
    selectedTrainingGoalOptionIndexes?: number[]
}
