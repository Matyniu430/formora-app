import React from "react";
import AddUserTrainingExerciseCard from "./upsert-user-training-exercise-card";
import SearchModal, { SearchBarModalItemT } from "./search-modal";
import UpsertUserDietDishCard from "./upsert-user-diet-dish-card";
import { getCookie } from "@/utils/misc";
import { AdminDayTrainingExercise } from "@/types/admin/training";
import { FetchedSearchBarBareAdminExercise, IndexedSearchBarAdminExercise, SearchBarAdminExercise } from "@/types/admin/exercise";
import { FetchedSearchBarBareAdminDish, IndexedSearchBarAdminDish, SearchBarAdminDish } from "@/types/admin/diet";

export type UpsertUserTrainingAction =
    | { type: "SET_DAY_TRAINING_EXERCISES"; payload: AdminDayTrainingExercise[] }
    | { type: "SET_INDEXED_SEARCHBAR_ADDED_EXERCISES"; payload: IndexedSearchBarAdminExercise[] }
    | { type: "SET_SEARCHBAR_ADDED_EXERCISES"; payload: SearchBarAdminExercise[] }

export type UpsertUserDietAction =
    | { type: "SET_INDEXED_SEARCHBAR_ADDED_DISHES"; payload: IndexedSearchBarAdminDish[] }
    | { type: "SET_SEARCHBAR_ADDED_DISHES"; payload: SearchBarAdminDish[] }


export type SearchBarItem =
    | Omit<SearchBarAdminExercise, "dayIndex" | "index">
    | Omit<SearchBarAdminDish, "dayIndex" | "index">;
export type IndexedSearchBarItem = IndexedSearchBarAdminDish | IndexedSearchBarAdminExercise;

interface CommonProps {
    allSearchBarItems: SearchBarItem[];
    searchBarModalItems: SearchBarModalItemT[];
    indexedSearchBarItems: IndexedSearchBarItem[];
    dayIndex: number;
    searchValue: string,
    index: number;
    setSearchValue: React.Dispatch<React.SetStateAction<string>>
}

interface DietModalProps extends CommonProps {
    modalType: "diet";
    dispatch: React.Dispatch<UpsertUserDietAction>;
}

interface TrainingModalProps extends CommonProps {
    modalType: "training";
    dayItemsArr: AdminDayTrainingExercise[];
    dispatch: React.Dispatch<UpsertUserTrainingAction>;
}

type SearchSetDayItemsProps = DietModalProps | TrainingModalProps;

function findItemIndex<T extends { [K in keyof T]: { id: number } }, K extends keyof T>(
    items: T[],
    key: K,
    id: number
): number {
    return items.findIndex(item => item[key].id === id);
}

