import ChooseCurrentEditedDayList from "./choose-current-edited-day-list";

interface DayEditorSwitcherProps {
  currentDayIndex: number,
  setCurrentDayIndex: (index: number) => void,
  blockedDaysIndexes: number[]
}

const DayEditorSwitcher = ({
  currentDayIndex,
  setCurrentDayIndex,
  blockedDaysIndexes
}: DayEditorSwitcherProps) => (
  <ChooseCurrentEditedDayList
    currentDayIndex={currentDayIndex}
    setCurrentDayIndex={setCurrentDayIndex}
    blockedDaysIndexes={blockedDaysIndexes}
  />
);

export default DayEditorSwitcher;