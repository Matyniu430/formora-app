import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import React, { FormEventHandler } from 'react';
import AuthLayout from '@/layouts/auth-layout';
import Input, { InputProps } from '@/components/ui/input';
import ActionBtn from '@/components/ui/action-btn';

interface ResetPasswordProps {
    token: string;
    email: string;
}

type ResetPasswordForm = {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
};

export default function ResetPassword({ token, email }: ResetPasswordProps) {
    const { data, setData, post, processing, errors, reset } = useForm<Required<ResetPasswordForm>>({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };
    console.log(email);
    const inputs: InputProps[] = [
        {
            heading: 'email',
            placeholder: "podaj email",
            value: email,
            ref: React.createRef<HTMLInputElement>(),
            err: errors.email ?? null,
            type: "text",
            inputType: "input",
            setValue: (val: string) => setData("email", val)
        },
        {
            heading: 'hasło',
            placeholder: "podaj hasło",
            value: '',
            ref: React.createRef<HTMLInputElement>(),
            err: errors.password ?? null,
            type: "password",
            inputType: "input",
            setValue: (val: string) => setData("password", val)
        },
        {
            heading: 'potwierdzenie hasła',
            placeholder: "powtórz hasło",
            value: '',
            ref: React.createRef<HTMLInputElement>(),
            err: errors.password_confirmation ?? null,
            type: "password",
            inputType: "input",
            setValue: (val: string) => setData("password_confirmation", val)
        },
    ]

    return (
        <AuthLayout title="Reset password" description="Please enter your new password below">
            <Head title="Reset password" />

            <form onSubmit={submit}>
                <div className="grid gap-6">
                    {inputs.map((inp, i) => (
                        <Input
                            key={`${inp} ${i}`}
                            {...inp}
                            disabled={i === 0 ? true : undefined}
                            readOnly={i === 0 ? true : undefined}
                            autoComplete={i === 0 ? 'email' : "new-password"}
                        />
                    ))}
                    <ActionBtn type="submit" disabled={processing} action={submit}>
                        {processing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : 'Resetuj'}
                    </ActionBtn>
                </div>
            </form>
        </AuthLayout>
    );
}
