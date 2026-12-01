import Modal from "@/layouts/app/modal";
import FormInfoCard from "./form-info-card";
import Dropdown from "./dropdown";
import { AdminMealChangeRequest } from "@/types/admin/diet";
import ActionBtn from "./action-btn";
import { SetCrudInfo, SetIsLoading } from "@/types";
import { changeRequestsApi } from "@/api/change-requests";
import { adminBaseURL } from "@/lib/fetch";

interface DishChangeRequestsModalProps {
    mealChangeRequests: AdminMealChangeRequest[],
    setModalToggle: () => void,
    setCrudInfo: SetCrudInfo,
    setIsLoading: SetIsLoading,
    updateUserDishChangeRequests: (customerId: number) => void,
    customerId: number
}

export default function DishChangeRequestsModal({
    mealChangeRequests,
    setModalToggle,
    setCrudInfo,
    setIsLoading,
    updateUserDishChangeRequests,
    customerId
} : DishChangeRequestsModalProps) {
    const markRequestsAsDone = async () => {
        let queryString = `?request_ids[]=`;
        for (let i = 0;i<mealChangeRequests.length;i++) {
            if (i === 0) {
                queryString+= `${mealChangeRequests[i].id}`;
            }
            else {
                queryString+= `&requests_ids[]=${mealChangeRequests[i].id}`;
            }
        }
        await changeRequestsApi.removeRequest({
            setModalToggle,
            setIsLoading,
            setCrudInfo,
            updateUserRequest: updateUserDishChangeRequests,
            url: `${adminBaseURL}diets/dish-change-requests${queryString}`,
            customerId
        })
    }
    return (
        <Modal heading="prośby zmiany dań" setModalToggle={() => {setModalToggle()}}>
            {mealChangeRequests.map((r, i) => (
                <Dropdown heading={`danie ${i + 1}`}>
                    <FormInfoCard heading="nazwa" text={r.name} />
                    <FormInfoCard heading="przyczyna" text={r.reason} />
                    <FormInfoCard heading="dzień" text={(r.dayIndex + 1).toString()} />
                    <FormInfoCard heading="kolejność" text={(r.index + 1).toString()} />
                </Dropdown>
            ))}
            <ActionBtn text="gotowe" action={markRequestsAsDone} />
        </Modal>
    )
}