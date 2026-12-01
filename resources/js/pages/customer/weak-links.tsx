import DropdownBtns from "@/components/ui/dropdown-btns";
import Heading from "@/components/ui/heading";
import WeakLinkExercisesLayout from "@/components/ui/weak-link-exercises-layout";
import { DropdownBtnsContext } from "@/contexts/dropdownBtnsContext";
import { weakLinksDropdownConfigs } from "@/data/exercise";
import { useFilter } from "@/hooks/use-filter";
import AppLayout from "@/layouts/app/app-layout";
import ClientTopBtnFlexLayout from "@/layouts/app/client-top-btn-flex-layout";
import { BaseWeakLinkExercise } from "@/types/customer";
import { useState } from "react";

type TestExercise = (BaseWeakLinkExercise & {
    testIds: number[]
});

type ExerciseTest = (BaseWeakLinkExercise & {
    exerciseIds: number[]
});

interface WeakLinksProps {
    initialTestExercises: TestExercise[],
    initialExerciseTests: ExerciseTest[]
}

export type CustomerWeakLinkExercise = TestExercise | ExerciseTest;

export default function WeakLinks({
    initialTestExercises,
    initialExerciseTests
}: WeakLinksProps) {
    const [initialAllExercises, setInitialAllExercises] = useState<(CustomerWeakLinkExercise)[]>([
        ...initialExerciseTests,
        ...initialTestExercises
    ]);

    const {
        filteredItems: filteredExercises,
        applyFilter
    } = useFilter(initialAllExercises);

    return (
        <AppLayout sidebarVariant="client">
            <div className="flex flex-col gap-8">
                <ClientTopBtnFlexLayout>
                    <DropdownBtnsContext value={{
                        items: filteredExercises,
                        setItems: applyFilter,
                        indexes: [
                            {
                                label: "grupa mięśniowa",
                                key: "primaryMuscles"
                            },
                            {
                                label: "typ",
                                key: "type"
                            }
                        ]
                    }}>
                        <DropdownBtns dropdownConfigs={weakLinksDropdownConfigs} />
                    </DropdownBtnsContext>
                </ClientTopBtnFlexLayout>
                <Heading text="testy" />
                <WeakLinkExercisesLayout
                    exercises={filteredExercises.filter(e => 'exerciseIds' in e)}
                    innerExercises={initialTestExercises}
                    filterFn={(t: CustomerWeakLinkExercise,e : CustomerWeakLinkExercise) => (t as ExerciseTest).exerciseIds.includes(e.id)}
                />
                <Heading text="ćwiczenia" />
                <WeakLinkExercisesLayout
                    exercises={filteredExercises.filter(t => 'testIds' in t)}
                    innerExercises={initialExerciseTests}
                    filterFn={(e: CustomerWeakLinkExercise,t : CustomerWeakLinkExercise) => (e as TestExercise).testIds.includes(t.id)}
                />
            </div>
        </AppLayout>
    )
}