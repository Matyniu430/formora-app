import Input, { InputProps } from "./input";
import PlusToggleCard from "./plus-toggle-card";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import InputLikeContainer from "./input-like-container";
import UpsertExerciseCommonMistakesModal from "./upsert-exercise-common-mistakes-modal";
import { getNumValueOrUndefined } from "@/utils/numbers";
import UpsertExerciseModal from "./upsert-exercise-modal";
import { AdminExerciseModalType, IndexedAdminExerciseInnerObject, IndexedAdminExerciseMistake, IndexedAdminTestExercise, SetAdminExerciseInnerObjects } from "@/types/admin/exercise";

interface AddExerciseModalInnerObjectsProps {
    input: InputProps,
    objectsAmount: number,
    setObjectsAmount: (value: number) => void,
    objects: IndexedAdminExerciseInnerObject[],
    setObjects: SetAdminExerciseInnerObjects,
    modalType: AdminExerciseModalType,
    mode: "inner" | "create" | "edit"
}

export default function AddExerciseModalInnerObjects({
    input,
    objectsAmount,
    setObjectsAmount,
    objects,
    setObjects,
    modalType,
    mode
}: AddExerciseModalInnerObjectsProps) {
    const [selectedExerciseModalIndex, setSelectedExerciseModalIndex] = useState<number | null>(null);
    const [heading, setHeading] = useState<string>("");
    useEffect(() => {
        if (modalType === "default-exercise") setHeading("błędy");
        if (modalType === "test-exercise") setHeading("ćwiczenia");
        if (modalType === "exercise-test") setHeading("testy");
    })
    return (
        <InputLikeContainer heading={heading}>
            <div className="card">
                <Input
                    heading={input.heading}
                    ref={input.ref}
                    err={input.err}
                    setValue={(value: string) => {
                        const parsedValue = getNumValueOrUndefined(value);
                        if (parsedValue) {
                            const value = Math.max(1, Math.abs(parsedValue));
                            setObjectsAmount(value);
                        } else {
                            setObjectsAmount(1);
                        }
                    }}
                    placeholder={input.placeholder}
                    value={objectsAmount.toString()}
                />
            </div>
            {objectsAmount ?
                new Array(objectsAmount).fill(0).map((_, i) => {
                    const isSelected = selectedExerciseModalIndex === i;
                    let obj = undefined;
                    if (isSelected) {
                        obj = objects.find(m => m.index === i);
                    }
                    let node;
                    const setModalToggle = () => {
                        setSelectedExerciseModalIndex(null)
                    }
                    if (modalType === "default-exercise") {
                        node = <UpsertExerciseCommonMistakesModal
                            mistake={obj as IndexedAdminExerciseMistake}
                            mistakes={objects as IndexedAdminExerciseMistake[]}
                            setMistakes={setObjects}
                            index={i}
                            setModalToggle={setModalToggle} />
                    }
                    else {
                        node = <UpsertExerciseModal
                            setModalToggle={setModalToggle}
                            modalType={modalType === "exercise-test" ? "test-exercise" : "exercise-test"}
                            objects={objects as IndexedAdminTestExercise[]}
                            object={obj as IndexedAdminTestExercise}
                            index={i}
                            setObjects={setObjects}
                            mode="inner"
                        />
                    }
                    return (
                        <React.Fragment key={`${_} ${i}`}>
                            <PlusToggleCard
                                isToggled={isSelected}
                                text={`${modalType === "default-exercise" ? "błąd" : `${modalType === "exercise-test" ? "test" : "ćwiczenie"}`} ${i + 1}`}
                                removeObject={mode === "edit" && objects.length > 1 ? () => {
                                    setObjectsAmount(objects.length - 1);
                                    objects.splice(i, 1);
                                    for (let i = 0; i < objects.length; i++) {
                                        objects[i].index = i;
                                    }
                                    setObjects(objects)
                                } : undefined}
                                setToggle={() => {
                                    isSelected ? setSelectedExerciseModalIndex(null) : setSelectedExerciseModalIndex(i);
                                }}
                            />
                            {isSelected ?
                                createPortal(node,
                                    document.querySelector(".modals-stack")!
                                )
                                : null}
                        </React.Fragment>
                    )
                })
                : null}
        </InputLikeContainer>
    )
}