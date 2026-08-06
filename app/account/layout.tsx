// app/account/layout.tsx
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

import ClientLayout from "./ClientLayout";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <ClientLayout>{children}</ClientLayout>;
}