import { InputProps } from "./input";
import React, { useState } from "react";
import { OptionInputPropsPartial, PlanChangeModalProps } from "@/types";
import PlanChangeModal from "./plan-change-modal";
import { dietInfoOptionInputs } from "@/data/diet";

export default function DietPlanChangeModal({ setModalToggle,setIsLoading,setCrudInfo }: PlanChangeModalProps) {
    const [optionInputs, setOptionInputs] = useState<OptionInputPropsPartial[]>(dietInfoOptionInputs);

    const [inputs, setInputs] = useState<InputProps[]>([{
        heading: "Dlaczego chcesz zmiany diety?",
        placeholder: "Napisz tak szczegółowo, jak się da...",
        value: "",
        ref: React.createRef<HTMLInputElement>(),
        err: null
    }]);

    return (
        <PlanChangeModal
            setCrudInfo={setCrudInfo}
            setIsLoading={setIsLoading}
            heading="zmiana diety"
            setModalToggle={setModalToggle}
            inputs={inputs}
            setInputs={setInputs}
            type="diet"
            optionInputs={optionInputs}
            setOptionInputs={setOptionInputs}
        />
    )
}