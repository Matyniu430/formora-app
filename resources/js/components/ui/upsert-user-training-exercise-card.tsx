import { useEffect, useState } from "react";
import ContentCardVideo from "./video-content-card";
import EngagedMusclesList from "./engaged-muscles-list";
import AddUserTrainingExerciseInput from "./upsert-user-training-exercise-input";
import { AdminDayTrainingExercise } from "@/types/admin/training";

interface UpsertUserTrainingExerciseCardProps {
    heading: string,
    primaryMuscles: string[]
    secondaryMuscles: string[],
    id:number,
    exercises: AdminDayTrainingExercise[],
    setExercises: (val: AdminDayTrainingExercise[]) => void;
    dayIndex: number,
    index: number,
    videoUrl: string
}

type ExercisePropsT = {
    id: number,
    breakLength: number | null,
    reps: number | null,
    sets: number | null,
    rpe: number | null
}

export default function UpsertUserTrainingExerciseCard({
    heading,
    primaryMuscles,
    id,
    secondaryMuscles,
    exercises,
    setExercises,
    dayIndex,
    index,
    videoUrl
}: UpsertUserTrainingExerciseCardProps) {
    const defaultExerciseProps: ExercisePropsT = {
        id:id,
        breakLength: null,
        reps: null,
        sets: null,
        rpe: null
    };
    const existingExercise = exercises.find(
        e => e.dayIndex === dayIndex && e.index === index
    )?.exercise;

    const [exerciseProps, setExerciseProps] = useState<ExercisePropsT>(
        existingExercise ? { ...defaultExerciseProps, ...existingExercise } : defaultExerciseProps
    );
    const inputFields: {
        heading: string;
        value: number | null,
        key: keyof ExercisePropsT;
    }[] = [
            { heading: "ilość powtórzeń", key: "reps",value: exerciseProps.reps },
            { heading: "ilość serii", key: "sets",value: exerciseProps.sets },
            { heading: "skala rpe", key: "rpe",value: exerciseProps.rpe },
            { heading: "długość przerw", key: "breakLength",value: exerciseProps.breakLength }
        ];

    useEffect(() => {
        let canAddExercise = true;
        for (const [key, value] of Object.entries(exerciseProps)) {
            if (value === null || value === 0) {
                canAddExercise = false;
            }
        }
        if (canAddExercise) {
            const exerciseToEditIndex = exercises.findIndex(e => e.dayIndex === dayIndex && e.index === index);
            if (exerciseToEditIndex !== -1) {
                const exerciseToEdit = exercises[exerciseToEditIndex].exercise!;
                for (const [key, value] of Object.entries(exerciseProps)) {
                    exerciseToEdit[key] = value;
                }
                const updatedExercise: AdminDayTrainingExercise = {
                    dayIndex: dayIndex,
                    index: index,
                    exercise: exerciseToEdit
                }
                exercises.splice(exerciseToEditIndex, 1, updatedExercise);
                setExercises(exercises);
                return;
            }
            exercises.push({
                dayIndex: dayIndex,
                index: index,
                exercise: {
                    id: exerciseProps.id!,
                    rpe: exerciseProps.rpe!,
                    reps: exerciseProps.reps!,
                    sets: exerciseProps.sets!,
                    breakLength: exerciseProps.breakLength!,
                }
            });
            setExercises(exercises);
        }
    }, [exerciseProps]);
   
    return (
        <div className="flex flex-col card gap-4 mt-4">
            <p>{heading}</p>
            <ContentCardVideo src={videoUrl}>
                <EngagedMusclesList heading="główne grupy mięsniowe" list={primaryMuscles} />
                <EngagedMusclesList heading="mięśnie wspierające" list={secondaryMuscles} />
            </ContentCardVideo>
            <div className="flex justify-between items-center gap-4 mt-4 flex-wrap">
                <div className="flex justify-between items-center gap-4 mt-4 flex-wrap">
                    {inputFields.map(({ heading,value, key }) => (
                        <AddUserTrainingExerciseInput
                            key={key}
                            heading={heading}
                            value={value}
                            setValue={(value: number | null) => {
                                setExerciseProps(prev => ({ ...prev, [key]: value }));
                            }}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}