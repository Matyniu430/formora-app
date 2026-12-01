import Modal from "@/layouts/app/modal";
import React, { useState } from "react";
import Input, { FileInputProps, InputProps, NonFileInputProps } from "./input";
import ActionBtn from "./action-btn";
import { validateInputs } from "@/utils/validators";
import { getOwnDishInputs } from "@/utils/misc";
import { SetCrudInfo, SetIsLoading } from "@/types";
import { dietsAPI } from "@/api/diets";
import { OwnDietDayDish } from "@/types/customer";

interface UpsertOwnDishModalProps {
    setModalToggle: React.Dispatch<React.SetStateAction<boolean>>,
    updateOwnDishes: (updatedDishes: OwnDietDayDish[]) => void,
    setCrudInfo: SetCrudInfo,
    setIsLoading: SetIsLoading
}

export default function UpsertOwnDishModal({ setModalToggle, setCrudInfo,updateOwnDishes, setIsLoading }: UpsertOwnDishModalProps) {
    const [inputs, setInputs] = useState<InputProps[]>(getOwnDishInputs);

    const validate = async () => {
        let canProceed = true;
        canProceed = validateInputs(canProceed, inputs, setInputs) as boolean;
        if (canProceed) {
            setIsLoading(true);
            setModalToggle(false);
            let inputValues = {
                calories: +inputs[0].ref.current.value,
                carbohydrates: +inputs[1].ref.current.value,
                protein: +inputs[2].ref.current.value,
                fat: +inputs[3].ref.current.value
            }
          
            await dietsAPI.addOwnDish(inputValues).then(res => {
                if (typeof (res) !== 'string') {
                    const dishes = res.dishes as OwnDietDayDish[];
                    updateOwnDishes(dishes);
                }
                else {
                    setCrudInfo(res);
                }
                setIsLoading(false);
            })
        }
    }
    return (
        <Modal heading="dodaj własny posiłek" setModalToggle={setModalToggle}>
            <div className="flex flex-col gap-4">
                {inputs.map((inp, i) => {
                    const commonProps = {
                        key: `${inp.heading}-${i}`,
                        heading: inp.heading,
                        placeholder: inp.placeholder,
                        value: inp.value,
                        ref: inp.ref,
                        err: inp.err,
                        type: inp.type,
                        ...(inp.type === "file" ? { setFile: inp.setFile } : {})
                    };

                    return inp.type === "file" ? (
                        <Input
                            {...{ ...commonProps, setCrudInfo: setCrudInfo } as FileInputProps}
                        />
                    ) : (
                        <Input {...commonProps as NonFileInputProps} />
                    );
                })}
                <ActionBtn text="Wyślij" className=" text-center" action={validate} />
            </div>
        </Modal>
    )
}