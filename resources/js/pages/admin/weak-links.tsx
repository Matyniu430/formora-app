import ActionBtn from "@/components/ui/action-btn";
import AddExerciseModal from "@/components/ui/upsert-exercise-modal";
import AdminTableActionBtn from "@/components/ui/admin-table-action-btn";
import { AdminTableCellProps } from "@/components/ui/admin-table-cell";
import AdminTableCellText from "@/components/ui/admin-table-cell-text";
import AdminTableInfoModal from "@/components/ui/admin-table-info-modal";
import AdminTableMediaModal from "@/components/ui/admin-table-media-modal";
import WeakLinkExercisesModal from "@/components/ui/admin-weak-links-exercises-preview-modal";
import DropdownBtns from "@/components/ui/dropdown-btns";
import { testExerciseTypes, weakLinkMuscleGroups, weakLinksDropdownConfigs } from "@/data/exercise";
import AdminTableLayout from "@/layouts/app/admin-table-layout";
import AppLayout from "@/layouts/app/app-layout";
import ClientTopBtnFlexLayout from "@/layouts/app/client-top-btn-flex-layout";
import { CurrentFilter, FilterExercises } from "@/types";
import { getPlainValue } from "@/utils/formatters";
import { createModalReducer, createSetModalToggle } from "@/utils/modals";
import { useEffect, useReducer, useRef, useState } from "react";
import UpsertExerciseModal from "@/components/ui/upsert-exercise-modal";
import { DropdownBtnsContext } from "@/contexts/dropdownBtnsContext";
import { filterItems } from "@/utils/modifiers";
import { createPortal } from "react-dom";
import LoadingOverlay from "@/components/ui/loading-overlay";
import { exercisesAPI } from "@/api/exercises";
import AdminCrudInfoFlexLayout from "@/layouts/app/admin-crud-info-flex-layout";
import { AdminWeakLinkExercise, UpdatedAdminExercise } from "@/types/admin/exercise";

type ModalType =
    | "video"
    | "details"
    | "edit"
    | "innerExercises"
    | "addTest"
    | "addExercise"

interface AdminWeakLinksProps {
    initialExercises: AdminWeakLinkExercise[]
}