export default function SearchSetDayItem(props: SearchSetDayItemsProps) {
    const {
        allSearchBarItems,
        dayIndex,
        index,
        dispatch,
        modalType,
        indexedSearchBarItems,
        searchBarModalItems,
        setSearchValue,
        searchValue
    } = props;
    if (modalType === "training") {
        var { dayItemsArr } = props;
    }
    const addedItems = indexedSearchBarItems
        .filter(e => e.index === index && e.dayIndex === dayIndex)
        .map(e => {
            if (modalType === "training") {
                return (e as SearchBarAdminExercise).exercise;
            }
            return (e as SearchBarAdminDish).dish;
        });

    return (
        <div>
            <SearchModal
                items={searchBarModalItems}
                addedItems={addedItems}
                setSearchValue={setSearchValue}
                searchValue={searchValue}
                setAddedItems={async (
                    item: SearchBarModalItemT,
                ) => {
                    const indexFilter = (e: any) => e.index === index && e.dayIndex === dayIndex;

                    const isTraining = modalType === "training";

                    const existsIndex = indexedSearchBarItems.findIndex(indexFilter);
                    let updatedIndexedSearchBarItems = [...indexedSearchBarItems];
                    const updatedDayItems = [...(dayItemsArr ?? [])];
                    const allSearchBarItemsArr = [...allSearchBarItems];
                    if (existsIndex !== -1) {
                        updatedIndexedSearchBarItems.splice(existsIndex, 1);
                    } else {
                        const items = isTraining
                            ? (allSearchBarItemsArr as SearchBarAdminExercise[])
                            : (allSearchBarItemsArr as SearchBarAdminDish[]);

                        const itemIndex = isTraining
                            ? findItemIndex<SearchBarAdminExercise, 'exercise'>(allSearchBarItemsArr as SearchBarAdminExercise[], 'exercise', item.id)
                            : findItemIndex<SearchBarAdminDish, 'dish'>(allSearchBarItemsArr as SearchBarAdminDish[], 'dish', item.id);
                        const indexVariables = {
                            dayIndex,
                            index,
                        }

                        if (itemIndex !== -1) {

                            const indexedSearchBarItem = {
                                ...(isTraining
                                    ? { exercise: (items as SearchBarAdminExercise[])[itemIndex].exercise }
                                    : { dish: (items as SearchBarAdminDish[])[itemIndex].dish }),
                                ...indexVariables,
                            };
                            (updatedIndexedSearchBarItems as IndexedSearchBarItem[]).push(indexedSearchBarItem)
                        }
                        else {
                            const formData = new FormData();
                            formData.append('id', `${item.id}`);
                            const res = await fetch(`${isTraining ? 'exercises' : 'dishes'}/get`, {
                                method: "POST",
                                body: formData,
                                headers: {
                                    "X-XSRF-Token": getCookie('XSRF-TOKEN')
                                }
                            });
                            if (res.status === 200) {
                                const data = await res.json();
                                const updateItems = (item: SearchBarItem) => {
                                    allSearchBarItemsArr.push({ ...item });
                                    updatedIndexedSearchBarItems.push({
                                        ...item,
                                        ...indexVariables,
                                    });
                                };
                                if (isTraining) {
                                    const exercise = data.exercise as FetchedSearchBarBareAdminExercise;
                                    const item: SearchBarAdminExercise = {
                                        exercise: {
                                            heading: exercise.heading,
                                            id: exercise.id,
                                            videoUrl: exercise.videoUrl,
                                            primaryMuscles: exercise.primaryMuscles,
                                            secondaryMuscles: exercise.secondaryMuscles,
                                            isFullyFetched: true
                                        },
                                    }
                                    updateItems(item);
                                }
                                else {
                                    const dish = data.dish as FetchedSearchBarBareAdminDish;
                                    const item: SearchBarAdminDish = {
                                        dish: {
                                            heading: dish.heading,
                                            id: dish.id,
                                            calories: dish.calories,
                                            preparationTime: dish.preparationTime,
                                            protein: dish.protein,
                                            carbohydrates: dish.carbohydrates,
                                            fat: dish.fat,
                                            imageUrl: dish.imageUrl,
                                            recipe: dish.recipe,
                                            isFullyFetched: true,
                                        }
                                    }
                                    updateItems(item);
                                }
                            }
                        }
                    }

                    if (isTraining) {
                        dispatch({ type: "SET_INDEXED_SEARCHBAR_ADDED_EXERCISES", payload: updatedIndexedSearchBarItems as IndexedSearchBarAdminExercise[] });
                        dispatch({ type: "SET_DAY_TRAINING_EXERCISES", payload: updatedDayItems as AdminDayTrainingExercise[] });
                        dispatch({ type: "SET_SEARCHBAR_ADDED_EXERCISES", payload: allSearchBarItemsArr as SearchBarAdminExercise[] });
                    } else {
                        dispatch({ type: "SET_INDEXED_SEARCHBAR_ADDED_DISHES", payload: updatedIndexedSearchBarItems as IndexedSearchBarAdminDish[] });
                        dispatch({ type: "SET_SEARCHBAR_ADDED_DISHES", payload: allSearchBarItemsArr as SearchBarAdminDish[] });
                    }
                }
                }
            />
            {indexedSearchBarItems.map((item, indx) => {
                if (item.index === index && item.dayIndex === dayIndex) {
                    if (modalType === "training") {
                        const exercise = (item as SearchBarAdminExercise).exercise;
                        const fullyFetchedExercise = exercise as FetchedSearchBarBareAdminExercise;
                        let primaryMuscles = fullyFetchedExercise.primaryMuscles;
                        let secondaryMuscles = fullyFetchedExercise.secondaryMuscles;
                        let videoUrl = fullyFetchedExercise.videoUrl;
                        let id = fullyFetchedExercise.id;
                        return (
                            <AddUserTrainingExerciseCard
                                heading={(item as SearchBarAdminExercise).exercise.heading}
                                dayIndex={dayIndex}
                                key={`${item} ${indx}`}
                                id={id}
                                index={index}
                                videoUrl={videoUrl}
                                primaryMuscles={primaryMuscles}
                                secondaryMuscles={secondaryMuscles}
                                setExercises={(val: AdminDayTrainingExercise[]) => dispatch({ type: "SET_DAY_TRAINING_EXERCISES", payload: val })}
                                exercises={dayItemsArr as AdminDayTrainingExercise[]}
                            />
                        )
                    }
                    else if (modalType === "diet") {
                        const dish = (item as SearchBarAdminDish).dish;
                        const fullyFetchedDish = dish as FetchedSearchBarBareAdminDish;
                        const calories = fullyFetchedDish.calories;
                        const fat = fullyFetchedDish.fat;
                        const preparationTime = fullyFetchedDish.preparationTime;
                        const carbohydrates = fullyFetchedDish.carbohydrates;
                        const recipe = fullyFetchedDish.recipe;
                        const protein = fullyFetchedDish.protein;
                        const heading = fullyFetchedDish.heading;
                        const imageUrl = fullyFetchedDish.imageUrl;
                        let id = fullyFetchedDish.id;
                        return (
                            <div className="mt-4">
                                <UpsertUserDietDishCard
                                    calories={calories}
                                    fat={fat}
                                    key={`${item} ${indx}`}
                                    index={indx}
                                    heading={heading}
                                    id={id}
                                    imageUrl={imageUrl}
                                    protein={protein}
                                    preparationTime={preparationTime}
                                    carbohydrates={carbohydrates}
                                    recipe={recipe}
                                />
                            </div>
                        )
                    }
                }
            })}
        </div>
    )
}