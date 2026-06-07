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
import { Loader2, Upload, CheckCircle, AlertCircle, FileText } from "lucide-react";
import { toast } from "sonner";

const documentTypes = [
  { value: "EUR.1", label: "EUR.1 (Certificate of Origin)" },
  { value: "ONH_authorization", label: "ONH Authorization" },
  { value: "Cahier_des_Charges", label: "Cahier des Charges" },
  { value: "Phytosanitary_Certificate", label: "Phytosanitary Certificate" },
  { value: "Health_Certificate", label: "Health Certificate" },
];

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  submitted: "bg-blue-100 text-blue-800",
  validated: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
  expired: "bg-slate-100 text-slate-800",
};

export default function Compliance() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<string>("");
  const [formData, setFormData] = useState({
    documentType: "",
    documentNumber: "",
    expiryDate: "",
    storageUrl: "",
    storageKey: "",
  });

  const { data: shipments } = trpc.shipments.list.useQuery({
    limit: 100,
    offset: 0,
  });

  const { data: complianceDocs, refetch: refetchDocs } = trpc.compliance.getDocuments.useQuery(
    { shipmentId: selectedShipment ? parseInt(selectedShipment) : 0 },
    { enabled: !!selectedShipment }
  );

  const uploadDocumentMutation = trpc.compliance.uploadDocument.useMutation({
    onSuccess: () => {
      toast.success("Document uploaded successfully");
      setFormData({
        documentType: "",
        documentNumber: "",
        expiryDate: "",
        storageUrl: "",
        storageKey: "",
      });
      setIsDialogOpen(false);
      refetchDocs();
    },
    onError: (error) => {
      toast.error(`Failed to upload document: ${error.message}`);
    },
  });

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShipment || !formData.documentType || !formData.storageUrl) {
      toast.error("Please fill in all required fields");
      return;
    }

    uploadDocumentMutation.mutate({
      shipmentId: parseInt(selectedShipment),
      documentType: formData.documentType as any,
      documentNumber: formData.documentNumber || undefined,
      storageUrl: formData.storageUrl,
      storageKey: formData.storageKey,
      expiryDate: formData.expiryDate ? new Date(formData.expiryDate) : undefined,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Compliance Auditor Agent</h1>
          <p className="text-slate-600 mt-1">Validate export documents: EUR.1, ONH authorization, Cahier des Charges, Phytosanitary & Health Certificates</p>
        </div>

        {/* Shipment Selection */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Select Shipment</CardTitle>
            <CardDescription>Choose a shipment to view and manage compliance documents</CardDescription>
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
            {/* Upload Document Button */}
            <div className="flex justify-end">
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-emerald-600 hover:bg-emerald-700">
                    <Upload size={18} className="mr-2" />
                    Upload Document
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Upload Compliance Document</DialogTitle>
                    <DialogDescription>
                      Upload a required export document for this shipment.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleUploadDocument} className="space-y-4">
                    <div>
                      <Label htmlFor="docType">Document Type *</Label>
                      <Select value={formData.documentType} onValueChange={(value) => setFormData({ ...formData, documentType: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select document type" />
                        </SelectTrigger>
                        <SelectContent>
                          {documentTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="docNumber">Document Number</Label>
                      <Input
                        id="docNumber"
                        placeholder="e.g., EUR-2026-001"
                        value={formData.documentNumber}
                        onChange={(e) => setFormData({ ...formData, documentNumber: e.target.value })}
                      />
                    </div>

                    <div>
                      <Label htmlFor="storageUrl">Document URL *</Label>
                      <Input
                        id="storageUrl"
                        placeholder="https://storage.example.com/doc.pdf"
                        value={formData.storageUrl}
                        onChange={(e) => setFormData({ ...formData, storageUrl: e.target.value })}
                      />
                    </div>

                    <div>
                      <Label htmlFor="storageKey">Storage Key</Label>
                      <Input
                        id="storageKey"
                        placeholder="doc-key-identifier"
                        value={formData.storageKey}
                        onChange={(e) => setFormData({ ...formData, storageKey: e.target.value })}
                      />
                    </div>

                    <div>
                      <Label htmlFor="expiryDate">Expiry Date</Label>
                      <Input
                        id="expiryDate"
                        type="date"
                        value={formData.expiryDate}
                        onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                      />
                    </div>

                    <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={uploadDocumentMutation.isPending}>
                      {uploadDocumentMutation.isPending ? (
                        <>
                          <Loader2 size={18} className="mr-2 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        "Upload Document"
                      )}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Compliance Documents */}
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText size={20} className="text-emerald-600" />
                  Compliance Documents
                </CardTitle>
                <CardDescription>
                  Required documents for export authorization and EU compliance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {complianceDocs && complianceDocs.length > 0 ? (
                    complianceDocs.map((doc: any) => (
                      <div key={doc.id} className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-slate-900">
                                {documentTypes.find((t) => t.value === doc.documentType)?.label || doc.documentType}
                              </h3>
                              <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${statusColors[doc.status] || "bg-slate-100"}`}>
                                {doc.status === "validated" && <CheckCircle size={12} className="mr-1" />}
                                {doc.status === "rejected" && <AlertCircle size={12} className="mr-1" />}
                                {doc.status.toUpperCase()}
                              </span>
                            </div>
                            {doc.documentNumber && (
                              <p className="text-sm text-slate-600">Document #: {doc.documentNumber}</p>
                            )}
                            {doc.expiryDate && (
                              <p className="text-sm text-slate-600">
                                Expires: {new Date(doc.expiryDate).toLocaleDateString()}
                              </p>
                            )}
                            {doc.validationNotes && (
                              <p className="text-sm text-slate-700 mt-2 italic">Notes: {doc.validationNotes}</p>
                            )}
                          </div>
                          <div className="flex gap-2 ml-4">
                            {doc.storageUrl && (
                              <Button variant="outline" size="sm" onClick={() => window.open(doc.storageUrl, "_blank")}>
                                View PDF
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-500">
                      <FileText size={40} className="mx-auto mb-2 opacity-50" />
                      <p>No documents uploaded yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Compliance Checklist */}
            <Card className="shadow-md bg-emerald-50 border-emerald-200">
              <CardHeader>
                <CardTitle className="text-emerald-900">Compliance Checklist</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {documentTypes.map((type) => {
                    const hasDoc = complianceDocs?.some((d: any) => d.documentType === type.value);
                    const isValidated = complianceDocs?.some((d: any) => d.documentType === type.value && d.status === "validated");
                    return (
                      <div key={type.value} className="flex items-center gap-3 p-2">
                        {isValidated ? (
                          <CheckCircle size={20} className="text-emerald-600" />
                        ) : hasDoc ? (
                          <AlertCircle size={20} className="text-yellow-600" />
                        ) : (
                          <div className="w-5 h-5 border-2 border-slate-300 rounded-full" />
                        )}
                        <span className="text-sm font-medium text-slate-700">{type.label}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
