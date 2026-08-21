import {
  Building2,
} from 'lucide-react';

type Props = {
  type: string;
  typeName?: string;
};

export function FacilityTypeBadge({
  type,
  typeName,
}: Props) {
  const label =
    typeName?.trim() ||
    type
      .replace(/[-_]/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/\b\w/g, (character) =>
        character.toUpperCase(),
      ) ||
    'Facility';

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
      <Building2 size={13} />
      {label}
    </span>
  );
}
