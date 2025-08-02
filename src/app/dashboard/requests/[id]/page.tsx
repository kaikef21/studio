import { getRequestById, users } from "@/lib/data";
import { notFound } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { File, Paperclip, Check, X, User, Calendar, MessageSquare, Briefcase } from "lucide-react";
import { RequestTimeline } from "@/components/requests/request-timeline";
import { ApprovalSection } from "@/components/requests/approval-section";
import { cn } from "@/lib/utils";
import type { ChangeRequestStatus } from "@/lib/types";

const statusColorMap: Record<ChangeRequestStatus, string> = {
    'Approved': 'bg-green-500',
    'In Review': 'bg-blue-500',
    'Rejected': 'bg-red-500',
    'Pending': 'bg-yellow-500',
    'Industrial Viability': 'bg-purple-500',
}

export default function RequestDetailPage({ params }: { params: { id: string } }) {
  const request = getRequestById(params.id);

  if (!request) {
    notFound();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl">{request.title}</CardTitle>
                <CardDescription>Request ID: {request.id}</CardDescription>
              </div>
              <Badge variant="secondary" className="flex items-center gap-2 text-base">
                <span className={cn("h-3 w-3 rounded-full", statusColorMap[request.status])}></span>
                {request.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Justification</h3>
              <p className="text-muted-foreground">{request.justification}</p>
            </div>
            <Separator />
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{request.description}</p>
            </div>
          </CardContent>
        </Card>

        <ApprovalSection />

        <Card>
          <CardHeader>
            <CardTitle>Impact Assessments</CardTitle>
            <CardDescription>Analysis of impacts from the affected areas.</CardDescription>
          </CardHeader>
          <CardContent>
            {request.assessments.length > 0 ? (
                <div className="space-y-4">
                {request.assessments.map(assessment => (
                    <div key={assessment.id} className="p-4 border rounded-lg">
                        <div className="font-bold">{assessment.area.name} Assessment</div>
                        <div className="text-sm text-muted-foreground">by {assessment.user.name}</div>
                        <Separator className="my-2"/>
                        <p><span className="font-semibold">Impacts:</span> {assessment.impacts}</p>
                        <p><span className="font-semibold">Mitigation:</span> {assessment.mitigation}</p>
                        <p><span className="font-semibold">Deadline:</span> {new Date(assessment.deadline).toLocaleDateString()}</p>
                    </div>
                ))}
                </div>
            ) : (
                <p className="text-muted-foreground">No impact assessments have been submitted yet.</p>
            )}
          </CardContent>
        </Card>

        <RequestTimeline timeline={request.timeline} />
      </div>

      <div className="lg:col-span-1 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={request.submittedBy.avatarUrl} />
                <AvatarFallback>{request.submittedBy.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{request.submittedBy.name}</p>
                <p className="text-muted-foreground">{request.submittedBy.email}</p>
              </div>
            </div>
            <Separator />
            <div className="flex items-start justify-between">
                <span className="text-muted-foreground flex items-center gap-2"><Calendar className="h-4 w-4" /> Submitted On</span>
                <span>{new Date(request.submittedDate).toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Impacted Areas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {request.impactedAreas.map(area => (
                <Badge key={area.id} variant="secondary">{area.name}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Attachments</CardTitle>
          </CardHeader>
          <CardContent>
            {request.attachments.length > 0 ? (
                <ul className="space-y-2">
                {request.attachments.map(att => (
                    <li key={att.name}>
                        <a href={att.url} className="flex items-center gap-2 text-primary hover:underline">
                            <Paperclip className="h-4 w-4" />
                            {att.name}
                        </a>
                    </li>
                ))}
                </ul>
            ) : (
                <p className="text-muted-foreground text-sm">No attachments.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
