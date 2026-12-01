import Modal from "@/layouts/app/modal";
import React, { useEffect, useReducer, useState } from "react";
import Input, { InputProps, NonFileInputProps } from "./input";
import DayEditorSwitcher from "./day-editor-switcher";
import ActionBtn from "./action-btn";
import ValidationErr from "./validation-err";
import { createPortal } from "react-dom";
import UpsertUserDietDish from "./upsert-user-diet-dish";
import { RecipeModalToggleContext } from "@/contexts/selectedRecipeModalIndexContext";
import ModalsStackModal from "./modals-stack-modal";
import { validateDayItems, validateGlobalInputs, validateInputs, validateOptionInputs } from "@/utils/validators";
import { getNumValueOrUndefined } from "@/utils/numbers";
import { dietsAPI } from "@/api/diets";
import { OptionInputPropsPartial, OptionInputState, OptionInputValidationRules, SetCrudInfo, SetIsLoading, UpsertMode } from "@/types";
import { AdminDayDietDishModalToggleIndex, AdminDiet, AdminUpdatedDiet, IndexedSearchBarAdminDish, SearchBarAdminDish } from "@/types/admin/diet";
import { InputSetValueFuncT } from "@/types";
import OptionInput, { OptionInputProps } from "./option-input";
import { dietInfoOptionInputs } from "@/data/diet";
import { getPlainValue } from "@/utils/formatters";

interface UpsertUserDietModalProps {
    setModalToggle: () => void,
    setCrudInfo: SetCrudInfo,
    setIsLoading: SetIsLoading,
    updateDiet: (updatedTraining: AdminUpdatedDiet) => void
    customerId: number,
    mode: UpsertMode,
    diet?: AdminDiet
}

interface DietDaysInputData {
    dayIndex: number,
    caloriesAmountInput: InputProps,
    dishesAmountInput: InputProps
}

interface DayIndex {
    dayIndex: number,
    value: number | undefined
}

interface UpsertUserDietState {
    dayDishesAmountIndexes: DayIndex[];
    currentDayIndex: number;
    dietDaysIndexes: number[];
    dietDaysInputData: DietDaysInputData[];
    selectedDayDietDishModalToggleIndex: AdminDayDietDishModalToggleIndex | null;
    searchBarAddedDishes: SearchBarAdminDish[];
    indexedSearchBarAddedDishes: IndexedSearchBarAdminDish[];
    recipeModalToggle: boolean;
    hydration: number | undefined,
    proteinIntake: number | undefined,
}

export type UpsertUserDietAction =
    | { type: 'SET_DAY_DISHES_AMOUNT_INDEXES'; payload: DayIndex[] }
    | { type: 'SET_CURRENT_DAY_INDEX'; payload: number }
    | { type: 'SET_DIET_DAYS_INDEXES'; payload: number[] }
    | { type: 'SET_DIET_DAYS_INPUT_DATA'; payload: DietDaysInputData[] }
    | { type: 'SET_SELECTED_DISH_MODAL_INDEX'; payload: AdminDayDietDishModalToggleIndex | null }
    | { type: 'SET_SEARCHBAR_ADDED_DISHES'; payload: SearchBarAdminDish[] }
    | { type: "SET_INDEXED_SEARCHBAR_ADDED_DISHES", payload: IndexedSearchBarAdminDish[] }
    | { type: "SET_PROTEIN_INTAKE", payload: number | undefined} 
    | { type: "SET_HYDRATION", payload: number | undefined}


