import Modal from "@/layouts/app/modal";
import { OptionInputPropsPartial, OptionInputState, OptionInputValidationRules } from "@/types";
import { useState } from "react";
import OptionInput from "./option-input";
import ActionBtn from "./action-btn";
import { validateOptionInputs } from "@/utils/validators";

interface ChangePlanModalToggle {
    setModalToggle: React.Dispatch<React.SetStateAction<boolean>>
}

export default function ChangePlanModal({ setModalToggle }: ChangePlanModalToggle) {
    const [selectedChangePlanTypeOptionIndexes, setSelectedChangePlanTypeOptionIndexes] = useState<number[]>([]);
    const [selectedChangePlanRecurOptionIndexes, setSelectedChangePlanRecurOptionIndexes] = useState<number[]>([]);
    const getChangePlanOptionInputs = (): OptionInputPropsPartial[] => [{
        heading: "Rodzaj",
        options: ["basic", "premium", "full"],
        type: "single",
        err: null,
    },
    {
        heading: "Typ",
        options: ["odnawianie miesięczne", "odnawianie roczne"],
        type: "single",
        err: null
    }]
    const [changePlanOptionInputs, setChangePlanOptionInputs] = useState<OptionInputPropsPartial[]>(getChangePlanOptionInputs);
    const optionInputsStates: OptionInputState[] = [
        {
            selected: selectedChangePlanRecurOptionIndexes,
            setSelected: (arr: number[]) => {setSelectedChangePlanRecurOptionIndexes(arr)}
        },
        {
            selected: selectedChangePlanTypeOptionIndexes,
            setSelected: (arr: number[]) => {setSelectedChangePlanTypeOptionIndexes(arr)}
        }
    ]
    const validatePlanChange = () => {
        let canProceed = true;
        const validationRules: OptionInputValidationRules[] = [
            { index: 0, condition: selectedChangePlanTypeOptionIndexes.length === 0 },
            { index: 1, condition: selectedChangePlanRecurOptionIndexes.length === 0 }
        ]
        let updatedOptionInputs = [];
        [updatedOptionInputs,canProceed] = validateOptionInputs(changePlanOptionInputs, validationRules, canProceed);
        setChangePlanOptionInputs(updatedOptionInputs);
        if (canProceed) {

        }
    }
    return (
        <Modal heading="zmień plan" setModalToggle={setModalToggle}>
            {changePlanOptionInputs.map((inp,i) => (
                <OptionInput 
                    {...inp}
                    type={inp.type!}
                    key={`${inp} ${i}`}
                    selectedOptionIndexes={optionInputsStates[i].selected}
                    setSelectedOptionIndexes={optionInputsStates[i].setSelected}
                />
            ))}
            <ActionBtn text="przejdź do płatności" className="w-48 text-center" action={validatePlanChange} />
        </Modal>
    )
}