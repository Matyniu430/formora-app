import Modal from "@/layouts/app/modal";
import { useState } from "react";
import { OptionInputPropsPartial, OptionInputValidationRules, UpsertMode} from "@/types";
import OptionInput from "./option-input";
import ActionBtn from "./action-btn";
import { validateOptionInputs } from "@/utils/validators";
import { supplementsAPI } from "@/api/supplements";
import { AdminSupplementId, AdminUpdatedSupplement, BareAdminSupplement } from "@/types/admin/supplement";
import { SetCrudInfo, SetIsLoading } from "@/types";

interface UpsertUserSupplementModalProps {
    customerId: number,
    mode: UpsertMode,
    setIsLoading: SetIsLoading,
    setCrudInfo: SetCrudInfo,
    setModalToggle: React.Dispatch<React.SetStateAction<number | null>>,
    updateSupplements: (updatedSupplements: AdminUpdatedSupplement) => void,
    userSupplementIds?: AdminSupplementId[]
    allSupplements: BareAdminSupplement[]
}

export default function UpsertUserSupplementModal({
    setModalToggle,
    setCrudInfo,
    setIsLoading,
    customerId,
    updateSupplements,
    allSupplements,
    mode,
    userSupplementIds
}: UpsertUserSupplementModalProps) {
    const [selectedUserSupplementOptionIndex, setSelectedUserSupplementOptionIndex] = useState<number[]>(userSupplementIds ? allSupplements.map((s, i) => {
        if (userSupplementIds.includes(s.id)) return i;
        return null;
    }).filter(s => s !== null) : []);
    const [optionInputs, setOptionInputs] = useState<OptionInputPropsPartial[]>([
        {
            heading: "wybierz suplement",
            options: allSupplements.map(s => s.name),
            err: null
        }
    ])
    const validate = async () => {
        let canProceed = true;
        if (mode === "create") {
            const validationRules: OptionInputValidationRules[] = [
                { index: 0, condition: selectedUserSupplementOptionIndex.length === 0 }
            ];
            let updatedOptionInputs: OptionInputPropsPartial[] = [];
            [updatedOptionInputs, canProceed] = validateOptionInputs(optionInputs, validationRules, canProceed);
            setOptionInputs(updatedOptionInputs);
        }
        if (canProceed) {
            setIsLoading(true);
            await supplementsAPI.userUpsert({
                customerId: customerId,
                mode: mode,
                supplementIds: allSupplements.map((s, i) => {
                    if (selectedUserSupplementOptionIndex.includes(i)) return s.id;
                    return null;
                }).filter(s => s !== null)
            }).then(res => {
                setIsLoading(false);
                const resType = typeof (res);
                if (resType !== "string") {
                    const supplements = res as AdminUpdatedSupplement;
                    updateSupplements(supplements);
                    setCrudInfo(`${mode === "create" ? 'dodano' : 'edytowano'} suplementy dla użytkownika o id - ${customerId}`);
                }
                else if (resType === "string") {
                    setCrudInfo(res);
                }
            });
        }
    }
    return (
        <Modal heading="przypisz suplement" setModalToggle={() => setModalToggle(null)}>
            {allSupplements.length > 0 ?
            <>
            <OptionInput
                heading={optionInputs[0].heading}
                err={optionInputs[0].err}
                type="single"
                options={optionInputs[0].options}
                selectedOptionIndexes={selectedUserSupplementOptionIndex}
                setSelectedOptionIndexes={setSelectedUserSupplementOptionIndex}
            /> 
              <ActionBtn text="przypisz" className=" text-center" action={validate} />
            </>: <div className="card"><p className="card-heading">Brak suplementów w bazie</p></div>}
          
        </Modal>
    )
}