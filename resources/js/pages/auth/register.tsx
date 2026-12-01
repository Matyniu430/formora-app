import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import React, { FormEventHandler, useRef } from 'react';
import AuthLayout from '@/layouts/auth-layout';
import Input, { InputProps } from '@/components/ui/input';
import ActionBtn from '@/components/ui/action-btn';

type RegisterForm = {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    phone_number: string,
    date_of_birth: string
};

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm<Required<RegisterForm>>({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        phone_number: '',
        date_of_birth: ''
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };
    const passwordInputRef = useRef<HTMLInputElement>(null);
    const passwordConfirmationInputRef = useRef<HTMLInputElement>(null);
    const inputs: InputProps[] = [
        {
            heading: 'imię i nazwisko',
            placeholder: "podaj imię i nazwisko",
            value: '',
            ref: React.createRef<HTMLInputElement>(),
            err: errors.name ?? null,
            type: "text",
            inputType: "input",
            setValue: (val: string) => setData("name", val)
        },
        {
            heading: 'email',
            placeholder: "podaj e-mail",
            value: '',
            ref: React.createRef<HTMLInputElement>(),
            err: errors.email ?? null,
            type: "text",
            inputType: "input",
            setValue: (val: string) => setData("email", val)
        },
        {
            heading: 'numer telefonu',
            placeholder: "podaj numer telefonu",
            value: '',
            ref: React.createRef<HTMLInputElement>(),
            err: errors.phone_number ?? null,
            type: "number",
            inputType: "input",
            setValue: (val: string) => setData("phone_number", val)
        },
          {
            heading: 'wiek',
            placeholder: "wiek",
            value: '',
            ref: React.createRef<HTMLInputElement>(),
            err: errors.date_of_birth ?? null,
            type: "date",
            inputType: "input",
            setValue: (val: string) => setData("date_of_birth", val)
        }
    ]
    return (
        <AuthLayout title="Stwórz konto" description="Wprowadź swoje dane, aby rozpocząć transformację">
            <Head title="Registracja" />
            <form className="flex flex-col gap-6" onSubmit={submit}>
                <div className="grid gap-6">
                    {inputs.map((inp, i) => (
                        <Input
                            key={`${inp} ${i}`}
                            {...inp}
                            disabled={processing}
                        />
                    ))}
                    <Input
                        heading="hasło"
                        placeholder="Podaj hasło"
                        value={data.password}
                        ref={passwordInputRef} 
                        err={errors.password ?? null}
                        type="password"
                        inputType="input"
                        setValue={(val: string) => setData("password", val)}
                    />
                    <Input
                        heading="Potwierdzenie hasła"
                        placeholder="Powtórz hasło"
                        value={data.password_confirmation}
                        ref={passwordConfirmationInputRef} 
                        err={errors.password_confirmation ?? null}
                        type="password"
                        inputType="input"
                        setValue={(val: string) => setData("password_confirmation", val)}
                    />

                    <ActionBtn type="submit" className="mt-2 w-full" action={submit} tabIndex={5} disabled={processing}>
                        {processing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : 'stwórz konto'}
                    </ActionBtn>
                </div>

                <div className="text-muted-foreground text-center text-sm flex flex-col gap-4">
                    Już masz konto?{' '} <br />
                    <Link href={route('login')} className='text-black'>
                        Kliknij tutaj, aby się zalogować
                    </Link>
                </div>
            </form>
        </AuthLayout>
    );
}
