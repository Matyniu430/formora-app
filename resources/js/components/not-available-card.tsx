import { X } from "lucide-react"

export default function NotAvailableCard({ text }: { text: string }) {
    return (
        <div className="card w-[fit-content] mx-auto flex justify-center items-center flex-col gap-4">
            <X size={64} color="#FF3131" />
            <p className="text-center">{text}</p>
        </div>
    );
}