import ActionBtn from "@/components/ui/action-btn";
import AlternateInput from "@/components/ui/alternate-input";
import CancelPlanModal from "@/components/ui/cancel-plan-modal";
import ChangePasswordModal from "@/components/ui/change-password-modal";
import ChangePlanModal from "@/components/ui/change-plan-modal";
import InfoCard from "@/components/ui/info-card";
import AppLayout from "@/layouts/app/app-layout";
import ClientCardGridLayout from "@/layouts/app/client-card-grid-layout";
import { useState } from "react";

type PersonalDataT = {
    heading: string,
    value: string
}

type PersonalData = {
    email: string,
    name: string,
    age: string,
    phoneNumber: string
}

interface SettingsProps {
    personalData: PersonalData
}

export default function Settings({
    personalData
}: SettingsProps) {
    const [crudInfo, setCrudInfo] = useState<string>();
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [personalDataArr, setPersonalDataArr] = useState<PersonalDataT[]>([{
        heading: "e-mail",
        value: personalData.email,
    },
    {
        heading: 'imię',
        value: personalData.name
    },
    {
        heading: "wiek",
        value: personalData.age,
    },
    {
        heading: "numer telefonu",
        value: personalData.phoneNumber,
    }]);
   
    const [changePlanModalToggle, setChangePlanModalToggle] = useState<boolean>(false);
    const [cancelPlanModalToogle, setCancelPlanModalToggle] = useState<boolean>(false);

    return (
        <AppLayout sidebarVariant="client">
            <ClientCardGridLayout>
                <div className="card self-start w-full">
                    <p className="card-heading text-right">metody płatności</p>
                </div>
                <div className="card flex flex-col gap-4 self-start w-full">
                    <p className="card-heading text-right">obecny plan</p>
                    <InfoCard heading="Rodzaj" content="Basic" />
                    <InfoCard heading="Typ" content="Odnawianie miesięczne" />
                    <InfoCard heading="Cena" content="200zł" />
                    <div className="flex gap-4">
                        <ActionBtn text="zmień plan" action={() => { setChangePlanModalToggle(true) }} />
                        <ActionBtn text="anuluj plan" action={() => { setCancelPlanModalToggle(true) }} />
                    </div>
                </div>
                <div className="card flex flex-col gap-4">
                    <p className="text-right card-heading">dane osobowe</p>
                    {personalDataArr.map((d, i) => {
                        return (
                            <PersonalDataInfoCard
                                key={`${d} ${i}`}
                                heading={d.heading}
                                value={d.value}
                            />
                        )
                    })}
                </div>
                {changePlanModalToggle ?
                    <ChangePlanModal setModalToggle={setChangePlanModalToggle} /> : null}
                {cancelPlanModalToogle ?
                    <CancelPlanModal setModalToggle={setCancelPlanModalToggle} />
                    : null}
            </ClientCardGridLayout>
        </AppLayout>
    )
}

interface PersonalDataInfoCardProps {
    heading: string,
    value: string
}

function PersonalDataInfoCard({ heading, value }: PersonalDataInfoCardProps) {
    return (
        <div className="flex flex-col gap-2">
            <p className="card-heading">{heading}</p>
            <div className="card">
                <p>{value}</p>
            </div>
        </div>
    )
}