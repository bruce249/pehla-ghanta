"use client";

import { useParams } from "next/navigation";
import CaseFlow from "@/components/CaseFlow";

export default function CasePage() {
  const params = useParams<{ id: string }>();
  return <CaseFlow id={params.id} />;
}
