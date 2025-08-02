import { UnitManagement } from "@/components/unit-management";

export default function UnitsSettingsPage() {
    return (
        <div>
            <h2 className="text-2xl font-bold tracking-tight mb-1">Gerenciamento de Unidades</h2>
            <p className="text-muted-foreground mb-6">Adicione, edite ou remova as unidades (sedes) da empresa.</p>
            <UnitManagement />
        </div>
    );
}
