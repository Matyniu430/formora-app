import { supplementsAPI } from "@/api/supplements";
import UpsertUserDietModal from "@/components/ui/upsert-user-diet-modal";
import UpsertUserPeriodizationModal from "@/components/ui/upsert-user-periodization-modal";
import UpsertUserSupplementModal from "@/components/ui/upsert-user-supplement-modal";
import UpsertUserTrainingModal from "@/components/ui/upsert-user-training-modal";
import AdminTableActionBtn from "@/components/ui/admin-table-action-btn";
import { AdminTableCellProps } from "@/components/ui/admin-table-cell";
import AdminTableCellText from "@/components/ui/admin-table-cell-text";
import LoadingOverlay from "@/components/ui/loading-overlay";
import UserQuestionnaireModal from "@/components/ui/user-questionnaire-modal";
import { muscleImbalanceOptions, periodizationTypeOptions } from "@/data/periodization";
import { trainingGoalOptions, trainingTypes } from "@/data/training";
import AdminCrudInfoFlexLayout from "@/layouts/app/admin-crud-info-flex-layout";
import AdminTableLayout from "@/layouts/app/admin-table-layout";
import AppLayout from "@/layouts/app/app-layout";
import { getPlainValue } from "@/utils/formatters";
import { createModalReducer, createSetModalToggle } from "@/utils/modals";
import { JSX, useEffect, useReducer, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AdminUpdatedSupplement, BareAdminSupplement } from "@/types/admin/supplement";
import { AdminTypePageUser } from "@/types/admin";
import { AdminUpdatedTraining, SelectedDayTrainingTypeOptionIndex } from "@/types/admin/training";
import { AdminModalPeriodization, AdminUpdatedPeriodization } from "@/types/admin/periodization";
import { AdminUpdatedDiet } from "@/types/admin/diet";
import Modal from "@/layouts/app/modal";
import ChatCard from "@/components/ui/chat-card";
import ModalsStackModal from "@/components/ui/modals-stack-modal";
import AdminPlanChangeRequestModal from "@/components/ui/admin-plan-change-request-modal";
import DishChangeRequestsModal from "@/components/ui/dish-change-requests-modal";
import { Pagination } from "@/types";
import { cuisines, dietTypes, intolerances, spoonacularCuisines, spoonacularDietTypes, spoonacularIntolerances } from "@/data/diet";
import { getPolishNameFilter } from "@/utils/modifiers";

type ModalType =
    | "questionnaire"
    | "diet"
    | "training"
    | "periodization"
    | "chat"
    | "supplement"
    | "trainingChangeRequest"
    | "dietChangeRequest"
    | "mealChangeRequests"

interface AdminUsersProps {
    currentlyLoggedAdminUserId: number;
    initialUsers: AdminTypePageUser[];
    pagination: Pagination
}

