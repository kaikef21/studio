import { AreaManagement } from "@/components/area-management";

export default function AreasSettingsPage() {
    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight mb-1">Gerenciamento de Áreas</h1>
            <p className="text-muted-foreground mb-6">Configure as diferentes áreas para avaliação de impacto.</p>
            <AreaManagement />
        </div>
    );
}
