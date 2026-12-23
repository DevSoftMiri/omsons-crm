import { DocumentPrintView } from "@/features/sales-documents/print-view";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string; revisionId: string }>;
}) {
  const { id, revisionId } = await params;
  return <DocumentPrintView id={id} revisionId={revisionId} />;
}
