"use client";

import { useEffect, useMemo, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useOrganization, useOrganizationList } from "@clerk/nextjs";

export const OrgControl = () => {
  const params = useParams();
  const router = useRouter();
  const redirectedRef = useRef(false);

  const { organization: activeOrganization, isLoaded: isOrgLoaded } =
    useOrganization();

  const { setActive, userMemberships, isLoaded: isOrgListLoaded } =
    useOrganizationList({
    userMemberships: {
      infinite: true,
    },
  });

  const organizationId = params.organizationId as string | undefined;

  const membershipIdsKey = useMemo(() => {
    if (!userMemberships?.data) return "";
    return userMemberships.data.map((m) => m.organization.id).join(",");
  }, [userMemberships?.data]);

  useEffect(() => {
    if (!setActive) return;

    if (!organizationId) return;

    // Evita loops de redirect/refresh em dev (e em caso de rate limit do Clerk)
    if (redirectedRef.current) return;

    // Aguarda Clerk carregar
    if (!isOrgLoaded || !isOrgListLoaded || userMemberships?.isLoading) return;

    // Se a organização foi removida (ex.: deletada), a rota fica "presa" no id antigo.
    // Sem refresh manual, redirecionamos automaticamente.
    const stillMember = userMemberships.data.some(
      ({ organization }) => organization.id === organizationId
    );

    if (!stillMember) {
      redirectedRef.current = true;
      router.replace("/select-org");
      return;
    }

    // Se já está ativa, não faz nada (evita chamadas repetidas ao Clerk)
    if (activeOrganization?.id === organizationId) return;

    void setActive({ organization: organizationId }).catch(() => {
      redirectedRef.current = true;
      router.replace("/select-org");
    });
  }, [
    setActive,
    isOrgLoaded,
    isOrgListLoaded,
    userMemberships,
    router,
    organizationId,
    activeOrganization?.id,
    membershipIdsKey,
  ]);
  
  return null;
};
