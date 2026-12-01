import { formsApi } from "@/api/forms";
import ActionBtn from "@/components/ui/action-btn";
import CrudStatusInfoPopup from "@/components/ui/crud-status-info-popup";
import Input, { InputProps } from "@/components/ui/input";
import LoadingOverlay from "@/components/ui/loading-overlay";
import Logo from "@/components/ui/logo";
import OptionInput from "@/components/ui/option-input";
import { cuisines, dietGoals, dietTypes, intolerances, spoonacularCuisines, spoonacularDietTypes, spoonacularIntolerances } from "@/data/diet";
import ClientFormLayout from "@/layouts/app/client-form-layout";
import { OptionInputPropsPartial, OptionInputState, OptionInputValidationRules } from "@/types";
import { filterArrItemsByIndex } from "@/utils/modifiers";
import { validateInputs, validateOptionInputs } from "@/utils/validators";
import React, { useState } from "react";
import { createPortal } from "react-dom";

export default function CustomerQuestionnaire() {
    const [selectedIntolerancesIndexes, setSelectedIntolerancesIndexes] = useState<number[]>([]);
    const [selectedPreferredDietIndexes, setSelectedPreferredDietIndexes] = useState<number[]>([]);
    const [selectedPreferredCuisinesIndexes, setSelectedPreferredCuisinesIndexes] = useState<number[]>([]);
    const [selectedDietGoalIndexes, setSelectedDietGoalIndexes] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [crudInfo, setCrudInfo] = useState<string>();
    const [optionInputs, setOptionInputs] = useState<OptionInputPropsPartial[]>([
         {
        heading: "cel diety",
        options: dietGoals,
        err: null,
        type: 'single'
    },{
        heading: 'alergie / choroby (opcjonalne)',
        options: intolerances,
        err: null,
        isOptional: true,
        type: 'multiple',
    }, {
        heading: "preferowany rodzaj diety (opcjonalne)",
        options: dietTypes,
        err: null,
        isOptional: true,
        type: 'single'
    }, {
        heading: "preferowane kuchnie (opcjonalne)",
        options: cuisines,
        isOptional: true,
        err: null,
        type: 'multiple'
    }]);
    const [inputs, setInputs] = useState<InputProps[]>([{
        heading: 'czego nie lubisz?',
        placeholder: "napisz dania, jak i składniki",
        value: '',
        ref: React.createRef<HTMLInputElement>(),
        err: null,
        inputType: "textarea",
    },
    {
        heading: 'co lubisz?',
        placeholder: "napisz dania, jak i składniki",
        value: '',
        ref: React.createRef<HTMLInputElement>(),
        err: null,
        inputType: "textarea",
    },
    {
        heading: 'twój tryb dnia',
        placeholder: "opisz szczegółowo swój tryb dnia...",
        value: '',
        ref: React.createRef<HTMLInputElement>(),
        err: null,
        inputType: "textarea",
    },
    {
        heading: 'masa ciała',
        placeholder: 'wpisz swoją wagę z ważenia na czczo',
        value: "",
        ref: React.createRef<HTMLInputElement>(),
        err: null,
        type: 'number'
    },
    {
        heading: 'preferowana ilość posiłków',
        placeholder: 'wpisz ile posiłków najchętniej chciałbyś w ciągu dnia',
        value: "",
        ref: React.createRef<HTMLInputElement>(),
        err: null,
        type: 'number'
    }, {
        heading: 'umiejetności kulinarne (od 0 do 5 - brak;dużo)',
        placeholder: 'wpisz poziom twoich umiejętności kulinarnych',
        value: "",
        ref: React.createRef<HTMLInputElement>(),
        err: null,
        type: 'number'
    }])
    const optionInputsStates: OptionInputState[] = [
        {
            selected: selectedDietGoalIndexes,
            setSelected: (arr: number[]) => { setSelectedDietGoalIndexes(arr) }
        },
        {
            selected: selectedIntolerancesIndexes,
            setSelected: (arr: number[]) => { setSelectedIntolerancesIndexes(arr) }
        },
        {
            selected: selectedPreferredDietIndexes,
            setSelected: (arr: number[]) => { setSelectedPreferredDietIndexes(arr) }
        },
        {
            selected: selectedPreferredCuisinesIndexes,
            setSelected: (arr: number[]) => { setSelectedPreferredCuisinesIndexes(arr) }
        },
    ];
    const validate = async () => {
        let canProceed = true;
        canProceed = validateInputs(canProceed, inputs, setInputs) as boolean;
        const validationRules: OptionInputValidationRules[] = [
            { index: 0, condition: selectedDietGoalIndexes.length === 0 },
            { index: 1, condition: selectedIntolerancesIndexes.length === 0 },
            { index: 2, condition: selectedPreferredDietIndexes.length === 0 },
            { index: 3, condition: selectedPreferredCuisinesIndexes.length === 0 }
        ]
        let [updatedOptionInputs, isValidated] = validateOptionInputs(optionInputs, validationRules, canProceed);
        setOptionInputs(updatedOptionInputs);
        if (isValidated) {
            setIsLoading(true);
            await formsApi.upsertCustomerQuestionnaire({
                dislikedFoods: inputs[0].ref.current.value,
                likedFoods: inputs[1].ref.current.value,
                dailyRoutine: inputs[2].ref.current.value,
                bodyWeight: inputs[3].ref.current.value,
                preferredMealCount: inputs[4].ref.current.value,
                cookingLevel: inputs[5].ref.current.value,
                intolerances: filterArrItemsByIndex(spoonacularIntolerances, selectedIntolerancesIndexes),
                preferredDietType: filterArrItemsByIndex(spoonacularDietTypes, selectedPreferredDietIndexes)[0],
                preferredCuisines: filterArrItemsByIndex(spoonacularCuisines, selectedPreferredCuisinesIndexes),
                dietGoal: filterArrItemsByIndex(dietGoals, selectedDietGoalIndexes)[0],
            }).then(res => {
                if (typeof (res) !== 'string') {
                    //redirect to gift funnel
                }
                else {
                    setCrudInfo(res);
                }
            })
        }
    }
    return (
        <ClientFormLayout>
            <div className="flex flex-col gap-4 items-center">
                <Logo />
                <h1 className="font-[family-name:var(--font-agrandir-bold)] text-3xl">Formularz informacyjny</h1>
                <p className="max-w-96 font-[family-name:var(--font-agrandir)] text-center text-md">ostatni etap przed rozpoczęciem twojej transformacji, czyli wypełnienie tego formularza odnośnie pomiarów. wypełnij go tak szczegółowo, jak to tylko możliwe. Wiem, że nikt nie lubi tego typu zadań, dlatego po jego skończeniu mam dla ciebie sekretny prezent, o którym nikt przed rejestracją nie wie.</p>
            </div>
            <div className="card flex flex-col gap-4">
                {inputs.map((inp, i) => (
                    <Input
                        key={`${inp} ${i}`}
                        {...inp}
                    />
                ))}
                {optionInputs.map((inp, i) => (
                    <OptionInput
                        key={`${inp} ${i}`}
                        heading={inp.heading}
                        err={inp.err}
                        options={inp.options}
                        type={inp.type!}
                        selectedOptionIndexes={optionInputsStates[i].selected}
                        setSelectedOptionIndexes={optionInputsStates[i].setSelected}
                    />
                ))}
                <ActionBtn text="wyślij i otrzymaj nagrodę ;)" action={validate} />
            </div>
            <CrudStatusInfoPopup setInfo={setCrudInfo} info={crudInfo} />
            {createPortal(<LoadingOverlay isLoading={isLoading} />, document.body)}
        </ClientFormLayout>
    )
}