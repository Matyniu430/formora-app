import AdminTableActionBtn from "@/components/ui/admin-table-action-btn";
import { AdminTableCellProps } from "@/components/ui/admin-table-cell";
import AdminTableCellText from "@/components/ui/admin-table-cell-text";
import AdminTableInfoModal from "@/components/ui/admin-table-info-modal";
import AdminTableMediaModal from "@/components/ui/admin-table-media-modal";
import ExerciseMistakesModal from "@/components/ui/exercise-common-mistakes-modal";
import AdminTableLayout from "@/layouts/app/admin-table-layout";
import AppLayout from "@/layouts/app/app-layout";
import { createModalReducer, createSetModalToggle } from "@/utils/modals";
import { useReducer, useRef, useState } from "react";
import UpsertExerciseModal from "@/components/ui/upsert-exercise-modal";
import CrudStatusInfoPopup from "@/components/ui/crud-status-info-popup";
import { exercisesAPI } from "@/api/exercises";
import { createPortal } from "react-dom";
import LoadingOverlay from "@/components/ui/loading-overlay";
import { filterExercises, upsertItem } from "@/utils/modifiers";
import AdminCrudInfoFlexLayout from "@/layouts/app/admin-crud-info-flex-layout";
import { useFilter } from "@/hooks/use-filter";
import { useFilteredList } from "@/hooks/use-filtered-list";
import { AdminExercise, RequiredAdminExercise, UpdatedAdminExercise } from "@/types/admin/exercise";
import ExercisesFilterTopSectionContainer from "@/components/ui/exercises-filter-top-section-container";

interface AdminExercisesProps {
    initialExercises: AdminExercise[],
}

type ModalType =
    | "video"
    | "details"
    | "mistakes"
    | "edit";

export default function AdminExercises({
    initialExercises
}: AdminExercisesProps) {
    const [searchValue, setSearchValue] = useState<string>('');
    const searchBarRef = useRef<HTMLInputElement>(null);
    const modalReducer = createModalReducer<ModalType>();
    const [modalState, dispatch] = useReducer(modalReducer, {
        video: null,
        details: null,
        mistakes: null,
        edit: null,
    });
    const [initialExercisesArr, setInitialExercisesArr] = useState<AdminExercise[]>([...initialExercises]);
    const [crudInfo, setCrudInfo] = useState<string | undefined>();
    const {
        filteredItems: filteredExercises,
        applyFilter
    } = useFilter(initialExercisesArr);
    const updateExercises = (exercise: UpdatedAdminExercise) => {
        exercise = exercise as AdminExercise;
        let exercisesArr = [...initialExercisesArr];
        exercisesArr = upsertItem(exercisesArr, exercise, "id");
        setInitialExercisesArr(exercisesArr);
    }

    const exercises = useFilteredList<AdminExercise>({
        initialItems: initialExercisesArr,
        filteredItems: filteredExercises,
        filterFn: filterExercises,
        searchValue: searchValue
    })
    const setModalToggle = createSetModalToggle<ModalType>(dispatch);

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const adminTableExercisesCells: AdminTableCellProps[] = [
        {
            heading: "Id",
            records: exercises.map((e) => {
                return {
                    children: <AdminTableCellText text={e.id!.toString()} />
                }
            })
        },
        {
            heading: "Nazwa",
            records: exercises.map((e) => {
                return {
                    children: <AdminTableCellText text={e.name.toString()} />
                }
            })
        },
        {
            heading: "Film",
            records: exercises.map((e, i) => {
                return {
                    children:
                        <AdminTableMediaModal
                            modalIndex={modalState.video}
                            type="video"
                            src={e.videoFileSource as string}
                            name={e.name}
                            setModalToggle={(modalType: string, index: number | null) => { setModalToggle(modalType as ModalType, index) }}
                            index={i}
                        />
                }
            })
        },
        {
            heading: "Główne gr. mś",
            records: exercises.map((e) => {
                return {
                    children: <AdminTableCellText text={e.primaryMuscles.join(", ")} />
                }
            })
        },
        {
            heading: "Mś. pomoc.",
            records: exercises.map((e) => {
                return {
                    children: <AdminTableCellText text={e.secondaryMuscles.join(", ")} />
                }
            })
        },
        {
            heading: "szczegóły",
            records: exercises.map((e, i) => {
                return {
                    children:
                        <AdminTableInfoModal
                            setModalToggle={(modalType: string, index: number | null) => { setModalToggle(modalType as ModalType, index) }}
                            name={e.name}
                            modalIndex={modalState.details}
                            info={e.details}
                            index={i}
                            type="details"
                            heading="szczegóły ćwiczenia"
                        />
                }
            })
        },
        {
            heading: "Najczęstsze błędy",
            records: exercises.map((e, i) => {
                return {
                    children:
                        <>
                            <AdminTableActionBtn text="zobacz" action={() => { setModalToggle("mistakes", i) }} />
                            {modalState.mistakes === i ?
                                <ExerciseMistakesModal
                                    isAdmin={true}
                                    setModalToggle={() => { setModalToggle("mistakes", null) }}
                                    mistakes={e.mistakes}
                                    heading={`${e.name} - błędy`}
                                /> :
                                null}
                        </>
                }
            })
        },
        {
            heading: "rodzaj",
            records: exercises.map((e) => {
                return {
                    children: <AdminTableCellText text={e.type} />
                }
            })
        },
        {
            heading: "edycja",
            records: exercises.map((e, i) => {
                const { mistakes, id, ...exercise } = e;
                return {
                    children:
                        <>
                            <AdminTableActionBtn text="edytuj" action={() => { setModalToggle("edit", i) }} />
                            {modalState.edit === i ?
                                <UpsertExerciseModal
                                    mode="edit"
                                    setIsLoading={setIsLoading}
                                    modalType="default-exercise"
                                    objects={mistakes}
                                    updateExercises={updateExercises}
                                    object={exercise as RequiredAdminExercise}
                                    setModalToggle={() => { setModalToggle("edit", null) }}
                                    setCrudInfo={setCrudInfo}
                                /> :
                                null}
                        </>
                }
            })
        },
        {
            heading: "usuń",
            records: exercises.map((e, i) => {
                return {
                    children:
                        <>
                            <AdminTableActionBtn text="usuń" action={async () => {
                                await exercisesAPI.removeExercise<AdminExercise>({
                                    setIsLoading,
                                    id: e.id!,
                                    initialExercisesArr: [...initialExercisesArr],
                                    setInitialExercisesArr,
                                    type: "default-exercise",
                                    setCrudInfo,
                                    name: e.name
                                });
                            }} />
                        </>
                }
            })
        }
    ];

    return (
        <AppLayout sidebarVariant="admin">
            <AdminCrudInfoFlexLayout
                crudInfo={crudInfo}
                setCrudInfo={setCrudInfo}
            >
                <AdminTableLayout
                    setSearchValue={setSearchValue}
                    ref={searchBarRef}
                    colsCount={10}
                    cells={adminTableExercisesCells}
                    heading="Ćwiczenia"
                >
                    <ExercisesFilterTopSectionContainer
                        exercises={exercises}
                        applyFilter={applyFilter}
                        isAdmin={true}
                        setIsLoading={setIsLoading}
                        setCrudInfo={setCrudInfo}
                        updateExercises={updateExercises}
                    />
                </AdminTableLayout>
                <CrudStatusInfoPopup setInfo={setCrudInfo} info={crudInfo} />
            </AdminCrudInfoFlexLayout>
            {createPortal(<LoadingOverlay isLoading={isLoading} />, document.body)}
        </AppLayout>
    )
}