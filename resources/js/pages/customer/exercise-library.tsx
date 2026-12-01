import { ExerciseLibraryExercise } from "@/components/ui/exercise-library-exercise-card";
import ExerciseLibraryExercisesSection from "@/components/ui/exercise-library-exercises-section";
import ExercisesFilterTopSectionContainer from "@/components/ui/exercises-filter-top-section-container";
import SearchBar from "@/components/ui/search-bar";
import { useFilter } from "@/hooks/use-filter";
import { useFilteredList } from "@/hooks/use-filtered-list";
import AppLayout from "@/layouts/app/app-layout";
import { filterExercises } from "@/utils/modifiers";
import { useRef, useState } from "react";

interface ExerciseLibraryProps {
    initialExercises: ExerciseLibraryExercise[]
}

export default function ExerciseLibrary({
    initialExercises
}: ExerciseLibraryProps) {
    const [searchValue, setSearchValue] = useState<string>('');
    const searchBarRef = useRef<HTMLInputElement>(null);
    const {
        filteredItems: filteredExercises,
        applyFilter
    } = useFilter(initialExercises);
    const exercises = useFilteredList<ExerciseLibraryExercise>({
        initialItems: initialExercises,
        filteredItems: filteredExercises,
        filterFn: filterExercises,
        searchValue: searchValue
    })

    return (
        <AppLayout sidebarVariant="client">
            <div className="flex flex-col gap-4">
                <SearchBar
                    placeholder="Wpisz nazwę ćwiczenia"
                    setValue={setSearchValue}
                    ref={searchBarRef}
                />
                <ExercisesFilterTopSectionContainer
                    exercises={initialExercises}
                    applyFilter={applyFilter}
                />
                <ExerciseLibraryExercisesSection
                    exercises={exercises}
                />
            </div>
        </AppLayout>
    )
}