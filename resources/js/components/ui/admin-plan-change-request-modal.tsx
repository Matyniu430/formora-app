import Modal from "@/layouts/app/modal"
import FormInfoCard from "./form-info-card"
import ActionBtn from "./action-btn";
import { SetCrudInfo, SetIsLoading } from "@/types";
import { adminBaseURL } from "@/lib/fetch";
import { changeRequestsApi } from "@/api/change-requests";

interface AdminPlanChangeRequestModalProps {
    customerId: number,
    id: number,
    type: "diet" | "training",
    reason: string,
    newType: string,
    newGoal: string,
    setModalToggle: React.Dispatch<React.SetStateAction<number | null>>,
    setCrudInfo: SetCrudInfo,
    setIsLoading: SetIsLoading,
    updateUserRequest: (customerId: number) => void
}

export default function AdminPlanChangeRequestModal({
    customerId,
    id,
    type,
    reason,
    newType,
    newGoal,
    setModalToggle,
    setCrudInfo,
    setIsLoading,
    updateUserRequest
} : AdminPlanChangeRequestModalProps) {
    const suffix = type === "diet" ? 'diety' : 'treningu';
    const markRequestAsDone = async () => {
        await changeRequestsApi.removeRequest({
            setModalToggle: setModalToggle,
            setIsLoading,
            setCrudInfo,
            updateUserRequest,
            url: `${adminBaseURL}${type === "diet" ? `diets/diet-change-request/${id}` : `trainings/plan-change-request/${id}`}`,
            customerId: customerId
        });
    }
    return (
        <Modal heading={`prośba zmiany ${suffix}`} setModalToggle={() => setModalToggle(null)}>
            <FormInfoCard heading={`przyczyna zmiany ${suffix}`} text={reason}/>
            <FormInfoCard heading={`nowy typ ${suffix}`} text={newType}/>
            <FormInfoCard heading={`nowy cel ${suffix}`} text={newGoal}/>
            <ActionBtn text="gotowe" action={markRequestAsDone}/>
        </Modal>
    )
}