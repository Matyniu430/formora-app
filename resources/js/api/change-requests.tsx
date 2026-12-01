import { post, customerBaseURL, remove } from "@/lib/fetch";
import { FetchReturnT, SetCrudInfo, SetIsLoading } from "@/types"
import { DishToChange } from "@/types/customer";

type BaseProps = {
    setIsLoading: SetIsLoading,
    setCrudInfo: SetCrudInfo
}

type NewPlanData = {
    reason: string,
    newType: string,
    newGoal: string
}

type PlanChangeRequestUpsert = BaseProps & {
    newPlanData: NewPlanData,
    type: 'training' | 'diet'
}

export type ChangeRequestResT = {
    status: number
}

type ChangeDishRequest = BaseProps & {
    dishToChangeId: number,
    reason: string,
}

type RemoveRequest = {
    setModalToggle: React.Dispatch<React.SetStateAction<number | null>>,
    setIsLoading: SetIsLoading,
    setCrudInfo: SetCrudInfo,
    updateUserRequest: (customerId: number) => void,
    url: string,
    customerId: number
}

export const changeRequestsApi = {
    trainingPlanChangeRequestUpsert: async ({
        newPlanData,
        setIsLoading,
        type,
        setCrudInfo
    }: PlanChangeRequestUpsert) => {
        const formData = new FormData();
        formData.append('reason', newPlanData.reason);
        formData.append('newType', newPlanData.newType);
        formData.append('newGoal', newPlanData.newGoal);
        setIsLoading(true);
        await post<ChangeRequestResT>({
            url: `${customerBaseURL}${type === "diet" ? 'diet/diet-change-request/upsert' : 'training/plan-change-request/upsert'}`,
            body: formData,
            method: "POST"
        }).then(res => successfulRequestCallback(res, setCrudInfo))
        setIsLoading(false);
    },
    dishChangeRequest: async ({
        dishToChangeId,
        reason,
        setCrudInfo,
        setIsLoading
    }: ChangeDishRequest) => {
        const formData = new FormData();
        formData.append('dishToChangeId', dishToChangeId.toString());
        formData.append('reason', reason);
        await post<ChangeRequestResT>({
            url: `${customerBaseURL}diet/dish-change-request/store`,
            body: formData,
            method: 'POST'
        }).then(res => successfulRequestCallback(res, setCrudInfo));
        setIsLoading(false);
    },
    removeRequest: async ({
        setModalToggle,
        setIsLoading,
        setCrudInfo,
        updateUserRequest,
        url,
        customerId
    } : RemoveRequest) => {
        setModalToggle(null);
        setIsLoading(true);
        const res = await remove({
            url: url
        });
        if (typeof (res) !== 'string') {
            setCrudInfo('usunięto prośbę');
            updateUserRequest(customerId);
        }
        else setCrudInfo(res);
        setIsLoading(false);
    }
}

const successfulRequestCallback = (
    res: string | ChangeRequestResT,
    setCrudInfo: SetCrudInfo
) => {
    {
        if (typeof (res) !== 'string') {
            setCrudInfo("zapytanie wysłane pomyślnie");
        }
        else {
            setCrudInfo(res);
        }
    }
}