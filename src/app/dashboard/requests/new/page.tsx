import { RequestForm } from "@/components/requests/request-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function NewRequestPage() {
  return (
    <div>
        <Card>
            <CardHeader>
                <CardTitle className="text-2xl">Enviar Nova Solicitação de Mudança</CardTitle>
                <CardDescription>
                    Preencha o formulário abaixo para iniciar uma nova solicitação de mudança. Por favor, forneça o máximo de detalhes possível.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <RequestForm />
            </CardContent>
        </Card>
    </div>
  );
}
