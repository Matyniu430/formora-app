import UpsertUserTrainingModal from "./upsert-user-training-modal";
import { SelectedMesocycleMicrocycleIndex } from "./upsert-user-periodization-modal";
import { UpsertMode } from "@/types";
import { PeriodizationType } from "@/types/admin/periodization";
import { UpsertClientTrainings, UpsertRequestTrainings, UpsertUserTrainingModalTraining } from "@/types/admin/training";

interface MicrocycleUpsertUserTrainingModalProps {
    mesocycleType: string,
    index: number,
    isSelected: boolean,
    setIsSelected: (value: SelectedMesocycleMicrocycleIndex | undefined) => void,
    periodizationType: PeriodizationType,
    mode: UpsertMode,
    training?: UpsertUserTrainingModalTraining,
    mesocycleIndex: number,
    microcycleIndex: number,
    upsertRequestTrainings : UpsertRequestTrainings,
    upsertClientTrainings: UpsertClientTrainings,
    customerId: number
}

export default function MicrocycleUpsertUserTrainingModal({
    mesocycleType,
    index,
    isSelected,
    setIsSelected,
    periodizationType,
    mode,
    training,
    mesocycleIndex,
    microcycleIndex,
    upsertRequestTrainings,
    upsertClientTrainings,
    customerId
}: MicrocycleUpsertUserTrainingModalProps) {
    return (
        <>
            {isSelected ?
                <UpsertUserTrainingModal
                    training={training}
                    type="periodization"
                    mode={mode}
                    customerId={customerId}
                    upsertRequestTrainings={upsertRequestTrainings}
                    upsertClientTrainings={upsertClientTrainings}
                    microcycleIndex={microcycleIndex}
                    mesocycleIndex={mesocycleIndex}
                    periodizationType={periodizationType}
                    setModalToggle={() => setIsSelected(undefined)}
                    isFixed={true}
                    heading={`Stwórz trening dla mezocyklu - ${mesocycleType}, mikrocykl - ${index + 1}`}
                />
                : null}
        </>

    )
}