export default function AdminWeakLinks({
    initialExercises
}: AdminWeakLinksProps) {
    const modalReducer = createModalReducer<ModalType>();
    const [searchValue, setSearchValue] = useState<string>('');
    const searchBarRef = useRef<HTMLInputElement>(null);
    const [modalState, dispatch] = useReducer(modalReducer, {
        video: null,
        details: null,
        edit: null,
        innerExercises: null,
        addExercise: null,
        addTest: null
    });
    const setModalToggle = createSetModalToggle<ModalType>(dispatch);
    const [initialExercisesArr, setInitialExercisesArr] = useState<AdminWeakLinkExercise[]>([...initialExercises]);
    const [exercises, setExercises] = useState([...initialExercisesArr]);
    const [exercisesDisplayToggle, setExercisesDisplayToggle] = useState<boolean>(true);
    const [testsDisplayToggle, setTestsDisplayToggle] = useState<boolean>(true);
    useEffect(() => {
        if (exercisesDisplayToggle && testsDisplayToggle) {
            filterExercises({
                arr: initialExercisesArr
            });
            return;
        }
        if (exercisesDisplayToggle) {
            filterExercises(
                {
                    arr: [...initialExercisesArr].filter(e => e.modalType === "exercise-test")
                }
            );
            return;
        }
        if (testsDisplayToggle) {
            filterExercises({ arr: [...initialExercisesArr].filter(e => e.modalType === "test-exercise") });
            return;
        }
        setExercises([...initialExercisesArr]);
    }, [exercisesDisplayToggle, testsDisplayToggle]);
    const [currentFilters, setCurrentFilters] = useState<CurrentFilter[]>([]);
    const filterExercises = ({
        key,
        value,
        arr
    }: FilterExercises) => {
        const result = filterItems({
            key: key ? key : undefined,
            value: value ? value : undefined,
            filters: currentFilters,
            arr: arr ? arr : initialExercisesArr
        });
        setCurrentFilters(result.filters);
        setExercises(result.items);
    }
    useEffect(() => {
        const plainSearchValue = getPlainValue(searchValue);
        let allExercises: AdminWeakLinkExercise[] = [];
        let exercisesArr: AdminWeakLinkExercise[] = [];
        let testsArr: AdminWeakLinkExercise[] = [];
        if (exercisesDisplayToggle) {
            exercisesArr = filterExercisesBySearchValue(initialExercisesArr, plainSearchValue, 'test-exercise');
        }
        if (testsDisplayToggle) {
            testsArr = filterExercisesBySearchValue(initialExercisesArr, plainSearchValue, "exercise-test");
        }
        allExercises.push(...exercisesArr, ...testsArr);
        setExercises(allExercises);
    }, [searchValue, initialExercisesArr]);
    const filterExercisesBySearchValue = (arr: AdminWeakLinkExercise[], searchValue: string, mode: "exercise-test" | "test-exercise") => {
        return arr.map(e => e).filter(e => {
            const name = getPlainValue(e.name);
            const id = getPlainValue(e.id!.toString());
            const primaryMuscles = e.primaryMuscles.map((m) => {
                return getPlainValue(m);
            })
            if ((name.includes(searchValue) ||
                primaryMuscles.includes(searchValue) ||
                id.includes(searchValue)) && e.modalType === mode
            ) {
                return true;
            }
        })
    }

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [crudInfo, setCrudInfo] = useState<string | undefined>();

    const updateExercises = (exercises: UpdatedAdminExercise) => {
        setInitialExercisesArr(exercises as AdminWeakLinkExercise[]);
    }
    const adminTableExercisesCells: AdminTableCellProps[] = [
        {
            heading: "id",
            records: exercises.map((e) => {
                return {
                    children: <AdminTableCellText text={e.id!.toString()} />
                }
            })
        },
        {
            heading: "nazwa",
            records: exercises.map((e) => {
                return {
                    children: <AdminTableCellText text={e.name.toString()} />
                }
            })
        },
        {
            heading: "film",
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
            heading: "główne gr. mś",
            records: exercises.map((e) => {
                return {
                    children: <AdminTableCellText text={e.primaryMuscles.join(", ")} />
                }
            })
        },
        {
            heading: "instrukcja",
            records: exercises.map((e, i) => {
                return {
                    children:
                        <AdminTableInfoModal
                            setModalToggle={(modalType: string, index: number | null) => { setModalToggle(modalType as ModalType, index) }}
                            name={e.name}
                            modalIndex={modalState.details}
                            info={e.details}
                            type="details"
                            heading="instrukcja wykonania"
                            index={i}
                        />
                }
            })
        },
        {
            heading: `${exercisesDisplayToggle && testsDisplayToggle ? "ćwiczenia/testy" : (testsDisplayToggle ? "ćwiczenia" : "testy")}`,
            records: exercises.map((e, i) => {
                return {
                    children:
                        <>
                            <AdminTableActionBtn text="zobacz" action={() => { setModalToggle("innerExercises", i) }} />
                            {modalState.innerExercises === i ?
                                <WeakLinkExercisesModal
                                    type="admin"
                                    setModalToggle={() => { setModalToggle("innerExercises", null) }}
                                    heading={e.modalType === "exercise-test" ? "testy" : "ćwiczenia"}
                                    exercises={e.innerExercises}
                                /> :
                                null}
                        </>
                }
            })
        },
        {
            heading: "cel",
            records: exercises.map((e) => {
                return {
                    children: <AdminTableCellText text={e.type} />
                }
            })
        },
        {
            heading: "typ",
            records: exercises.map((e) => {
                return {
                    children: <AdminTableCellText text={e.modalType === "test-exercise" ? "test" : "ćwiczenie"} />
                }
            })
        },
        {
            heading: "edycja",
            records: exercises.map((e, i) => {
                return {
                    children:
                        <>
                            <AdminTableActionBtn text="edytuj" action={() => { setModalToggle("edit", i) }} />
                            {modalState.edit === i ?
                                <UpsertExerciseModal
                                    mode="edit"
                                    setCrudInfo={setCrudInfo}
                                    updateExercises={updateExercises}
                                    setIsLoading={setIsLoading}
                                    modalType={e.modalType}
                                    objects={e.innerExercises.map(e => {
                                        return {
                                            ...e,
                                            type: testExerciseTypes.map(((t, i) => {
                                                if (typeof e.type === "string" && t.includes(e.type)) {
                                                    return i;
                                                }
                                                return null
                                            })).filter(t => t !== null),
                                            primaryMuscles: weakLinkMuscleGroups.map((g, i) => {
                                                if (e.primaryMuscles.includes(g)) return i;
                                                return null
                                            }).filter(g => g !== null)
                                        }
                                    })}
                                    object={e}
                                    setModalToggle={() => { setModalToggle("edit", null) }}
                                /> :
                                null}
                        </>
                }
            })
        },
        {
            heading: 'usuń',
            records: exercises.map((e, i) => {
                return {
                    children:
                        <>
                            <AdminTableActionBtn text="usuń" action={async () => {
                                await exercisesAPI.removeExercise<AdminWeakLinkExercise>({
                                    setIsLoading: setIsLoading,
                                    id: e.id!,
                                    type: e.modalType,
                                    initialExercisesArr: initialExercisesArr.map(e => e),
                                    setInitialExercisesArr: setInitialExercisesArr,
                                    setCrudInfo: setCrudInfo,
                                    name: e.name
                                })
                            }} />
                        </>
                }
            })
        }
    ]
    const actionBtns = [{
        text: `${exercisesDisplayToggle ? "ćwiczenia - zaznaczone" : "ćwiczenia"}`,
        action: () => { setExercisesDisplayToggle(!exercisesDisplayToggle) },
    },
    {
        text: `${testsDisplayToggle ? "testy - zaznaczone" : "testy"}`,
        action: () => { setTestsDisplayToggle(!testsDisplayToggle) },
    },
    {
        text: `dodaj ćwiczenie`,
        action: () => { setModalToggle("addExercise", 1); setModalToggle('addTest', 0) },
    }
        , {
        text: `dodaj test`,
        action: () => { setModalToggle("addTest", 1); setModalToggle('addExercise', 0) },
    }];

    return (
        <AppLayout sidebarVariant="admin">
            <AdminCrudInfoFlexLayout
                setCrudInfo={setCrudInfo}
                crudInfo={crudInfo}
            >
                <AdminTableLayout
                    setSearchValue={setSearchValue}
                    ref={searchBarRef}
                    colsCount={10}
                    cells={adminTableExercisesCells}
                    heading="Testy I Ćwiczenia Do Słabych Ogniw"
                >
                    <ClientTopBtnFlexLayout>
                        <DropdownBtnsContext value={{
                            items: exercises,
                            setItems: (key: string, value: string) => {
                                filterExercises({
                                    key: key,
                                    value: value
                                });
                            },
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
                        {actionBtns.map((b, i) => (
                            <ActionBtn text={b.text} action={b.action} key={`${b} ${i}`} />
                        ))}
                        {modalState.addExercise || modalState.addTest ?
                            <AddExerciseModal
                                setCrudInfo={setCrudInfo}
                                setIsLoading={setIsLoading}
                                mode="create"
                                updateExercises={updateExercises}
                                setModalToggle={() => { modalState.addExercise ? setModalToggle("addExercise", 0) : setModalToggle("addTest", 0) }}
                                modalType={modalState.addExercise ? "exercise-test" : "test-exercise"}
                            /> : null
                        }
                    </ClientTopBtnFlexLayout>
                </AdminTableLayout>
            </AdminCrudInfoFlexLayout>
            {createPortal(<LoadingOverlay isLoading={isLoading} />, document.body)}
        </AppLayout>
    )
}