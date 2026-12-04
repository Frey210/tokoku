import { requireAdmin } from '@/lib/admin-auth';
import { getStoreSettings } from '@/lib/queries/store-settings';
import { StoreSettingsForm } from '@/components/admin/StoreSettingsForm';
export default async function SettingsPage(){await requireAdmin();const settings=await getStoreSettings();return <main className="mx-auto max-w-3xl space-y-6 p-6"><h1 className="text-2xl font-bold">Pengaturan toko</h1><StoreSettingsForm settings={settings}/></main>}
