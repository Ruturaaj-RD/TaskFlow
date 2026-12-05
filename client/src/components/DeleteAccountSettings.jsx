
import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function DeleteAccountSettings() {
    const { deleteAccount } = useAuth();

    const [isOpen, setIsOpen] = useState(false);
    const [currentPassword, setCurrentPassword] = useState("");
    const [confirmation, setConfirmation] = useState("");
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    function resetForm() {
        setCurrentPassword("");
        setConfirmation("");
        setError("");
    }

    function closeModal() {
        if (deleting) return;

        setIsOpen(false);
        resetForm();
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (confirmation !== "DELETE") {
            setError('Please type "DELETE" to confirm.');
            return;
        }

        if (!currentPassword) {
            setError("Your current password is required.");
            return;
        }

        try {
            setDeleting(true);
            setError("");

            await deleteAccount(currentPassword);

            // Account and authentication state have been cleared.
            window.location.assign("/login");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete your account. Please try again."
            );

            setDeleting(false);
        }
    }

    return (
        <>
            <section className="rounded-xl border border-red-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-red-700">
                    Danger Zone
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    Permanently delete your TaskFlow account and associated data.
                </p>

                <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="font-semibold text-slate-800">
                            Delete Account
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            This action cannot be undone.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            resetForm();
                            setIsOpen(true);
                        }}
                        className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                        Delete My Account
                    </button>
                </div>
            </section>

            {isOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-account-title"
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
                    >
                        <div className="mb-5">
                            <h2
                                id="delete-account-title"
                                className="text-lg font-bold text-red-700"
                            >
                                Permanently Delete Account?
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                This will permanently delete your account, tasks,
                                and login sessions across all browsers. This action
                                cannot be reversed.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="delete-current-password"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Current Password
                                </label>

                                <input
                                    id="delete-current-password"
                                    type="password"
                                    autoComplete="current-password"
                                    value={currentPassword}
                                    onChange={(event) =>
                                        setCurrentPassword(event.target.value)
                                    }
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="delete-confirmation"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Type DELETE to confirm
                                </label>

                                <input
                                    id="delete-confirmation"
                                    type="text"
                                    value={confirmation}
                                    onChange={(event) =>
                                        setConfirmation(event.target.value)
                                    }
                                    placeholder="DELETE"
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                />
                            </div>

                            {error && (
                                <p className="text-sm text-red-600" role="alert">
                                    {error}
                                </p>
                            )}

                            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={deleting}
                                    className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        deleting ||
                                        !currentPassword ||
                                        confirmation !== "DELETE"
                                    }
                                    className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {deleting ? "Deleting..." : "Permanently Delete"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
