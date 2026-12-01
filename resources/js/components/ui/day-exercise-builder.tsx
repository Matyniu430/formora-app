import React, { useEffect, useState } from "react";
import UpsertUserTrainingModalInputs from "./upsert-user-training-modal-inputs";
import PlusToggleCard from "./plus-toggle-card";
import SearchSetDayItem from "./search-set-day-training-exercise";
import { SearchBarModalItemT } from "./search-modal";
import { searchApi } from "@/api/search";
import { removePolishSigns } from "@/utils/formatters";
import { AdminDayTrainingExercise, SelectedDayTrainingTypeOptionIndex, TrainingDaysInputData, TrainingExerciseModalToggleIndex, TrainingExercisesAmount } from "@/types/admin/training";
import { IndexedSearchBarAdminExercise, SearchBarAdminExercise } from "@/types/admin/exercise";
import { UpsertUserTrainingAction } from "./upsert-user-training-modal";

interface DayExerciseBuilderProps {
  dayIndex: number;
  dayData: {
    input: TrainingDaysInputData;
    exercisesAmount?: TrainingExercisesAmount;
    dayExercisesAmountArr: TrainingExercisesAmount[];
  };
  uiState: {
    selectedIndex: TrainingExerciseModalToggleIndex | null;
    selectedDayTrainingTypeOptionIndexes: SelectedDayTrainingTypeOptionIndex[];
  };
  dayTrainingExercisesArr: AdminDayTrainingExercise[];
  indexedSearchBarExercises: IndexedSearchBarAdminExercise[];
  allSearchBarExercises: SearchBarAdminExercise[];
  hasTraining?: boolean,
  dispatch: React.Dispatch<UpsertUserTrainingAction>
}

const DayExerciseBuilder = ({
  dayIndex,
  dayData,
  uiState,
  dispatch,
  dayTrainingExercisesArr,
  allSearchBarExercises,
  indexedSearchBarExercises,
  hasTraining
}: DayExerciseBuilderProps) => {
  const { exercisesAmountInput, optionInput } = dayData.input;
  const { exercisesAmount, dayExercisesAmountArr } = dayData;
  const { selectedIndex, selectedDayTrainingTypeOptionIndexes } = uiState;
  const mapSearchBarDayExercises = hasTraining && allSearchBarExercises.length > 0 ? true : false;
  const searchModalItems = mapSearchBarDayExercises ? allSearchBarExercises.map(e => {
    return {
      id: e.exercise.id,
      heading: e.exercise.heading,
      isFullyFetched: false
    }
  }) : [];

  const [initialSearchBarItems, setInitialSearchBarItems] = useState<SearchBarModalItemT[]>(searchModalItems);
  const [searchBarModalItems, setSearchBarModalItems] = useState<SearchBarModalItemT[]>(searchModalItems);
  const endpoint = `exercises/all`;
  const [searchValue, setSearchValue] = useState<string>('');
  useEffect(() => {
    const plainSearchValue = removePolishSigns(searchValue).toLowerCase().trim();
    const itemsArr = initialSearchBarItems.filter(e => removePolishSigns(e.heading).toLowerCase().trim().includes(plainSearchValue));
    if (itemsArr.length === 0) {
      searchApi.getDBItems({
        searchValue: '',
        endpoint: `${endpoint}?name=${plainSearchValue}`,
        setSearchBarModalItems: setSearchBarModalItems,
        initialItems: initialSearchBarItems,
        setInitialItems: setInitialSearchBarItems,
        type: "training",
        searchBarItems: allSearchBarExercises
      });
    }
    else setSearchBarModalItems(itemsArr);
  }, [searchValue]);

  return (
    <>
      <UpsertUserTrainingModalInputs
        optionInput={optionInput}
        exercisesAmount={exercisesAmount}
        exercisesAmountInput={exercisesAmountInput}
        dayExercisesAmountArr={dayExercisesAmountArr}
        dayIndex={dayIndex}
        selectedDayTrainingTypeOptionIndexes={selectedDayTrainingTypeOptionIndexes}
        dispatch={dispatch}
      />
      {typeof exercisesAmount?.value === "number" && exercisesAmount.value > 0 &&
        Array.from({ length: exercisesAmount.value }).map((_, i) => {
          const isSelected = selectedIndex?.dayIndex === dayIndex && selectedIndex?.index === i;
          return (
            <React.Fragment key={`exercise-${dayIndex}-${i}`}>
              <PlusToggleCard
                isToggled={isSelected}
                text={`ćwiczenie ${i + 1}`}
                setToggle={() =>
                  dispatch({
                    type: "SET_SELECTED_MODAL_INDEX",
                    payload: !isSelected ? { dayIndex, index: i } : null
                  })
                }
              />
              {isSelected && (
                <SearchSetDayItem
                  searchBarModalItems={searchBarModalItems}
                  indexedSearchBarItems={indexedSearchBarExercises}
                  setSearchValue={setSearchValue}
                  searchValue={searchValue}
                  dayItemsArr={dayTrainingExercisesArr}
                  dayIndex={dayIndex}
                  allSearchBarItems={allSearchBarExercises}
                  index={i}
                  modalType="training"
                  dispatch={dispatch}
                />
              )}
            </React.Fragment>
          );
        })}
    </>
  );
};

export default DayExerciseBuilder;