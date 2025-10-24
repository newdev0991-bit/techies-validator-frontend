import nextDynamic from 'next/dynamic';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Use the enhanced LeadValidatorUI component with modern design
const LeadValidatorUI = nextDynamic(
  () => import('./components/LeadValidatorUI'),
  { ssr: false }
);

export default function Page() {
  return <LeadValidatorUI />;
}
