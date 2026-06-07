import { useState } from "react";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, AlertTriangle, CheckCircle, Clock, Zap } from "lucide-react";
import { toast } from "sonner";

const workflowStatusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  in_progress: "bg-blue-100 text-blue-800",
  completed: "bg-emerald-100 text-emerald-800",
  failed: "bg-red-100 text-red-800",
  escalated: "bg-orange-100 text-orange-800",
};

const workflowTypeLabels: Record<string, string> = {
  compliance_audit: "Compliance Auditor Agent",
  lab_analysis: "Lab Results Analyst Agent",
  logistics_coordination: "Logistics Coordinator Agent",
  escalation: "Manager Agent (Escalation)",
};

export default function Manager() {
  const [isEscalateDialogOpen, setIsEscalateDialogOpen] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<string>("");
  const [escalationData, setEscalationData] = useState({
    reason: "",
    suggestion: "",
  });

  const { data: shipments } = trpc.shipments.list.useQuery({
    limit: 100,
    offset: 0,
  });

  const { data: workflows, refetch: refetchWorkflows } = trpc.manager.getWorkflows.useQuery(
    { shipmentId: selectedShipment ? parseInt(selectedShipment) : 0 },
    { enabled: !!selectedShipment }
  );

  const { data: alerts } = trpc.alerts.getActive.useQuery();

  const escalateMutation = trpc.manager.escalate.useMutation({
    onSuccess: () => {
      toast.success("Issue escalated to Manager Agent");
      setEscalationData({ reason: "", suggestion: "" });
      setIsEscalateDialogOpen(false);
      refetchWorkflows();
    },
    onError: (error) => {
      toast.error(`Failed to escalate: ${error.message}`);
    },
  });

  const handleEscalate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShipment || !escalationData.reason) {
      toast.error("Please select a shipment and provide a reason");
      return;
    }

    escalateMutation.mutate({
      shipmentId: parseInt(selectedShipment),
      reason: escalationData.reason,
      suggestion: escalationData.suggestion || undefined,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Manager Agent Orchestration</h1>
          <p className="text-slate-600 mt-1">Coordinate agent workflows, manage escalations, and resolve complex issues</p>
        </div>

        {/* Active Alerts Summary */}
        {alerts && alerts.length > 0 && (
          <Card className="shadow-md bg-red-50 border-red-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-900">
                <AlertTriangle size={20} />
                Active Alerts Requiring Attention
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {alerts.slice(0, 5).map((alert: any) => (
                  <div key={alert.id} className="flex items-start gap-3 p-2 bg-white rounded">
                    <AlertTriangle size={16} className="text-red-600 mt-1 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">{alert.title}</p>
                      {alert.description && (
                        <p className="text-sm text-slate-600">{alert.description}</p>
                      )}
                    </div>
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${alert.severity === "critical" ? "bg-red-100 text-red-800" : alert.severity === "warning" ? "bg-yellow-100 text-yellow-800" : "bg-blue-100 text-blue-800"}`}>
                      {alert.severity.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Shipment Selection */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Select Shipment</CardTitle>
            <CardDescription>Choose a shipment to view and manage agent workflows</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedShipment} onValueChange={setSelectedShipment}>
              <SelectTrigger>
                <SelectValue placeholder="Select a shipment..." />
              </SelectTrigger>
              <SelectContent>
                {shipments?.map((shipment: any) => (
                  <SelectItem key={shipment.id} value={shipment.id.toString()}>
                    {shipment.shipmentNumber} - {shipment.volumeTonnes}T
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {selectedShipment && (
          <>
            {/* Escalation Button */}
            <div className="flex justify-end">
              <Dialog open={isEscalateDialogOpen} onOpenChange={setIsEscalateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-orange-600 hover:bg-orange-700">
                    <Zap size={18} className="mr-2" />
                    Escalate Issue
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Escalate to Manager Agent</DialogTitle>
                    <DialogDescription>
                      Report an issue that requires management intervention
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleEscalate} className="space-y-4">
                    <div>
                      <Label htmlFor="reason">Escalation Reason *</Label>
                      <textarea
                        id="reason"
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                        placeholder="Describe the issue that needs escalation..."
                        rows={3}
                        value={escalationData.reason}
                        onChange={(e) => setEscalationData({ ...escalationData, reason: e.target.value })}
                      />
                    </div>

                    <div>
                      <Label htmlFor="suggestion">AI-Generated Resolution Suggestion</Label>
                      <textarea
                        id="suggestion"
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                        placeholder="Suggested resolution (optional)..."
                        rows={2}
                        value={escalationData.suggestion}
                        onChange={(e) => setEscalationData({ ...escalationData, suggestion: e.target.value })}
                      />
                    </div>

                    <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700" disabled={escalateMutation.isPending}>
                      {escalateMutation.isPending ? (
                        <>
                          <Loader2 size={18} className="mr-2 animate-spin" />
                          Escalating...
                        </>
                      ) : (
                        "Escalate Now"
                      )}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Active Workflows */}
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock size={20} className="text-emerald-600" />
                  Active Agent Workflows
                </CardTitle>
                <CardDescription>
                  Orchestrated tasks across Compliance Auditor, Lab Analyst, and Logistics Coordinator Agents
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {workflows && workflows.length > 0 ? (
                    workflows.map((workflow: any) => (
                      <div key={workflow.id} className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-slate-900">
                                {workflowTypeLabels[workflow.workflowType] || workflow.workflowType}
                              </h3>
                              <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${workflowStatusColors[workflow.status] || "bg-slate-100"}`}>
                                {workflow.status === "completed" && <CheckCircle size={12} className="mr-1" />}
                                {workflow.status === "escalated" && <AlertTriangle size={12} className="mr-1" />}
                                {workflow.status.toUpperCase()}
                              </span>
                            </div>

                            <p className="text-sm text-slate-600 mb-2">
                              Assigned to: <span className="font-medium">{workflow.assignedAgent.replace(/_/g, " ")}</span>
                            </p>

                            {workflow.feedbackLoop && (
                              <div className="bg-yellow-50 p-2 rounded text-sm text-yellow-800 mb-2 border border-yellow-200">
                                <p className="font-medium mb-1">Feedback:</p>
                                <p>{workflow.feedbackLoop}</p>
                              </div>
                            )}

                            {workflow.escalationReason && (
                              <div className="bg-orange-50 p-2 rounded text-sm text-orange-800 mb-2 border border-orange-200">
                                <p className="font-medium mb-1">Escalation Reason:</p>
                                <p>{workflow.escalationReason}</p>
                              </div>
                            )}

                            {workflow.resolutionSuggestion && (
                              <div className="bg-emerald-50 p-2 rounded text-sm text-emerald-800 border border-emerald-200">
                                <p className="font-medium mb-1">Suggested Resolution:</p>
                                <p>{workflow.resolutionSuggestion}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-500">
                      <Clock size={40} className="mx-auto mb-2 opacity-50" />
                      <p>No active workflows</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Workflow Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Pending Tasks</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-slate-900">
                    {workflows?.filter((w: any) => w.status === "pending").length || 0}
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">In Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-slate-900">
                    {workflows?.filter((w: any) => w.status === "in_progress").length || 0}
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Completed</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-emerald-600">
                    {workflows?.filter((w: any) => w.status === "completed").length || 0}
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Escalated</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-orange-600">
                    {workflows?.filter((w: any) => w.status === "escalated").length || 0}
                  </p>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
