import ClientTopBtnFlexLayout from "@/layouts/app/client-top-btn-flex-layout";
import DropdownBtns from "./dropdown-btns";
import { weakLinksDropdownConfigs } from "@/data/exercise";

export default function WeakLinksTopSection() {
    return (
        <ClientTopBtnFlexLayout>
            <DropdownBtns dropdownConfigs={weakLinksDropdownConfigs}/>
        </ClientTopBtnFlexLayout>
    );
}