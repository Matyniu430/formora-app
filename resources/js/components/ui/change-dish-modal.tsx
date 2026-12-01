import Modal from "@/layouts/app/modal";
import OptionInput from "./option-input";
import React, { useState } from "react";
import { OptionInputPropsPartial, OptionInputValidationRules, SetCrudInfo, SetIsLoading } from "@/types";
import Input, { InputProps } from "./input";
import ActionBtn from "./action-btn";
import { validateInputs, validateOptionInputs } from "@/utils/validators";
import { changeRequestsApi } from "@/api/change-requests";
import { DishToChange } from "@/types/customer";

interface ChangeDishModalProps {
    setModalToggle: React.Dispatch<React.SetStateAction<boolean>>,
    setIsLoading: SetIsLoading,
    setCrudInfo: SetCrudInfo,
    availableDishesToChange: DishToChange[];
}

export default function ChangeDishModal({ setModalToggle,availableDishesToChange,setCrudInfo,setIsLoading }: ChangeDishModalProps) {
    const [selectedDishToChangeOptionIndexes, setSelectedDishToChangeOptionIndexes] = useState<number[]>([]);
    const [inputs,setInputs] = useState<InputProps[]>([{
        heading: "opisz posiłek, który byś chciał",
        placeholder: "wpisz szczegółowy opis posiłku",
        value: "",
        err: null,
        ref: React.createRef<HTMLInputElement>(),
        inputType: "textarea"
    }]);
    const [optionInputs, setOptionInputs] = useState<OptionInputPropsPartial[]>([{
        heading: "wybierz posiłek, który chcesz zmienić",
        options: availableDishesToChange.map(d => d.heading),
        err: null
    }]);

    const validate = async () => {
        let canProceed = true;
        const validationRules: OptionInputValidationRules[] = [
            { index: 0, condition: selectedDishToChangeOptionIndexes.length === 0 },
        ]
        let updatedOptionInputs = [];
        [updatedOptionInputs, canProceed] = validateOptionInputs(optionInputs, validationRules, canProceed);
        setOptionInputs(updatedOptionInputs);
        canProceed = validateInputs(canProceed,[...inputs],setInputs) as boolean;
        if (canProceed) {
            setIsLoading(true);
            setModalToggle(false);
            await changeRequestsApi.dishChangeRequest({
                setIsLoading:setIsLoading,
                setCrudInfo:setCrudInfo,
                dishToChangeId: availableDishesToChange.filter((d,i) => selectedDishToChangeOptionIndexes.includes(i))[0].id,
                reason: inputs[0].ref.current.value
            });
        }
    }
    return (
        <Modal setModalToggle={setModalToggle} heading="Zmień posiłek">
            <div className="flex flex-col gap-4">
                <OptionInput
                    heading={optionInputs[0].heading}
                    options={optionInputs[0].options}
                    selectedOptionIndexes={selectedDishToChangeOptionIndexes}
                    setSelectedOptionIndexes={setSelectedDishToChangeOptionIndexes}
                    err={optionInputs[0].err}
                    type="single"
                />
                <Input
                    {...inputs[0]}
                />
                <ActionBtn className=" text-center" text={"Wyślij"} action={validate} />
            </div>
        </Modal>
    )
}