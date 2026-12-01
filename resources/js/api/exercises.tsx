import { adminBaseURL, post, remove } from "@/lib/fetch";
import { handleDeleteItem } from "./generics";
import { AdminExercise, AdminExerciseModalType, AdminWeakLinkExercise, IndexedAdminExerciseMistake, AdminTestExercise, RequiredAdminExercise, RequiredAdminWeakLinkExercise } from "@/types/admin/exercise";
import { FetchReturnT } from "@/types";

type TestExercisesVariant = { exercises: AdminTestExercise[]; }
type ExerciseTestsVariant = { tests: AdminTestExercise[]; }
type InnerObjectsVariant = TestExercisesVariant | ExerciseTestsVariant;

interface RemoveExercise<T extends AdminExercise | AdminWeakLinkExercise> {
    setIsLoading: React.Dispatch<React.SetStateAction<boolean>>,
    id: number,
    type: AdminExerciseModalType,
    initialExercisesArr: T[],
    setInitialExercisesArr: React.Dispatch<React.SetStateAction<T[]>>,
    setCrudInfo: React.Dispatch<React.SetStateAction<string | undefined>>,
    name: string
}

export const exercisesAPI = {
    upsert: async (
        exercise: RequiredAdminExercise | (RequiredAdminWeakLinkExercise & InnerObjectsVariant),
        mode: "create" | "edit",
        type: AdminExerciseModalType
    ): FetchReturnT<AdminExercise> => {
        function appendExerciseDataToForm(
            formData: FormData,
            exercise: RequiredAdminExercise | (RequiredAdminWeakLinkExercise & InnerObjectsVariant),
            type: AdminExerciseModalType
        ) {
            if (type === "default-exercise") {
                const ex = exercise as RequiredAdminExercise;
                const formDataExerciseMistakes: Omit<IndexedAdminExerciseMistake, "correctTechniqueVideoFileSource" | "badTechniqueVideoFileSource">[] = [];

                (ex.mistakes as IndexedAdminExerciseMistake[]).forEach((mistake, i) => {
                    const index = mistake.index;
                    const correctTechniqueVideoFileSource = mistake.correctTechniqueVideoFileSource;
                    const badTechniqueVideoFileSource = mistake.badTechniqueVideoFileSource;
                    typeof (correctTechniqueVideoFileSource) !== "string" ? formData.append(`mistake-${index}-correct-technique-video-file-source`, correctTechniqueVideoFileSource as File) : null;
                    typeof (badTechniqueVideoFileSource) !== "string" ? formData.append(`mistake-${index}-bad-technique-video-file-source`, badTechniqueVideoFileSource as File) : null;
                    formDataExerciseMistakes.push({
                        index: mistake.index,
                        name: mistake.name,
                        details: mistake.details,
                    });
                });

                formData.append('mistakes', JSON.stringify(formDataExerciseMistakes));
            }

            else {
                const key = type === "test-exercise" ? "exercises" : "tests";
                const labelPrefix = type === "test-exercise" ? "test-exercise" : "exercise-test";
                const testExercises = (exercise as any)[key] as (AdminTestExercise & { index: number })[];
                const formDataTestExercises: (Omit<AdminTestExercise, "videoFileSource"> & { index: number })[] = [];

                testExercises.forEach((item, i) => {
                    const index = item.index;
                    if (typeof item.videoFileSource !== "string") {
                        formData.append(`${labelPrefix}-${index}-video-file-source`, item.videoFileSource as File);
                    }
                    formDataTestExercises.push({
                        name: item.name,
                        primaryMuscles: item.primaryMuscles,
                        details: item.details,
                        type: item.type,
                        index: index,
                    });
                });

                formData.append('exercises', JSON.stringify(formDataTestExercises));
            }
        }
        const formData = new FormData();
        formData.append("exercise-video-file", exercise.videoFileSource);
        for (const [key, value] of Object.entries(exercise)) {
            if (key !== "mistakes" && key !== "tests" && key !== "id" && key !== "exercises" && key !== "file" && key !== 'videoFileSource') {
                if (Array.isArray(value)) {
                    for (let i = 0; i < value.length; i++) {
                        formData.append(`${key}[]`, value[i] as string);
                    }
                }
                else formData.append(key, value);
            }
        }
        appendExerciseDataToForm(formData, exercise, type);
        return await post({
            body: formData,
            url: `${adminBaseURL}${type !== "default-exercise" ? "weak-links/" : "exercises/"}${mode === "create" ? 'store' : 'update'}`,
            method: "POST"
        });
    },
    delete: async (id: number, type?: AdminExerciseModalType): FetchReturnT => {
        return await remove({
            url: `${adminBaseURL}${type !== "default-exercise" ? "weak-links/" : "exercises/"}${id}`
        })
    },
    removeExercise: async function <T extends AdminExercise | AdminWeakLinkExercise>({
        setIsLoading,
        id,
        initialExercisesArr,
        setInitialExercisesArr,
        setCrudInfo,
        type,
        name
    }: RemoveExercise<T>) {
        await handleDeleteItem({
            apiFunc: exercisesAPI.delete,
            type: type,
            id: id,
            itemName: name,
            setItems: setInitialExercisesArr,
            items: initialExercisesArr,
            setCrudInfo: setCrudInfo,
            setIsLoading: setIsLoading,
        });
    }
}


