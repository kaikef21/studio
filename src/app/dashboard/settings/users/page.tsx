import { UserManagement } from "@/components/user-management";

export default function UsersSettingsPage() {
    return (
        <div>
            <h2 className="text-2xl font-bold tracking-tight mb-1">Gerenciamento de Usuários</h2>
            <p className="text-muted-foreground mb-6">Cadastre usuários e vincule-os a áreas e perfis de permissão.</p>
            <UserManagement />
        </div>
    );
}
