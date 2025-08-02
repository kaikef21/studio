import { RequestForm } from "@/components/requests/request-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function NewRequestPage() {
  return (
    <div>
        <Card>
            <CardHeader>
                <CardTitle className="text-2xl">Submit a New Change Request</CardTitle>
                <CardDescription>
                    Fill out the form below to initiate a new change request. Please provide as much detail as possible.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <RequestForm />
            </CardContent>
        </Card>
    </div>
  );
}
