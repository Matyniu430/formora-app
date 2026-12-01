// Components
import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler, useRef } from 'react';

import AuthLayout from '@/layouts/auth-layout';
import Input from '@/components/ui/input';
import ActionBtn from '@/components/ui/action-btn';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm<Required<{ email: string }>>({
        email: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('password.email'));
    };

    const emailRef = useRef<HTMLInputElement>(null);

    return (
        <AuthLayout title="Resetuj hasło" description="Podaj swój e-mail, aby otrzymać link potrzebny do zresetowania hasła">
            <Head title="Resetuj hasło" />

            {status && <div className="mb-4 text-center text-sm font-medium text-green-600">{status}</div>}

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
                    <ActionBtn disabled={processing} className='text-center' action={submit}>
                        {processing ? <LoaderCircle className='h-4 w-4 animate-spin'/> : 'resetuj'}
                    </ActionBtn>
                </div>
            </form>
        </AuthLayout>
    );
}
