import type { Metadata } from "next";
import { adminDb } from "@/lib/admin/db";
import { formatDate } from "@/lib/format";
import type { Banner } from "@/types/models";
import { Card, Empty, LinkButton, PageHeader } from "@/components/admin/ui";
import { SortableList } from "@/components/admin/sortable-list";
import { saveBannerOrder } from "./actions";

export const metadata: Metadata = { title: "배너" };

const PLACEMENTS: { key: Banner["placement"]; title: string; desc: string }[] = [
  { key: "hero", title: "메인 이벤트 배너", desc: "메인 화면 맨 위 슬라이드" },
  { key: "notice_bar", title: "상단 띠 공지", desc: "모든 화면 맨 위 한 줄 안내" },
  { key: "promo", title: "프로모션 배너", desc: "기타 위치용" },
];

function period(b: Banner) {
  if (!b.starts_at && !b.ends_at) return "상시";
  return `${b.starts_at ? formatDate(b.starts_at) : ""} ~ ${b.ends_at ? formatDate(b.ends_at) : ""}`;
}

/** 종료일이 지난 배너인지 */
function isEnded(b: Banner) {
  return Boolean(b.ends_at && Date.parse(b.ends_at) < Date.now());
}

export default async function BannersPage() {
  const { db } = await adminDb();
  const { data } = await db.from("banners").select("*").order("display_order");
  const banners = (data ?? []) as Banner[];
  return (
    <>
      <PageHeader title="배너" desc="문구는 이미지가 아니라 글자로 들어가므로 언제든 바로 고칠 수 있습니다." actions={<LinkButton href="/admin/banners/new">+ 배너 추가</LinkButton>} />
      <div className="space-y-6">
        {PLACEMENTS.map((pl) => {
          const list = banners.filter((b) => b.placement === pl.key);
          if (pl.key === "promo" && !list.length) return null;
          return (
            <Card key={pl.key} title={pl.title} desc={pl.desc}>
              {list.length ? (
                <SortableList
                  onSave={saveBannerOrder}
                  items={list.map((b) => {
                    const ended = isEnded(b);
                    return {
                      id: b.id,
                      title: b.title.replace(/\n/g, " "),
                      sub: [b.eyebrow, b.subtitle, period(b)].filter(Boolean).join(" · "),
                      href: `/admin/banners/${b.id}`,
                      muted: !b.is_active || Boolean(ended),
                      tags: [...(!b.is_active ? ["숨김"] : []), ...(ended ? ["기간 종료"] : [])],
                    };
                  })}
                />
              ) : (
                <Empty>배너가 없습니다.</Empty>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}
