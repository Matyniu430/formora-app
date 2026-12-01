import Modal from "@/layouts/app/modal";
import React, { useEffect, useReducer, useState } from "react";
import Input, { InputProps, NonFileInputProps } from "./input";
import ActionBtn from "./action-btn";
import { createPortal } from "react-dom";
import DayEditorSwitcher from "./day-editor-switcher";
import DayExerciseBuilder from "./day-exercise-builder";
import ValidationErr from "./validation-err";
import { getNumValueOrUndefined } from "@/utils/numbers";
import { validateDayItems, validateGlobalInputs, validateOptionInputs } from "@/utils/validators";
import { trainingGoalOptions, trainingTypes } from "@/data/training";
import { filterArrItemsByIndex } from "@/utils/modifiers";
import { AdminUpsertTrainingType, trainingsAPI, UpsertAdminTraining } from "@/api/trainings";
import { AdminUpdatedTraining, AdminDayTrainingExercise, SelectedDayTrainingTypeOptionIndex, TrainingDaysInputData, TrainingExerciseModalToggleIndex, TrainingExercisesAmount, UpsertClientTrainings, UpsertRequestTrainings, UpsertUserTrainingModalTraining } from "@/types/admin/training";
import { AdminTrainingExercise, IndexedSearchBarAdminExercise, SearchBarAdminExercise } from "@/types/admin/exercise";
import { OptionInputState, OptionInputValidationRules, SetCrudInfo, SetIsLoading, UpsertMode } from "@/types";
import { OptionInputPropsPartial } from "@/types";
import { PeriodizationType } from "@/types/admin/periodization";
import OptionInput from "./option-input";

interface BaseProps {
    setModalToggle: () => void,
    isFixed?: boolean,
    customerId: number,
    training?: UpsertUserTrainingModalTraining
    heading?: string,
    mode: UpsertMode,
}

type UpsertUserPeriodizationTrainingModalProps = BaseProps & {
    periodizationType: PeriodizationType,
    type: "periodization",
    mesocycleIndex: number,
    microcycleIndex: number,
    upsertRequestTrainings: UpsertRequestTrainings,
    upsertClientTrainings: UpsertClientTrainings
}

type UpsertUserTrainingModalProps = BaseProps & {
    setCrudInfo: SetCrudInfo,
    setIsLoading: SetIsLoading,
    updateTraining: (updatedTraining: AdminUpdatedTraining) => void,
    type: "training"
}

interface UpsertUserTrainingState {
    trainingFrequency?: number;
    weekAmountOfTrainings?: number;
    dayExercisesAmountArr: TrainingExercisesAmount[];
    dayTrainingExercisesArr: AdminDayTrainingExercise[];
    trainingExerciseModalToggleIndexes: TrainingExerciseModalToggleIndex[];
    selectedTrainingExerciseModalToggleIndex: TrainingExerciseModalToggleIndex | null;
    trainingDaysInputData?: TrainingDaysInputData[];
    selectedDayTrainingTypeOptionIndexes: SelectedDayTrainingTypeOptionIndex[];
    selectedTrainingGoalOptionIndexes: number[],
    searchBarAddedExercises: SearchBarAdminExercise[];
    indexedSearchBarAddedExercises: IndexedSearchBarAdminExercise[];
    currentDayIndex: number;
    blockedDaysIndexes: number[];
    trainingDaysIndexes: number[];
    inputs: InputProps[];
}

