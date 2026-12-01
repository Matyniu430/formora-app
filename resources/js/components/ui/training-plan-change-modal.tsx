import { InputProps } from "./input";
import React, { useState } from "react";
import { OptionInputPropsPartial, PlanChangeModalProps } from "@/types";
import PlanChangeModal from "./plan-change-modal";

export default function TrainingPlanChangeModal({ setModalToggle,setIsLoading,setCrudInfo }: PlanChangeModalProps) {
    const [optionInputs, setOptionInputs] = useState<OptionInputPropsPartial[]>([{
        heading: "Rodzaj nowego planu",
        options: [
            "FBW",
            "Split",
            "PPL (push pull legs)",
            "Trening funkcjonalny",
            "HIIT (trening o wysokiej intensywności",
        ],
        err: null
    }, {
        heading: "Cel nowego planu",
        options: [
            "Masa mięśniowa",
            "Redukcja",
            "Rekompozycja"
        ],
        err: null
    }]);

    const [inputs, setInputs] = useState<InputProps[]>([{
        heading: "Dlaczego chcesz zmiany planu?",
        placeholder: "Napisz tak szczegółowo, jak się da...",
        value: "",
        ref: React.createRef<HTMLInputElement>(),
        err: null
    }]);

    return (
        <PlanChangeModal
            heading="zmiana planu treningowego"
            setModalToggle={setModalToggle}
            inputs={inputs}
            setInputs={setInputs}
            type="training"
            optionInputs={optionInputs}
            setCrudInfo={setCrudInfo}
            setIsLoading={setIsLoading}
            setOptionInputs={setOptionInputs}
        />
    )
}