export default function AdminUsers({
    currentlyLoggedAdminUserId,
    initialUsers,
    pagination
}: AdminUsersProps) {
    const [searchValue, setSearchValue] = useState("");
    const searchBarRef = useRef<HTMLInputElement>(null);
    const modalReducer = createModalReducer<ModalType>();
    const [modalState, dispatch] = useReducer(modalReducer, {
        questionnaire: null,
        diet: null,
        training: null,
        periodization: null,
        supplement: null,
        chat: null,
        dietChangeRequest: null,
        trainingChangeRequest: null,
        mealChangeRequests: null
    });
    const setModalToggle = createSetModalToggle<ModalType>(dispatch);

    const [allSupplements, setAllSupplements] = useState<BareAdminSupplement[]>([]);
    const [users, setUsers] = useState<AdminTypePageUser[]>(initialUsers);
    const [isLoading, setIsLoading] = useState(false);
    const [crudInfo, setCrudInfo] = useState<string | undefined>();

    useEffect(() => {
        supplementsAPI.all().then((res) => {
            if (typeof res !== "string") setAllSupplements(res as BareAdminSupplement[]);
        });
    }, []);

    useEffect(() => {
        const plain = getPlainValue(searchValue);
        setUsers(
            initialUsers.filter((u) =>
                [u.name, u.email, u.phoneNumber].some((f) =>
                    getPlainValue(f).includes(plain)
                )
            )
        );
    }, [searchValue, initialUsers]);

    const updateUserField = <T extends keyof AdminTypePageUser>(
        customerId: number,
        key: T,
        value: AdminTypePageUser[T]
    ) => {
        setUsers((prev) =>
            prev.map((u) => (u.id === customerId ? { ...u, [key]: value } : u))
        );
    };

    const updateUserTraining = (t: AdminUpdatedTraining) =>
        updateUserField(t.customerId, "training", t.training);
    const updateUserPeriodization = (p: AdminUpdatedPeriodization) =>
        updateUserField(p.customerId, "periodization", p.periodization);
    const updateUserDiet = (d: AdminUpdatedDiet) =>
        updateUserField(d.customerId, "diet", d.diet);
    const updateUserSupplements = (s: AdminUpdatedSupplement) =>
        updateUserField(s.customerId, "supplementIds", s.supplementIds);
    const updateUserTrainingPlanChangeRequest = (customerId: number) => {
        updateUserField(customerId, 'trainingPlanChangeRequest', undefined)
    }
    const updateUserDietChangeRequest = (customerId: number) => {
        updateUserField(customerId, 'dietChangeRequest', undefined)
    }
    const updateUserDishChangeRequests = (customerId: number) => {
        const customerDiet = users.filter(u => u.id === customerId)[0].diet;
        customerDiet!.mealChangeRequests = [];
        updateUserField(customerId, 'diet', customerDiet);
    }
    const renderBtnWithModal = (
        key: ModalType,
        i: number,
        btnText: string,
        modal: JSX.Element | null
    ) => {
        const isDisabled = getPlainValue(btnText) === "brak";
        return (
            <>
                <AdminTableActionBtn text={btnText} disabled={isDisabled} className={`${isDisabled ? 'bg-btn-blocked' : ''}`} action={() => setModalToggle(key, i)} />
                {modalState[key] === i ? modal : null}
            </>
        )
    };
    const cells: AdminTableCellProps[] = [
        {
            heading: "id",
            records: users.map((u) => ({
                children: <AdminTableCellText text={u.id.toString()} />,
            })),
        },
        {
            heading: "e-mail",
            records: users.map((u) => ({
                children: <AdminTableCellText text={u.email} />,
            })),
        },
        {
            heading: "imię",
            records: users.map((u) => ({
                children: <AdminTableCellText text={u.name} />,
            })),
        },
        {
            heading: "nr tel",
            records: users.map((u) => ({
                children: <AdminTableCellText text={u.phoneNumber} />,
            })),
        },
        {
            heading: "dieta",
            records: users.map((u, i) => ({
                children: renderBtnWithModal(
                    "diet",
                    i,
                    u.diet ? "edytuj" : "stwórz",
                    <UpsertUserDietModal
                        customerId={u.id}
                        setCrudInfo={setCrudInfo}
                        mode={u.diet ? "edit" : "create"}
                        diet={u.diet}
                        updateDiet={updateUserDiet}
                        setIsLoading={setIsLoading}
                        setModalToggle={() => setModalToggle("diet", null)}
                    />
                ),
            })),
        },
        {
            heading: "trening",
            records: users.map((u, i) => ({
                children: renderBtnWithModal(
                    "training",
                    i,
                    u.training ? "edytuj" : "stwórz",
                    <UpsertUserTrainingModal
                        type="training"
                        training={u.training ? {
                            ...u.training,
                            selectedDayTrainingTypeOptionIndexes: u.training.dayTrainingTypes!.map((t) => ({
                                dayIndex: t.dayIndex,
                                indexes: trainingTypes
                                    .map((type, idx) => (type === t.value ? idx : null))
                                    .filter((x) => x !== null) as number[],
                            })),
                            selectedTrainingGoalOptionIndexes: trainingGoalOptions.map((o, i) => {
                                if (o === u.training!.trainingGoal!) {
                                    return i;
                                }
                                return null;
                            }).filter(o => o !== null)
                        } : undefined}
                        setIsLoading={setIsLoading}
                        mode={u.training ? "edit" : "create"}
                        customerId={u.id}
                        setCrudInfo={setCrudInfo}
                        updateTraining={updateUserTraining}
                        setModalToggle={() => setModalToggle("training", null)}
                    />
                ),
            })),
        },
        {
            heading: "periodyzacja",
            records: users.map((u, i) => {
                const p = u.periodization;
                let modalPeriodization: AdminModalPeriodization | undefined;
                if (p) {
                    const mapIdx = (arr: string[], val: string) =>
                        arr.map((o, idx) => (o === val ? idx : null)).filter((x) => x !== null);
                    modalPeriodization = {
                        selectedHasUserMuscleImbalanceOptionIndexes: mapIdx(
                            muscleImbalanceOptions,
                            p.selectedHasUserMuscleImbalance
                        ),
                        selectedPeriodizationTypeOptionIndexes: mapIdx(
                            periodizationTypeOptions,
                            p.selectedPeriodizationType
                        ),
                        selectedMesocyclesOptionIndexes: p.selectedMesocyclesOptionIndexes,
                        microcyclesInMesocycles: p.microcyclesInMesocycles,
                        startDate: p.startDate,
                        endDate: p.endDate,
                        requestTrainings: p.requestTrainings,
                        trainings: p.clientTrainings.map((t) => {
                            if (t.selectedDayTrainingTypeOptionIndexes) return t;
                            const indexes: SelectedDayTrainingTypeOptionIndex[] = t.dayTrainingTypes!
                                .map((dt) => {
                                    const idx = trainingTypes.findIndex((ty) => ty === dt.value);
                                    return idx !== -1 ? { dayIndex: dt.dayIndex, indexes: [idx] } : null;
                                })
                                .filter(Boolean) as SelectedDayTrainingTypeOptionIndex[];
                            return { ...t, selectedDayTrainingTypeOptionIndexes: indexes };
                        }),
                    };
                }
                return {
                    children: renderBtnWithModal(
                        "periodization",
                        i,
                        p ? "edytuj" : "stwórz",
                        <UpsertUserPeriodizationModal
                            customerId={u.id}
                            setCrudInfo={setCrudInfo}
                            periodization={modalPeriodization}
                            updatePeriodization={updateUserPeriodization}
                            mode={p ? "edit" : "create"}
                            setIsLoading={setIsLoading}
                            setModalToggle={() => setModalToggle("periodization", null)}
                        />
                    ),
                };
            }),
        },
        {
            heading: "suplementacja",
            records: users.map((u, i) => {
                const isEdit = u.supplementIds?.length;
                return {
                    children: renderBtnWithModal(
                        "supplement",
                        i,
                        isEdit ? "edytuj" : "stwórz",
                        <UpsertUserSupplementModal
                            customerId={u.id}
                            userSupplementIds={u.supplementIds || undefined}
                            updateSupplements={updateUserSupplements}
                            setCrudInfo={setCrudInfo}
                            allSupplements={[...allSupplements]}
                            setIsLoading={setIsLoading}
                            mode={isEdit ? "edit" : "create"}
                            setModalToggle={() => setModalToggle("supplement", null)}
                        />
                    ),
                };
            }),
        },
        {
            heading: "formularz",
            records: users.map((u, i) => {
                const userQuestionnaire = u.questionnaire;
                const questionnaireObj = {
                    ...userQuestionnaire
                }
                if (userQuestionnaire.allergies) {
                    questionnaireObj.allergies = userQuestionnaire.allergies.map((a) => {
                        return getPolishNameFilter(a, spoonacularIntolerances, intolerances);
                    }).filter(a => a !== null);
                }
                if (userQuestionnaire.preferredCuisines) {
                    questionnaireObj.preferredCuisines = userQuestionnaire.preferredCuisines.map(c => {
                        return getPolishNameFilter(c, spoonacularCuisines, cuisines);
                    }).filter(c => c !== null);
                }
                if (userQuestionnaire.preferredDietType) {
                    questionnaireObj.preferredDietType = dietTypes[spoonacularDietTypes.findIndex(t => t === userQuestionnaire.preferredDietType)];
                }
                return {
                    children: renderBtnWithModal(
                        "questionnaire",
                        i,
                        "otwórz",
                        <UserQuestionnaireModal
                            questionnaire={questionnaireObj}
                            setModalToggle={() => setModalToggle("questionnaire", null)}
                        />
                    ),
                }
            }),
        },
        {
            heading: "czat",
            records: users.map((u, i) => ({
                children: renderBtnWithModal(
                    "chat",
                    i,
                    "otwórz",
                    <ModalsStackModal setModalStackToggle={() => setModalToggle("chat", null)}>
                        <Modal heading={`czat z ${u.name}`}>
                            <ChatCard
                                setCrudInfo={setCrudInfo}
                                isAdmin
                                senderId={currentlyLoggedAdminUserId}
                                receiverId={u.userId}
                            />
                        </Modal>
                    </ModalsStackModal>
                ),
            })),
        },
        {
            heading: "prośba zmiany treningu",
            records: users.map((u, i) => {
                const req = u.trainingPlanChangeRequest;
                return {
                    children: renderBtnWithModal(
                        "trainingChangeRequest",
                        i,
                        req ? "otwórz" : "brak",
                        req ? (
                            <AdminPlanChangeRequestModal
                                customerId={u.id}
                                id={req.id}
                                type="training"
                                reason={req.reason}
                                newType={req.newType}
                                newGoal={req.newGoal}
                                setModalToggle={() => setModalToggle("trainingChangeRequest", null)}
                                updateUserRequest={updateUserTrainingPlanChangeRequest}
                                setCrudInfo={setCrudInfo}
                                setIsLoading={setIsLoading}
                            />
                        ) : null
                    ),
                };
            }),
        },
        {
            heading: "prośba zmiany diety",
            records: users.map((u, i) => {
                const req = u.dietChangeRequest;
                return {
                    children: renderBtnWithModal(
                        "dietChangeRequest",
                        i,
                        req ? "otwórz" : "brak",
                        req ? (
                            <AdminPlanChangeRequestModal
                                customerId={u.id}
                                id={req.id}
                                type="diet"
                                reason={req.reason}
                                newType={req.newType}
                                newGoal={req.newGoal}
                                setModalToggle={() => setModalToggle("dietChangeRequest", null)}
                                updateUserRequest={updateUserDietChangeRequest}
                                setCrudInfo={setCrudInfo}
                                setIsLoading={setIsLoading}
                            />
                        ) : null
                    ),
                };
            }),
        },
        {
            heading: "prośby zmiany dań",
            records: users.map((u, i) => {
                const diet = u.diet;
                let reqs = [];
                if (diet) {
                    reqs = diet.mealChangeRequests;
                }
                return {
                    children: renderBtnWithModal(
                        "mealChangeRequests",
                        i,
                        reqs.length > 0 ? "otwórz" : "brak",
                        reqs.length > 0 ? (
                            <DishChangeRequestsModal
                                updateUserDishChangeRequests={updateUserDishChangeRequests}
                                setCrudInfo={setCrudInfo}
                                setModalToggle={() => { setModalToggle("mealChangeRequests", null) }}
                                setIsLoading={setIsLoading}
                                customerId={u.id}
                                mealChangeRequests={diet!.mealChangeRequests}
                            />
                        ) : null
                    ),
                };
            }),
        }
    ];

    return (
        <AppLayout sidebarVariant="admin">
            <AdminCrudInfoFlexLayout setCrudInfo={setCrudInfo} crudInfo={crudInfo}>
                <AdminTableLayout
                    ref={searchBarRef}
                    cells={cells}
                    colsCount={12}
                    heading="Użytkownicy"
                    setSearchValue={setSearchValue}
                    pagination={pagination}
                />
            </AdminCrudInfoFlexLayout>
            {createPortal(<LoadingOverlay isLoading={isLoading} />, document.body)}
        </AppLayout>
    );
}
