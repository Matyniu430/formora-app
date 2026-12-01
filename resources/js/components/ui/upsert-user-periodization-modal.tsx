import Modal from "@/layouts/app/modal";
import React, { useEffect, useReducer, useState } from "react";
import MicrocycleInput from "./microcycle-input";
import ModalsStackModal from "./modals-stack-modal";
import { createPortal } from "react-dom";
import PlusToggleCard from "./plus-toggle-card";
import UpsertUserPeriodizationModalInputs from "./upsert-user-periodization-modal-inputs";
import MicrocycleUpsertUserTrainingModal from "./microcycle-add-user-training-modal";
import ActionBtn from "./action-btn";
import InputLikeCard from "./input-like-container";
import { InputProps, NonFileInputProps } from "./input";
import { periodizationsAPI } from "@/api/periodizations";
import { filterArrItemsByIndex } from "@/utils/modifiers";
import { mesocyclesOptions, muscleImbalanceOptions, periodizationTypeOptions } from "@/data/periodization";
import ValidationErr from "./validation-err";
import { SetCrudInfo, SetIsLoading, UpsertMode } from "@/types";
import { AddPeriodizationTrainingModalTraining, AdminModalPeriodization, AdminUpdatedPeriodization, MicrocyclesInMesocycles, PeriodizationType } from "@/types/admin/periodization";
import { OptionInputPropsPartial, OptionInputState } from "@/types";
import { RequestTrainings, UpsertClientTrainings, UpsertRequestTrainings, UpsertUserTrainingModalTraining } from "@/types/admin/training";

interface UpsertUserPeriodizationModalProps {
    customerId: number,
    setModalToggle: React.Dispatch<React.SetStateAction<number | null>>,
    setCrudInfo: SetCrudInfo,
    setIsLoading: SetIsLoading,
    updatePeriodization: (updatedPeriodization: AdminUpdatedPeriodization) => void,
    periodization?: AdminModalPeriodization,
    mode: UpsertMode
}

export interface SelectedMesocycleMicrocycleIndex {
    mescocycleIndex: number,
    index: number
}

type PeriodizationState = AdminModalPeriodization & {
    selectedMesocycleMicrocycleIndex?: SelectedMesocycleMicrocycleIndex;
    optionInputs: OptionInputPropsPartial[];
    inputs: InputProps[];
}

type PeriodizationAction =
    | { type: "SET_PERIODIZATION_TYPE"; payload: number[] }
    | { type: "SET_MUSCLE_IMBALANCE"; payload: number[] }
    | { type: "SET_SELECTED_MESOCYCLES"; payload: number[] }
    | { type: "SET_MICROCYCLES"; payload: MicrocyclesInMesocycles[] }
    | { type: "SET_SELECTED_MICROCYCLE"; payload?: SelectedMesocycleMicrocycleIndex }
    | { type: "SET_OPTION_INPUTS"; payload: OptionInputPropsPartial[] }
    | { type: "SET_INPUTS"; payload: InputProps[] }
    | { type: "SET_REQUEST_TRAININGS", payload: RequestTrainings[] }
    | { type: "SET_TRAININGS", payload: AddPeriodizationTrainingModalTraining[] }
    | { type: "SET_START_DATE", payload: string }
    | { type: "SET_END_DATE", payload: string }

function periodizationReducer(state: PeriodizationState, action: PeriodizationAction): PeriodizationState {
    switch (action.type) {
        case "SET_PERIODIZATION_TYPE":
            return { ...state, selectedPeriodizationTypeOptionIndexes: action.payload };
        case "SET_MUSCLE_IMBALANCE":
            return { ...state, selectedHasUserMuscleImbalanceOptionIndexes: action.payload };
        case "SET_SELECTED_MESOCYCLES":
            return { ...state, selectedMesocyclesOptionIndexes: action.payload };
        case "SET_MICROCYCLES":
            return { ...state, microcyclesInMesocycles: action.payload };
        case "SET_SELECTED_MICROCYCLE":
            return { ...state, selectedMesocycleMicrocycleIndex: action.payload };
        case "SET_OPTION_INPUTS":
            return { ...state, optionInputs: action.payload };
        case "SET_INPUTS":
            return { ...state, inputs: action.payload };
        case "SET_REQUEST_TRAININGS":
            return { ...state, requestTrainings: action.payload };
        case "SET_TRAININGS":
            return { ...state, trainings: action.payload };
        case "SET_START_DATE":
            return { ...state, startDate: action.payload };
        case "SET_END_DATE":
            return { ...state, endDate: action.payload };
        default:
            return state;
    }
}

