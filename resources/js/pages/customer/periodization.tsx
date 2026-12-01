import ColumnContainer from "@/components/ui/column-container";
import InfoCard from "@/components/ui/info-card";
import MesocycleCard, { Mesocycle } from "@/components/ui/mesocycle-card";
import AppLayout from "@/layouts/app/app-layout";
import ClientCardGridLayout from "@/layouts/app/client-card-grid-layout";
import { X } from "lucide-react";
import { useState } from "react";

interface NoPeriodizationAvailableProps {
    isAvailable: false
}

interface PeriodizationAvailableProps {
    isAvailable: true,
    startDate: string,
    endDate: string,
    periodizationType: string,
    initialMesocycles: Mesocycle[],
}

type PeriodizationProps = NoPeriodizationAvailableProps | PeriodizationAvailableProps;

export default function Periodization({
    ...props
}: PeriodizationProps) {
    const { isAvailable } = props;
    if (isAvailable) {
        var { startDate, endDate, periodizationType, initialMesocycles } = props as PeriodizationAvailableProps;
    }
    const [mesocycles, setMesocycles] = useState<Mesocycle[]>(isAvailable ? initialMesocycles! : []);
    return (
        <AppLayout sidebarVariant="client">
            {isAvailable ?
                <ClientCardGridLayout>
                    <>

                        <InfoCard heading="czas trwania" content={`od ${startDate!}`} />
                        <InfoCard heading="czas trwania" content={`do ${endDate!}`} />
                        <InfoCard heading="rodzaj periodyzacji" content={`${periodizationType!}`} />
                        {mesocycles.map((mesocycle, index) => (
                            <ColumnContainer className="flex-col" key={`${mesocycle} ${index}`}>
                                <MesocycleCard
                                    {...mesocycle}
                                />
                            </ColumnContainer>
                        ))}
                    </>
                </ClientCardGridLayout> :
                <div className="card w-[fit-content] mx-auto flex justify-center items-center flex-col gap-4">
                    <X size={64} color="#FF3131" />
                    <p className="text-center">Twój plan nie zawiera periodyzacji</p>
                </div>}
        </AppLayout>
    )
}