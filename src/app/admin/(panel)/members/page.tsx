import type { Metadata } from "next";
import { adminDb } from "@/lib/admin/db";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDateTime } from "@/lib/format";
import { Card, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "회원" };

type Profile = { auth_user_id: string; name: string; phone: string; marketing_opt_in: boolean; created_at: string };

export default async function MembersPage() {
  const { db } = await adminDb();
  const [{ data: profiles, count }, { count: guestOrders }] = await Promise.all([
    db.from("customer_profiles").select("*", { count: "exact" }).order("created_at", { ascending: false }).limit(200),
    db.from("orders").select("id", { count: "exact", head: true }).is("user_id", null),
  ]);
  const list = (profiles ?? []) as Profile[];
  // 이메일·인증 여부는 Auth 사용자 정보에서 가져옵니다 (최근 1,000명)
  const { data: authData } = await createAdminClient().auth.admin.listUsers({ page: 1, perPage: 1000 });
  const authById = new Map((authData?.users ?? []).map((u) => [u.id, u]));
  return (
    <>
      <PageHeader title="회원" desc={`가입 회원 ${(count ?? 0).toLocaleString()}명 · 비회원 주문 ${(guestOrders ?? 0).toLocaleString()}건`} />
      <Card>
        {list.length === 0 ? (
          <p className="py-10 text-center text-[13px] text-warmgrey">아직 가입한 회원이 없습니다.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] [&_td]:border-t [&_td]:border-line [&_td]:px-2 [&_td]:py-2 [&_th]:px-2 [&_th]:py-2 [&_th]:text-left [&_th]:whitespace-nowrap [&_th]:text-warmgrey">
              <thead><tr><th>이름</th><th>이메일</th><th>휴대폰</th><th>이메일 인증</th><th>마케팅 수신</th><th>가입일</th></tr></thead>
              <tbody>
                {list.map((p) => {
                  const u = authById.get(p.auth_user_id);
                  return (
                    <tr key={p.auth_user_id}>
                      <td>{p.name || "-"}</td>
                      <td>{u?.email ?? "-"}</td>
                      <td className="whitespace-nowrap">{p.phone || "-"}</td>
                      <td>{u?.email_confirmed_at ? "완료" : "대기"}</td>
                      <td>{p.marketing_opt_in ? "동의" : "-"}</td>
                      <td className="whitespace-nowrap">{formatDateTime(p.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
