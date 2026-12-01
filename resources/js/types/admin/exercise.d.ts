import { SearchBarModalItemT } from "@/components/ui/search-modal";

export type AdminTrainingExercise = {
    id: number,
    rpe: number,
    sets: number,
    reps: number,
    breakLength: number,
    [key: string]: any
}

export type AdminExerciseMistake = {
    id?: number,
    dbIndex?: number,
    name: string,
    details: string,
    badTechniqueVideoFileSource: FileSource,
    correctTechniqueVideoFileSource: FileSource
}

export type UpdatedAdminExercise = AdminExercise | AdminWeakLinkExercise[];

export type UpdateAdminExercises = (exercise: UpdatedAdminExercise) => void

export interface IndexedAdminExerciseMistake extends AdminExerciseMistake {
    index: number
}

export type AdminTestExercise = {
    id?: number,
    dbIndex?: number,
    name: string,
    videoFileSource: FileSource,
    details: string,
    type: (string | number)[],
    primaryMuscles: (string | number)[],
}

export interface IndexedAdminTestExercise extends AdminTestExercise {
    index: number;
}

export type IndexedAdminExerciseInnerObject = IndexedAdminTestExercise | IndexedAdminExerciseMistake;

export type AdminExerciseModalType = "exercise-test" | "test-exercise" | "default-exercise";

export type SetAdminExerciseInnerObjects = (value: IndexedAdminExerciseInnerObject[]) => void

export interface AdminExercise {
    id: number,
    name: string,
    videoFileSource: File | string,
    details: string,
    type: ExerciseType,
    primaryMuscles: string[],
    secondaryMuscles: string[],
    movementPattern: string,
    nervousLoad: string,
    mistakes: AdminExerciseMistake[],
    [key: string | number]: any
}

export type RequiredAdminExercise = Omit<AdminExercise, "id">;

export type AdminWeakLinkExercise = {
    id: number;
    name: string;
    videoFileSource: File | string;
    details: string;
    type: ExerciseType;
    primaryMuscles: string[];
    modalType: 'exercise-test' | 'test-exercise';
    innerExercises: AdminTestExercise[];
}

export type RequiredAdminWeakLinkExercise = Omit<AdminWeakLinkExercise, "modalType" | "innerObjectsIndexes">;
export type RequiredAdminExercise = Omit<AdminExercise, "mistakes">;

export type FetchedSearchBarBareAdminExercise = (SearchBarModalItemT & {
    videoUrl: string,
    primaryMuscles: string[],
    secondaryMuscles: string[],
    isFullyFetched: true
});

export interface IndexedSearchBarAdminExercise {
    exercise: SearchBarModalItemT | FetchedSearchBarBareAdminExercise,
    index: number,
    dayIndex: number,
}

export interface SearchBarAdminExercise {
    exercise: FetchedSearchBarBareAdminExercise,
}
