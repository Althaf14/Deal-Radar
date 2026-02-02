import { getAuthUser } from '@/lib/auth-utils';
import { redirect } from 'next/navigation';

export default async function ProfileRedirectPage() {
    const user = await getAuthUser();

    if (!user) {
        redirect('/login');
    }

    if (user.role === 'shop_owner') {
        redirect('/dashboard/shop');
    } else {
        redirect('/dashboard/customer/profile');
    }
}
