import Modal from "@/layouts/app/modal";
import FormInfoCard from "./form-info-card";
import { AdminUserQuestionnaire } from "@/types/admin";

interface UserQuestionnaireModalProps {
    questionnaire: AdminUserQuestionnaire,
    setModalToggle: React.Dispatch<React.SetStateAction<number | null>>
}

export default function UserQuestionnaireModal({ questionnaire, setModalToggle }: UserQuestionnaireModalProps) {
    console.log(questionnaire.headings,questionnaire);
    return (
        <Modal heading="formularz" setModalToggle={() => { setModalToggle(null) }}>
            {Object.entries(questionnaire).map(([key, value]) => {
                if (key !== "headings") {
                    return (
                        <FormInfoCard
                            heading={questionnaire.headings.find((h => h.key === key))!.value}
                            list={Array.isArray(value) && key !== "headings" ? (value as string[]) : undefined}
                            text={typeof(value) === "string" || typeof(value) === 'number' ? value : undefined}
                        />
                    )
                }
            })}
        </Modal>
    )
}