export default function UpsertUserDietModal(props: UpsertUserDietModalProps) {
    const { setModalToggle, setCrudInfo, setIsLoading, customerId, mode, diet, updateDiet } = props;
    const [selectedTypeOptionIndexes, setSelectedTypeOptionIndexes] = useState<number[]>([]);
    const [selectedPurposeOptionIndexes, setSelectedPurposeOptionIndexes] = useState<number[]>([]);
    const [optionInputs, setOptionInputs] = useState<OptionInputPropsPartial[]>(dietInfoOptionInputs);
    const optionInputsStates: OptionInputState[] = [
        {
            selected: selectedTypeOptionIndexes,
            setSelected: (arr: number[]) => { setSelectedTypeOptionIndexes(arr) }
        },
        {
            selected: selectedPurposeOptionIndexes,
            setSelected: (arr: number[]) => { setSelectedPurposeOptionIndexes(arr) }
        }
    ]
    useEffect(() => {
        if (diet) {
            const indexFilter = (arrValue: string, dietValue: string, index: number) => {
                if (getPlainValue(arrValue) === getPlainValue(dietValue)) return index;
            }
            const numberFilter = (o: number | undefined) => {
                return typeof (o) === 'number';
            }
            const dietTypeOptionIndex = optionInputs[0].options.map((o, i) => {
                return indexFilter(o, diet.type, i);
            }).filter(numberFilter)[0];
            const dietGoalOptionIndex = optionInputs[1].options.map((o, i) => {
                return indexFilter(o, diet.goal, i);
            }).filter(numberFilter)[0];
            setSelectedTypeOptionIndexes([dietTypeOptionIndex as number]);
            setSelectedPurposeOptionIndexes([dietGoalOptionIndex as number]);
        }
    }, []);
    function reducer(state: UpsertUserDietState, action: UpsertUserDietAction): UpsertUserDietState {
        switch (action.type) {
            case 'SET_DAY_DISHES_AMOUNT_INDEXES':
                return { ...state, dayDishesAmountIndexes: action.payload };
            case 'SET_CURRENT_DAY_INDEX':
                return { ...state, currentDayIndex: action.payload };
            case 'SET_DIET_DAYS_INDEXES':
                return { ...state, dietDaysIndexes: action.payload };
            case 'SET_DIET_DAYS_INPUT_DATA':
                return { ...state, dietDaysInputData: action.payload };
            case 'SET_SELECTED_DISH_MODAL_INDEX':
                return { ...state, selectedDayDietDishModalToggleIndex: action.payload };
            case 'SET_SEARCHBAR_ADDED_DISHES':
                return { ...state, searchBarAddedDishes: action.payload };
            case 'SET_INDEXED_SEARCHBAR_ADDED_DISHES':
                return { ...state, indexedSearchBarAddedDishes: action.payload };
            case 'SET_HYDRATION': 
                return { ...state, hydration: action.payload}
            case 'SET_PROTEIN_INTAKE':
                return { ...state, proteinIntake: action.payload}
            default:
                return state;
        }
    }
    const [state, dispatch] = useReducer(reducer, {
        dayDishesAmountIndexes: diet ? diet.dayDishesAmountIndexes : [],
        currentDayIndex: 0,
        dietDaysIndexes: [0, 1, 2, 3, 4, 5, 6],
        dietDaysInputData: [],
        indexedSearchBarAddedDishes: diet ? diet.indexedSearchBarAddedDishes : [],
        selectedDayDietDishModalToggleIndex: null,
        searchBarAddedDishes: diet ? diet.searchBarAddedDishes : [],
        recipeModalToggle: true,
        hydration: diet ? getNumValueOrUndefined(diet.hydration) : undefined,
        proteinIntake: diet ? getNumValueOrUndefined(diet.proteinIntake) : undefined,
    });
    useEffect(() => {
        const arr: DietDaysInputData[] = state.dietDaysIndexes.map(dayIndex => ({
            dayIndex,
            caloriesAmountInput: inputs[0],
            dishesAmountInput: inputs[1]
        }));
        dispatch({ type: 'SET_DIET_DAYS_INPUT_DATA', payload: arr });
    }, []);
    const inputs: InputProps[] = [{
        heading: "ilość kalorii",
        placeholder: "wpisz ilość kalorii w diecie",
        value: "",
        ref: React.createRef<HTMLInputElement>(),
        err: null,
        type: "number",
    }, {
        heading: "ilość posiłków",
        placeholder: "wpisz ilość posiłków",
        value: "",
        ref: React.createRef<HTMLInputElement>(),
        err: null,
        type: "number",
    }];
    const [stateInputs, setStateInputs] = useState<InputProps[]>([
        {
            heading: "nawodnienie w litrach",
            placeholder: "wpisz ilość litrów",
            value: diet ? diet.hydration : '',
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "number",
            setValue: (value: string) => {dispatch({type:"SET_HYDRATION",payload: getNumValueOrUndefined(value)})}
        },
        {
            heading: "minimalna ilość białka na dzień",
            placeholder: "wpisz ilość białka w g",
            value: diet ? diet.proteinIntake : '',
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "number",
            setValue: (value: string) => {dispatch({type:"SET_PROTEIN_INTAKE",payload: getNumValueOrUndefined(value)})}
        }
    ])
    const inputsSetValueArr: InputSetValueFuncT[] = [
        {
            inputIndex: 0,
            func: (value: string) => {
                updateDayValueArray(
                    'SET_DAY_DISHES_AMOUNT_INDEXES',
                    state.dayDishesAmountIndexes,
                    state.currentDayIndex,
                    value,
                    dispatch
                );
            }
        }
    ];
    const [validationErr, setValidationErr] = useState<string | null>(null);
    const validate = () => {
        let canProceed = true;
        const validationRules: OptionInputValidationRules[] = [
            { index: 0, condition: selectedTypeOptionIndexes.length === 0 },
            { index: 1, condition: selectedPurposeOptionIndexes.length === 0 }
        ];
        let optionInputsArr = [...optionInputs];
        [optionInputsArr, canProceed] = validateOptionInputs(optionInputs, validationRules, canProceed);
        canProceed = validateInputs(canProceed, stateInputs, setStateInputs) as boolean;
        setOptionInputs(optionInputsArr);
        let isErrEncountered = false;
        const dietDaysIndexes = [...state.dietDaysIndexes];
        const currentDayIndex = state.currentDayIndex;
        const dishesArr = [...state.indexedSearchBarAddedDishes];
        const validateSingleDay = (index: number) => {
            const inputData = state.dietDaysInputData[index];
            const inputs = [inputData.caloriesAmountInput, inputData.dishesAmountInput];
            if (index !== state.currentDayIndex) {
                const setErrorIfFalse = (condition: DayIndex | undefined, msg: string): boolean => {
                    if (!condition) {
                        setValidationErr(msg);
                        isErrEncountered = true;
                        return true;
                    }
                    return false;
                }
                var dishesAmountObj = state.dayDishesAmountIndexes.find(i => i.dayIndex === index);
                setErrorIfFalse(dishesAmountObj, `wpisz ilość posiłków w dniu ${index + 1}`);
            }
            else {
                let updatedInputs: InputProps[];
                ({ isErrEncountered, updatedInputs } = validateGlobalInputs(inputs, isErrEncountered));
                const dietDaysInputDataArr = [...state.dietDaysInputData];
                dietDaysInputDataArr.splice(index, 1, {
                    dayIndex: index,
                    caloriesAmountInput: updatedInputs[0],
                    dishesAmountInput: updatedInputs[1]
                });
                dispatch({ type: "SET_DIET_DAYS_INPUT_DATA", payload: dietDaysInputDataArr });
            }
            if (!isErrEncountered) {
                ({ isErrEncountered } = validateDayItems(
                    dishesArr,
                    index,
                    isErrEncountered,
                    setValidationErr,
                    "diet",
                    undefined,
                    dishesAmountObj ? dishesAmountObj.value : inputs[1].ref.current.value
                ));
            }
        }
        validateSingleDay(currentDayIndex);
        if (!isErrEncountered) {
            for (let i = 0; i < dietDaysIndexes.length; i++) {
                !isErrEncountered ? validateSingleDay(dietDaysIndexes[i]) : null;
            }
        }
        if (!isErrEncountered && canProceed) {
            const dishesArr = [...state.indexedSearchBarAddedDishes];
            setIsLoading(true);
            dietsAPI.upsert({
                customerId: customerId,
                meals: dishesArr.map((d) => {
                    return {
                        name: d.dish.heading,
                        spoonacularId: d.dish.id,
                        imageUrl: d.dish.imageUrl,
                        calories: d.dish.calories,
                        carbohydrates: d.dish.carbohydrates,
                        protein: d.dish.protein,
                        fat: d.dish.fat,
                        preparationTime: d.dish.preparationTime,
                        index: d.index,
                        dayIndex: d.dayIndex,
                        recipe: d.dish.recipe
                    }
                }),
                dietType: optionInputsArr[0].options[selectedTypeOptionIndexes[0]],
                dietGoal: optionInputsArr[1].options[selectedPurposeOptionIndexes[0]],
                dietHydration: stateInputs[0].ref.current.value,
                dietProteinIntake: stateInputs[1].ref.current.value,
                dietDays: state.dietDaysIndexes.map((i) => {
                    const dayDishes = dishesArr.filter((d) => d.dayIndex === i);
                    let mealCount = dayDishes.length;
                    let calories = 0;
                    dayDishes.map((d) => {
                        calories += d.dish.calories;
                    });
                    return {
                        mealCount: mealCount,
                        calories: calories,
                        index: i
                    }
                }),
                mode: mode
            }).then(res => {
                setIsLoading(false);
                const resType = typeof (res);
                if (resType !== 'string') {
                    const diet = res as AdminUpdatedDiet;;
                    updateDiet(diet);
                    setCrudInfo(`${mode === "create" ? 'dodano' : 'edytowano'} dietę dla użytkownika o id - ${customerId}`);
                }
                else if (resType === "string") {
                    setCrudInfo(res as string);
                }
            });
        }
    }
    useEffect(() => {
        const dishesArr = [...state.indexedSearchBarAddedDishes];
        const updatedDishesArr = [];
        const dayDishesAmountArr = [...state.dayDishesAmountIndexes];
        for (let i = 0; i < dayDishesAmountArr.length; i++) {
            let dayDishes = dishesArr.filter(d => d.dayIndex === dayDishesAmountArr[i].dayIndex);
            dayDishes = dayDishes.slice(0, dayDishesAmountArr[i].value);
            updatedDishesArr.push(...dayDishes);
        }
        dispatch({ type: "SET_INDEXED_SEARCHBAR_ADDED_DISHES", payload: updatedDishesArr });
    }, [state.dayDishesAmountIndexes]);
    return (
        <ModalsStackModal setModalStackToggle={() => setModalToggle()}>
            <Modal heading={`${mode === "create" ? "stwórz" : "edytuj"} dietę`} isFixed={true}>
                {optionInputs.map((o, i) => (
                    <OptionInput
                        heading={o.heading}
                        err={o.err}
                        type={o.type!}
                        options={o.options}
                        setSelectedOptionIndexes={optionInputsStates[i].setSelected}
                        selectedOptionIndexes={optionInputsStates[i].selected}
                    />
                ))}
                {stateInputs.map((inp, i) => (
                    <Input
                        {...inp}
                        key={`${inp} ${i}`}
                    />
                ))}

                {selectedPurposeOptionIndexes.length > 0 && selectedTypeOptionIndexes.length > 0 && state.hydration && state.proteinIntake ?
                    <>
                        <DayEditorSwitcher
                            currentDayIndex={state.currentDayIndex}
                            setCurrentDayIndex={(value) => dispatch({ type: "SET_CURRENT_DAY_INDEX", payload: value })}
                            blockedDaysIndexes={[]}
                        />
                        {state.dietDaysInputData.map((d, i) => {
                            const currentDayIndex = state.currentDayIndex;
                            if (d.dayIndex === currentDayIndex) {
                                const selectedModalIndex = state.selectedDayDietDishModalToggleIndex;
                                const dayFilter = (i: DayIndex) => i.dayIndex === currentDayIndex;
                                let dishesAmount = state.dayDishesAmountIndexes.find(dayFilter);
                                const getAmount = (arr: DayIndex[]) => {
                                    const obj = arr.find(dayFilter);
                                    if (obj && obj.value) {
                                        return obj.value.toString();
                                    }
                                    return "";
                                }
                                const convertedDishesAmount = getAmount(state.dayDishesAmountIndexes);

                                return (
                                    <React.Fragment key={`${d} ${i}`}>
                                        {([d.dishesAmountInput] as NonFileInputProps[]).map((inp, indx) => (
                                            <Input
                                                key={`${inp} ${i} ${indx}`}
                                                heading={inp.heading}
                                                placeholder={inp.placeholder}
                                                value={convertedDishesAmount}
                                                err={inp.err}
                                                ref={inp.ref}
                                                type={inp.type}
                                                setValue={inputsSetValueArr[indx].func}
                                            />
                                        ))}
                                        {dishesAmount && dishesAmount.value ? new Array(dishesAmount.value).fill(0).map((_, indx) => {
                                            let isSelected = false;
                                            if (selectedModalIndex) {
                                                selectedModalIndex.dayIndex === currentDayIndex &&
                                                    selectedModalIndex.index === indx ? isSelected = true : null;
                                            }
                                            return (
                                                <RecipeModalToggleContext key={`${_} ${indx}`} value={state.recipeModalToggle}>
                                                    <UpsertUserDietDish
                                                        key={`${d} ${indx}`}
                                                        isSelected={isSelected}
                                                        currentDayIndex={currentDayIndex}
                                                        indexedSearchBarDishes={state.indexedSearchBarAddedDishes}
                                                        index={indx}
                                                        dispatch={dispatch}
                                                        selectedDietTypeIndex={selectedTypeOptionIndexes.length > 0 ? selectedTypeOptionIndexes[0] : -1}
                                                        allSearchBarDishes={state.searchBarAddedDishes.map(d => d)}
                                                    />
                                                </RecipeModalToggleContext>
                                            )
                                        }) : null}
                                    </React.Fragment>
                                )
                            }
                        })}
                    </> : null}
                <ActionBtn text={diet ? "edytuj" : "stwórz"} action={validate} className=" text-center" />
                {createPortal(<ValidationErr setErr={setValidationErr} err={validationErr ? validationErr : null} />, document.body)}
            </Modal>
        </ModalsStackModal>
    )
}

function updateDayValueArray(
    type: 'SET_DAY_DISHES_AMOUNT_INDEXES',
    arr: DayIndex[],
    currentDayIndex: number,
    value: string,
    dispatch: React.Dispatch<UpsertUserDietAction>
) {
    const newArr = [...arr];
    const convertedValue = getNumValueOrUndefined(value);
    const existingObj = newArr.find(i => i.dayIndex === currentDayIndex);

    if (existingObj) {
        const index = newArr.findIndex(i => i.dayIndex === currentDayIndex);
        newArr.splice(index, 1, { ...existingObj, value: convertedValue });
    } else {
        newArr.push({ dayIndex: currentDayIndex, value: convertedValue });
    }
    dispatch({ type, payload: newArr });
}