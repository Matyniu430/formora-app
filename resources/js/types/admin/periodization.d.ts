import { RequestTrainings, UpsertUserTrainingModalTraining } from "./training";

export type AdminPeriodization = {
    selectedPeriodizationType: string;
    selectedHasUserMuscleImbalance: string;
    selectedMesocyclesOptionIndexes: number[];
    microcyclesInMesocycles: MicrocyclesInMesocycles[];
    requestTrainings: RequestTrainings[];
    clientTrainings: AddPeriodizationTrainingModalTraining[],
    startDate: string,
    endDate: string
}

export type AdminUpdatedPeriodization = {
    customerId: number,
    periodization: AdminPeriodization,
}

export type AdminModalPeriodization = {
    selectedPeriodizationTypeOptionIndexes: number[];
    selectedHasUserMuscleImbalanceOptionIndexes: number[];
    selectedMesocyclesOptionIndexes: number[];
    microcyclesInMesocycles: MicrocyclesInMesocycles[];
    requestTrainings: RequestTrainings[];
    trainings: AddPeriodizationTrainingModalTraining[],
    startDate: string,
    endDate: string
}

export type PeriodizationType = 'daily' | 'other';

export type AddPeriodizationTrainingModalTraining = UpsertUserTrainingModalTraining & {
    mesocycleIndex: number,
    microcycleIndex: number
}

export interface MicrocyclesInMesocycles {
    mesocycleIndex: number,
    amount: number
}