export type UpsertUserTrainingAction =
    | { type: 'SET_TRAINING_FREQUENCY'; payload: number | undefined }
    | { type: 'SET_WEEK_AMOUNT'; payload: number | undefined }
    | { type: 'SET_DAY_EXERCISES_AMOUNT'; payload: TrainingExercisesAmount[] }
    | { type: 'SET_DAY_TRAINING_EXERCISES'; payload: AdminDayTrainingExercise[] }
    | { type: 'SET_MODAL_TOGGLE_INDEXES'; payload: TrainingExerciseModalToggleIndex[] }
    | { type: 'SET_SELECTED_MODAL_INDEX'; payload: TrainingExerciseModalToggleIndex | null }
    | { type: 'SET_TRAINING_DAYS_INPUT_DATA'; payload: TrainingDaysInputData[] }
    | { type: 'SET_SELECTED_TYPE_INDEXES'; payload: SelectedDayTrainingTypeOptionIndex[] }
    | { type: 'SET_SEARCHBAR_ADDED_EXERCISES'; payload: SearchBarAdminExercise[] }
    | { type: "SET_INDEXED_SEARCHBAR_ADDED_EXERCISES"; payload: IndexedSearchBarAdminExercise[] }
    | { type: 'SET_CURRENT_DAY_INDEX'; payload: number }
    | { type: 'SET_BLOCKED_DAYS'; payload: number[] }
    | { type: 'SET_TRAINING_DAYS'; payload: number[] }
    | { type: 'SET_INPUTS'; payload: InputProps[] };


