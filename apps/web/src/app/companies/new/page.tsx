import { CompanyForm } from "@/features/companies/company-form";

type NewCompanySearchParams = { parentCompanyId?: string | string[] };

export default async function NewCompanyPage({ searchParams }: { searchParams?: Promise<NewCompanySearchParams> }) {
  const params = (await searchParams) ?? {};
  const raw = params.parentCompanyId;
  const parentCompanyId = (Array.isArray(raw) ? raw[0] : raw)?.trim() || undefined;
  return <CompanyForm parentCompanyId={parentCompanyId} />;
}
