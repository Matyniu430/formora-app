
interface BaseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    action: (e: any) => void;
}

interface ChildrenProps extends BaseProps {
    children: React.ReactNode;
}

interface TextProps extends BaseProps {
    text: string
}

export type ActionBtnProps = ChildrenProps | TextProps;

export default function ActionBtn({ ...props }: ActionBtnProps) {
    const {action,...rest} = props;
    return (
        <button {...rest} className={`btn ${rest.disabled === true ? 'cursor-not-allowed' : ''} ${props.className ? props.className : ""}`} onClick={action}>
            {props.children ? props.children : (props as TextProps).text}
        </button>
    )
}