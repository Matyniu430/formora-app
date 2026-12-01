import NotAvailableCard from "@/components/not-available-card";
import CrudStatusInfoPopup from "@/components/ui/crud-status-info-popup";
import InfoPopup from "@/components/ui/info-popup";
import LoadingOverlay from "@/components/ui/loading-overlay";
import TrainingExercisesSection from "@/components/ui/training-exercises-section";
import TrainingTopSection from "@/components/ui/training-top-section";
import { useDayFilter } from "@/hooks/use-day-filter";
import AppLayout from "@/layouts/app/app-layout";
import { TrainingExercise } from "@/types";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface CustomerTrainingProps {
    initialExercises: TrainingExercise[],
    initialOwnActivityMessage?: string,
}

export default function CustomerTraining({
    initialExercises,
    initialOwnActivityMessage
}: CustomerTrainingProps) {
    const {
        items: exercises,
        listCurrentIndex,
        setListCurrentIndex,
        days
    } = useDayFilter<TrainingExercise>({
        initialItems: initialExercises
    });
    const [crudInfo, setCrudInfo] = useState<string>();
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [ownActivityMessage, setOwnActivityMessage] = useState<string | undefined | null>(initialOwnActivityMessage);
    const [isMsgClosed, setIsMsgClosed] = useState<boolean>(false);
    const updateOwnActivityMessage = (msg: string | null) => {
        setOwnActivityMessage(msg === null ? undefined : msg);
    }
    useEffect(() => {
        setIsMsgClosed(false);
    }, [ownActivityMessage]);
    return (
        <AppLayout sidebarVariant="client">
            <div className="flex relative flex-col gap-4">
                {initialExercises.length === 0 ? <NotAvailableCard text="Nie masz przypisanego żadnego planu treningowego" /> :
                    <>
                        <TrainingTopSection
                            listCurrentIndex={listCurrentIndex}
                            setListCurrentIndex={setListCurrentIndex}
                            updateOwnActivityMessage={updateOwnActivityMessage}
                            days={days}
                            setCrudInfo={setCrudInfo}
                            setIsLoading={setIsLoading}
                        />
                        <TrainingExercisesSection
                            exercises={exercises}
                        />
                        <CrudStatusInfoPopup setInfo={setCrudInfo} info={crudInfo} />
                        {ownActivityMessage !== undefined && ownActivityMessage !== null && !isMsgClosed ?
                            <InfoPopup
                                msg={ownActivityMessage}
                                setIsMsgClosed={setIsMsgClosed}
                            />
                            : null}
                    </>
                }
            </div>
            {createPortal(<LoadingOverlay isLoading={isLoading} />, document.body)}
        </AppLayout >
    )
}