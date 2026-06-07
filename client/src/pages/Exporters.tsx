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
import { Plus, Loader2, CheckCircle, AlertCircle, Briefcase } from "lucide-react";
import { toast } from "sonner";

const licenseStatusColors: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-800",
  pending: "bg-yellow-100 text-yellow-800",
  expired: "bg-red-100 text-red-800",
  suspended: "bg-slate-100 text-slate-800",
};

export default function Exporters() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    registrationNumber: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
  });

  const { data: exporters, isLoading, refetch } = trpc.exporters.list.useQuery();

  const createExporterMutation = trpc.exporters.create.useMutation({
    onSuccess: () => {
      toast.success("Exporter registered successfully");
      setFormData({
        name: "",
        registrationNumber: "",
        contactEmail: "",
        contactPhone: "",
        address: "",
      });
      setIsDialogOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to register exporter: ${error.message}`);
    },
  });

  const handleCreateExporter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.registrationNumber) {
      toast.error("Please fill in all required fields");
      return;
    }

    createExporterMutation.mutate({
      name: formData.name,
      registrationNumber: formData.registrationNumber,
      contactEmail: formData.contactEmail || undefined,
      contactPhone: formData.contactPhone || undefined,
      address: formData.address || undefined,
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
            <h1 className="text-3xl font-bold text-slate-900">Exporters Registry</h1>
            <p className="text-slate-600 mt-1">Manage exporter licenses and company information</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                <Plus size={18} className="mr-2" />
                Register Exporter
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Register New Exporter</DialogTitle>
                <DialogDescription>
                  Add a new exporter company to the registry
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateExporter} className="space-y-4">
                <div>
                  <Label htmlFor="name">Company Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Tunisian Olive Exports Ltd"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="regNumber">Registration Number *</Label>
                  <Input
                    id="regNumber"
                    placeholder="e.g., REG-2026-001"
                    value={formData.registrationNumber}
                    onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <textarea
                    id="address"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Company address"
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="email">Contact Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="contact@exporter.tn"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Contact Phone</Label>
                  <Input
                    id="phone"
                    placeholder="+216 XX XXX XXX"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  />
                </div>

                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={createExporterMutation.isPending}>
                  {createExporterMutation.isPending ? (
                    <>
                      <Loader2 size={18} className="mr-2 animate-spin" />
                      Registering...
                    </>
                  ) : (
                    "Register Exporter"
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Exporters Table */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Registered Exporters</CardTitle>
            <CardDescription>
              {exporters?.length || 0} exporters in system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Company Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Registration #</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">License Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Phone</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {exporters && exporters.length > 0 ? (
                    exporters.map((exporter: any) => (
                      <tr key={exporter.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-4 font-medium text-slate-900">{exporter.name}</td>
                        <td className="py-3 px-4 text-slate-700">{exporter.registrationNumber}</td>
                        <td className="py-3 px-4">
                          <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${licenseStatusColors[exporter.licenseStatus] || "bg-slate-100"}`}>
                            {exporter.licenseStatus === "active" && <CheckCircle size={12} />}
                            {exporter.licenseStatus === "expired" && <AlertCircle size={12} />}
                            {exporter.licenseStatus.toUpperCase()}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-700 text-xs">{exporter.contactEmail || "—"}</td>
                        <td className="py-3 px-4 text-slate-700 text-xs">{exporter.contactPhone || "—"}</td>
                        <td className="py-3 px-4">
                          <Button variant="ghost" size="sm">
                            View
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        No exporters registered yet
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
