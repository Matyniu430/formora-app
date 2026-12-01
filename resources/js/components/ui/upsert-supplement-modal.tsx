import Modal from "@/layouts/app/modal";
import React, { useEffect, useState } from "react";
import { InputProps } from "./input";
import OptionInput from "./option-input";
import ActionBtn from "./action-btn";
import { addFilteredFileInputs, filterFileInputsNotToCheck, refreshFileStateOfInputs } from "@/utils/modifiers";
import { validateInputs, validateOptionInputs } from "@/utils/validators";
import DynamicInputGroup from "./dynamic-input-group";
import { applyTimeOptions } from "@/data/supplement";
import { supplementsAPI } from "@/api/supplements";
import { FileIndex, FileSource, UpsertMode } from "@/types";
import { SetCrudInfo, SetIsLoading } from "@/types";
import { AdminSupplement, RequiredAdminSupplement } from "@/types/admin/supplement";
import { OptionInputPropsPartial, OptionInputValidationRules } from "@/types";

interface UpsertSupplementModalProps {
    setModalToggle: () => void,
    setCrudInfo: SetCrudInfo,
    setIsLoading: SetIsLoading,
    supplement?: RequiredAdminSupplement,
    updateSupplements: (supplement: AdminSupplement) => void,
    mode: UpsertMode
}

export default function UpsertSupplementModal({
    setModalToggle,
    setCrudInfo,
    setIsLoading,
    updateSupplements,
    supplement,
    mode
}: UpsertSupplementModalProps) {
    const [imageFileSource, setImageFileSource] = useState<FileSource>(supplement ? supplement.imageFileSource : null);
    const [selectedPreferredApplicationPeriodOptionIndexes, setSelectedPreferredApplicationPeriodOptionIndexes] = useState<number[]>(supplement ?
        applyTimeOptions.map((o, i) => {
            if (o === supplement.applyTime) return i;
            return null
        }).filter(o => o !== null)
        : []
    );
    const [optionInputs, setOptionInputs] = useState<OptionInputPropsPartial[]>([{
        heading: "czas stosowania",
        options: applyTimeOptions,
        err: null
    }]);
    const fileIndexes: FileIndex[] = [{
        index: 4,
        file: imageFileSource
    }];
    useEffect(() => {
        const arr = refreshFileStateOfInputs([...inputs], fileIndexes);
        setInputs(arr);
    }, [imageFileSource]);
    const [inputs, setInputs] = useState<InputProps[]>([{
        heading: "nazwa",
        ref: React.createRef<HTMLInputElement>(),
        value: supplement ? supplement.name : "",
        type: "text",
        err: null,
        disabled: supplement ? true : undefined,
        placeholder: "wpisz nazwę suplementu",
    },
    {
        heading: "instrukcja",
        ref: React.createRef<HTMLInputElement>(),
        value: supplement ? supplement.howToUse : "",
        type: "text",
        err: null,
        placeholder: "opisz jak używać suplementu",
    }, {
        heading: "działanie",
        ref: React.createRef<HTMLInputElement>(),
        value: supplement ? supplement.effects : "",
        type: "text",
        err: null,
        inputType: "textarea",
        placeholder: "opisz działanie suplementu",
    }, {
        heading: "dawkowanie",
        ref: React.createRef<HTMLInputElement>(),
        value: supplement ? supplement.dosage : "",
        err: null,
        type: "text",
        placeholder: "wpisz zalecane dawkowanie"
    },
    {
        heading: "zdjęcie",
        ref: React.createRef<HTMLInputElement>(),
        value: imageFileSource ? "dodano" : "",
        type: "file",
        mimeType: "image/*",
        err: null,
        placeholder: "dodaj zdjęcie",
        setFile: setImageFileSource,
        setCrudInfo:setCrudInfo
    }]);
    const validate = async () => {
        let canProceed = true;;
        const [inputsToCheck, inputsIndexesNotToCheck] = filterFileInputsNotToCheck(inputs, fileIndexes);

        let updatedInputs: InputProps[] = [];
        const result = validateInputs(canProceed, inputsToCheck);
        if (Array.isArray(result)) {
            [canProceed, updatedInputs] = result;
        }
        updatedInputs = addFilteredFileInputs(inputsIndexesNotToCheck, inputs, updatedInputs);
        setInputs(updatedInputs);
        const validationRules: OptionInputValidationRules[] = [
            { index: 0, condition: selectedPreferredApplicationPeriodOptionIndexes.length === 0 }
        ]
        let updatedOptionInputs: OptionInputPropsPartial[] = [];
        [updatedOptionInputs, canProceed] = validateOptionInputs(optionInputs.map(i => i), validationRules, canProceed);
        setOptionInputs(updatedOptionInputs);
        if (canProceed) {
            
            setIsLoading(true);
            await supplementsAPI.adminUpsert({
                supplement: {
                    name: inputs[0].ref.current.value,
                    imageFileSource: imageFileSource,
                    howToUse: inputs[1].ref.current.value,
                    effects: inputs[2].ref.current.value,
                    dosage: inputs[3].ref.current.value,
                    applyTime: applyTimeOptions[selectedPreferredApplicationPeriodOptionIndexes[0]]
                },
                mode: mode
            }).then(res => {
                const resType = typeof (res);
                setIsLoading(false);
                setModalToggle();
                if (resType !== 'string') {
                    const supplement = res as AdminSupplement;
                    updateSupplements(supplement);
                    setCrudInfo(`${mode === "create" ? "dodano" : "edytowano"} suplement - ${supplement.name}`);
                }
                else if (resType === "string") {
                    setCrudInfo(res as string);
                }
            })
        }
    }
    return (
        <Modal heading="dodaj suplement" setModalToggle={() => setModalToggle()}>
            <DynamicInputGroup inputs={inputs.slice(0, 4)} />
            <OptionInput
                heading={optionInputs[0].heading}
                options={optionInputs[0].options}
                err={optionInputs[0].err}
                type="single"
                selectedOptionIndexes={selectedPreferredApplicationPeriodOptionIndexes}
                setSelectedOptionIndexes={setSelectedPreferredApplicationPeriodOptionIndexes}
            />
            <DynamicInputGroup inputs={inputs.slice(4)} />
            <ActionBtn text={mode === "create" ? "stwórz" : "edytuj"} action={validate} />
        </Modal>
    )
}