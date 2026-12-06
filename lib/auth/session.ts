import 'server-only';
import { cookies } from 'next/headers';

export async function getCustomerToken() {
  return (await cookies()).get('customer-session')?.value ?? null;
}