export default function UpsertUserTrainingModal(props: UpsertUserPeriodizationTrainingModalProps | UpsertUserTrainingModalProps) {
    const {
        setModalToggle,
        isFixed,
        training,
        mode,
        heading,
        type
    } = props;

    if (type === "periodization") {
        var { periodizationType, mesocycleIndex, microcycleIndex, upsertRequestTrainings, upsertClientTrainings } = props;
    }
    else if (type === "training") {
        var { customerId, setCrudInfo, setIsLoading, updateTraining } = props;
    }

    function reducer(state: UpsertUserTrainingState, action: UpsertUserTrainingAction): UpsertUserTrainingState {
        switch (action.type) {
            case 'SET_TRAINING_FREQUENCY':
                return { ...state, trainingFrequency: action.payload };
            case 'SET_WEEK_AMOUNT':
                return { ...state, weekAmountOfTrainings: action.payload };
            case 'SET_DAY_EXERCISES_AMOUNT':
                return { ...state, dayExercisesAmountArr: action.payload };
            case 'SET_DAY_TRAINING_EXERCISES':
                return { ...state, dayTrainingExercisesArr: action.payload };
            case 'SET_MODAL_TOGGLE_INDEXES':
                return { ...state, trainingExerciseModalToggleIndexes: action.payload };
            case 'SET_SELECTED_MODAL_INDEX':
                return { ...state, selectedTrainingExerciseModalToggleIndex: action.payload };
            case 'SET_TRAINING_DAYS_INPUT_DATA':
                return { ...state, trainingDaysInputData: action.payload };
            case 'SET_SELECTED_TYPE_INDEXES':
                return { ...state, selectedDayTrainingTypeOptionIndexes: action.payload };
            case 'SET_SEARCHBAR_ADDED_EXERCISES':
                return { ...state, searchBarAddedExercises: action.payload };
            case 'SET_INDEXED_SEARCHBAR_ADDED_EXERCISES':
                return { ...state, indexedSearchBarAddedExercises: action.payload };
            case 'SET_CURRENT_DAY_INDEX':
                return { ...state, currentDayIndex: action.payload };
            case 'SET_BLOCKED_DAYS':
                return { ...state, blockedDaysIndexes: action.payload };
            case 'SET_TRAINING_DAYS':
                return { ...state, trainingDaysIndexes: action.payload };
            case 'SET_INPUTS':
                return { ...state, inputs: action.payload };
            default:
                return state;
        }
    }
    const periodizationTypeCondition = type === "periodization" ? periodizationType! === "daily" : false;
    const initialState: UpsertUserTrainingState = {
        trainingFrequency: periodizationTypeCondition ? 1 : training ? training.trainingFrequency : undefined,
        weekAmountOfTrainings: periodizationTypeCondition ? 1 : training ? training.weekAmountOfTrainings : undefined,
        dayExercisesAmountArr: training ? training.dayExercisesAmountArr : [],
        dayTrainingExercisesArr: training ? training.dayTrainingExercisesArr : [],
        trainingExerciseModalToggleIndexes: [],
        selectedTrainingExerciseModalToggleIndex: null,
        trainingDaysInputData: [],
        selectedDayTrainingTypeOptionIndexes: training ? training.selectedDayTrainingTypeOptionIndexes! : [],
        selectedTrainingGoalOptionIndexes: training && type !== 'periodization' ? training.selectedTrainingGoalOptionIndexes! : [],
        searchBarAddedExercises: training ? training.searchBarAddedExercises : [],
        indexedSearchBarAddedExercises: training ? training.indexedSearchBarAddedExercises : [],
        currentDayIndex: 0,
        blockedDaysIndexes: training ? training.blockedDaysIndexes : [],
        trainingDaysIndexes: training ? training.trainingDaysIndexes : [],
        inputs: [
            {
                heading: "ilość treningów w tygodniu",
                placeholder: "wpisz ilość treningów",
                value: periodizationTypeCondition ? '1' : training ? `${training.weekAmountOfTrainings}` : "",
                disabled: periodizationTypeCondition,
                ref: React.createRef<HTMLInputElement>(),
                err: null,
                type: 'number',
                setValue: (value: string) => { dispatch({ type: "SET_WEEK_AMOUNT", payload: getNumValueOrUndefined(value) }) }
            },
            {
                heading: "częstotliwość treningów",
                placeholder: "co jeden dzień, co dwa dni (1, 2)...",
                value: periodizationTypeCondition ? '1' : training ? `${training.trainingFrequency}` : "",
                ref: React.createRef<HTMLInputElement>(),
                disabled: periodizationTypeCondition,
                err: null,
                type: "number",
                setValue: (value: string) => {
                    dispatch({ type: "SET_TRAINING_FREQUENCY", payload: getNumValueOrUndefined(value) })
                }
            }
        ]
    };

    const [state, dispatch] = useReducer(reducer, initialState);

    const optionInput: OptionInputPropsPartial = {
        heading: "rodzaj treningu",
        options: trainingTypes,
        err: null
    }
    const [selectedTrainingGoalOptionIndexes, setSelectedTrainingGoalOptionIndexes] = useState<number[]>(state.selectedTrainingGoalOptionIndexes);

    const [preOptionInputs, setPreOptionInputs] = useState<OptionInputPropsPartial[]>([{
        heading: 'cel treningu',
        options: trainingGoalOptions,
        err: null
    }]);
    const preOptionInputsStates: OptionInputState[] = [{
        selected: selectedTrainingGoalOptionIndexes,
        setSelected: (arr: number[]) => { setSelectedTrainingGoalOptionIndexes(arr) }
    }]

    useEffect(() => {
        calculateDaysIndexes({
            state: state,
            dispatch: dispatch
        });
    }, [state.trainingFrequency, state.weekAmountOfTrainings]);

    useEffect(() => {
        const filterBlockedDays = (object: any & { dayIndex: number }) => {
            if (!state.blockedDaysIndexes.includes(object.dayIndex)) return true;
            return false;
        }
        const TrainingExercisesArr = [...state.dayTrainingExercisesArr].filter(filterBlockedDays);
        const selectedDayTrainingTypeOptionIndexes = [...state.selectedDayTrainingTypeOptionIndexes].filter(filterBlockedDays)
        const dayExercisesAmountArr = [...state.dayExercisesAmountArr].filter(filterBlockedDays);
        const searchBarAddedExercises = [...state.searchBarAddedExercises].filter(filterBlockedDays);
        dispatch({ type: "SET_SEARCHBAR_ADDED_EXERCISES", payload: searchBarAddedExercises });
        dispatch({ type: "SET_SELECTED_TYPE_INDEXES", payload: selectedDayTrainingTypeOptionIndexes });
        dispatch({ type: "SET_DAY_EXERCISES_AMOUNT", payload: dayExercisesAmountArr });
        dispatch({ type: "SET_DAY_TRAINING_EXERCISES", payload: TrainingExercisesArr });
    }, [state.blockedDaysIndexes]);

    useEffect(() => {
        initializeTrainingDaysInputs({
            state: state,
            dispatch: dispatch,
            optionInput: optionInput,
            blockedDaysIndexes: state.blockedDaysIndexes,
            training: training
        }
        );
    }, [state.trainingDaysIndexes]);

    useEffect(() => {
        if (periodizationType === "daily") {
            dispatch({ type: "SET_TRAINING_DAYS", payload: [0] });
        }
    }, []);

    useEffect(() => {
        populateToggleIndexesForCurrentDay({
            state: state,
            dispatch: dispatch
        });
    }, [state.dayExercisesAmountArr]);

    const [validationErr, setValidationErr] = useState<string | null>(null);
    const validate = async () => {
        let isErrEncountered = false;
        const optionInputsValidationRules: OptionInputValidationRules[] = [{
            index: 0,
            condition: selectedTrainingGoalOptionIndexes.length === 0
        }];

        isErrEncountered = validateTrainingForm({
            state: state,
            isErrEncountered: isErrEncountered,
            dispatch: dispatch,
            periodizationType: periodizationType,
            setValidationErr: setValidationErr,
            preOptionInputsValidationObj: {
                optionInputs: preOptionInputs,
                setOptionInputs: setPreOptionInputs,
                validationRules: optionInputsValidationRules
            }
        });
        if (!isErrEncountered) {
            const trainingTypesArr: AdminUpsertTrainingType[] = state.selectedDayTrainingTypeOptionIndexes.map((i) => {
                const type = filterArrItemsByIndex(trainingTypes, i.indexes)[0];
                return {
                    dayIndex: i.dayIndex,
                    name: type
                }
            });
            const exercises: AdminDayTrainingExercise[] = state.dayTrainingExercisesArr.map(e => {
                return {
                    exercise: e.exercise as AdminTrainingExercise,
                    index: e.index,
                    dayIndex: e.dayIndex,
                }
            });
            const requestData: UpsertAdminTraining = {
                daysIndexes: state.trainingDaysIndexes,
                customerId: customerId,
                trainingTypes: trainingTypesArr,
                exercises: exercises,
            }
            if (periodizationType !== undefined) {
                upsertRequestTrainings({
                    ...requestData,
                    microcycleIndex,
                    mesocycleIndex
                });
                upsertClientTrainings({
                    mesocycleIndex: mesocycleIndex,
                    microcycleIndex: microcycleIndex,
                    selectedDayTrainingTypeOptionIndexes: state.selectedDayTrainingTypeOptionIndexes,
                    trainingFrequency: state.trainingFrequency!,
                    weekAmountOfTrainings: state.weekAmountOfTrainings!,
                    dayExercisesAmountArr: state.dayExercisesAmountArr,
                    dayTrainingExercisesArr: state.dayTrainingExercisesArr,
                    blockedDaysIndexes: state.blockedDaysIndexes,
                    trainingDaysIndexes: state.trainingDaysIndexes,
                    searchBarAddedExercises: state.searchBarAddedExercises,
                    indexedSearchBarAddedExercises: state.indexedSearchBarAddedExercises
                });
                setModalToggle();
            }
            else {
                setIsLoading(true);
                requestData.trainingGoal = trainingGoalOptions[selectedTrainingGoalOptionIndexes[0]];
                await trainingsAPI.upsert({
                    ...requestData,
                    mode: mode,
                }).then(res => {
                    const resType = typeof (res);
                    setIsLoading(false);
                    setModalToggle();
                    if (resType !== "string") {
                        const training = res as AdminUpdatedTraining;
                        updateTraining(training);
                        setCrudInfo(`${mode === "create" ? 'dodano' : 'edytowano'} trening dla użytkownika o id - ${customerId}`)
                    }
                    else if (resType === "string") {
                        setCrudInfo(res as string);
                    }
                })
            }
        }
    }

    return (
        <>
            <Modal
                heading={`${heading ? heading : (`${mode === "create" ? "stwórz" : "edytuj"} trening`)}`}
                isFixed={isFixed}
                setModalToggle={setModalToggle}
            >

                {(state.inputs as NonFileInputProps[]).map((inp, i) => {
                    return (
                        <Input
                            key={`${inp} ${i}`}
                            heading={inp.heading}
                            placeholder={inp.placeholder}
                            value={inp.value}
                            err={inp.err}
                            disabled={inp.disabled}
                            type={inp.type}
                            ref={inp.ref}
                            setValue={inp.setValue ? inp.setValue : undefined}
                        />
                    )
                })}

                {type !== "periodization" ?
                    <>
                        {preOptionInputs.map((inp, i) => (
                            <OptionInput
                                heading={inp.heading}
                                options={inp.options}
                                selectedOptionIndexes={preOptionInputsStates[i].selected}
                                setSelectedOptionIndexes={preOptionInputsStates[i].setSelected}
                                err={inp.err}
                                type="single"
                            />))}

                    </> : null}


                {state.trainingFrequency && state.weekAmountOfTrainings && (selectedTrainingGoalOptionIndexes.length > 0 || type === "periodization") && (
                    <DayEditorSwitcher
                        currentDayIndex={state.currentDayIndex}
                        setCurrentDayIndex={(value) => dispatch({ type: "SET_CURRENT_DAY_INDEX", payload: value })}
                        blockedDaysIndexes={state.blockedDaysIndexes}
                    />
                )}

                {state.trainingDaysIndexes.map((dayIndex) => {
                    const getDayIndexItems = (i: TrainingExercisesAmount | TrainingDaysInputData) => i.dayIndex === dayIndex;
                    const exercisesAmount = state.dayExercisesAmountArr.find(getDayIndexItems);
                    const dayInput = state.trainingDaysInputData?.find(getDayIndexItems);
                    const isCurrentDay = dayIndex === state.currentDayIndex;

                    if (((!dayInput || !isCurrentDay || !state.weekAmountOfTrainings || !state.trainingFrequency || (selectedTrainingGoalOptionIndexes.length === 0 && type !== "periodization")))) return null;

                    return (
                        <DayExerciseBuilder
                            key={`day-${dayIndex}`}
                            dayData={{
                                input: dayInput!,
                                exercisesAmount: exercisesAmount,
                                dayExercisesAmountArr: state.dayExercisesAmountArr,
                            }}
                            indexedSearchBarExercises={state.indexedSearchBarAddedExercises}
                            dayTrainingExercisesArr={state.dayTrainingExercisesArr}
                            allSearchBarExercises={state.searchBarAddedExercises}
                            hasTraining={training ? true : false}
                            uiState={{
                                selectedIndex: state.selectedTrainingExerciseModalToggleIndex,
                                selectedDayTrainingTypeOptionIndexes: state.selectedDayTrainingTypeOptionIndexes
                            }}
                            dayIndex={dayIndex}
                            dispatch={dispatch}
                        />
                    );
                })}
                <ActionBtn text={mode === "create" ? "stwórz" : "edytuj"} className=" text-center" action={validate} />
            </Modal>
            {createPortal(<ValidationErr setErr={setValidationErr} err={validationErr ? validationErr : null} />, document.body)}
        </>
    )
}

