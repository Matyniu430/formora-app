import ClientCardGridLayout from "@/layouts/app/client-card-grid-layout"
import ExerciseLibraryExerciseCard, { ExerciseLibraryExercise } from "./exercise-library-exercise-card"

interface ExerciseLibraryExercisesSectionProps {
    exercises: ExerciseLibraryExercise[]
}

export default function ExerciseLibraryExercisesSection({ exercises }: ExerciseLibraryExercisesSectionProps) {
    return (
        <ClientCardGridLayout>
            {exercises.map((e, i) => (
                <ExerciseLibraryExerciseCard
                    key={`${e} ${i}`}
                    {...e}
                />
            ))}
        </ClientCardGridLayout>
    )
}