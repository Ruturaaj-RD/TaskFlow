
import { useAuth } from "../context/AuthContext.jsx";
import ProfileSettings from "../components/ProfileSettings.jsx";
import PasswordSettings from "../components/PasswordSettings.jsx";
import DeleteAccountSettings from "../components/DeleteAccountSettings.jsx";

function SettingsPage() {
  const { user } = useAuth();

  const accountCreated = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    )
    : "Unavailable";

  const initial = user?.name?.charAt(0).toUpperCase() || "U";

  return (
    <div className="mx-auto max-w-4xl space-y-7">

      {/* Page Heading */}
      <section>
        <h1 className="text-2xl font-bold text-slate-900">
          Account Settings
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your account information and security.
        </p>
      </section>

      {/* Profile Information */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-bold text-slate-900">
          Profile Information
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Your registered account details.
        </p>

        <div className="mt-6 flex items-center gap-4">

          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-xl font-bold text-white">
            {initial}
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              {user?.name}
            </h3>

            <p className="text-sm text-slate-500">
              TaskFlow Member
            </p>
          </div>

        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">

          {/* Full Name */}
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Full Name
            </p>

            <div className="mt-2 flex items-center gap-3">
              <p className="break-words font-medium text-slate-800">
                {user?.name}
              </p>

              <ProfileSettings />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Email Address
            </p>

            <p className="mt-2 break-all font-medium text-slate-800">
              {user?.email}
            </p>
          </div>

          {/* Account Created */}
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Account Created
            </p>

            <p className="mt-2 font-medium text-slate-800">
              {accountCreated}
            </p>
          </div>

        </div>

      </section>

      {/* Security Information */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-bold text-slate-900">
          Security
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Information about your authentication.
        </p>

        <div className="mt-5 flex items-start gap-4">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-xl text-green-600">
            ✓
          </div>

          <div>
            <h3 className="font-semibold text-slate-800">
              HTTP-only Authentication Cookies
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              TaskFlow manages your login session using
              HTTP-only cookies. Your authentication token
              cannot be accessed through JavaScript.
            </p>
          </div>

        </div>

        <PasswordSettings />

      </section>

      {/* Danger Zone */}
      <DeleteAccountSettings />

    </div>
  );
}

export default SettingsPage;