interface PopulateToggleIndexesForCurrentDayProps {
    state: UpsertUserTrainingState,
    dispatch: React.Dispatch<UpsertUserTrainingAction>
}

function populateToggleIndexesForCurrentDay({
    state,
    dispatch
}: PopulateToggleIndexesForCurrentDayProps) {
    const isCurrentDay = (dayIndex: number) => dayIndex === state.currentDayIndex;

    const getExerciseAmountForCurrentDay = (): number => {
        return (
            state.dayExercisesAmountArr.find(a => a.dayIndex === state.currentDayIndex)?.value ?? 0
        );
    };

    const generateToggleIndexes = (amount: number): TrainingExerciseModalToggleIndex[] => {
        return Array.from({ length: amount }, (_, i) => ({
            dayIndex: state.currentDayIndex,
            index: i
        }));
    };

    const dispatchToggleIndexes = (indexes: TrainingExerciseModalToggleIndex[]) => {
        dispatch({ type: "SET_MODAL_TOGGLE_INDEXES", payload: indexes });
    };

    for (let i = 0; i < state.trainingDaysIndexes.length; i++) {
        if (isCurrentDay(state.trainingDaysIndexes[i])) {
            const existing = [...state.trainingExerciseModalToggleIndexes];
            const exerciseAmount = getExerciseAmountForCurrentDay();
            const newIndexes = generateToggleIndexes(exerciseAmount);
            dispatchToggleIndexes([...existing, ...newIndexes]);
        }
    }
}

