
function DemoSettingsPage() {
  const demoUser = {
    name: "Demo User",
    email: "demo@taskflow.app",
    createdAt: "December 1, 2026",
  };

  const initial = demoUser.name.charAt(0).toUpperCase();

  const disabledButtonClass = `
    cursor-not-allowed rounded-lg border border-slate-300
    bg-slate-100 px-4 py-2 text-sm font-semibold
    text-slate-400 opacity-80
  `;

  return (
    <div className="mx-auto max-w-4xl space-y-7">

      {/* Page Heading */}
      <section>
        <h1 className="text-2xl font-bold text-slate-900">
          Account Settings
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          View your account information and security settings.
        </p>
      </section>

      {/* Demo Notice */}
      <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
        <p className="text-sm font-semibold text-indigo-900">
          Demo Settings — Read Only
        </p>

        <p className="mt-1 text-sm leading-6 text-indigo-700">
          You're viewing a sample TaskFlow account.
          Account information and security settings cannot be modified
          in this interactive demo.
        </p>
      </div>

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
              {demoUser.name}
            </h3>

            <p className="text-sm text-slate-500">
              TaskFlow Demo Member
            </p>
          </div>

        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">

          {/* Full Name */}
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Full Name
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-3">

              <p className="break-words font-medium text-slate-800">
                {demoUser.name}
              </p>

              <button
                type="button"
                disabled
                className={disabledButtonClass}
              >
                Edit Name
              </button>

            </div>
          </div>

          {/* Email */}
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Email Address
            </p>

            <p className="mt-2 break-all font-medium text-slate-800">
              {demoUser.email}
            </p>
          </div>

          {/* Account Created */}
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Account Created
            </p>

            <p className="mt-2 font-medium text-slate-800">
              {demoUser.createdAt}
            </p>
          </div>

          {/* Account Type */}
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Account Type
            </p>

            <p className="mt-2 font-medium text-indigo-600">
              Demo Account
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
          Explore the security features available in TaskFlow.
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
              TaskFlow's registered-user authentication uses HTTP-only
              cookies to protect authentication tokens from JavaScript access.
              The interactive demo itself does not establish an authenticated
              session.
            </p>
          </div>

        </div>

        <div className="mt-6 border-t border-slate-100 pt-6">

          <h3 className="font-semibold text-slate-800">
            Password Management
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Password changes are unavailable in demo mode.
          </p>

          <button
            type="button"
            disabled
            className={`${disabledButtonClass} mt-4`}
          >
            Change Password
          </button>

        </div>

      </section>

      {/* Danger Zone */}
      <section className="rounded-xl border border-red-200 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-bold text-red-700">
          Danger Zone
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Account deletion and other permanent account actions.
        </p>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h3 className="font-semibold text-slate-800">
              Delete Account
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Permanently remove an account and its associated information.
            </p>
          </div>

          <button
            type="button"
            disabled
            className="
              cursor-not-allowed rounded-lg border border-red-200
              bg-red-50 px-4 py-2.5 text-sm font-semibold
              text-red-300 opacity-70
            "
          >
            Delete Account
          </button>

        </div>

      </section>

    </div>
  );
}

export default DemoSettingsPage;
