import Kit from '../Kit';
export const metadata = {
  title: '得点板 | のみげーむ',
  alternates: { canonical: '/tools/score' },
};
export const runtime = 'edge';
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ teams?: string }>;
}) {
  const n = Number((await searchParams).teams);
  return (
    <Kit tool="score" teams={Number.isInteger(n) && n >= 2 && n <= 6 ? n : 2} />
  );
}
