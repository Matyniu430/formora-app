import { measurementsApi } from "@/api/measurements";
import ActionBtn from "@/components/ui/action-btn";
import CrudStatusInfoPopup from "@/components/ui/crud-status-info-popup";
import Input, { InputProps } from "@/components/ui/input";
import LoadingOverlay from "@/components/ui/loading-overlay";
import Logo from "@/components/ui/logo";
import ClientFormLayout from "@/layouts/app/client-form-layout";
import { validateInputs } from "@/utils/validators";
import { router } from "@inertiajs/react";
import React, { useState } from "react";
import { createPortal } from "react-dom";

export default function Measurements() {
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [inputs, setInputs] = useState<InputProps[]>([
        {
            heading: 'wzrost',
            placeholder: "podaj wzrost w cm",
            value: '',
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "number"
        },
        {
            heading: 'waga',
            placeholder: "podaj wagę w kg",
            value: '',
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "number"
        },
        {
            heading: 'obwód klatki piersiowej',
            placeholder: "podaj obwód w cm",
            value: '',
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "number"
        },
        {
            heading: 'obwód bicepsa',
            placeholder: "podaj obwód w cm",
            value: '',
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "number"
        },
        {
            heading: 'obwód talii',
            placeholder: "podaj obwód w cm",
            value: '',
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "number"
        },
        {
            heading: 'obwód bioder',
            placeholder: "podaj obwód w cm",
            value: '',
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "number"
        },
        {
            heading: 'obwód uda',
            placeholder: "podaj obwód w cm",
            value: '',
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "number"
        },
        {
            heading: 'poziom tkanki tłuszczowej',
            placeholder: "podaj wartość procentową",
            value: '',
            ref: React.createRef<HTMLInputElement>(),
            err: null,
            type: "number"
        }
    ]);
    const [crudInfo,setCrudInfo] = useState<string>();
    const validate = async () => {
        let canProceed = true;
        canProceed = validateInputs(canProceed,[...inputs],setInputs) as boolean;
        if (canProceed) {
            setIsLoading(true);
            await measurementsApi.initialStore({
                measurements: {
                    heightCm: inputs[0].ref.current.value,
                    weightKg: inputs[1].ref.current.value,
                    chestCm: inputs[2].ref.current.value,
                    armCm: inputs[3].ref.current.value,
                    waistCm: inputs[4].ref.current.value,
                    hipsCm: inputs[5].ref.current.value,
                    thighCm: inputs[6].ref.current.value,
                    bodyFatPercentage: inputs[7].ref.current.value
                }
            }).then(res => {
                if (typeof(res) !== 'string') {
                    router.visit(route('customer.questionnaire.index'));
                }
                else setCrudInfo('wystąpił błąd');
            })
        }    
    }
    return (
        <ClientFormLayout>
            <div className="flex flex-col gap-4 items-center">
                <Logo />
                <h1 className="font-[family-name:var(--font-agrandir-bold)] text-3xl">Formularz pomiarów</h1>
                <p className="max-w-96 font-[family-name:var(--font-agrandir)] text-center text-md">
                    Kolejny etap, to podanie swoich wymiarów, które będą mi, jak i tobie, w celu szczegółowego planu działania. To przedostatni krok, abyś zaczął działać!
                    </p>
            </div>
            <div className="card flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-4">
                {inputs.map((inp,i) => (
                    <Input
                        key={`${inp} ${i}`}
                        {...inp}
                    />
                ))}
                </div>
                <ActionBtn text="wyślij" action={validate} />
            </div>
            <CrudStatusInfoPopup info={crudInfo} setInfo={setCrudInfo}/>
            {createPortal(<LoadingOverlay isLoading={isLoading} />, document.body)}
        </ClientFormLayout>
    )
}