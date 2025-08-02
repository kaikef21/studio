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
                <CardTitle>Approval Workflow</CardTitle>
                <CardDescription>Record your decision on this change request. Your approval will be logged with your user information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <Label htmlFor="comments">Comments (Optional)</Label>
                    <Textarea id="comments" placeholder="Add any comments to support your decision..." />
                </div>
                <div className="flex gap-4">
                    <Button variant="destructive" className="w-full">
                        <X className="mr-2 h-4 w-4" /> Reject
                    </Button>
                    <Button className="w-full bg-green-600 hover:bg-green-700">
                        <Check className="mr-2 h-4 w-4" /> Approve
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
