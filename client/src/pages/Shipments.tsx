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
import { Plus, Loader2, AlertCircle, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  draft: "bg-slate-100 text-slate-800",
  harvest_certified: "bg-blue-100 text-blue-800",
  in_production: "bg-purple-100 text-purple-800",
  testing: "bg-yellow-100 text-yellow-800",
  compliance_review: "bg-orange-100 text-orange-800",
  ready_for_shipment: "bg-green-100 text-green-800",
  in_transit: "bg-cyan-100 text-cyan-800",
  port_delivery: "bg-emerald-100 text-emerald-800",
  completed: "bg-emerald-200 text-emerald-900",
  failed: "bg-red-100 text-red-800",
};

const statusIcons: Record<string, any> = {
  draft: Clock,
  harvest_certified: CheckCircle,
  in_production: Clock,
  testing: Clock,
  compliance_review: AlertCircle,
  ready_for_shipment: CheckCircle,
  in_transit: Clock,
  port_delivery: CheckCircle,
  completed: CheckCircle,
  failed: AlertCircle,
};

export default function Shipments() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    shipmentNumber: "",
    millId: "",
    exporterId: "",
    volumeTonnes: "",
    harvestDate: "",
  });

  const { data: shipments, isLoading, refetch } = trpc.shipments.list.useQuery({
    limit: 100,
    offset: 0,
  });

  const { data: mills } = trpc.mills.list.useQuery();
  const { data: exporters } = trpc.exporters.list.useQuery();

  const createShipmentMutation = trpc.shipments.create.useMutation({
    onSuccess: () => {
      toast.success("Shipment created successfully");
      setFormData({
        shipmentNumber: "",
        millId: "",
        exporterId: "",
        volumeTonnes: "",
        harvestDate: "",
      });
      setIsDialogOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to create shipment: ${error.message}`);
    },
  });

  const handleCreateShipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.shipmentNumber || !formData.millId || !formData.exporterId || !formData.volumeTonnes) {
      toast.error("Please fill in all required fields");
      return;
    }

    createShipmentMutation.mutate({
      shipmentNumber: formData.shipmentNumber,
      millId: parseInt(formData.millId),
      exporterId: parseInt(formData.exporterId),
      volumeTonnes: parseFloat(formData.volumeTonnes),
      harvestDate: new Date(formData.harvestDate),
    });
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="animate-spin text-emerald-600" size={40} />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Shipments</h1>
            <p className="text-slate-600 mt-1">Manage olive oil export batches from mill to Port of Rades</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                <Plus size={18} className="mr-2" />
                New Shipment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create New Shipment</DialogTitle>
                <DialogDescription>
                  Start a new olive oil export batch. Fill in the details below.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateShipment} className="space-y-4">
                <div>
                  <Label htmlFor="shipmentNumber">Shipment Number</Label>
                  <Input
                    id="shipmentNumber"
                    placeholder="SHIP-2026-001"
                    value={formData.shipmentNumber}
                    onChange={(e) => setFormData({ ...formData, shipmentNumber: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="mill">Mill</Label>
                  <Select value={formData.millId} onValueChange={(value) => setFormData({ ...formData, millId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a mill" />
                    </SelectTrigger>
                    <SelectContent>
                      {mills?.map((mill: any) => (
                        <SelectItem key={mill.id} value={mill.id.toString()}>
                          {mill.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="exporter">Exporter</Label>
                  <Select value={formData.exporterId} onValueChange={(value) => setFormData({ ...formData, exporterId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select an exporter" />
                    </SelectTrigger>
                    <SelectContent>
                      {exporters?.map((exporter: any) => (
                        <SelectItem key={exporter.id} value={exporter.id.toString()}>
                          {exporter.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="volume">Volume (Tonnes)</Label>
                  <Input
                    id="volume"
                    type="number"
                    step="0.01"
                    placeholder="100.00"
                    value={formData.volumeTonnes}
                    onChange={(e) => setFormData({ ...formData, volumeTonnes: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="harvestDate">Harvest Date</Label>
                  <Input
                    id="harvestDate"
                    type="date"
                    value={formData.harvestDate}
                    onChange={(e) => setFormData({ ...formData, harvestDate: e.target.value })}
                  />
                </div>

                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={createShipmentMutation.isPending}>
                  {createShipmentMutation.isPending ? (
                    <>
                      <Loader2 size={18} className="mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Shipment"
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Shipments Table */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Active Shipments</CardTitle>
            <CardDescription>
              {shipments?.length || 0} shipments in system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Shipment #</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Volume (T)</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Destination</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Created</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {shipments && shipments.length > 0 ? (
                    shipments.map((shipment: any) => {
                      const StatusIcon = statusIcons[shipment.status] || Clock;
                      return (
                        <tr key={shipment.id} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="py-3 px-4 font-medium text-slate-900">{shipment.shipmentNumber}</td>
                          <td className="py-3 px-4 text-slate-700">{shipment.volumeTonnes}</td>
                          <td className="py-3 px-4">
                            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${statusColors[shipment.status] || "bg-slate-100"}`}>
                              <StatusIcon size={14} />
                              {shipment.status.replace(/_/g, " ").toUpperCase()}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-700">{shipment.destinationPort}</td>
                          <td className="py-3 px-4 text-slate-600 text-xs">
                            {new Date(shipment.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4">
                            <Button variant="ghost" size="sm">
                              View Details
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        No shipments yet. Create one to get started.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
