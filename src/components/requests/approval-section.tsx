import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Check, X } from "lucide-react";

export function ApprovalSection() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Fluxo de Aprovação</CardTitle>
                <CardDescription>Registre sua decisão sobre esta solicitação de mudança. Sua aprovação será registrada com suas informações de usuário.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <Label htmlFor="comments">Comentários (Opcional)</Label>
                    <Textarea id="comments" placeholder="Adicione quaisquer comentários para apoiar sua decisão..." />
                </div>
                <div className="flex gap-4">
                    <Button variant="destructive" className="w-full">
                        <X className="mr-2 h-4 w-4" /> Rejeitar
                    </Button>
                    <Button className="w-full bg-green-600 hover:bg-green-700">
                        <Check className="mr-2 h-4 w-4" /> Aprovar
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
