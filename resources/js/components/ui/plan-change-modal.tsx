import Modal from "@/layouts/app/modal";
import ActionBtn from "./action-btn";
import Input, { InputProps } from "./input";
import OptionInput from "./option-input";
import React, { useState } from "react";
import { OptionInputPropsPartial, OptionInputValidationRules, SetCrudInfo, SetIsLoading } from "@/types";
import { validateInputs, validateOptionInputs } from "@/utils/validators";
import { changeRequestsApi } from "@/api/change-requests";

interface PlanChangeModalProps {
    setModalToggle: React.Dispatch<React.SetStateAction<boolean>>,
    optionInputs: OptionInputPropsPartial[],
    setOptionInputs: React.Dispatch<React.SetStateAction<OptionInputPropsPartial[]>>,
    inputs: InputProps[],
    setInputs: React.Dispatch<React.SetStateAction<InputProps[]>>,
    setIsLoading: SetIsLoading,
    setCrudInfo: SetCrudInfo,
    heading: string,
    type: "training" | "diet",
}

export default function PlanChangeModal({ setModalToggle,optionInputs,type,setOptionInputs,setCrudInfo,setIsLoading,inputs,setInputs,heading }: PlanChangeModalProps) {
    const [selectedTypeOptionIndexes, setSelectedTypeOptionIndexes] = useState<number[]>([]);
    const [selectedPurposeOptionIndexes, setSelectedPurposeOptionIndexes] = useState<number[]>([]);
    const validate = async () => {
        let canProceed = true;
        canProceed = validateInputs(canProceed,inputs,setInputs) as boolean;
        const validationRules: OptionInputValidationRules[] = [
            { index: 0, condition: selectedTypeOptionIndexes.length === 0 },
            { index: 1, condition: selectedPurposeOptionIndexes.length === 0}
        ];
        let updatedOptionInputs = [];
        [updatedOptionInputs,canProceed] = validateOptionInputs(optionInputs,validationRules,canProceed);
        setOptionInputs(updatedOptionInputs);
        if (canProceed) {
            setModalToggle(false);
            await changeRequestsApi.trainingPlanChangeRequestUpsert({
                newPlanData: {
                    reason: inputs[0].ref.current.value,
                    newType: optionInputs[0].options[selectedTypeOptionIndexes[0]],
                    newGoal: optionInputs[1].options[selectedPurposeOptionIndexes[0]]
                },
                type:type,
                setCrudInfo: setCrudInfo,
                setIsLoading: setIsLoading
            });
        }
    }
    return (
        <Modal heading={heading} setModalToggle={setModalToggle}>
            <>
                {inputs.map((inp, i) => (
                    <Input
                        key={`${inp} ${i}`}
                        heading={inp.heading}
                        placeholder={inp.placeholder}
                        value={inp.value}
                        ref={inp.ref}
                        err={inp.err}
                        inputType="textarea"
                    />
                ))}
                <OptionInput
                    heading={optionInputs[0].heading}
                    err={optionInputs[0].err}
                    options={optionInputs[0].options}
                    type="single"
                    selectedOptionIndexes={selectedTypeOptionIndexes}
                    setSelectedOptionIndexes={setSelectedTypeOptionIndexes}
                />
                <OptionInput
                    heading={optionInputs[1].heading}
                    err={optionInputs[1].err}
                    options={optionInputs[1].options}
                    type="single"
                    selectedOptionIndexes={selectedPurposeOptionIndexes}
                    setSelectedOptionIndexes={setSelectedPurposeOptionIndexes}
                />
                <ActionBtn action={validate} className=" text-center" text="Wyślij" />
            </>
        </Modal>
    )
}