interface InitializeTrainingDaysInputsProps {
    state: UpsertUserTrainingState,
    dispatch: React.Dispatch<UpsertUserTrainingAction>,
    optionInput: OptionInputPropsPartial,
    blockedDaysIndexes: number[],
    training?: UpsertUserTrainingModalTraining
}

function initializeTrainingDaysInputs({
    state,
    dispatch,
    optionInput,
    blockedDaysIndexes,
    training
}: InitializeTrainingDaysInputsProps) {
    let dayExercisesAmountArrCopy = training ? training.dayExercisesAmountArr : [...state.dayExercisesAmountArr];
    let selectedTrainingTypeOptionIndexesArr = training ? training.selectedDayTrainingTypeOptionIndexes! : [...state.selectedDayTrainingTypeOptionIndexes];
    const trainingDaysInputDataArr: TrainingDaysInputData[] = [];
    const filterBlockedDays = (arr: number[], index: number) => {
        if (arr.includes(index)) {
            return false;
        }
        return true;
    }
    dayExercisesAmountArrCopy = dayExercisesAmountArrCopy.filter(a => {
        return filterBlockedDays(blockedDaysIndexes, a.dayIndex);
    });
    selectedTrainingTypeOptionIndexesArr = selectedTrainingTypeOptionIndexesArr.filter(i => {
        return filterBlockedDays(blockedDaysIndexes, i.dayIndex);
    })

    const createDayExercisesAmount = (dayIndex: number) => ({
        dayIndex,
        value: 0
    });

    const createSelectedOptionIndexes = (dayIndex: number) => (
        {
            dayIndex,
            indexes: []
        }
    )

    const createTrainingDayInputData = (dayIndex: number, value: number | undefined) => ({
        optionInput,
        exercisesAmountInput: {
            heading: "ilość ćwiczeń",
            placeholder: "1, 2, 3, 4...",
            err: null,
            type: "number",
            value: value ? `${value}` : "",
            ref: React.createRef<HTMLInputElement>()
        } as InputProps,
        dayIndex
    });

    for (let i = 0; i < state.trainingDaysIndexes.length; i++) {
        const dayIndex = state.trainingDaysIndexes[i];
        const exercisesAmountIndex = dayExercisesAmountArrCopy.findIndex(a => a.dayIndex === dayIndex);
        let amountInputValue: number | undefined = undefined;
        if (exercisesAmountIndex !== -1) {
            amountInputValue = dayExercisesAmountArrCopy[exercisesAmountIndex].value;
        }
        if (exercisesAmountIndex === -1 && selectedTrainingTypeOptionIndexesArr.findIndex(i => i.dayIndex === dayIndex) === -1) {
            dayExercisesAmountArrCopy.push(createDayExercisesAmount(dayIndex))
            selectedTrainingTypeOptionIndexesArr.push(createSelectedOptionIndexes(dayIndex));
        }
        trainingDaysInputDataArr.push(createTrainingDayInputData(dayIndex, amountInputValue));
    }

    dispatch({ type: "SET_DAY_EXERCISES_AMOUNT", payload: dayExercisesAmountArrCopy });
    dispatch({ type: "SET_SELECTED_TYPE_INDEXES", payload: selectedTrainingTypeOptionIndexesArr });
    dispatch({ type: "SET_TRAINING_DAYS_INPUT_DATA", payload: trainingDaysInputDataArr });
}

