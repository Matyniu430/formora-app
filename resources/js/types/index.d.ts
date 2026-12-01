import { UpsertAdminTraining } from '@/api/trainings';
import { IndexedSearchBarAdminDish, SearchBarAdminDish } from '@/components/ui/upsert-user-diet-modal';
import { AdminDayTrainingExercise, TrainingExercisesAmount, SearchBarExercise, SelectedDayTrainingTypeOptionIndex } from '@/components/ui/upsert-user-training-modal';
import { AlternateInputProps } from '@/components/ui/alternate-input';
import { OptionInputProps } from '@/components/ui/option-input';
import { IndexedSearchBarExercise } from '@/components/ui/search-set-day-training-exercise';
import { LucideIcon } from 'lucide-react';
import type { Config } from 'ziggy-js';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    ziggy: Config & { location: string };
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

export type PartiallyOptional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type OptionInputPropsPartial = PartiallyOptional<OptionInputProps, 'selectedOptionIndexes' | 'setSelectedOptionIndexes' | 'type'>;
export type AlternateInputPropsPartial = PartiallyOptional<AlternateInputProps, 'toggle' | 'btnText' | "isBlocked">;

export interface OptionInputValidationRules {
    index: number,
    condition: boolean
}

export type InfoCircleType = {
    letter: string,
    content: string,
    recipe?: RecipeT
}

export interface UpdateDropdownListProps {
    list: string[],
    index: number,
    setList: (value: string[]) => void,
    setListIndex: (value: number) => void
}

export interface PlanChangeModalProps {
    setModalToggle: React.Dispatch<React.SetStateAction<boolean>>,
    setIsLoading: SetIsLoading,
    setCrudInfo: SetCrudInfo
}

type Ingredient = {
    name: string,
    requiredAmount: string
}

export interface RecipeT {
    ingredients: Ingredient[],
    instructions: string
}

export type InputPropsPartial = PartiallyOptional<InputProps, 'value' | 'ref' | 'placeholder' | 'err'>;

export type InputSetValue = React.Dispatch<React.SetStateAction<string>> | ((value: string) => void);

export type InputSetValueFuncT = {
    inputIndex: number,
    func: (value: string) => void
}

export interface OptionInputState {
    selected: number[];
    setSelected: React.Dispatch<React.SetStateAction<number[]>> | ((arr: number[]) => void);
}

export type ExerciseType = ("złożone" | "izolowane") | ("siła" | "mobilność");

export type ModalAction<T extends string> = {
    type: "SET_MODAL_INDEX";
    payload: {
        modal: T;
        index: number | null;
    };
};

export type DropdownBtnConfig = {
    label: string,
    list: string[]
}

export type CurrentFilter = {
    key: string,
    value: string,
    [key: string]: string
}

export type FilterItems = {
    key?: string,
    value?: string,
    filters: CurrentFilter[],
    arr: any[],
}

export type TrainingExercise = {
    heading: string,
    videoUrl: string,
    index: number,
    rpe: number,
    sets: number,
    reps: number,
    breakLength: number,
    primaryMuscles: string[],
    secondaryMuscles: string[],
    movementPattern: string,
    type: string,
    dayIndex: number,
    [key: string]: any
}

export type UpsertMode = "create" | "edit";

export type SetCrudInfo = React.Dispatch<React.SetStateAction<string | undefined>>;

export type SetIsLoading = React.Dispatch<React.SetStateAction<boolean>>;

export type FileSource = string | null | Blob;

export type FileIndex = {
    index: number;
    file: FileSource;
};

export type FetchErrData = {
    err: string;
};

export type FetchReturnT<T = unknown> = Promise<string | T>;

export type FormDataFile = {
    name: string;
    file: File;
};

export type ExerciseMistake = {
    name: string,
    details: string,
    badTechniqueVideoUrl: FileSource,
    correctTechniqueVideoUrl: FileSource
}

export interface DietDish {
    id?: number,
    calories: number,
    preparationTime: number,
    carbohydrates: string,
    protein: string,
    fat: string,
    heading: string,
    index: number,
    dayIndex: number,
    recipe: RecipeT,
    imageUrl: string
}

export interface TopSectionProps {
    listCurrentIndex: number,
    days: number[],
    setIsLoading: SetIsLoading,
    setCrudInfo: SetCrudInfo,
    setListCurrentIndex: Dispatch<SetStateAction<number>>
}

export interface ChatMessage {
    name: string,
    content: string,
    isFile:boolean
}

export type UnitKey = "day" | "week" | "month" | "year";

export type FormsTuple = [string, string | null, string];

export type MeasurementsAnalysis = {
    armAnalysis: string,
    chestAnalysis: string,
    thighsAnalysis: string
}

export type UpdateCustomerMeasurements =  (measurements: Measurements,measurementsPossibleUpdateDateInDays: number,measurementsAnalysis:MeasurementsAnalysis) => void;

export type UpdateOwnActivityMessage = (msg:string | null) => void;

export type FilterExercises = {
    key: string,
    value: string,
    arr?: undefined
} | {
    key?: undefined,
    value?: undefined,
    arr: AdminWeakLinkExercise[]
}

export type Pagination = {
    lastPage: number,
    currentPage: number
}

export type DefaultResT = {
    status: number
}