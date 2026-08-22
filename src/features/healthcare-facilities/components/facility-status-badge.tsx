import { PublicationStatusBadge } from '@/components/common/publication-status-badge';

type Props = {
  active: boolean;
  publishedAt?: string | Date | null;
};

export function FacilityStatusBadge({
  active,
  publishedAt,
}: Props) {
  return (
    <PublicationStatusBadge
      isActive={active}
      publishedAt={publishedAt}
    />
  );
}