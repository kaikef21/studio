import { AreaManagement } from "@/components/area-management";

export default function AreasSettingsPage() {
    return (
        <div>
            <h2 className="text-2xl font-bold tracking-tight mb-1">Gerenciamento de Áreas</h2>
            <p className="text-muted-foreground mb-6">Configure as diferentes áreas para avaliação de impacto.</p>
            <AreaManagement />
        </div>
    );
}
