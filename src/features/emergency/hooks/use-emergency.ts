"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  activateEmergency,
  deactivateEmergency,
  getEmergencyList,
} from "../services/emergency-service";

import type {
  EmergencyContact,
  GetEmergencyContactsParams,
} from "../types/emergency";

import { useDialog } from "@/components/providers/dialog-provider";

export function useEmergency(
  params?: GetEmergencyContactsParams,
) {
  const { alert } = useDialog();
  const [contacts, setContacts] =
    useState<EmergencyContact[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [total, setTotal] =
    useState(0);

  const [page, setPage] =
    useState(1);

  const [pageSize, setPageSize] =
    useState(20);

  const [totalPages, setTotalPages] =
    useState(0);

  const loadContacts =
    useCallback(async () => {
      try {
        setLoading(true);
        setError(null);

        const response =
          await getEmergencyList(
            params,
          );

        setContacts(
          response.items,
        );

        setTotal(
          response.total,
        );

        setPage(
          response.page,
        );

        setPageSize(
          response.pageSize,
        );

        setTotalPages(
          response.totalPages,
        );
      } catch (error) {
        console.error(
          "Failed to load emergency contacts:",
          error,
        );

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load emergency contacts.",
        );
      } finally {
        setLoading(false);
      }
    }, [
      params?.search,
      params?.categoryId,
      params?.active,
      params?.featured,
      params?.available24x7,
      params?.page,
    ]);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const toggleStatus =
    useCallback(
      async (
        contact: EmergencyContact,
      ) => {
        try {
          if (contact.isActive) {
            await deactivateEmergency(
              contact.id,
            );
          } else {
            await activateEmergency(
              contact.id,
            );
          }

          await loadContacts();
        } catch (error) {
          console.error(
            "Failed to update emergency contact status:",
            error,
          );

          await alert({
            title: "Unable to update contact",
            description:
              error instanceof Error
                ? error.message
                : "Unable to update contact status.",
            variant: "danger",
          });
        }
      },
      [loadContacts, alert],
    );

  return {
    contacts,
    loading,
    error,
    total,
    page,
    pageSize,
    totalPages,

    reload:
      loadContacts,

    toggleStatus,
  };
}