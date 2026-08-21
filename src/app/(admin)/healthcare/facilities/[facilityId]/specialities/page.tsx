import { redirect } from 'next/navigation';

type Props = {
  params: Promise<{
    facilityId: string;
  }>;
};

export default async function FacilitySpecialitiesRedirectPage({
  params,
}: Props) {
  const { facilityId } = await params;

  redirect(
    `/healthcare/facilities/${facilityId}/departments`,
  );
}
