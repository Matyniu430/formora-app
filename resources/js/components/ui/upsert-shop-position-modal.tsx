import Modal from "@/layouts/app/modal";
import React, { useEffect, useState } from "react";
import { InputProps } from "./input";
import ActionBtn from "./action-btn";
import { addFilteredFileInputs, filterFileInputsNotToCheck, refreshFileStateOfInputs } from "@/utils/modifiers";
import { validateInputs } from "@/utils/validators";
import DynamicInputGroup from "./dynamic-input-group";
import { FileIndex, FileSource } from "@/types";

interface UpsertShopPositionModalProps {
    setModalToggle: () => void;
}

export default function UpsertShopPositionModal({
    setModalToggle
}: UpsertShopPositionModalProps) {
    const [imageFile, setImageFile] = useState<FileSource>(null);
    const fileIndexes: FileIndex[] = [
        {
            index: 1,
            file: imageFile
        }
    ]
    const [inputs, setInputs] = useState<InputProps[]>([
        {
            heading: "nazwa",
            placeholder: "wpisz nazwę produktu",
            value: "",
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "text"
        },
        {
            heading: "zdjęcie",
            placeholder: "dodaj zdjęcie",
            value: "",
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "file",
            mimeType: "image/*",
            setFile: setImageFile,
        },
        {
            heading: "opis",
            placeholder: "wprowadź opis produktu",
            value: "",
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "text",
            inputType: "textarea"
        },
        {
            heading: "dostępność",
            placeholder: "wpisz dostępną ilość produktu",
            value: "",
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "number"
        },
        {
            heading: "cena",
            placeholder: "wpisz cenę produktu",
            value: "",
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "number"
        }
    ]);
    useEffect(() => {
        const arr = refreshFileStateOfInputs([...inputs], fileIndexes);
        setInputs(arr);
    }, [imageFile]);
    const validate = () => {
        let canProceed = true;

        const [inputsToCheck, inputsIndexesNotToCheck] = filterFileInputsNotToCheck(inputs, fileIndexes);

        let updatedInputs: InputProps[] = [];
        const result = validateInputs(canProceed, inputsToCheck);
        if (Array.isArray(result)) {
            [canProceed, updatedInputs] = result;
        }
        updatedInputs = addFilteredFileInputs(inputsIndexesNotToCheck, inputs, updatedInputs);
        setInputs(updatedInputs);

        if (canProceed) {

        }
    }
    return (
        <Modal heading="dodaj produkty" setModalToggle={setModalToggle}>
            <DynamicInputGroup inputs={inputs} />
            <ActionBtn text="dodaj" className=" text-center" action={validate} />
        </Modal>
    )
}