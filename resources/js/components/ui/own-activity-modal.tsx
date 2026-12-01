import Modal from "@/layouts/app/modal";
import OptionInput from "./option-input";
import AlternateInput from "./alternate-input";
import Input, { InputProps } from "./input";
import React, { useEffect, useState } from "react";
import { AlternateInputPropsPartial, OptionInputPropsPartial, OptionInputValidationRules, SetCrudInfo, SetIsLoading, UpdateOwnActivityMessage } from "@/types";
import ActionBtn from "./action-btn";
import { validateInputs, validateOptionInputs } from "@/utils/validators";
import { activityTypeMets, activityTypes, exerciseMuscleGroups } from "@/data/exercise";
import { customerBaseURL, post } from "@/lib/fetch";
import { OwnActivityMessageFetchReturnT } from "@/types/customer";

interface OwnActivityModalProps {
    setModalToggle: React.Dispatch<React.SetStateAction<boolean>>,
    setIsLoading: SetIsLoading,
    setCrudInfo: SetCrudInfo,
    updateOwnActivityMessage: UpdateOwnActivityMessage
}

export default function OwnActivityModal({ setModalToggle, setIsLoading, setCrudInfo, updateOwnActivityMessage }: OwnActivityModalProps) {
    const [isCaloriesCountKnown, setIsCaloriesCountKnown] = useState<boolean>(true);
    const [selectedActivityOptionIndexes, setSelectedActivityOptionIndexes] = useState<number[]>([]);
    const [selectedSoreMuscleIndexes, setSelectedSoreMuscleIndexes] = useState<number[]>([]);
    const soreMusclesOptions = ["nie", ...exerciseMuscleGroups];
    const [optionInputs, setOptionInputs] = useState<OptionInputPropsPartial[]>([{
        heading: "Rodzaj aktywności",
        options: activityTypes,
        err: null,
    },
    {
        heading: "Czy czujesz, że któraś partia mięśniowa jest zmęczona?",
        options: soreMusclesOptions,
        err: null,
    }]);
    const [soreMusclesOptionInputType, setSoreMusclesOptionInputType] = useState<"single" | "multiple">('multiple');
    useEffect(() => {
        const selectedSoreMuscleIndexesArr = [...selectedSoreMuscleIndexes];
        const selectedOptions = soreMusclesOptions.filter((o, i) => selectedSoreMuscleIndexesArr.includes(i));
        const noIndex = selectedOptions.findIndex(v => v === "nie");
        const mutualCondition = noIndex !== -1 && selectedSoreMuscleIndexesArr.length !== 1;
        if (mutualCondition && noIndex === selectedSoreMuscleIndexesArr.length - 1) {
            setSelectedSoreMuscleIndexes([noIndex]);
            setSoreMusclesOptionInputType('single');
        }
        else if (mutualCondition) {
            selectedSoreMuscleIndexesArr.splice(noIndex,1);
            setSelectedSoreMuscleIndexes(selectedSoreMuscleIndexesArr);
            setSoreMusclesOptionInputType('multiple');
        }
    }, [selectedSoreMuscleIndexes]);
    const [inputs, setInputs] = useState<InputProps[]>([{
        heading: "Czas trwania aktywności",
        placeholder: "Wpisz czas w godzinach",
        value: "",
        type: "number",
        ref: React.createRef<HTMLInputElement>(),
        err: null
    }]);
    const getAlternateInputs = (): AlternateInputPropsPartial[] => [
        {
            heading: "Spalone kalorie",
            placeholder: "Wpisz ilość spalonych kalorii",
            value: "",
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            action: () => setIsCaloriesCountKnown(prev => !prev)
        }
    ];

    const [alternateInputs, setAlternateInputs] = useState<AlternateInputPropsPartial[]>(getAlternateInputs);
    const validate = async () => {
        let canProceed = true;
        const validationRules: OptionInputValidationRules[] = [
            { index: 0, condition: selectedActivityOptionIndexes.length === 0 },
            { index: 1, condition: selectedSoreMuscleIndexes.length === 0 }
        ];
        let updatedOptionInputs = [];
        [updatedOptionInputs, canProceed] = validateOptionInputs(optionInputs, validationRules, canProceed);
        setOptionInputs(updatedOptionInputs);
        if (!isCaloriesCountKnown) {
            canProceed = validateInputs(canProceed, inputs, setInputs) as boolean;
        }
        else {
            canProceed = validateInputs(canProceed, alternateInputs, setAlternateInputs) as boolean;
        }
        if (canProceed) {
            const formData = new FormData();
            const exhaustedMuscles = soreMusclesOptionInputType === "single" ? 'no' : soreMusclesOptions.filter((t, i) => selectedSoreMuscleIndexes.includes(i));
            if (!isCaloriesCountKnown) {
                formData.append('met', `${activityTypeMets[selectedActivityOptionIndexes[0]]}`);
                formData.append('activityDuration', inputs[0].ref.current.value);
            }
            else {
                formData.append('burnedCalories', alternateInputs[0].ref.current.value);
            }
            formData.append('exhaustedMuscles', typeof (exhaustedMuscles) !== "string" ? JSON.stringify(exhaustedMuscles) : exhaustedMuscles);
            setIsLoading(true);
            await post<OwnActivityMessageFetchReturnT>({
                url: `${customerBaseURL}training/own-activity/store`,
                body: formData,
                method: "POST"
            }).then(res => {
                if (typeof (res) !== "string") {
                    res.msg !== null ? updateOwnActivityMessage(res.msg) : setCrudInfo('aktywność dodana pomyślnie');
                }
                else setCrudInfo(res);
            });
            setIsLoading(false);
            setModalToggle(false);
        }
    }
    return (
        <Modal setModalToggle={setModalToggle} heading="Dodaj własną aktywność">
            <>
                <p className="font-[family-name:var(--font-agrandir)]">Po kliknięciu "zapisz", zaktualizujemy twój trening, jak i dietę na dzień w którym dokonujesz zmiany.
                    Jeśli zmiana jest dokonywana po godzinie 20:00, zmiany zostaną przesunięte na kolejny dzień
                </p>
                <OptionInput
                    type="single"
                    heading={optionInputs[0].heading}
                    options={optionInputs[0].options}
                    selectedOptionIndexes={selectedActivityOptionIndexes}
                    setSelectedOptionIndexes={setSelectedActivityOptionIndexes}
                    err={optionInputs[0].err}
                />
                {alternateInputs.map((i, index) => (
                    <AlternateInput
                        toggle={isCaloriesCountKnown}
                        key={`${i} ${index}`}
                        heading={i.heading}
                        placeholder={i.placeholder}
                        value={i.value}
                        ref={i.ref}
                        isBlocked={!isCaloriesCountKnown}
                        btnText={isCaloriesCountKnown ? "nie wiem" : "wiem"}
                        action={i.action}
                        err={i.err}
                    />
                ))}
                {!isCaloriesCountKnown ? inputs.map((i, index) => (
                    <Input
                        key={`${i} ${index}`}
                        heading={i.heading}
                        placeholder={i.placeholder}
                        err={i.err}
                        value={i.value}
                        ref={i.ref}
                    />
                )) : null}
                <OptionInput
                    type={soreMusclesOptionInputType}
                    heading={optionInputs[1].heading}
                    options={optionInputs[1].options}
                    selectedOptionIndexes={selectedSoreMuscleIndexes}
                    setSelectedOptionIndexes={setSelectedSoreMuscleIndexes}
                    err={optionInputs[1].err}
                />
                <ActionBtn className=" text-center" action={validate} text="zapisz" />
            </>
        </Modal>
    )
}