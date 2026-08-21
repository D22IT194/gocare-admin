import { Mail, Phone, UserRound } from "lucide-react";

import type { EmergencyContact } from "../types/user";

type Props = {
  contacts: EmergencyContact[];
};

export function UserEmergencyContacts({ contacts }: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Emergency contacts
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            People to reach in a medical emergency.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
          {contacts.length}
        </span>
      </div>

      {contacts.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
            <UserRound size={22} />
          </div>
          <p className="mt-3 text-sm font-medium text-slate-700">
            No emergency contacts
          </p>
          <p className="mt-1 text-xs text-slate-500">
            This user has not added anyone yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 p-5 sm:grid-cols-2">
          {contacts.map((contact) => (
            <div
              key={contact.id}
              className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                <UserRound size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">
                  {String(contact.name ?? "Unnamed contact")}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {contact.relationship
                    ? String(contact.relationship)
                    : "Relationship not specified"}
                </p>
                {contact.phoneNumber ? (
                  <a
                    href={`tel:${contact.phoneNumber}`}
                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline"
                  >
                    <Phone size={13} />
                    {String(contact.phoneNumber)}
                  </a>
                ) : null}
                {contact.email ? (
                  <a
                    href={`mailto:${contact.email}`}
                    className="mt-1 flex items-center gap-1.5 truncate text-xs text-slate-500 hover:text-slate-800"
                  >
                    <Mail size={12} />
                    {String(contact.email)}
                  </a>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
