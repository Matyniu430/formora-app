import Modal from "@/layouts/app/modal";
import { OptionInputPropsPartial, OptionInputState, OptionInputValidationRules, ExerciseType, FileSource } from "@/types";
import React, { useEffect, useReducer, useState } from "react";
import { InputProps } from "./input";
import OptionInput from "./option-input";
import ModalsStackModal from "./modals-stack-modal";
import ActionBtn from "./action-btn";
import { createPortal } from "react-dom";
import ValidationErr from "./validation-err";
import AddExerciseModalInnerObjects from "./upsert-exercise-modal-inner-objects";
import { defaultExerciseTypes, exerciseMovementPatterns, exerciseMuscleGroups, exerciseNervousLoads, testExerciseTypes, weakLinkMuscleGroups } from "@/data/exercise";
import { addFilteredFileInputs, filterArrItemsByIndex, filterFileInputsNotToCheck, refreshFileStateOfInputs } from "@/utils/modifiers";
import { validateGlobalInputs, validateInputs, validateOptionInputs } from "@/utils/validators";
import { exercisesAPI } from "@/api/exercises";
import DynamicInputGroup from "./dynamic-input-group";
import { findMatchingOptionIndexes } from "@/utils/misc";
import { AdminExercise, AdminExerciseMistake, AdminExerciseModalType, AdminTestExercise, AdminWeakLinkExercise, IndexedAdminExerciseInnerObject, IndexedAdminExerciseMistake, IndexedAdminTestExercise, RequiredAdminExercise, RequiredAdminWeakLinkExercise, SetAdminExerciseInnerObjects, UpdateAdminExercises } from "@/types/admin/exercise";
import { FileIndex } from "@/types";
import { SetCrudInfo, SetIsLoading } from "@/types";

type BaseProps = {
    setModalToggle: () => void;
    modalType: AdminExerciseModalType;
}

type UpsertExerciseModalProps =
    | BaseProps & {
        object: IndexedAdminTestExercise | undefined;
        objects: IndexedAdminTestExercise[];
        setObjects: SetAdminExerciseInnerObjects;
        index: number;
        mode: "inner";
        setCrudInfo: SetCrudInfo,
        updateExercises?: undefined,
        setIsLoading?: undefined
    }
    | BaseProps & {
        object?: undefined;
        objects?: undefined;
        setObjects?: undefined;
        index?: undefined;
        mode: "create",
        setCrudInfo: SetCrudInfo,
        updateExercises: UpdateAdminExercises,
        setIsLoading: SetIsLoading
    }
    | BaseProps & {
        object: RequiredAdminExercise | RequiredAdminWeakLinkExercise;
        objects: AdminExerciseMistake[] | AdminTestExercise[];
        setObjects?: undefined;
        index?: undefined;
        mode: "edit",
        setCrudInfo: SetCrudInfo,
        updateExercises: UpdateAdminExercises,
        setIsLoading: SetIsLoading
    };

type ExerciseState = {
    selectedExercisePrimaryMusclesOptionIndexes: number[];
    selectedExerciseSecondaryMusclesOptionIndexes: number[];
    selectedExerciseTypeOptionIndexes: number[];
    selectedExerciseNervousLoadOptionIndexes: number[];
    selectedExerciseMovementPatternOptionIndexes: number[]
    innerObjects: IndexedAdminExerciseInnerObject[];
    oldInnerObjectsAmount: number;
    innerObjectsAmount: number;
};

type ExerciseAction =
    | { type: 'SET_TYPE_INDEXES'; payload: number[] }
    | { type: 'SET_PRIMARY_MUSCLES_INDEXES'; payload: number[] }
    | { type: 'SET_SECONDARY_MUSCLES_INDEXES'; payload: number[] }
    | { type: "SET_NERVOUS_LOAD_INDEXES"; payload: number[] }
    | { type: "SET_MOVEMENT_PATTERN_INDEXES"; payload: number[] }
    | { type: 'SET_INNER_OBJECTS'; payload: IndexedAdminExerciseInnerObject[] }
    | { type: 'SET_OLD_INNER_OBJECTS_AMOUNT'; payload: number }
    | { type: 'SET_INNER_OBJECTS_AMOUNT'; payload: number };

