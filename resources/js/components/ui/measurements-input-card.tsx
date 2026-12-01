import React, { useRef, useState } from "react"
import ActionBtn from "./action-btn"
import Input, { InputProps } from "./input";
import { validateInputs } from "@/utils/validators";
import { Measurements } from "@/types/customer";
import { measurementsApi } from "@/api/measurements";
import { MeasurementsAnalysis, SetCrudInfo, SetIsLoading, UpdateCustomerMeasurements } from "@/types";
import { useDetectInputChange } from "@/hooks/use-detect-input-change";
import RemainingDaysHeading from "./remaining-days-heading";

interface MeasurementsInputCardProps {
    measurements: Measurements,
    possibleUpdateDateInDays: number,
    setIsLoading: SetIsLoading,
    setCrudInfo: SetCrudInfo,
    updateCustomerMeasurements: UpdateCustomerMeasurements
}

export default function MeasurementsInputCard({
    measurements,
    possibleUpdateDateInDays,
    setIsLoading,
    setCrudInfo,
    updateCustomerMeasurements
}: MeasurementsInputCardProps) {
    const inputs: InputProps[] = [{
        heading: "wzrost",
        placeholder: "Wprowadź swój wzrost w cm",
        value: `${measurements.heightCm}`,
        ref: React.createRef<HTMLInputElement>(),
        err: null
    },
    {
        heading: "waga",
        placeholder: "Wprowadź swoją wagę w kg",
        value: `${measurements.weightKg}`,
        ref: React.createRef<HTMLInputElement>(),
        err: null
    },
    {
        heading: "obwód klatki piersiowej",
        placeholder: "Wprowadź obwód w cm",
        value: `${measurements.chestCm}`,
        ref: React.createRef<HTMLInputElement>(),
        err: null
    },
    {
        heading: "obwód ramienia",
        placeholder: "Wprowadź obwód w cm",
        value: `${measurements.armCm}`,
        ref: React.createRef<HTMLInputElement>(),
        err: null
    },
    {
        heading: "obwód w talii",
        placeholder: "Wprowadź obwód w cm",
        value: `${measurements.waistCm}`,
        ref: React.createRef<HTMLInputElement>(),
        err: null
    },
    {
        heading: "obwód w biodrach",
        placeholder: "Wprowadź obwód w cm",
        value: `${measurements.hipsCm}`,
        ref: React.createRef<HTMLInputElement>(),
        err: null
    },
    {
        heading: "obwód uda",
        placeholder: "Wprowadź obwód w cm",
        value: `${measurements.thighCm}`,
        ref: React.createRef<HTMLInputElement>(),
        err: null
    },
    {
        heading: "poziom tkanki tłuszczowej",
        placeholder: "Wprowadź poziom tkanki tłuszczowej w %",
        value: `${measurements.bodyFatPercentage}`,
        ref: React.createRef<HTMLInputElement>(),
        err: null
    }]

    const [measurementInputs, setMeasurementsInputs] = useState<InputProps[]>(inputs);
    const submitMeasurements = async () => {
        let canProceed = true;
        canProceed = validateInputs(canProceed, measurementInputs, setMeasurementsInputs) as boolean;
        if (canProceed) {
            setIsLoading(true);
            await measurementsApi.upsert({
                measurements: {
                    heightCm: measurementInputs[0].ref.current.value,
                    weightKg: measurementInputs[1].ref.current.value,
                    chestCm: measurementInputs[2].ref.current.value,
                    armCm: measurementInputs[3].ref.current.value,
                    waistCm: measurementInputs[4].ref.current.value,
                    hipsCm: measurementInputs[5].ref.current.value,
                    thighCm: measurementInputs[6].ref.current.value,
                    bodyFatPercentage: measurementInputs[7].ref.current.value
                }
            }).then(res => {
                const resType = typeof (res);
                setIsLoading(false);
                if (resType !== "string") {
                    const data = res as Measurements & {
                        measurementsAnalysis: MeasurementsAnalysis,
                        possibleUpdateDateInDays: number,
                    };
                    const measurements: {
                        [key: string]: any
                    } = {};
                    for (const [key, value] of Object.entries(data)) {
                        if (key !== "possibleUpdateDateInDays" && key !== "measurementsAnalysis") {
                            measurements[key] = value;
                        }
                    }
                    updateCustomerMeasurements(measurements as Measurements, data.possibleUpdateDateInDays,data.measurementsAnalysis);
                    setCrudInfo('edytowano twoje pomiary ;)');
                }
                else if (resType === "string") {
                    setCrudInfo(res as string);
                }
            })
        }
    }
    const inputsContainerRef = useRef<HTMLDivElement>(null);
    const hasChanged = useDetectInputChange(inputsContainerRef);

    return (
        <div className="card grow flex flex-col gap-4">
            <RemainingDaysHeading
                leftHeading="Dni do następnej aktualizacji:"
                rightHeading="pomiary i waga"
                remainingDays={possibleUpdateDateInDays}
            />
            <p className='font-[family-name:var(--font-agrandir)] text-sm max-w-[90%] text-justify'>Dane, które będziesz aktualizować co miesiąc, abym mógł na ich podstawie odpowiednio dostosować plan oraz wskazać ewentualne błędy.</p>
            <div className="w-full flex flex-col gap-4" ref={inputsContainerRef}>
                {measurementInputs.map((i, ix) => (
                    <Input
                        heading={i.heading}
                        ref={i.ref}
                        key={`${i} ${ix}`}
                        value={i.value}
                        err={i.err}
                        placeholder={i.placeholder}
                    />
                ))}
            </div>
            <ActionBtn
                text="Zapisz"
                disabled={!hasChanged || possibleUpdateDateInDays !== 0 ? true : undefined}
                className=" text-center"
                action={submitMeasurements}
            />
        </div>
    )
}


