
import redLogo from '../../../images/logo-red.svg';

export default function Logo() {
    return (
        <div className="mb-1 flex h-24 w-24 items-center justify-center rounded-md">
            <img src={redLogo} width="192px" height="192px" alt="formora logo" />
        </div>
    )
}