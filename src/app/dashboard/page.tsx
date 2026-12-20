"use client";

import AdminDashboardView from "@/components/dashboard/AdminDashboardView";
import DonorDashboardView from "@/components/dashboard/DonorDashboardView";
import VolunteerDashboardView from "@/components/dashboard/VolunteerDashboardView";
import { authClient } from "@/lib/auth-client";

export default function DashboardHomePage() {
  const { data: session } = authClient.useSession();
  const user = session?.user;

  if (!user) return null;

  if (user.role === "admin") {
    return (
      <AdminDashboardView
        userName={user.name || "Administrator"}
        userDistrict={user.district || "Bangladesh"}
      />
    );
  }

  if (user.role === "volunteer") {
    return (
      <VolunteerDashboardView
        userName={user.name || "Volunteer"}
        userDistrict={user.district || "Bangladesh"}
      />
    );
  }

  return (
    <DonorDashboardView
      userName={user.name || "Donor"}
      userEmail={user.email}
      userDistrict={user.district || "Bangladesh"}
      userUpazila={user.upazila || undefined}
      userBloodGroup={user.bloodGroup || undefined}
      userStatus={user.status || "active"}
    />
  );
}
