import ActionBtn from "@/components/ui/action-btn";
import Logo from "@/components/ui/logo";
import { Link } from "@inertiajs/react";

export default function NotFound() {
    return (
        <div className="w-full flex relative flex-col px-32 gap-8 min-h-[100vh] py-32 flex items-center justify-center">
            <Logo />
            <h1 className="text-3xl font-[family-name:var(--font-agrandir)] text-center">Nie znaleziono strony pod tym adresem, ale znaleziono</h1>
            <ActionBtn action={() => { }} text="darmowe materiały">
            </ActionBtn>
        </div>
    )
}