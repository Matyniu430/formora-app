import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler, useRef } from 'react';
import AuthLayout from '@/layouts/auth-layout';
import Input from '@/components/ui/input';
import CheckboxInput from '@/components/ui/checkbox-input';
import ActionBtn from '@/components/ui/action-btn';

type LoginForm = {
    email: string;
    password: string;
    remember: boolean;
};

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm<Required<LoginForm>>({
        email: '',
        password: '',
        remember: false,
    });

    const emailRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout title="Zaloguj się na swoje konto formora" description="Wprowadź e-mail i hasło, aby kontynuować budować swoją wymarzoną sylwetkę">
            <Head title="Log in" />
            <form className="flex flex-col gap-6" onSubmit={submit}>
                <div className="grid gap-6">
                    <Input
                        heading="Email"
                        placeholder="podaj e-mail"
                        value={data.email}
                        ref={emailRef}
                        err={errors.email ?? null}
                        setValue={(val: string) => setData('email', val)}
                        type="text"
                        inputType="input"
                    />

                    <div className="grid gap-6">
                        <Input
                            heading="hasło"
                            placeholder="podaj hasło"
                            value={data.password}
                            ref={passwordRef}
                            err={errors.password ?? null}
                            setValue={(val: string) => setData('password', val)}
                            type="password"
                            inputType="input"
                        />
                        <div className='flex items-center justify-between'>
                            <div className="flex items-center space-x-3">
                                <CheckboxInput
                                    id="remember"
                                    name="remember"
                                    checked={data.remember}
                                    onChange={() => setData('remember', !data.remember)}
                                    tabIndex={3}
                                />
                                <label htmlFor="remember" className="text-sm">
                                    Zapamiętaj mnie
                                </label>
                            </div>
                            <div className="flex items-center">
                                {canResetPassword && (
                                    <Link href={route('password.request')} className="ml-auto text-sm" tabIndex={5}>
                                        Zapomniałeś hasła?
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                    <ActionBtn disabled={processing} className="text-center" action={submit}>
                        {processing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : "Zaloguj się"}
                    </ActionBtn>
                </div>

                <div className="text-muted-foreground text-center text-sm flex flex-col gap-4">
                    Nie masz konta? <br/>dołacz teraz i otrzymaj bonusy o wartości 10 000zł<br/>
                    <Link href={route('register')} tabIndex={5} className='text-black'>
                        Dołączam!
                    </Link>
                </div>
            </form>

            {status && <div className="mb-4 text-center text-sm font-medium text-green-600">{status}</div>}
        </AuthLayout>
    );
}