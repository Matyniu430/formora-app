import AnalysisCard from "@/components/ui/analysis-card";
import ChatCard from "@/components/ui/chat-card";
import ColumnContainer from "@/components/ui/column-container";
import InfoCard from "@/components/ui/info-card";
import LoadingOverlay from "@/components/ui/loading-overlay";
import MeasurementsInputCard from "@/components/ui/measurements-input-card";
import MeasurementsVisualizationCard from "@/components/ui/measurements-visualization-card";
import AdminCrudInfoFlexLayout from "@/layouts/app/admin-crud-info-flex-layout";
import AppLayout from "@/layouts/app/app-layout";
import Client3xCardGridLayout from "@/layouts/app/client-3x-card-grid-layout";
import { MeasurementsAnalysis } from "@/types";
import { BodyAnalysis, Measurements } from "@/types/customer";
import { formatDuration } from "@/utils/formatters";
import { useWindowSize } from "@uidotdev/usehooks";
import { useState } from "react";
import { createPortal } from "react-dom";

type TrainingDuration = {
    weeks: number,
    days: number,
    years: number,
    months: number
}

type DashboardCustomer = {
    userId: number,
    measurements: Measurements,
    bodyAnalysis?: BodyAnalysis,
    trainingDuration: TrainingDuration,
    trainingGoal: string,
    measurementsPossibleUpdateDateInDays: number,
    measurementsAnalysis?: MeasurementsAnalysis
}

interface CustomerDashboardProps {
    initialCustomer: DashboardCustomer
}

export default function CustomerDashboard({
    initialCustomer
}: CustomerDashboardProps) {
    const size = useWindowSize();
    const width = size.width ?? 0;
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [crudInfo, setCrudInfo] = useState<string | undefined>();
    const [customer, setCustomer] = useState<DashboardCustomer>(initialCustomer);
    const updateCustomerMeasurements = (measurements: Measurements,measurementsPossibleUpdateDateInDays: number,measurementsAnalysis:MeasurementsAnalysis) => {
        setCustomer({
            ...customer,
            measurements: measurements,
            measurementsAnalysis: measurementsAnalysis,
            measurementsPossibleUpdateDateInDays: measurementsPossibleUpdateDateInDays
        });
    }
    const updateCustomerBodyAnalysis = (analysis: BodyAnalysis) => {
        setCustomer({
            ...customer,
            bodyAnalysis: analysis
        });
    }

    const trainingDuration = initialCustomer.trainingDuration;
    return (
        <AppLayout sidebarVariant="client">
            <AdminCrudInfoFlexLayout
                crudInfo={crudInfo}
                setCrudInfo={setCrudInfo}
            >
                <Client3xCardGridLayout>
                    <ColumnContainer className="flex-col">
                        <InfoCard heading="cel treningowy" content={customer.trainingGoal} />
                        <MeasurementsVisualizationCard
                            measurements={customer.measurements}
                            analysis={customer.measurementsAnalysis}
                        />
                    </ColumnContainer>
                    <ColumnContainer className="flex-col">
                        <InfoCard
                            capitalize={false}
                            heading="twój staż treningowy"
                            content={`${formatDuration({
                                week: trainingDuration.weeks,
                                month: trainingDuration.months,
                                year: trainingDuration.years,
                                day: trainingDuration.days
                            })}`}
                        />
                        <MeasurementsInputCard
                            possibleUpdateDateInDays={customer.measurementsPossibleUpdateDateInDays}
                            measurements={customer.measurements}
                            updateCustomerMeasurements={updateCustomerMeasurements}
                            setIsLoading={setIsLoading}
                            setCrudInfo={setCrudInfo}
                        />
                    </ColumnContainer>
                    <ColumnContainer className={`${width < 1536 ? "flex-col-reverse justify-between flex-wrap" : "flex-col"}`}>
                        <AnalysisCard
                            setCrudInfo={setCrudInfo}
                            updateCustomerBodyAnalysis={updateCustomerBodyAnalysis}
                            setIsLoading={setIsLoading}
                            analysis={customer.bodyAnalysis}
                        />
                        <ChatCard
                            setCrudInfo={setCrudInfo}
                            senderId={customer.userId}
                        />
                    </ColumnContainer>
                </Client3xCardGridLayout>
            </AdminCrudInfoFlexLayout>
            {createPortal(<LoadingOverlay isLoading={isLoading} />, document.body)}
        </AppLayout>
    )
}