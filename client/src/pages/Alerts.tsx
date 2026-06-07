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
import { Plus, Loader2, AlertCircle, CheckCircle, Bell, Trash2 } from "lucide-react";
import { toast } from "sonner";

const alertTypeLabels: Record<string, string> = {
  compliance_violation: "Compliance Violation",
  lab_test_failed: "Lab Test Failed",
  sensor_offline: "Sensor Offline",
  quota_threshold: "Quota Threshold",
  shipment_delay: "Shipment Delay",
  document_missing: "Document Missing",
  other: "Other",
};

const severityColors: Record<string, string> = {
  info: "bg-blue-100 text-blue-800 border-blue-300",
  warning: "bg-yellow-100 text-yellow-800 border-yellow-300",
  critical: "bg-red-100 text-red-800 border-red-300",
};

const severityIcons: Record<string, any> = {
  info: Bell,
  warning: AlertCircle,
  critical: AlertCircle,
};

export default function Alerts() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    shipmentId: "",
    alertType: "",
    severity: "",
    title: "",
    description: "",
  });

  const { data: alerts, refetch: refetchAlerts } = trpc.alerts.getActive.useQuery();
  const { data: shipments } = trpc.shipments.list.useQuery({
    limit: 100,
    offset: 0,
  });

  const createAlertMutation = trpc.alerts.create.useMutation({
    onSuccess: () => {
      toast.success("Alert created successfully");
      setFormData({
        shipmentId: "",
        alertType: "",
        severity: "",
        title: "",
        description: "",
      });
      setIsDialogOpen(false);
      refetchAlerts();
    },
    onError: (error) => {
      toast.error(`Failed to create alert: ${error.message}`);
    },
  });

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.alertType || !formData.severity || !formData.title) {
      toast.error("Please fill in all required fields");
      return;
    }

    createAlertMutation.mutate({
      shipmentId: formData.shipmentId ? parseInt(formData.shipmentId) : undefined,
      alertType: formData.alertType as any,
      severity: formData.severity as any,
      title: formData.title,
      description: formData.description || undefined,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Alerts & Notifications</h1>
            <p className="text-slate-600 mt-1">Manage compliance violations, lab failures, sensor alerts, and quota warnings</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                <Plus size={18} className="mr-2" />
                Create Alert
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Create New Alert</DialogTitle>
                <DialogDescription>
                  Manually create an alert for compliance, lab, logistics, or quota issues
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateAlert} className="space-y-4 max-h-96 overflow-y-auto">
                <div>
                  <Label htmlFor="alertType">Alert Type *</Label>
                  <Select value={formData.alertType} onValueChange={(value) => setFormData({ ...formData, alertType: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select alert type" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(alertTypeLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="severity">Severity *</Label>
                  <Select value={formData.severity} onValueChange={(value) => setFormData({ ...formData, severity: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select severity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="info">Info</SelectItem>
                      <SelectItem value="warning">Warning</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="shipment">Related Shipment (Optional)</Label>
                  <Select value={formData.shipmentId} onValueChange={(value) => setFormData({ ...formData, shipmentId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a shipment" />
                    </SelectTrigger>
                    <SelectContent>
                      {shipments?.map((shipment: any) => (
                        <SelectItem key={shipment.id} value={shipment.id.toString()}>
                          {shipment.shipmentNumber}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="title">Alert Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Compliance document EUR.1 missing"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <textarea
                    id="description"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Detailed description of the alert..."
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={createAlertMutation.isPending}>
                  {createAlertMutation.isPending ? (
                    <>
                      <Loader2 size={18} className="mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Alert"
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Active Alerts */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell size={20} className="text-emerald-600" />
              Active Alerts
            </CardTitle>
            <CardDescription>
              {alerts?.length || 0} active alerts requiring attention
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts && alerts.length > 0 ? (
                alerts.map((alert: any) => {
                  const SeverityIcon = severityIcons[alert.severity] || AlertCircle;
                  return (
                    <div
                      key={alert.id}
                      className={`border rounded-lg p-4 ${severityColors[alert.severity] || "bg-slate-100 border-slate-300"}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <SeverityIcon size={20} className="mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold">{alert.title}</h3>
                              <span className="text-xs font-medium px-2 py-0.5 rounded bg-white bg-opacity-50">
                                {alertTypeLabels[alert.alertType] || alert.alertType}
                              </span>
                            </div>
                            {alert.description && (
                              <p className="text-sm mb-2 opacity-90">{alert.description}</p>
                            )}
                            <p className="text-xs opacity-75">
                              Created: {new Date(alert.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <Button variant="ghost" size="sm" className="hover:bg-white hover:bg-opacity-30">
                            <CheckCircle size={18} />
                          </Button>
                          <Button variant="ghost" size="sm" className="hover:bg-white hover:bg-opacity-30">
                            <Trash2 size={18} />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 text-slate-500">
                  <Bell size={40} className="mx-auto mb-2 opacity-50" />
                  <p>No active alerts</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Alert Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Critical Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-red-600">
                {alerts?.filter((a: any) => a.severity === "critical").length || 0}
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Warnings</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-yellow-600">
                {alerts?.filter((a: any) => a.severity === "warning").length || 0}
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Info Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-600">
                {alerts?.filter((a: any) => a.severity === "info").length || 0}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