interface CalculateBlockedDaysIndexesProps {
    state: UpsertUserTrainingState,
    dispatch: React.Dispatch<UpsertUserTrainingAction>
}

function calculateDaysIndexes({ state, dispatch }: CalculateBlockedDaysIndexesProps) {
    if (
        state.trainingFrequency === undefined ||
        state.weekAmountOfTrainings === undefined ||
        state.trainingFrequency <= 0 ||
        state.weekAmountOfTrainings <= 0
    ) {
        return;
    }
    const trainingDaysIndexesArr: number[] = [];
    let blockedDaysIndexesArr: number[] = [];
    const daysIndexesArr = [0, 1, 2, 3, 4, 5, 6];
    const frequency = state.trainingFrequency;
    let finalWeekAmountOfTrainings = state.weekAmountOfTrainings;
    let addIndex = 0;
    for (let i = 0; i < state.weekAmountOfTrainings; i++) {
        if (trainingDaysIndexesArr.includes(6)) {
            finalWeekAmountOfTrainings = trainingDaysIndexesArr.length;
            break;
        }
        else {
            if (i === 0) {
                trainingDaysIndexesArr.push(i);
            }
            else {
                addIndex = addIndex + frequency;
                trainingDaysIndexesArr.push(addIndex);
            }
        }
    }

    blockedDaysIndexesArr = daysIndexesArr.filter((i) => {
        if (!trainingDaysIndexesArr.includes(i)) return true;
        return false;
    });
    const inputs = [...state.inputs];
    inputs[0].ref.current.value = `${finalWeekAmountOfTrainings}`;
    dispatch({ type: "SET_WEEK_AMOUNT", payload: finalWeekAmountOfTrainings });
    dispatch({ type: "SET_BLOCKED_DAYS", payload: blockedDaysIndexesArr });
    dispatch({ type: "SET_TRAINING_DAYS", payload: trainingDaysIndexesArr });
}

