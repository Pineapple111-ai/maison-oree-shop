import type { Metadata } from "next";
import { adminDb } from "@/lib/admin/db";
import { GENDER_KO, GROUP_KO } from "@/lib/admin/labels";
import type { Category } from "@/types/models";
import { PageHeader, inputCls } from "@/components/admin/ui";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { addCategory, deleteCategory, updateCategory } from "./actions";

export const metadata: Metadata = { title: "카테고리" };

function AddForm({ parent }: { parent: Category | null }) {
  return (
    <details className="mt-1">
      <summary className="cursor-pointer text-[12px] text-warmgrey hover:text-ink">+ {parent ? `'${parent.name}' 아래에 추가` : "최상위 카테고리 추가"}</summary>
      <AdminForm action={addCategory.bind(null, parent?.id ?? null)} resetOnSuccess className="mt-2 flex flex-wrap items-end gap-2 border border-dashed border-line-strong bg-white p-3">
        <input name="name" placeholder="이름 (예: 토트백)" className={inputCls + " w-40"} required />
        <input name="name_en" placeholder="영문 (예: Tote)" className={inputCls + " w-36"} required />
        {!parent && (
          <select name="gender" className={inputCls + " w-28"}>
            {Object.entries(GENDER_KO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        )}
        {(!parent || !parent.group) && (
          <select name="group" className={inputCls + " w-32"} defaultValue="">
            <option value="">상품군 선택</option>
            {Object.entries(GROUP_KO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        )}
        <SubmitButton>추가</SubmitButton>
      </AdminForm>
    </details>
  );
}

function Node({ c, all }: { c: Category; all: Category[] }) {
  const children = all.filter((x) => x.parent_id === c.id).sort((a, b) => a.display_order - b.display_order);
  return (
    <li className="border-l border-line pl-3 md:pl-5">
      <div className="flex flex-wrap items-center gap-2 py-1.5">
        <AdminForm action={updateCategory.bind(null, c.id)} className="flex flex-wrap items-center gap-2">
          <input name="display_order" defaultValue={c.display_order} inputMode="numeric" title="순서 (작을수록 앞)" className={inputCls + " w-14 px-2 text-center"} />
          <input name="name" defaultValue={c.name} className={inputCls + " w-36"} />
          <input name="name_en" defaultValue={c.name_en} className={inputCls + " w-32"} />
          <label className="flex items-center gap-1 text-[12px]"><input type="checkbox" name="is_active" defaultChecked={c.is_active} className="accent-ink" />노출</label>
          <SubmitButton variant="outline" className="h-9 px-3">저장</SubmitButton>
        </AdminForm>
        <span className="text-[11px] text-mute">/{c.path}</span>
        <AdminForm action={deleteCategory.bind(null, c.id)}>
          <SubmitButton variant="danger" className="h-9 px-3" confirm={`'${c.name}'과 하위 카테고리를 삭제할까요?`}>삭제</SubmitButton>
        </AdminForm>
      </div>
      {children.length > 0 && <ul>{children.map((x) => <Node key={x.id} c={x} all={all} />)}</ul>}
      {c.depth < 3 && <div className="pb-2 pl-3"><AddForm parent={c} /></div>}
    </li>
  );
}

export default async function CategoriesPage() {
  const { db } = await adminDb();
  const { data } = await db.from("categories").select("*");
  const all = (data ?? []) as Category[];
  const roots = all.filter((c) => !c.parent_id).sort((a, b) => a.display_order - b.display_order);
  return (
    <>
      <PageHeader title="카테고리" desc="순서 숫자가 작을수록 메뉴 앞쪽에 나옵니다. 주소(경로)는 만든 뒤 바꿀 수 없습니다." />
      <div className="overflow-x-auto border border-line bg-white p-3 md:p-5">
        <ul>{roots.map((c) => <Node key={c.id} c={c} all={all} />)}</ul>
        <AddForm parent={null} />
      </div>
    </>
  );
}
