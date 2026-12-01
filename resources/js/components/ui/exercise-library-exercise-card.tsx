import { Link } from "@inertiajs/react";
import ContentCard from "./content-card";
import EngagedMusclesList from "./engaged-muscles-list";
import { ExerciseMistake } from "@/types";

export interface ExerciseLibraryExercise {
    name: string,
    primaryMuscles: string[],
    movementPattern: string,
    videoUrl:string,
    mistakes: ExerciseMistake[],
    nervousLoad: string,
    type: string,
    secondaryMuscles: string[],
    link: string
}

export default function ExerciseLibraryExerciseCard({ ...props }: ExerciseLibraryExercise) {
    return (
        <ContentCard
            mistakes={props.mistakes}
            videoUrl={props.videoUrl}
            heading={props.name}
            outerChildren={<Link href="/" className="text-xs">Przejdź do szczegółów</Link>}
        >
            <>
                <EngagedMusclesList
                    heading="główne grupy mięśniowe"
                    list={props.primaryMuscles}
                />
                <EngagedMusclesList
                    heading="mięśnie wspierające"
                    list={props.secondaryMuscles}
                />
            </>
        </ContentCard>
    )
}