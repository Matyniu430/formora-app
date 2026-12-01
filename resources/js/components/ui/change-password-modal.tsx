import Modal from "@/layouts/app/modal";
import ActionBtn from "./action-btn";
import React from "react";
import { SetCrudInfo, SetIsLoading } from "@/types";
import { post } from "@/lib/fetch";

interface ChangePasswordModalProps {
    setModalToggle: React.Dispatch<React.SetStateAction<boolean>>,
    setCrudInfo: SetCrudInfo,
    setIsLoading: SetIsLoading,
    email: string
}

export default function ChangePasswordModal({ setModalToggle,setCrudInfo,setIsLoading }: ChangePasswordModalProps) {
    /*const [changePasswordInputs, setChangePasswordInputs] = useState<InputProps[]>([{
        heading: "nowe hasło",
        placeholder: "wpisz nowe hasło",
        ref: React.createRef<HTMLInputElement>(),
        type: "password",
        err: null,
        value: ""
    }, {
        heading: "powtórz nowe hasło",
        placeholder: "powtórz nowe hasło",
        ref: React.createRef<HTMLInputElement>(),
        type: "password",
        err: null,
        value: ""
    }]);
    const [changePasswordAlternateInputs, setChangePasswordAlternateInputs] = useState<AlternateInputProps[]>([{
        heading: "stare hasło",
        btnText: "nie pamiętam",
        placeholder: "wpisz hasło, które chcesz zmienić",
        ref: React.createRef<HTMLInputElement>(),
        type: "password",
        isBlocked: false,
        toggle: true,
        action: () => { },
        err: null,
        value: ""
    }]);
    const validatePasswordChange = () => {
        setChangePasswordErr(""); 

        const isAlternateValid = validateInputs(true, changePasswordAlternateInputs, setChangePasswordAlternateInputs) as boolean;
        if (!isAlternateValid) return;

        const isNewValid = validateInputs(true, changePasswordInputs, setChangePasswordInputs) as boolean;
        if (!isNewValid) return;
        
        const oldPassword = changePasswordAlternateInputs[0].ref.current?.value;
        const newPassword = changePasswordInputs[0].ref.current?.value;

        if (oldPassword && newPassword && oldPassword === newPassword) {
            setChangePasswordErr("Nowe hasło musi być inne od starego.");
            return;
        }
    };
    const [changePasswordErr, setChangePasswordErr] = useState<string>(); */
   
    return (
        <Modal heading="zmień hasło" setModalToggle={setModalToggle}>
            <>
                <p className="font-[family-name:var(--font-agrandir)] first-letter:capitalize">
                    Po kliknięciu przycisku "wyślij link", otrzymasz wiadomość na e-mail połączony z twoim kontem,
                    z którego będziesz mógł ustawić nowe hasło.
                </p>
                <ActionBtn text="wyślij link" className=" text-center" action={() => {}} />
            </>
        </Modal>
    )
}