function exerciseReducer(state: ExerciseState, action: ExerciseAction): ExerciseState {
    switch (action.type) {
        case 'SET_TYPE_INDEXES':
            return { ...state, selectedExerciseTypeOptionIndexes: action.payload };
        case 'SET_PRIMARY_MUSCLES_INDEXES':
            return { ...state, selectedExercisePrimaryMusclesOptionIndexes: action.payload };
        case 'SET_SECONDARY_MUSCLES_INDEXES':
            return { ...state, selectedExerciseSecondaryMusclesOptionIndexes: action.payload };
        case 'SET_NERVOUS_LOAD_INDEXES':
            return { ...state, selectedExerciseNervousLoadOptionIndexes: action.payload };
        case 'SET_MOVEMENT_PATTERN_INDEXES':
            return { ...state, selectedExerciseMovementPatternOptionIndexes: action.payload };
        case 'SET_INNER_OBJECTS':
            return { ...state, innerObjects: action.payload };
        case 'SET_OLD_INNER_OBJECTS_AMOUNT':
            return { ...state, oldInnerObjectsAmount: action.payload };
        case 'SET_INNER_OBJECTS_AMOUNT':
            return { ...state, innerObjectsAmount: action.payload };
        default:
            return state;
    }
}

export default function UpsertExerciseModal({
    setModalToggle,
    modalType,
    object,
    objects,
    setObjects,
    index,
    mode,
    setCrudInfo,
    updateExercises,
    setIsLoading
}: UpsertExerciseModalProps) {
    const isInnerObj = mode === "inner" && object;
    const exerciseTypes: ExerciseType[] = modalType !== "default-exercise" ? testExerciseTypes : defaultExerciseTypes;
    const [objectVideoFile, setObjectVideoFile] = useState<FileSource>(object ? object.videoFileSource : null);
    const initialExerciseState: ExerciseState = {
        selectedExerciseTypeOptionIndexes: isInnerObj ? object.type as number[] : [],
        selectedExercisePrimaryMusclesOptionIndexes: isInnerObj ? object.primaryMuscles as number[] : [],
        selectedExerciseSecondaryMusclesOptionIndexes: [],
        selectedExerciseNervousLoadOptionIndexes: [],
        selectedExerciseMovementPatternOptionIndexes: [],
        innerObjects: mode === "edit" ? objects.map((o, i) => {
            return {
                ...o,
                index: i,
                dbIndex: o.dbIndex ?? undefined
            }
        }) : [],
        oldInnerObjectsAmount: 0,
        innerObjectsAmount: mode === "edit" ? objects.length : 1,
    };
  
    const fileIndexes: FileIndex[] = [
        {
            index: 1,
            file: objectVideoFile
        }
    ]
    const [exerciseState, dispatch] = useReducer(exerciseReducer, initialExerciseState);
    const {
        selectedExerciseTypeOptionIndexes,
        selectedExercisePrimaryMusclesOptionIndexes,
        selectedExerciseSecondaryMusclesOptionIndexes,
        selectedExerciseNervousLoadOptionIndexes,
        selectedExerciseMovementPatternOptionIndexes,
        innerObjects,
        oldInnerObjectsAmount,
        innerObjectsAmount,
    } = exerciseState;
    console.log(selectedExercisePrimaryMusclesOptionIndexes);
    useEffect(() => {
        const arr = refreshFileStateOfInputs([...inputs], fileIndexes);
        setInputs(arr);
    }, [objectVideoFile]);
    const [inputs, setInputs] = useState<InputProps[]>([{
        heading: "nazwa",
        placeholder: modalType !== "test-exercise" ? "wpisz nazwę ćwiczenia" : "wpisz nazwę testu",
        value: object ? object.name : "",
        err: null,
        type: "text",
        ref: React.createRef<HTMLInputElement>(),
        disabled: mode === "edit" ? true : undefined
    },
    {
        heading: "film",
        placeholder: "dodaj film",
        value: objectVideoFile ? "dodano" : "",
        err: null,
        type: "file",
        mimeType: "video/*",
        setFile: setObjectVideoFile,
        setCrudInfo: setCrudInfo,
        ref: React.createRef<HTMLInputElement>(),
    },
    {
        heading: "instrukcja",
        placeholder: "wpisz instrukcję",
        value: object ? object.details : "",
        err: null,
        type: "text",
        inputType: "textarea",
        ref: React.createRef<HTMLInputElement>(),
    }]);
    const initialInnerObjectsAmountInput: InputProps = {
        heading: "ilość",
        placeholder: "1, 2, 3...",
        value: mode === "edit" ? `${innerObjectsAmount}` : "",
        err: null,
        ref: React.createRef<HTMLInputElement>(),
    };
    const [innerObjectsAmountInput, setInnerObjectsAmountInput] = useState<InputProps>(initialInnerObjectsAmountInput);
    useEffect(() => {
        if (innerObjects) {
            updateInnerObjectsAmountInput();
        }
    }, [innerObjects]);
    const updateInnerObjectsAmountInput = () => {
        const updatedInput = initialInnerObjectsAmountInput;
        updatedInput.value = `${innerObjectsAmount}`;
        setInnerObjectsAmountInput(updatedInput);
    }
    useEffect(() => {
        if (innerObjectsAmount) {
            if (oldInnerObjectsAmount > innerObjectsAmount && innerObjects.length !== innerObjectsAmount) {
                const objectsArr = [...innerObjects];
                objectsArr.splice(oldInnerObjectsAmount - 1, 1);
                dispatch({ type: "SET_INNER_OBJECTS", payload: objectsArr })
            }
            dispatch({ type: "SET_OLD_INNER_OBJECTS_AMOUNT", payload: innerObjectsAmount });
            updateInnerObjectsAmountInput();
        }
    }, [innerObjectsAmount]);
    const optionInputsStates: OptionInputState[] = [
        {
            selected: selectedExercisePrimaryMusclesOptionIndexes,
            setSelected: (arr: number[]) => { dispatch({ type: "SET_PRIMARY_MUSCLES_INDEXES", payload: arr }); }
        },
        {
            selected: selectedExerciseTypeOptionIndexes,
            setSelected: (arr: number[]) => { dispatch({ type: "SET_TYPE_INDEXES", payload: arr }); }
        },
        {
            selected: selectedExerciseSecondaryMusclesOptionIndexes,
            setSelected: (arr: number[]) => { dispatch({ type: "SET_SECONDARY_MUSCLES_INDEXES", payload: arr }); }
        },
    ]

    
    const initialOptionInputs: OptionInputPropsPartial[] = [
        {
            heading: "główne grupy mięśniowe",
            err: null,
            options: modalType === "default-exercise" ? exerciseMuscleGroups : weakLinkMuscleGroups,
            type: "multiple"
        },
        {
            heading: "typ",
            err: null,
            options: exerciseTypes,
            type: "single"
        },
        {
            heading: "pomocnicze grupy mięśniowe",
            err: null,
            options: exerciseMuscleGroups,
            type: "multiple"
        },
    ];
    if (modalType === "default-exercise") {
        optionInputsStates.push({
            selected: selectedExerciseNervousLoadOptionIndexes,
            setSelected: (arr: number[]) => { dispatch({ type: "SET_NERVOUS_LOAD_INDEXES", payload: arr }); }
        })
        optionInputsStates.push({
            selected: selectedExerciseMovementPatternOptionIndexes,
            setSelected: (arr: number[]) => { dispatch({ type: "SET_MOVEMENT_PATTERN_INDEXES", payload: arr }); }
        })
        initialOptionInputs.push({
            heading: "obciążenie układu nerwowego",
            err: null,
            options: exerciseNervousLoads,
            type: "single"
        },);
        initialOptionInputs.push({
            heading: "wzorzec ruchowy",
            err: null,
            options: exerciseMovementPatterns,
            type: "single"
        })
    }
    useEffect(() => {
        if (mode === "edit") {
            dispatch({ type: "SET_PRIMARY_MUSCLES_INDEXES", payload: findMatchingOptionIndexes(object.primaryMuscles, modalType === "default-exercise" ? exerciseMuscleGroups : weakLinkMuscleGroups) });
            dispatch({ type: "SET_TYPE_INDEXES", payload: findMatchingOptionIndexes([object.type], exerciseTypes) });
            if (modalType === "default-exercise") {
                let typedObj = object as AdminExercise;
                dispatch({ type: "SET_SECONDARY_MUSCLES_INDEXES", payload: findMatchingOptionIndexes(typedObj.secondaryMuscles, exerciseMuscleGroups) });
                dispatch({ type: "SET_NERVOUS_LOAD_INDEXES", payload: findMatchingOptionIndexes([typedObj.nervousLoad], exerciseNervousLoads) });
                dispatch({ type: "SET_MOVEMENT_PATTERN_INDEXES", payload: findMatchingOptionIndexes([typedObj.movementPattern], exerciseMovementPatterns) });
            }
        }
    }, [])
    const [optionInputs, setOptionInputs] = useState<OptionInputPropsPartial[]>([]);
    useEffect(() => {
        if (modalType === "exercise-test" || modalType === "test-exercise") {
            setOptionInputs([initialOptionInputs[0], initialOptionInputs[1]]);
        }
        else setOptionInputs(initialOptionInputs);
    }, []);
    const checkIsInnerObject = () => {
        if (isInnerObj) {
            if (object?.videoFileSource) {
                return true;
            }
            return false;
        }
    }
    const [validationErr, setValidationErr] = useState<string | null>(null);
    const validate = async () => {
        let canProceed = true;
        let isErrEncountered = false;
        let validatedInputs: InputProps[] = [];
        let inputsToCheck: InputProps[] = [...inputs];
        let inputsIndexesNotToCheck: number[] = [];
        if (checkIsInnerObject()) {
            [inputsToCheck, inputsIndexesNotToCheck] = filterFileInputsNotToCheck([...inputs], fileIndexes);
        }
        const validationResult = validateInputs(canProceed, inputsToCheck);
        if (Array.isArray(validationResult)) {
            [canProceed, validatedInputs] = validationResult;
        }

        if (checkIsInnerObject()) {
            validatedInputs = addFilteredFileInputs(inputsIndexesNotToCheck, inputs, validatedInputs);
        }
        setInputs(validatedInputs);

        const validationRules: OptionInputValidationRules[] = [
            { index: 0, condition: selectedExercisePrimaryMusclesOptionIndexes.length === 0 },
            { index: 1, condition: selectedExerciseTypeOptionIndexes.length === 0 }
        ];

        if (modalType === "default-exercise") {
            validationRules.push(
                { index: 2, condition: selectedExerciseSecondaryMusclesOptionIndexes.length === 0 },
                { index: 3, condition: selectedExerciseNervousLoadOptionIndexes.length === 0 },
                { index: 4, condition: selectedExerciseMovementPatternOptionIndexes.length === 0 },
            );
        }

        let updatedOptionInputs: OptionInputPropsPartial[] = [];
        [updatedOptionInputs, canProceed] = validateOptionInputs(optionInputs, validationRules, canProceed);
        setOptionInputs(updatedOptionInputs);

        let updatedInputs: InputProps[] = [];
        ({ isErrEncountered, updatedInputs } = validateGlobalInputs([innerObjectsAmountInput], isErrEncountered));
        setInnerObjectsAmountInput(updatedInputs[0]);

        if (!isErrEncountered && canProceed) {
            if (mode !== "inner") {
                for (let i = 0; i < innerObjectsAmount!; i++) {
                    if (!innerObjects[i]) {
                        setValidationErr(`wprowadź ${modalType === "default-exercise" ? "błąd" : (modalType === "exercise-test" ? "test" : "ćwiczenie")} ${i + 1}`);
                        return;
                    }
                }
            }
            if (mode === "inner") {
                const objectsArr = [...objects] as IndexedAdminExerciseInnerObject[];
                const targetObjIndex = objectsArr.findIndex(o => o.index === index);
                const nameInputValue = inputs[0].ref!.current.value;
                const instructionInputValue = inputs[2].ref!.current.value;
                if (targetObjIndex !== -1) {
                    const target = objectsArr[targetObjIndex] as IndexedAdminTestExercise;
                    target.name = nameInputValue;
                    target.videoFileSource = objectVideoFile as File;
                    target.index = index;
                    target.details = instructionInputValue;
                    target.primaryMuscles = selectedExercisePrimaryMusclesOptionIndexes;
                    target.type = selectedExerciseTypeOptionIndexes;
                    objectsArr[targetObjIndex] = target;
                } else {
                    objectsArr.push({
                        name: nameInputValue,
                        videoFileSource: objectVideoFile as File,
                        index: index,
                        details: instructionInputValue,
                        primaryMuscles: selectedExercisePrimaryMusclesOptionIndexes,
                        type: selectedExerciseTypeOptionIndexes
                    });
                }
                setObjects(objectsArr);
                setModalToggle();
            }
            else if (mode === "create" || mode === "edit") {
                setIsLoading(true);
                let exerciseProps = null;
                const exerciseName = inputs[0].ref.current.value;
                if (modalType === "default-exercise") {
                    
                    exerciseProps = {
                        secondaryMuscles: filterArrItemsByIndex(exerciseMuscleGroups, selectedExerciseSecondaryMusclesOptionIndexes),
                        nervousLoad: filterArrItemsByIndex(exerciseNervousLoads, selectedExerciseNervousLoadOptionIndexes)[0],
                        movementPattern: filterArrItemsByIndex(exerciseMovementPatterns, selectedExerciseMovementPatternOptionIndexes)[0],
                        mistakes: (innerObjects as IndexedAdminExerciseMistake[]).map(o => {
                            return { 
                                index: o.dbIndex ?? o.index,
                                name: o.name,
                                details: o.details,
                                badTechniqueVideoFileSource: o.badTechniqueVideoFileSource,
                                correctTechniqueVideoFileSource: o.correctTechniqueVideoFileSource,
                            }
                        }) as AdminExerciseMistake[]
                    }
                }
                else {
                    const keyName = modalType === "exercise-test" ? 'tests' : "exercises";
                    exerciseProps = {
                        [keyName]: (innerObjects as IndexedAdminTestExercise[]).map(o => {
                            return {
                                index: o.dbIndex ?? o.index,
                                name: o.name,
                                videoFileSource: o.videoFileSource,
                                details: o.details,
                                primaryMuscles: filterArrItemsByIndex(weakLinkMuscleGroups, o.primaryMuscles as number[]),
                                type: filterArrItemsByIndex(exerciseTypes, o.type as number[])[0]
                            }
                        }) as AdminTestExercise[]
                    }
                }
                await exercisesAPI.upsert({
                    name: exerciseName,
                    videoFileSource: objectVideoFile as File | string,
                    details: inputs[2].ref.current.value,
                    type: filterArrItemsByIndex(exerciseTypes, selectedExerciseTypeOptionIndexes)[0],
                    primaryMuscles: filterArrItemsByIndex(modalType === "default-exercise" ? exerciseMuscleGroups : weakLinkMuscleGroups, selectedExercisePrimaryMusclesOptionIndexes),
                    ...exerciseProps,
                }, mode, modalType).then(res => {
                    const resType = typeof (res);
                    setIsLoading(false);
                    setModalToggle();
                    if (resType !== 'string') {
                        const data = res as AdminExercise | AdminWeakLinkExercise[];
                        updateExercises(data);
                        setCrudInfo(`${mode === "create" ? 'dodano' : 'edytowano'} ${modalType === "default-exercise" ? "ćwiczenie" : modalType === "exercise-test" ? 'ćwiczenie' : 'test'} - ${exerciseName}`);
                    }
                    else if (resType === "string") {
                        setCrudInfo(res as string);
                    }
                })

            }
        }
    };
    
    return (
        <ModalsStackModal setModalStackToggle={setModalToggle}>
            <Modal
                heading={`${mode === "create" || (!isInnerObj && mode === "inner") ? "dodaj" : "edytuj"} ${modalType === "default-exercise" || modalType === "test-exercise" ? "test" : "ćwiczenie"}`}
            >   
                <DynamicInputGroup
                    inputs={inputs}
                />
                {optionInputs.map((inp, i) => {
                    return (
                        <OptionInput
                            key={`${inp} ${i}`}
                            heading={inp.heading}
                            err={inp.err}
                            options={inp.options}
                            selectedOptionIndexes={optionInputsStates[i].selected}
                            setSelectedOptionIndexes={optionInputsStates[i].setSelected}
                            type={inp.type!}
                        />
                    )
                })}
                {mode !== "inner" ?
                    <AddExerciseModalInnerObjects
                        input={innerObjectsAmountInput}
                        objectsAmount={innerObjectsAmount}
                        setObjects={(value: IndexedAdminExerciseInnerObject[]) => { dispatch({ type: "SET_INNER_OBJECTS", payload: value as IndexedAdminExerciseInnerObject[] }) }}
                        objects={[...innerObjects]}
                        modalType={modalType}
                        mode={mode}
                        setObjectsAmount={(value: number) => { dispatch({ type: "SET_INNER_OBJECTS_AMOUNT", payload: value }) }}
                    /> : null}
                <ActionBtn
                    text={mode === "create" || mode === "inner" ? "dodaj" : "edytuj"}
                    className=" text-center"
                    action={validate}
                />
                {createPortal(<ValidationErr setErr={setValidationErr} err={validationErr ? validationErr : null} />, document.body)}
            </Modal>
        </ModalsStackModal>
    )
}