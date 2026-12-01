
interface CheckboxInputProps extends React.InputHTMLAttributes<HTMLInputElement> { }

export default function CheckboxInput(props: CheckboxInputProps) {
    return (
        <label className="custom-checkbox card">
            <input
                type="checkbox"
                {...props}
            >
            </input>
            <span className="checkmark" />
        </label>
    )
}