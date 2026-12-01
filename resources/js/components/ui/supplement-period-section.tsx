import ClientCardGridLayout from "@/layouts/app/client-card-grid-layout";
import Heading from "./heading";
import SupplementCard, { Supplement } from "./supplement-card";

interface SupplementationPeriodSectionProps {
    heading: string,
    supplements: Supplement[]
}

export default function SupplementationPeriodSection({
    heading,
    supplements
}: SupplementationPeriodSectionProps) {
    return (
        <div className="flex flex-col gap-4">
            <Heading text={heading} />
            <ClientCardGridLayout>
                {supplements.map((s, i) => (
                    <SupplementCard
                        key={`${s} ${i}`}
                        name={s.name}
                        effects={s.effects}
                        imgUrl={s.imgUrl}
                        applyTime={s.applyTime}
                        dosage={s.dosage}
                    />
                ))}
            </ClientCardGridLayout>
        </div>
    )
}