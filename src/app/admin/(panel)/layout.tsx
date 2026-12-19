import { requireAdmin } from "@/lib/auth/admin";
import { adminSignOut } from "@/lib/admin/auth-actions";
import { AdminShell } from "@/components/admin/shell";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return <AdminShell adminName={admin.display_name} signOut={adminSignOut}>{children}</AdminShell>;
}
