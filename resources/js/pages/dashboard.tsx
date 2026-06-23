import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { DashboardData } from './dashboard/types/dashboard';
import BodyDashboard from './dashboard/BodyDashboard';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function Dashboard({ data }: { data: DashboardData }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="dashboard-container w-full max-w-full overflow-x-hidden px-3 sm:px-4 md:px-6 py-3 md:py-4">
                <BodyDashboard data={data} />
            </div>
        </AppLayout>
    );
}