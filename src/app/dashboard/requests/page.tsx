import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RequestsTable } from "@/components/requests/requests-table";
import { changeRequests } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AllRequestsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Change Requests</h1>
          <p className="text-muted-foreground">Manage and review all change requests.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/requests/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            New Change Request
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Requests</CardTitle>
          <CardDescription>Click on a request to view its details.</CardDescription>
        </CardHeader>
        <CardContent>
          <RequestsTable requests={changeRequests} />
        </CardContent>
      </Card>
    </div>
  );
}
