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
import { Plus, Loader2, CheckCircle, AlertCircle, Building2 } from "lucide-react";
import { toast } from "sonner";

const certificationStatusColors: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-800",
  pending: "bg-yellow-100 text-yellow-800",
  expired: "bg-red-100 text-red-800",
  suspended: "bg-slate-100 text-slate-800",
};

export default function Mills() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    governorate: "",
    onhCertificationNumber: "",
    seasonalCapacityTonnes: "",
    contactEmail: "",
    contactPhone: "",
  });

  const { data: mills, isLoading, refetch } = trpc.mills.list.useQuery();

  const createMillMutation = trpc.mills.create.useMutation({
    onSuccess: () => {
      toast.success("Mill registered successfully");
      setFormData({
        name: "",
        location: "",
        governorate: "",
        onhCertificationNumber: "",
        seasonalCapacityTonnes: "",
        contactEmail: "",
        contactPhone: "",
      });
      setIsDialogOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to register mill: ${error.message}`);
    },
  });

  const handleCreateMill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.location || !formData.onhCertificationNumber) {
      toast.error("Please fill in all required fields");
      return;
    }

    createMillMutation.mutate({
      name: formData.name,
      location: formData.location,
      governorate: formData.governorate || undefined,
      onhCertificationNumber: formData.onhCertificationNumber,
      seasonalCapacityTonnes: formData.seasonalCapacityTonnes ? parseFloat(formData.seasonalCapacityTonnes) : undefined,
      contactEmail: formData.contactEmail || undefined,
      contactPhone: formData.contactPhone || undefined,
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
            <h1 className="text-3xl font-bold text-slate-900">Mills Registry</h1>
            <p className="text-slate-600 mt-1">Manage mill profiles, ONH certifications, and seasonal capacity</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                <Plus size={18} className="mr-2" />
                Register Mill
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Register New Mill</DialogTitle>
                <DialogDescription>
                  Add a new olive oil mill to the registry
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateMill} className="space-y-4 max-h-96 overflow-y-auto">
                <div>
                  <Label htmlFor="name">Mill Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Mill Al-Arz"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="location">Location *</Label>
                    <Input
                      id="location"
                      placeholder="City"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="governorate">Governorate</Label>
                    <Select value={formData.governorate} onValueChange={(value) => setFormData({ ...formData, governorate: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Sfax">Sfax</SelectItem>
                        <SelectItem value="Sousse">Sousse</SelectItem>
                        <SelectItem value="Kairouan">Kairouan</SelectItem>
                        <SelectItem value="Gafsa">Gafsa</SelectItem>
                        <SelectItem value="Sidi Bouzid">Sidi Bouzid</SelectItem>
                        <SelectItem value="Ariana">Ariana</SelectItem>
                        <SelectItem value="Ben Arous">Ben Arous</SelectItem>
                        <SelectItem value="Manouba">Manouba</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="onhCert">ONH Certification Number *</Label>
                  <Input
                    id="onhCert"
                    placeholder="e.g., ONH-2026-001"
                    value={formData.onhCertificationNumber}
                    onChange={(e) => setFormData({ ...formData, onhCertificationNumber: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="capacity">Seasonal Capacity (Tonnes)</Label>
                  <Input
                    id="capacity"
                    type="number"
                    step="0.01"
                    placeholder="500.00"
                    value={formData.seasonalCapacityTonnes}
                    onChange={(e) => setFormData({ ...formData, seasonalCapacityTonnes: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="email">Contact Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="contact@mill.tn"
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

                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={createMillMutation.isPending}>
                  {createMillMutation.isPending ? (
                    <>
                      <Loader2 size={18} className="mr-2 animate-spin" />
                      Registering...
                    </>
                  ) : (
                    "Register Mill"
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Mills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mills && mills.length > 0 ? (
            mills.map((mill: any) => (
              <Card key={mill.id} className="shadow-md hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2">
                        <Building2 size={20} className="text-emerald-600" />
                        {mill.name}
                      </CardTitle>
                      <CardDescription>{mill.location}</CardDescription>
                    </div>
                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${certificationStatusColors[mill.onhCertificationStatus] || "bg-slate-100"}`}>
                      {mill.onhCertificationStatus === "active" && <CheckCircle size={12} className="mr-1" />}
                      {mill.onhCertificationStatus === "expired" && <AlertCircle size={12} className="mr-1" />}
                      {mill.onhCertificationStatus.toUpperCase()}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-xs text-slate-600 font-medium">ONH Certification</p>
                    <p className="text-sm font-semibold text-slate-900">{mill.onhCertificationNumber}</p>
                  </div>

                  {mill.governorate && (
                    <div>
                      <p className="text-xs text-slate-600 font-medium">Governorate</p>
                      <p className="text-sm font-semibold text-slate-900">{mill.governorate}</p>
                    </div>
                  )}

                  {mill.seasonalCapacityTonnes && (
                    <div>
                      <p className="text-xs text-slate-600 font-medium">Seasonal Capacity</p>
                      <p className="text-sm font-semibold text-slate-900">{mill.seasonalCapacityTonnes} tonnes</p>
                    </div>
                  )}

                  {mill.contactEmail && (
                    <div>
                      <p className="text-xs text-slate-600 font-medium">Email</p>
                      <p className="text-sm text-slate-700">{mill.contactEmail}</p>
                    </div>
                  )}

                  {mill.contactPhone && (
                    <div>
                      <p className="text-xs text-slate-600 font-medium">Phone</p>
                      <p className="text-sm text-slate-700">{mill.contactPhone}</p>
                    </div>
                  )}

                  <Button variant="outline" size="sm" className="w-full mt-4">
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-slate-500">
              <Building2 size={40} className="mx-auto mb-2 opacity-50" />
              <p>No mills registered yet</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
