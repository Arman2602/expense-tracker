import { Wallet } from "lucide-react";

const AuthLayout = ({ title, subtitle, children, footer }) => {
    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">

            <div className="w-full max-w-md">

                {/* Brand */}
                <div className="mb-8 flex flex-col items-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-green-500">
                        <Wallet size={25} />
                    </div>

                    <h1 className="text-2xl font-bold">
                        Expense Tracker
                    </h1>

                    <p className="mt-1 text-sm text-slate-400">
                        Manage your money with confidence
                    </p>
                </div>

                {/* Auth Card */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl sm:p-8">

                    <div className="mb-6">
                        <h2 className="text-2xl font-semibold">
                            {title}
                        </h2>

                        <p className="mt-2 text-sm text-slate-400">
                            {subtitle}
                        </p>
                    </div>

                    {children}

                    {footer && (
                        <div className="mt-6 border-t border-slate-800 pt-5 text-center text-sm text-slate-400">
                            {footer}
                        </div>
                    )}

                </div>

            </div>
        </div>
    );
};

export default AuthLayout;