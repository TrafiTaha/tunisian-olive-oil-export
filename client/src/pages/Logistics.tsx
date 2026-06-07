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
import { Loader2, Plus, MapPin, Ship, AlertCircle, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";

const logisticsStatusColors: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-800",
  in_transit: "bg-cyan-100 text-cyan-800",
  at_port: "bg-yellow-100 text-yellow-800",
  delivered: "bg-emerald-100 text-emerald-800",
  delayed: "bg-red-100 text-red-800",
  alert: "bg-orange-100 text-orange-800",
};

const logisticsStatusIcons: Record<string, any> = {
  scheduled: Clock,
  in_transit: Ship,
  at_port: MapPin,
  delivered: CheckCircle,
  delayed: AlertCircle,
  alert: AlertCircle,
};

export default function Logistics() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<string>("");
  const [formData, setFormData] = useState({
    transportRoute: "",
    carrierName: "",
    vesselName: "",
    containerNumber: "",
    departureDate: "",
    estimatedArrivalDate: "",
  });

  const { data: shipments } = trpc.shipments.list.useQuery({
    limit: 100,
    offset: 0,
  });

  const { data: logistics, refetch: refetchLogistics } = trpc.logistics.getTracking.useQuery(
    { shipmentId: selectedShipment ? parseInt(selectedShipment) : 0 },
    { enabled: !!selectedShipment }
  );

  const createTrackingMutation = trpc.logistics.createTracking.useMutation({
    onSuccess: () => {
      toast.success("Logistics tracking created successfully");
      setFormData({
        transportRoute: "",
        carrierName: "",
        vesselName: "",
        containerNumber: "",
        departureDate: "",
        estimatedArrivalDate: "",
      });
      setIsDialogOpen(false);
      refetchLogistics();
    },
    onError: (error) => {
      toast.error(`Failed to create tracking: ${error.message}`);
    },
  });

  const handleCreateTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShipment) {
      toast.error("Please select a shipment");
      return;
    }

    createTrackingMutation.mutate({
      shipmentId: parseInt(selectedShipment),
      transportRoute: formData.transportRoute || undefined,
      carrierName: formData.carrierName || undefined,
      vesselName: formData.vesselName || undefined,
      containerNumber: formData.containerNumber || undefined,
      departureDate: formData.departureDate ? new Date(formData.departureDate) : undefined,
      estimatedArrivalDate: formData.estimatedArrivalDate ? new Date(formData.estimatedArrivalDate) : undefined,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Logistics Coordinator Agent</h1>
          <p className="text-slate-600 mt-1">Manage transport routes, vessel scheduling, and real-time shipment tracking to Port of Rades</p>
        </div>

        {/* Shipment Selection */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Select Shipment</CardTitle>
            <CardDescription>Choose a shipment to track and manage logistics</CardDescription>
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
            {/* Create Tracking Button */}
            <div className="flex justify-end">
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-emerald-600 hover:bg-emerald-700">
                    <Plus size={18} className="mr-2" />
                    Create Tracking
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Create Logistics Tracking</DialogTitle>
                    <DialogDescription>
                      Set up transport route and vessel information for this shipment
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateTracking} className="space-y-4 max-h-96 overflow-y-auto">
                    <div>
                      <Label htmlFor="route">Transport Route</Label>
                      <Input
                        id="route"
                        placeholder="e.g., Sfax → Port of Rades"
                        value={formData.transportRoute}
                        onChange={(e) => setFormData({ ...formData, transportRoute: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="carrier">Carrier Name</Label>
                        <Input
                          id="carrier"
                          placeholder="Shipping company"
                          value={formData.carrierName}
                          onChange={(e) => setFormData({ ...formData, carrierName: e.target.value })}
                        />
                      </div>

                      <div>
                        <Label htmlFor="vessel">Vessel Name</Label>
                        <Input
                          id="vessel"
                          placeholder="Ship name"
                          value={formData.vesselName}
                          onChange={(e) => setFormData({ ...formData, vesselName: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="container">Container Number</Label>
                      <Input
                        id="container"
                        placeholder="e.g., CONT-2026-001"
                        value={formData.containerNumber}
                        onChange={(e) => setFormData({ ...formData, containerNumber: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="departure">Departure Date</Label>
                        <Input
                          id="departure"
                          type="date"
                          value={formData.departureDate}
                          onChange={(e) => setFormData({ ...formData, departureDate: e.target.value })}
                        />
                      </div>

                      <div>
                        <Label htmlFor="arrival">Est. Arrival Date</Label>
                        <Input
                          id="arrival"
                          type="date"
                          value={formData.estimatedArrivalDate}
                          onChange={(e) => setFormData({ ...formData, estimatedArrivalDate: e.target.value })}
                        />
                      </div>
                    </div>

                    <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={createTrackingMutation.isPending}>
                      {createTrackingMutation.isPending ? (
                        <>
                          <Loader2 size={18} className="mr-2 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        "Create Tracking"
                      )}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Logistics Tracking */}
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ship size={20} className="text-emerald-600" />
                  Real-Time Shipment Tracking
                </CardTitle>
                <CardDescription>
                  Transport route, vessel information, and delivery status to Port of Rades
                </CardDescription>
              </CardHeader>
              <CardContent>
                {logistics && logistics.length > 0 ? (
                  logistics.map((log: any) => {
                    const StatusIcon = logisticsStatusIcons[log.status] || Clock;
                    return (
                      <div key={log.id} className="space-y-6">
                        {/* Status Badge */}
                        <div className="flex items-center gap-3">
                          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold ${logisticsStatusColors[log.status] || "bg-slate-100"}`}>
                            <StatusIcon size={18} />
                            {log.status.replace(/_/g, " ").toUpperCase()}
                          </div>
                        </div>

                        {/* Route Information */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <h3 className="text-sm font-semibold text-slate-700 mb-2">Transport Route</h3>
                            <p className="text-lg font-bold text-slate-900">{log.transportRoute || "Not specified"}</p>
                          </div>

                          <div>
                            <h3 className="text-sm font-semibold text-slate-700 mb-2">Current Location</h3>
                            <div className="flex items-center gap-2">
                              <MapPin size={18} className="text-emerald-600" />
                              <p className="text-lg font-bold text-slate-900">{log.currentLocation || "In transit"}</p>
                            </div>
                          </div>
                        </div>

                        {/* Vessel & Container Info */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-lg">
                          {log.carrierName && (
                            <div>
                              <p className="text-xs text-slate-600 font-medium">Carrier</p>
                              <p className="text-sm font-semibold text-slate-900">{log.carrierName}</p>
                            </div>
                          )}
                          {log.vesselName && (
                            <div>
                              <p className="text-xs text-slate-600 font-medium">Vessel</p>
                              <p className="text-sm font-semibold text-slate-900">{log.vesselName}</p>
                            </div>
                          )}
                          {log.containerNumber && (
                            <div>
                              <p className="text-xs text-slate-600 font-medium">Container</p>
                              <p className="text-sm font-semibold text-slate-900">{log.containerNumber}</p>
                            </div>
                          )}
                        </div>

                        {/* Timeline */}
                        <div className="space-y-3">
                          {log.departureDate && (
                            <div className="flex items-start gap-3">
                              <div className="w-2 h-2 rounded-full bg-emerald-600 mt-2" />
                              <div>
                                <p className="text-xs text-slate-600 font-medium">Departure</p>
                                <p className="text-sm font-semibold text-slate-900">
                                  {new Date(log.departureDate).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          )}
                          {log.estimatedArrivalDate && (
                            <div className="flex items-start gap-3">
                              <div className="w-2 h-2 rounded-full bg-blue-600 mt-2" />
                              <div>
                                <p className="text-xs text-slate-600 font-medium">Est. Arrival at Port of Rades</p>
                                <p className="text-sm font-semibold text-slate-900">
                                  {new Date(log.estimatedArrivalDate).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          )}
                          {log.actualArrivalDate && (
                            <div className="flex items-start gap-3">
                              <div className="w-2 h-2 rounded-full bg-emerald-600 mt-2" />
                              <div>
                                <p className="text-xs text-slate-600 font-medium">Actual Arrival</p>
                                <p className="text-sm font-semibold text-slate-900">
                                  {new Date(log.actualArrivalDate).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <Ship size={40} className="mx-auto mb-2 opacity-50" />
                    <p>No tracking information yet</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* IoT Sensors */}
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle size={20} className="text-emerald-600" />
                  IoT Sensor Monitoring
                </CardTitle>
                <CardDescription>
                  Real-time temperature, humidity, and tank level monitoring
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-slate-500">
                  <p>IoT sensor data integration coming soon</p>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