export default function UpsertUserPeriodizationModal({
    setModalToggle,
    customerId,
    setIsLoading,
    mode,
    periodization,
    setCrudInfo,
    updatePeriodization
}: UpsertUserPeriodizationModalProps) {
    function upsertByIndexes<T>(
        list: T[],
        newItem: T,
        matchFn: (item: T, newItem: T) => boolean
    ): T[] {
        const index = list.findIndex(item => matchFn(item, newItem));
        const updatedList = [...list];
        if (index !== -1) {
            updatedList.splice(index, 1, newItem);
        } else {
            updatedList.push(newItem);
        }

        return updatedList;
    }
    const upsertRequestTrainings = (trainings: RequestTrainings) => {
        const updated = upsertByIndexes(state.requestTrainings, trainings, (item, newItem) =>
            item.mesocycleIndex === newItem.mesocycleIndex &&
            item.microcycleIndex === newItem.microcycleIndex
        );

        dispatch({ type: "SET_REQUEST_TRAININGS", payload: updated });
    };

    const upsertClientTrainings = (trainings: AddPeriodizationTrainingModalTraining) => {
        const updated = upsertByIndexes(state.trainings, trainings, (item, newItem) =>
            item.mesocycleIndex === newItem.mesocycleIndex &&
            item.microcycleIndex === newItem.microcycleIndex
        );
        dispatch({ type: "SET_TRAININGS", payload: updated });
    };

    const [state, dispatch] = useReducer(periodizationReducer, {
        selectedPeriodizationTypeOptionIndexes: periodization ? periodization.selectedPeriodizationTypeOptionIndexes : [],
        selectedHasUserMuscleImbalanceOptionIndexes: periodization ? periodization.selectedHasUserMuscleImbalanceOptionIndexes : [],
        selectedMesocyclesOptionIndexes: periodization ? periodization.selectedMesocyclesOptionIndexes : [],
        microcyclesInMesocycles: periodization ? periodization.microcyclesInMesocycles : [],
        requestTrainings: periodization ? periodization.requestTrainings : [],
        trainings: periodization ? periodization.trainings : [],
        startDate: periodization ? periodization.startDate : '',
        endDate: periodization ? periodization.endDate : '',
        selectedMesocycleMicrocycleIndex: undefined,
        optionInputs: [
            {
                heading: "rodzaj periodyzacji",
                options: periodizationTypeOptions,
                type: "single",
                err: null,
            },
            {
                heading: "czy klient ma dysproporcje mięśniowe?",
                options: muscleImbalanceOptions,
                type: "single",
                err: null,
            },
            {
                heading: "zaznacz mezocykle do przeprowadzenia",
                options: mesocyclesOptions,
                type: "multiple",
                err: null,
            },
        ],
        inputs: [{
            heading: "początek periodyzacji",
            placeholder: "data (dd/mm/rr)",
            value: "",
            setValue: (value: string) => { dispatch({ type: "SET_START_DATE", payload: value }) },
            type: "date",
            ref: React.createRef<HTMLInputElement>(),
            err: null
        }, {
            heading: "koniec periodyzacji",
            placeholder: "data (dd/mm/rr)",
            value: "",
            setValue: (value: string) => { console.log('dwqfq'); dispatch({ type: "SET_END_DATE", payload: value }) },
            type: "date",
            ref: React.createRef<HTMLInputElement>(),
            err: null
        }]
    });
    useEffect(() => {
        const inputs = state.inputs;
        inputs[0].value = state.startDate;
        inputs[1].value = state.endDate;
        dispatch({ type: "SET_INPUTS", payload: inputs });
    }, [state.startDate, state.endDate])
    const optionInputsStates: OptionInputState[] = [{
        selected: state.selectedPeriodizationTypeOptionIndexes,
        setSelected: (arr: number[]) => { dispatch({ type: "SET_PERIODIZATION_TYPE", payload: arr }) },
    }, {
        selected: state.selectedHasUserMuscleImbalanceOptionIndexes,
        setSelected: (arr: number[]) => { dispatch({ type: "SET_MUSCLE_IMBALANCE", payload: arr }) }
    }, {
        selected: state.selectedMesocyclesOptionIndexes,
        setSelected: (arr: number[]) => { dispatch({ type: "SET_SELECTED_MESOCYCLES", payload: arr }) }
    }];

    const updateMicrocycles = (mesocycleIndex: number, value: string) => {
        const amount = parseInt(value);
        if (amount > 0) {
            const existingIndex = state.microcyclesInMesocycles.findIndex(m => m.mesocycleIndex === mesocycleIndex);
            const updatedList = [...state.microcyclesInMesocycles];
            if (existingIndex > -1) {
                const singleList = updatedList[existingIndex];
                const oldMicrocylesAmount = singleList.amount;
                if (oldMicrocylesAmount > amount) {
                    const clientTrainings = state.trainings;
                    const requestTrainings = state.requestTrainings;
                    for (let i = clientTrainings.length - 1; i >= amount; i--) {
                        clientTrainings.splice(i, 1);
                    }
                    for (let i = requestTrainings.length - 1; i >= amount; i--) {
                        requestTrainings.splice(i, 1);
                    }
                    dispatch({ type: "SET_REQUEST_TRAININGS", payload: requestTrainings });
                    dispatch({ type: "SET_TRAININGS", payload: clientTrainings });
                }
                updatedList[existingIndex].amount = amount;
            } else {
                updatedList.push({ mesocycleIndex, amount });
            }
            dispatch({ type: "SET_MICROCYCLES", payload: updatedList });
        }
    };
    const [validationErr,setValidationErr] = useState<string | null>(null);
    const validate = async () => {
        let isErrEncountered = false;
        const inputs = [...state.inputs];
        const updatedInputs = [];
        for (let i = 0; i < inputs.length; i++) {
            const ref = inputs[i].ref.current;
            if (ref) {
                if (ref.value.length === 0) {
                    inputs[i].err = "wprowadź poprawną wartość";
                    isErrEncountered = true;
                } else inputs[i].err = ""
            }
            updatedInputs.push(inputs[i]);
        }
        dispatch({ type: "SET_INPUTS", payload: updatedInputs });

        const optionInputs = [...state.optionInputs];
        const updatedOptionInputs = [];
        const selectedIndexesArr = [state.selectedPeriodizationTypeOptionIndexes, state.selectedHasUserMuscleImbalanceOptionIndexes, state.selectedMesocyclesOptionIndexes];
        for (let i = 0; i < optionInputs.length; i++) {
            if (selectedIndexesArr[i].length === 0) {
                optionInputs[i].err = "wprowadź poprawną wartość";
                isErrEncountered = true;
            } else optionInputs[i].err = "";
            updatedOptionInputs.push(optionInputs[i]);
        }
        dispatch({ type: "SET_OPTION_INPUTS", payload: updatedOptionInputs });
        if (!isErrEncountered) {
            const microcycles = state.microcyclesInMesocycles;
            for (let i = 0;i<microcycles.length;i++) {
                const microcyclesAmount = microcycles[i].amount;
                for (let j = 0;j<microcyclesAmount;j++) {
                    const mesocycleIndex = microcycles[i].mesocycleIndex;
                    const mesocycleName = mesocyclesOptions.filter((_,i) => i === mesocycleIndex)[0];
                    const microcycleTraining = state.trainings.find(t => t.mesocycleIndex === mesocycleIndex && t.microcycleIndex === j);
                    if (!microcycleTraining) {
                        setValidationErr(`dodaj trening dla mikrocyklu ${j + 1} w mezocykl ${mesocycleName}`);
                        isErrEncountered = true;
                    }
                }
            }
            if (isErrEncountered) return;
            setIsLoading(true);
            await periodizationsAPI.upsert({
                customerId,
                periodizationStartDate: state.startDate,
                periodizationEndDate: state.endDate,
                clientTrainings: state.trainings,
                periodizationType: filterArrItemsByIndex(periodizationTypeOptions, state.selectedPeriodizationTypeOptionIndexes)[0],
                hasMuscleImbalance: filterArrItemsByIndex(muscleImbalanceOptions, state.selectedHasUserMuscleImbalanceOptionIndexes)[0],
                trainings: state.requestTrainings,
                mesocycles: mesocyclesOptions.map((o, i) => {
                    if (state.selectedMesocyclesOptionIndexes.includes(i)) {
                        return {
                            index: i,
                            name: o
                        }
                    }
                    return null;
                }).filter(m => m !== null),
                microcyles: state.microcyclesInMesocycles,
                mode: mode
            }).then(res => {
                setIsLoading(false);
                const resType = typeof (res);
                if (resType !== 'string') {
                    const periodization = res as AdminUpdatedPeriodization;
                    updatePeriodization(periodization);
                    setCrudInfo(`${mode === "create" ? 'dodano' : 'edytowano'} periodyzację dla użytkownika o id - ${customerId}`);
                }
                else if (resType === "string") {
                    setCrudInfo(res as string);
                }
            });
        }
    }

    useEffect(() => {
        const mesocyclesIndexes = state.selectedMesocyclesOptionIndexes;
        const microcycles = state.microcyclesInMesocycles;
        let clientTrainings = state.trainings;
        let requestTrainings = state.requestTrainings;

        for (let i = 0; i < microcycles.length; i++) {
            const mesocycleIndexToFilter = microcycles[i].mesocycleIndex;
            if (!mesocyclesIndexes.includes(mesocycleIndexToFilter)) {
                clientTrainings = clientTrainings.filter(t => t.mesocycleIndex !== mesocycleIndexToFilter);
                requestTrainings = requestTrainings.filter(t => t.mesocycleIndex !== mesocycleIndexToFilter);
                microcycles.splice(i, 1);
            }
        }
        dispatch({ type: "SET_MICROCYCLES", payload: microcycles });
        dispatch({ type: "SET_TRAININGS", payload: clientTrainings });
        dispatch({ type: "SET_REQUEST_TRAININGS", payload: requestTrainings });
    }, [state.selectedMesocyclesOptionIndexes]);

    return (
        <ModalsStackModal setModalStackToggle={() => setModalToggle(null)}>
            <Modal heading={`${mode === "create" ? "dodaj" : "edytuj"} periodyzację`} isFixed={false}>
                <UpsertUserPeriodizationModalInputs
                    optionInputs={state.optionInputs}
                    dateInputs={state.inputs as NonFileInputProps[]}
                    optionInputStates={optionInputsStates}
                />
                {state.selectedPeriodizationTypeOptionIndexes.length > 0 &&
                    state.selectedMesocyclesOptionIndexes.map((ind, i) => {
                        const mesocycleType = mesocyclesOptions[ind];
                        const microcycleData = state.microcyclesInMesocycles.find(m => m.mesocycleIndex === ind);
                        if (!microcycleData) {
                            updateMicrocycles(ind, "1");
                        }
                        const microcyclesAmount = microcycleData?.amount;
                        return (
                            <InputLikeCard
                                key={`${mesocycleType}-${i}`}
                                heading={`mezocykl ${i + 1} - ${mesocycleType}`}
                            >
                                <div className="card">
                                    <MicrocycleInput value={microcyclesAmount ? microcyclesAmount : 1} setMicrocyclesAmount={(value: string) => updateMicrocycles(ind, value)} />
                                    <MicrocycleGroup
                                        mesocycle={{
                                            index: ind,
                                            type: mesocycleType,
                                            microcycles: microcycleData
                                        }}
                                        selection={{
                                            selectedIndex: state.selectedMesocycleMicrocycleIndex,
                                            setSelectedIndex: (value: SelectedMesocycleMicrocycleIndex | undefined) => { dispatch({ type: "SET_SELECTED_MICROCYCLE", payload: value }) }
                                        }}
                                        trainings={state.trainings}
                                        upsertRequestTrainings={upsertRequestTrainings}
                                        upsertClientTrainings={upsertClientTrainings}
                                        customerId={customerId}
                                        periodizationType={state.optionInputs[0].options[state.selectedPeriodizationTypeOptionIndexes[0]] === "falowa dniowa" ? "daily" : "other"}
                                    />
                                </div>
                            </InputLikeCard>
                        );
                    })}
                <ActionBtn text={mode === "create" ? "stwórz" : "edytuj"} action={validate} className=" text-center" />
                {createPortal(<ValidationErr setErr={setValidationErr} err={validationErr ? validationErr : null} />, document.body)}
            </Modal>
        </ModalsStackModal>
    );
}

