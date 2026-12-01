import ClientCardGridLayout from "@/layouts/app/client-card-grid-layout";
import WeakLinkExerciseCard from "./weak-link-exercise-card";
import { CustomerWeakLinkExercise } from "@/pages/customer/weak-links";

interface WeakLinkExercisesLayoutProps {
    exercises: CustomerWeakLinkExercise[],
    innerExercises: CustomerWeakLinkExercise[],
    filterFn: (e1: CustomerWeakLinkExercise,e2 : CustomerWeakLinkExercise) => boolean
}

export default function WeakLinkExercisesLayout({
    exercises,
    innerExercises,
    filterFn
} : WeakLinkExercisesLayoutProps) {
    return (
        <ClientCardGridLayout>
            {exercises.map((e, i) => (
                <WeakLinkExerciseCard
                    index={i}
                    key={`${e} ${i}`}
                    {...e}
                    innerExercises={innerExercises.filter((e2) => filterFn(e,e2))}
                    innerExercisesType="exercise"
                />
            ))}
        </ClientCardGridLayout>
    )
}