import NotAvailableCard from "@/components/not-available-card";
import ActionBtn from "@/components/ui/action-btn"; 
import { Supplement } from "@/components/ui/supplement-card";
import SupplementationPeriodSection from "@/components/ui/supplement-period-section";
import AppLayout from "@/layouts/app/app-layout";

interface SupplementationProps {
    initialSupplements: Supplement[]
}

export default function Supplementation({
    initialSupplements
}: SupplementationProps) {
    const beforeTrainingSupplements = initialSupplements.filter(s => s.applyTime === "przed");
    const afterTrainingSupplements = initialSupplements.filter(s => s.applyTime === "po");
    const anyApplyTimeTrainingSupplements = initialSupplements.filter(s => s.applyTime === "przed i po");

    return (
        <AppLayout sidebarVariant="client">
            <div className="flex flex-col gap-8">
                {initialSupplements.length === 0 ? <NotAvailableCard text="Nie masz przypisanych żadnych suplementów" /> : null}
                {beforeTrainingSupplements.length > 0 ?
                    <SupplementationPeriodSection heading="przed treningiem" supplements={beforeTrainingSupplements} />
                    : null}
                {afterTrainingSupplements.length > 0 ?
                    <SupplementationPeriodSection heading="po treningiem" supplements={afterTrainingSupplements} />
                    : null}
                {anyApplyTimeTrainingSupplements.length > 0 ?
                    <SupplementationPeriodSection heading="przed i po treningu" supplements={anyApplyTimeTrainingSupplements} />
                    : null}
            </div>
            <ActionBtn text="Przejdź do sklepu" action={() => { }} className="w-48 text-center fixed bottom-8 max-md:right-4 md:right-8" />
        </AppLayout>
    )
}

