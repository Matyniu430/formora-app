import Modal from "@/layouts/app/modal";
import { FileIndex, FileSource} from "@/types";
import React, { useEffect, useState } from "react";
import { InputProps } from "./input";
import ActionBtn from "./action-btn";
import { validateGlobalInputs } from "@/utils/validators";
import { getFileErr } from "@/utils/files";
import DynamicInputGroup from "./dynamic-input-group";
import { refreshFileStateOfInputs } from "@/utils/modifiers";
import { IndexedAdminExerciseMistake, SetAdminExerciseInnerObjects } from "@/types/admin/exercise";

interface UpsertExerciseCommonMistakesModalProps {
    setModalToggle: () => void,
    index: number,
    mistake: IndexedAdminExerciseMistake | undefined,
    mistakes: IndexedAdminExerciseMistake[],
    setMistakes: SetAdminExerciseInnerObjects
}

export default function UpsertExerciseCommonMistakesModal({
    setModalToggle,
    index,
    mistake,
    mistakes,
    setMistakes
}: UpsertExerciseCommonMistakesModalProps) {
    const [badTechniqueVideoFileSource, setBadTechniqueVideoFile] = useState<FileSource>(mistake ? mistake.badTechniqueVideoFileSource : null);
    const [correctTechniqueVideoFileSource, setCorrectTechniqueVideoFile] = useState<FileSource>(mistake ? mistake.badTechniqueVideoFileSource : null);
    const fileIndexes : FileIndex[] = [{
        index: 2,
        file: badTechniqueVideoFileSource
    },{
        index: 3,
        file: correctTechniqueVideoFileSource
    }];
 
    const [inputs, setInputs] = useState<InputProps[]>([{
        heading: "nazwa",
        ref: React.createRef<HTMLInputElement>(),
        err: null,
        type: "text",
        placeholder: "wpisz nazwę błędu",
        value: mistake ? mistake.name : "",
    },
    {
        heading: "opis",
        ref: React.createRef<HTMLInputElement>(),
        err: null,
        type: "text",
        inputType: "textarea",
        placeholder: "wpisz opis błędu",
        value: mistake ? mistake.details : "",
    },
    {
        heading: "film złej techniki",
        ref: React.createRef<HTMLInputElement>(),
        err: null,
        type: "file",
        placeholder: "dodaj film",
        mimeType: "video/*",
        value: badTechniqueVideoFileSource ? "dodano" : "",
        setFile: setBadTechniqueVideoFile
    },
    {
        heading: "film dobrej techniki",
        ref: React.createRef<HTMLInputElement>(),
        err: null,
        type: "file",
        mimeType: "video/*",
        placeholder: "dodaj film",
        value: correctTechniqueVideoFileSource ? "dodano" : "",
        setFile: setCorrectTechniqueVideoFile
    }]);
    useEffect(() => {
        const arr = refreshFileStateOfInputs([...inputs],fileIndexes);
        setInputs(arr);
    },[correctTechniqueVideoFileSource,badTechniqueVideoFileSource]);
  
    const validate = () => {
        const inputsArr = [...inputs];
        let isErrEncountered = false;
        let updatedInputs: InputProps[] = [];
        ({ isErrEncountered, updatedInputs } = validateGlobalInputs([inputsArr[0], inputs[1]], isErrEncountered));
        if (!badTechniqueVideoFileSource || !correctTechniqueVideoFileSource) {
            isErrEncountered = true;
        }
        inputsArr[2].err = getFileErr(badTechniqueVideoFileSource);
        inputsArr[3].err = getFileErr(correctTechniqueVideoFileSource);
        updatedInputs.push(inputsArr[2], inputsArr[3]);
        setInputs(updatedInputs);
        if (!isErrEncountered) {
            const mistakesArr = [...mistakes];
            const mistakeIndex = mistakesArr.findIndex(m => m.index === index);
            const nameInputValue = inputs[0].ref!.current.value;
            const detailsInputValue = inputs[1].ref!.current.value;
            if (mistakeIndex !== -1) {
                mistakesArr[mistakeIndex].badTechniqueVideoFileSource = badTechniqueVideoFileSource;
                mistakesArr[mistakeIndex].correctTechniqueVideoFileSource = correctTechniqueVideoFileSource;
                mistakesArr[mistakeIndex].name = nameInputValue;
                mistakesArr[mistakeIndex].details = detailsInputValue;
            }
            else {
                mistakesArr.push({
                    badTechniqueVideoFileSource: badTechniqueVideoFileSource,
                    correctTechniqueVideoFileSource: correctTechniqueVideoFileSource,
                    name: nameInputValue,
                    details: detailsInputValue,
                    index: index
                });
            }
            setMistakes(mistakesArr);
            setModalToggle();
        }
    }
    return (
        <Modal
            isFixed={false}
            setModalToggle={setModalToggle}
            heading={`dodaj błąd ${index + 1}`}
        >
            <DynamicInputGroup inputs={inputs}/>
            <ActionBtn className="" text="dodaj" action={validate} />
        </Modal>
    )
}