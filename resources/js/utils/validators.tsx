import { AlternateInputProps } from "@/components/ui/alternate-input";
import { InputProps } from "@/components/ui/input";
import { OptionInputPropsPartial, OptionInputValidationRules } from "@/types";
import { IndexedSearchBarAdminDish } from "@/types/admin/diet";
import { AdminDayTrainingExercise, TrainingExercisesAmount } from "@/types/admin/training";

export function validateInputs<T extends InputProps | AlternateInputProps>(
    canProceed: boolean,
    inputs: T[],
    setInputs?: React.Dispatch<React.SetStateAction<T[]>>
): boolean | [boolean, InputProps[] | AlternateInputProps[]] {
    const updatedInputs = inputs.map((input) => {
        const inputRef = input.ref.current;
        const value = inputRef && inputRef.type !== "file" ? inputRef.value : input.value;
        let isValid = value.length >= 1;
        let errorMsg: string | null = null;

        if (input.type === 'password') {
            const hasUpperCase = /[A-Z]/.test(value);
            const hasLowerCase = /[a-z]/.test(value);
            const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);
            const hasMinLength = value.length >= 9;

            isValid = hasUpperCase && hasLowerCase && hasSpecialChar && hasMinLength;

            if (!isValid) {
                errorMsg = "Hasło musi mieć min. 9 znaków, 1 wielką literę, 1 małą literę i znak specjalny.";
                if (canProceed) canProceed = false;
            }
        } else {
            if (!isValid) {
                errorMsg = "Niepoprawna wartość";
                if (canProceed) canProceed = false;
            }
        }

        return {
            ...input,
            value: value,
            err: errorMsg
        };

    });
    if (setInputs) {
        setInputs(updatedInputs)
        return canProceed;
    }
    return [canProceed, updatedInputs];
}

export const validateOptionInputs = (
    optionInputs: OptionInputPropsPartial[],
    validationRules: OptionInputValidationRules[],
    canProceed: boolean
): [OptionInputPropsPartial[], boolean] => {
    return [optionInputs.map((input, index) => {
        const rule = validationRules.find(r => r.index === index);
        const err = rule?.condition && (input.isOptional !== true) ? "wybierz przynajmniej jedną pozycję" : null;
        if (err) canProceed = false;
        return { ...input, err };
    }), canProceed]
}

export function validateGlobalInputs(inputs: InputProps[], isErrEncountered: boolean) {
    const updatedInputs = inputs.map(input => {
        const ref = input.ref.current;
        if (ref && ref.value.length === 0) {

            isErrEncountered = true;
            return { ...input, err: "wprowadź poprawną wartość" };
        }
        return { ...input, err: "" };
    });
    return { isErrEncountered, updatedInputs };
}

export function validateDayItems(
    arr: AdminDayTrainingExercise[] | IndexedSearchBarAdminDish[],
    dayIndex: number,
    isErrEncountered: boolean,
    setValidationErr: (msg: string) => void,
    type: "training" | "diet",
    amountArr?: TrainingExercisesAmount[],
    itemsAmount?: number,
): { isErrEncountered: boolean } {
    const amount = itemsAmount ? itemsAmount : amountArr!.find(a => a.dayIndex === dayIndex)?.value || 0;
    for (let k = 0; k < amount; k++) {
        const ex = arr.find(e => e.dayIndex === dayIndex && e.index === k);
        if (!ex) {
            setValidationErr(`dodaj ${type === "training" ? "ćwiczenie" : type === "diet" ? "posiłek" : ""} ${k + 1} w dniu ${dayIndex + 1}`);
            isErrEncountered = true;
            return { isErrEncountered }
        }
    }
    return { isErrEncountered }
}

export const checkIfIncludesValue = (v1: string | string[], v2: string) => {
    if (Array.isArray(v1)) {
        return v1[0].includes(v2);
    }
    else {
        return v1.includes(v2);
    }
}