import { FileInputProps, InputProps } from "@/components/ui/input";
import { incompleteDishImageFileInput } from "@/data/diet";
import { FileIndex, FileSource, FilterItems } from "@/types";
import { checkIfIncludesValue } from "./validators";
import { AdminDayTrainingExercise } from "@/types/admin/training";
import { SearchBarAdminExercise } from "@/types/admin/exercise";
import { getPlainValue } from "./formatters";

export const filterFileInputsNotToCheck = (inputs: InputProps[], fileIndexes: FileIndex[]): [
    InputProps[],
    number[]
] => {
    let inputsIndexesNotToCheck: number[] = [];
    let inputsToCheck: InputProps[] = [];
    inputs.map((inp, i) => {
        if (inp.setFile && fileIndexes.find(ind => ind.index === i)?.file) {
            inputsIndexesNotToCheck.push(i);
        }
        else {
            inputsToCheck.push(inp);
        }
    });
    return [inputsToCheck, inputsIndexesNotToCheck];
}

export const addFilteredFileInputs = (indexes: number[], inputs: InputProps[], updatedInputs: InputProps[]) => {
    if (indexes.length > 0) {
        for (let i = 0; i < indexes.length; i++) {
            const index = indexes[i] as number;
            const inputToAdd = inputs[index];
            inputToAdd.err = "";
            updatedInputs.splice(index, 0, inputToAdd);
        }
    }
    return updatedInputs;
}

export function removeItemsWithSameIndex(
    arr: (AdminDayTrainingExercise | SearchBarAdminExercise)[],
    indexNotToRemove: number
) {
    const addedItemsIndexesWithSameIndex = arr
        .map((e, i) => (i !== indexNotToRemove ? i : null))
        .filter((i): i is number => typeof i === "number");

    addedItemsIndexesWithSameIndex.sort((a, b) => b - a);

    for (const i of addedItemsIndexesWithSameIndex) {
        arr.splice(i, 1);
    }
}

export const refreshFileStateOfInputs = (inputs: InputProps[], fileInputIndexes: FileIndex[]) => {
    for (let i = 0; i < inputs.length; i++) {
        const fileInputIndex = fileInputIndexes.find(f => f.index === i)
        if (fileInputIndex) {
            inputs[i].value = fileInputIndex.file ? "dodano" : "";
        }
    }
    return inputs;
}

export const addFileSetterToDishInput = (inputs: InputProps[], setter: React.Dispatch<React.SetStateAction<FileSource>>) => {
    const inputToAdd: FileInputProps = {
        ...incompleteDishImageFileInput,
        type: "file",
        mimeType: "image/*",
        setFile: setter
    }
    const inputsArr = [...inputs];
    inputsArr.push(inputToAdd);
    return inputsArr;
}

export const filterItems = ({
    key,
    value,
    filters,
    arr,
}: FilterItems) => {
    const currFiltersArr = [...filters];
    const updatedArr = [...arr].filter(e => {
        for (const f of currFiltersArr) {
            if (f.key !== key && !checkIfIncludesValue(e[f.key], f.value)) {
                return false;
            }
        }
        if (key && value) {
            return checkIfIncludesValue(e[key], value);
        }
        return true;
    });

    const filterToChangeIndex = currFiltersArr.findIndex(f => f.key === key);
    if (key && value !== undefined) {
        var updatedFilter = {
            key: key,
            value: value
        };
        if (filterToChangeIndex !== -1) {
            if (value === "") currFiltersArr.splice(filterToChangeIndex, 1);
            else currFiltersArr.splice(filterToChangeIndex, 1, updatedFilter);
        }
        else currFiltersArr.push(updatedFilter);
    }
    return {
        filters: currFiltersArr,
        items: updatedArr
    }
}

export const filterArrItemsByIndex = (arr: any[], indexes: number[]) => {
    return arr.filter((_, i) => indexes.includes(i));
}

export function upsertItem<T extends Record<string, any>>(
    arr: T[],
    item: T,
    key: keyof T = 'id'
): T[] {
    const index = arr.findIndex(e => e[key] === item[key]);
    const newArr = [...arr];

    if (index !== -1) {
        newArr.splice(index, 1, item);
    } else {
        newArr.splice(0, 0, item);
    }

    return newArr;
}

export type filterExercisesArrT<T> = (T & {
    name: string,
    type: string,
    movementPattern: string,
    primaryMuscles: string[],
    secondaryMuscles: string[]
})

export function filterExercises<T>(arr: filterExercisesArrT<T>[], searchValue: string): filterExercisesArrT<T>[] {
    const plainSearchValue = getPlainValue(searchValue);
    const exercisesArr = arr.map(e => e).filter(e => {
        const name = getPlainValue(e.name);
        const type = getPlainValue(e.type);
        const movementPattern = getPlainValue(e.movementPattern)
        const primaryMuscles = e.primaryMuscles.map((m) => {
            return getPlainValue(m);
        })
        const secondaryMuscles = e.secondaryMuscles.map((m) => {
            return getPlainValue(m);
        })

        if (name.includes(plainSearchValue) ||
            type.includes(plainSearchValue) ||
            primaryMuscles.includes(plainSearchValue) ||
            secondaryMuscles.includes(plainSearchValue) ||
            movementPattern.includes(plainSearchValue)
        ) {
            return true;
        }
    });
    return exercisesArr;
}

export const getPolishNameFilter = (enName: string,enArr: string[],plArr: string[]) => {
    const index = enArr.findIndex(i => i === enName);
    if (index !== -1) {
        return plArr[index];
    }
    return null;
}

