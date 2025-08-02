import Link from "next/link";
import { PlusCircle, Activity, CheckCircle2, AlertCircle, Hourglass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { RequestsTable } from "@/components/requests/requests-table";
import { changeRequests } from "@/lib/data";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function Dashboard() {
  const recentRequests = changeRequests.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's a summary of your change requests.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/requests/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            New Change Request
          </Link>
        </Button>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Requests"
          value={changeRequests.length.toString()}
          description="All change requests submitted"
          Icon={Activity}
        />
        <StatCard 
          title="Approved"
          value={changeRequests.filter(r => r.status === 'Approved').length.toString()}
          description="Successfully completed requests"
          Icon={CheckCircle2}
        />
        <StatCard 
          title="In Review"
          value={changeRequests.filter(r => r.status === 'In Review').length.toString()}
          description="Requests currently under assessment"
          Icon={Hourglass}
        />
        <StatCard 
          title="Pending"
          value={changeRequests.filter(r => r.status === 'Pending').length.toString()}
          description="Awaiting initial review"
          Icon={AlertCircle}
        />
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Recent Change Requests</CardTitle>
            <CardDescription>A list of the most recently updated change requests.</CardDescription>
        </CardHeader>
        <CardContent>
            <RequestsTable requests={recentRequests} />
        </CardContent>
      </Card>
    </div>
  );
}
