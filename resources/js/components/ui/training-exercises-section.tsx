import ClientCardGridLayout from "@/layouts/app/client-card-grid-layout";
import TrainingExerciseCard from "./training-exercise-card";
import { TrainingExercise } from "@/types";

interface TrainingExercisesSectionProps {
    exercises: TrainingExercise[]
}

export default function TrainingExercisesSection({
    exercises
} : TrainingExercisesSectionProps) {
    return (
        <ClientCardGridLayout>
            {exercises.map((e, i) => (
                <TrainingExerciseCard
                    {...e}
                    key={`${e} ${i}`}
                />
            ))}
        </ClientCardGridLayout>
    )
}