interface MesocycleGroupProps {
    mesocycle: {
        index: number;
        type: string;
        microcycles: MicrocyclesInMesocycles | undefined;
    };
    selection: {
        selectedIndex: SelectedMesocycleMicrocycleIndex | undefined;
        setSelectedIndex: (value: SelectedMesocycleMicrocycleIndex | undefined) => void
    };
    periodizationType: PeriodizationType,
    upsertRequestTrainings: UpsertRequestTrainings,
    upsertClientTrainings: UpsertClientTrainings
    trainings: AddPeriodizationTrainingModalTraining[]
    customerId: number
}

function MicrocycleGroup({ mesocycle, selection, periodizationType, upsertRequestTrainings, upsertClientTrainings, customerId, trainings }: MesocycleGroupProps) {
    const { index: mesocycleIndex, type: mesocycleType, microcycles } = mesocycle;
    const { selectedIndex, setSelectedIndex } = selection;

    if (!microcycles) return null;
    return (
        <div className="flex flex-col gap-4 mt-4">
            {Array.from({ length: microcycles.amount }).map((_, i) => {
                const isSelected =
                    selectedIndex?.index === i &&
                    selectedIndex?.mescocycleIndex === mesocycleIndex;

                return (
                    <React.Fragment key={`${mesocycleType}-microcycle-${i}`}>
                        <PlusToggleCard
                            text={`mikrocykl ${i + 1}`}
                            isToggled={isSelected}
                            setToggle={() =>
                                !isSelected
                                    ? setSelectedIndex({ mescocycleIndex: mesocycleIndex, index: i })
                                    : setSelectedIndex(undefined)
                            }
                        />
                        {isSelected &&
                            createPortal(
                                <MicrocycleUpsertUserTrainingModal
                                    upsertRequestTrainings={upsertRequestTrainings}
                                    upsertClientTrainings={upsertClientTrainings}
                                    mesocycleIndex={mesocycleIndex}
                                    customerId={customerId}
                                    microcycleIndex={i}
                                    mode="create"
                                    training={(trainings.filter(t => {
                                        return t.mesocycleIndex === mesocycleIndex && t.microcycleIndex === i;
                                    }).map(t => {
                                        const obj: {
                                            [key: string]: any
                                        } = {};
                                        for (const [key, value] of Object.entries(t)) {
                                            if (key !== "mesocycleIndex" && key !== "microcycleIndex") {
                                                obj[key] = value;
                                            }
                                        }
                                        return obj;
                                    }) as UpsertUserTrainingModalTraining[])[0]}
                                    periodizationType={periodizationType}
                                    isSelected={isSelected}
                                    setIsSelected={setSelectedIndex}
                                    mesocycleType={mesocycleType}
                                    index={i}
                                />,
                                document.querySelector(".modals-stack")!
                            )}
                    </React.Fragment>
                );
            })}
        </div>
    );
}