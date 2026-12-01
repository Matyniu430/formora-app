import { BaseWeakLinkExercise } from "@/types/customer";
import ContentCard from "./content-card";
import EngagedMusclesList from "./engaged-muscles-list";

interface WeakLinkExerciseCardProps {
    name: string,
    videoUrl: string,
    innerExercises: BaseWeakLinkExercise[],
    details: string,
    primaryMuscles: string[],
    type: string,
    innerExercisesType: "test" | "exercise",
    index: number,
}

export default function WeakLinkExerciseCard({
    name,
    videoUrl,
    innerExercises,
    details,
    primaryMuscles,
    innerExercisesType,
    type,
    index
} : WeakLinkExerciseCardProps) {
    return (
        <ContentCard
            heading={name}
            index={index}
            videoUrl={videoUrl}
            innerExercises={innerExercises}
            innerExercisesType={innerExercisesType}
        >
            <p>{details}</p>
            <EngagedMusclesList
                heading="główne grupy mięśniowe"
                list={primaryMuscles}
            />
            <p className="card-heading">typ</p>
            <p className="text-xs card p-2 shadow-none max-w-[fit-content] text-nowrap" >{type}</p>
        </ContentCard>
    )
}