interface ValidateTrainingFormProps {
    state: UpsertUserTrainingState,
    isErrEncountered: boolean,
    preOptionInputsValidationObj: {
        optionInputs: OptionInputPropsPartial[],
        setOptionInputs: React.Dispatch<React.SetStateAction<OptionInputPropsPartial[]>>,
        validationRules: OptionInputValidationRules[]
    }
    dispatch: React.Dispatch<UpsertUserTrainingAction>,
    periodizationType: string | undefined,
    setValidationErr: (msg: string) => void
}

function validateTrainingForm(
    {
        state,
        isErrEncountered,
        dispatch,
        periodizationType,
        setValidationErr,
        preOptionInputsValidationObj
    }: ValidateTrainingFormProps): boolean {
    if (periodizationType !== "daily") {
        let updatedInputs: InputProps[] = [];
        let updatedOptionInputs: OptionInputPropsPartial[] = [];
        ({ isErrEncountered, updatedInputs } = validateGlobalInputs(state.inputs, isErrEncountered));
        let canProceed = true;
        [updatedOptionInputs,canProceed] = validateOptionInputs(preOptionInputsValidationObj.optionInputs,preOptionInputsValidationObj.validationRules,canProceed);
        preOptionInputsValidationObj.setOptionInputs(updatedOptionInputs);
        if (!canProceed) {
            isErrEncountered = true;
        }
        dispatch({ type: "SET_INPUTS", payload: updatedInputs });
    }
    if (!isErrEncountered) {
        const trainingDaysArr = [...state.trainingDaysIndexes];

        for (const dayIndex of trainingDaysArr) {
            if (validateDayExercisesAmount(dayIndex)) { isErrEncountered = true; break; };
            if (validateDayTrainingType(dayIndex)) { isErrEncountered = true; break };

            ({ isErrEncountered } = validateDayItems(
                state.dayTrainingExercisesArr,
                dayIndex,
                isErrEncountered,
                setValidationErr,
                "training",
                state.dayExercisesAmountArr,
            ));
            if (isErrEncountered) return isErrEncountered;
        }
        function validateDayExercisesAmount(dayIndex: number): boolean {
            const amountObj = state.dayExercisesAmountArr.find(a => a.dayIndex === dayIndex);
            if (!amountObj || amountObj.value <= 0) {
                setValidationErr(`wprowadź poprawną ilość ćwiczeń w dniu ${dayIndex + 1}`);
                return true;
            }
            return false;
        }

        function validateDayTrainingType(dayIndex: number): boolean {
            const type = state.selectedDayTrainingTypeOptionIndexes.find(i => i.dayIndex === dayIndex);
            if (!type || type.indexes.length === 0) {
                setValidationErr(`wybierz typ treningu w dniu ${dayIndex + 1}`);
                return true;
            }
            return false;
        }
    }
    return isErrEncountered;
}