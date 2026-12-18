"use client";

import { authClient } from "@/lib/auth-client";

export default function SessionTestPage() {
  const { data: session, isPending, error } = authClient.useSession();

  const handleLogout = async () => {
    await authClient.signOut();
  };

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Checking session...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-3xl font-bold">BloodNest Session Test</h1>

      {error && (
        <p className="text-red-500">
          Error: {error.message}
        </p>
      )}

      {session ? (
        <div className="rounded-lg border p-6 text-center">
          <h2 className="mb-3 text-xl font-semibold text-green-600">
            Login Successful!
          </h2>

          <p>
            <strong>Name:</strong> {session.user.name}
          </p>

          <p>
            <strong>Email:</strong> {session.user.email}
          </p>

          <p>
            <strong>Role:</strong> {session.user.role}
          </p>

          <p>
            <strong>Status:</strong> {session.user.status}
          </p>

          <button
            onClick={handleLogout}
            className="mt-5 rounded-md bg-red-600 px-5 py-2 text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      ) : (
        <div className="rounded-lg border p-6 text-center">
          <h2 className="text-xl font-semibold text-red-600">
            Not Logged In
          </h2>

          <p className="mt-2">
            Please login to access your session.
          </p>
        </div>
      )}
    </div>
  );
}