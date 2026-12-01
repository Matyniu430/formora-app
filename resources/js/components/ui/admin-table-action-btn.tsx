import ActionBtn from "./action-btn";

interface AdminTableActionBtnProps {
    action: () => void,
    text: string,
    disabled?: boolean,
    className?: string
}

export default function AdminTableActionBtn({ action, text,disabled,className }: AdminTableActionBtnProps) {
    return (
        <ActionBtn
            className={`h-4 flex items-center text-center justify-center text-sm ${className}`}
            text={text}
            disabled={disabled}
            action={action}
        />
    )
}