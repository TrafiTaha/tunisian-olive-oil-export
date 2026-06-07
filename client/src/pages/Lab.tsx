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
import { Loader2, Plus, CheckCircle, AlertCircle, TrendingUp } from "lucide-react";
import { toast } from "sonner";

const gradeColors: Record<string, string> = {
  Extra_Virgin: "bg-emerald-100 text-emerald-800 border-emerald-300",
  Virgin: "bg-blue-100 text-blue-800 border-blue-300",
  Refined: "bg-yellow-100 text-yellow-800 border-yellow-300",
  Lampante: "bg-red-100 text-red-800 border-red-300",
  pending: "bg-slate-100 text-slate-800 border-slate-300",
};

const passStatusColors: Record<string, string> = {
  pass: "text-emerald-600",
  fail: "text-red-600",
  pending: "text-yellow-600",
  retest_required: "text-orange-600",
};

// IOC/EU EVOO Thresholds
const EVOO_THRESHOLDS = {
  freeAcidity: { max: 0.8, unit: "% oleic acid" },
  peroxideValue: { max: 20, unit: "mEq O2/kg" },
  uvAbsorptionK232: { max: 2.5, unit: "" },
  uvAbsorptionK270: { max: 0.22, unit: "" },
};

export default function Lab() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<string>("");
  const [formData, setFormData] = useState({
    freeAcidity: "",
    peroxideValue: "",
    uvAbsorptionK232: "",
    uvAbsorptionK270: "",
    sensorySummary: "",
  });

  const { data: shipments } = trpc.shipments.list.useQuery({
    limit: 100,
    offset: 0,
  });

  const { data: labResults, refetch: refetchResults } = trpc.lab.getResults.useQuery(
    { shipmentId: selectedShipment ? parseInt(selectedShipment) : 0 },
    { enabled: !!selectedShipment }
  );

  const submitResultsMutation = trpc.lab.submitResults.useMutation({
    onSuccess: () => {
      toast.success("Lab results submitted successfully");
      setFormData({
        freeAcidity: "",
        peroxideValue: "",
        uvAbsorptionK232: "",
        uvAbsorptionK270: "",
        sensorySummary: "",
      });
      setIsDialogOpen(false);
      refetchResults();
    },
    onError: (error) => {
      toast.error(`Failed to submit results: ${error.message}`);
    },
  });

  const handleSubmitResults = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShipment) {
      toast.error("Please select a shipment");
      return;
    }

    submitResultsMutation.mutate({
      shipmentId: parseInt(selectedShipment),
      freeAcidity: formData.freeAcidity ? parseFloat(formData.freeAcidity) : undefined,
      peroxideValue: formData.peroxideValue ? parseFloat(formData.peroxideValue) : undefined,
      uvAbsorptionK232: formData.uvAbsorptionK232 ? parseFloat(formData.uvAbsorptionK232) : undefined,
      uvAbsorptionK270: formData.uvAbsorptionK270 ? parseFloat(formData.uvAbsorptionK270) : undefined,
      sensorySummary: formData.sensorySummary || undefined,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Lab Results Analyst Agent</h1>
          <p className="text-slate-600 mt-1">Analyze chemical parameters against IOC/EU EVOO thresholds</p>
        </div>

        {/* Shipment Selection */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Select Shipment</CardTitle>
            <CardDescription>Choose a shipment to submit and review lab analysis results</CardDescription>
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
            {/* Submit Results Button */}
            <div className="flex justify-end">
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-emerald-600 hover:bg-emerald-700">
                    <Plus size={18} className="mr-2" />
                    Submit Lab Results
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Submit Lab Analysis Results</DialogTitle>
                    <DialogDescription>
                      Enter chemical parameters for EVOO quality assessment
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmitResults} className="space-y-4 max-h-96 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="freeAcidity">
                          Free Acidity
                          <span className="text-xs text-slate-500 ml-1">({EVOO_THRESHOLDS.freeAcidity.unit})</span>
                        </Label>
                        <Input
                          id="freeAcidity"
                          type="number"
                          step="0.01"
                          placeholder="0.5"
                          value={formData.freeAcidity}
                          onChange={(e) => setFormData({ ...formData, freeAcidity: e.target.value })}
                        />
                        <p className="text-xs text-slate-500 mt-1">Max: {EVOO_THRESHOLDS.freeAcidity.max}</p>
                      </div>

                      <div>
                        <Label htmlFor="peroxideValue">
                          Peroxide Value
                          <span className="text-xs text-slate-500 ml-1">({EVOO_THRESHOLDS.peroxideValue.unit})</span>
                        </Label>
                        <Input
                          id="peroxideValue"
                          type="number"
                          step="0.1"
                          placeholder="15"
                          value={formData.peroxideValue}
                          onChange={(e) => setFormData({ ...formData, peroxideValue: e.target.value })}
                        />
                        <p className="text-xs text-slate-500 mt-1">Max: {EVOO_THRESHOLDS.peroxideValue.max}</p>
                      </div>

                      <div>
                        <Label htmlFor="uvK232">UV Absorption K232</Label>
                        <Input
                          id="uvK232"
                          type="number"
                          step="0.01"
                          placeholder="1.5"
                          value={formData.uvAbsorptionK232}
                          onChange={(e) => setFormData({ ...formData, uvAbsorptionK232: e.target.value })}
                        />
                        <p className="text-xs text-slate-500 mt-1">Max: {EVOO_THRESHOLDS.uvAbsorptionK232.max}</p>
                      </div>

                      <div>
                        <Label htmlFor="uvK270">UV Absorption K270</Label>
                        <Input
                          id="uvK270"
                          type="number"
                          step="0.01"
                          placeholder="0.12"
                          value={formData.uvAbsorptionK270}
                          onChange={(e) => setFormData({ ...formData, uvAbsorptionK270: e.target.value })}
                        />
                        <p className="text-xs text-slate-500 mt-1">Max: {EVOO_THRESHOLDS.uvAbsorptionK270.max}</p>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="sensory">Sensory Summary</Label>
                      <textarea
                        id="sensory"
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Notes on sensory evaluation..."
                        rows={3}
                        value={formData.sensorySummary}
                        onChange={(e) => setFormData({ ...formData, sensorySummary: e.target.value })}
                      />
                    </div>

                    <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={submitResultsMutation.isPending}>
                      {submitResultsMutation.isPending ? (
                        <>
                          <Loader2 size={18} className="mr-2 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        "Submit Results"
                      )}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Lab Results History */}
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp size={20} className="text-emerald-600" />
                  Lab Analysis Results
                </CardTitle>
                <CardDescription>
                  Chemical parameters and quality grade classification
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {labResults && labResults.length > 0 ? (
                    labResults.map((result: any) => (
                      <div key={result.id} className="border border-slate-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${gradeColors[result.gradeClassification] || gradeColors.pending}`}>
                                {result.gradeClassification.replace(/_/g, " ")}
                              </span>
                              <span className={`text-sm font-semibold ${passStatusColors[result.passStatus]}`}>
                                {result.passStatus === "pass" && <CheckCircle size={16} className="inline mr-1" />}
                                {result.passStatus === "fail" && <AlertCircle size={16} className="inline mr-1" />}
                                {result.passStatus.toUpperCase()}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500">
                              Tested: {new Date(result.testDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          {result.freeAcidity !== null && (
                            <div>
                              <p className="text-xs text-slate-600 font-medium">Free Acidity</p>
                              <p className="text-lg font-bold text-slate-900">{result.freeAcidity}%</p>
                              <p className={`text-xs ${result.freeAcidity <= EVOO_THRESHOLDS.freeAcidity.max ? "text-emerald-600" : "text-red-600"}`}>
                                Max: {EVOO_THRESHOLDS.freeAcidity.max}%
                              </p>
                            </div>
                          )}
                          {result.peroxideValue !== null && (
                            <div>
                              <p className="text-xs text-slate-600 font-medium">Peroxide Value</p>
                              <p className="text-lg font-bold text-slate-900">{result.peroxideValue}</p>
                              <p className={`text-xs ${result.peroxideValue <= EVOO_THRESHOLDS.peroxideValue.max ? "text-emerald-600" : "text-red-600"}`}>
                                Max: {EVOO_THRESHOLDS.peroxideValue.max}
                              </p>
                            </div>
                          )}
                          {result.uvAbsorptionK232 !== null && (
                            <div>
                              <p className="text-xs text-slate-600 font-medium">UV K232</p>
                              <p className="text-lg font-bold text-slate-900">{result.uvAbsorptionK232}</p>
                              <p className={`text-xs ${result.uvAbsorptionK232 <= EVOO_THRESHOLDS.uvAbsorptionK232.max ? "text-emerald-600" : "text-red-600"}`}>
                                Max: {EVOO_THRESHOLDS.uvAbsorptionK232.max}
                              </p>
                            </div>
                          )}
                          {result.uvAbsorptionK270 !== null && (
                            <div>
                              <p className="text-xs text-slate-600 font-medium">UV K270</p>
                              <p className="text-lg font-bold text-slate-900">{result.uvAbsorptionK270}</p>
                              <p className={`text-xs ${result.uvAbsorptionK270 <= EVOO_THRESHOLDS.uvAbsorptionK270.max ? "text-emerald-600" : "text-red-600"}`}>
                                Max: {EVOO_THRESHOLDS.uvAbsorptionK270.max}
                              </p>
                            </div>
                          )}
                        </div>

                        {result.sensorySummary && (
                          <div className="bg-slate-50 p-3 rounded text-sm text-slate-700">
                            <p className="font-medium mb-1">Sensory Notes:</p>
                            <p>{result.sensorySummary}</p>
                          </div>
                        )}

                        {result.failureReason && (
                          <div className="bg-red-50 p-3 rounded text-sm text-red-700 border border-red-200">
                            <p className="font-medium mb-1">Failure Reason:</p>
                            <p>{result.failureReason}</p>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-500">
                      <TrendingUp size={40} className="mx-auto mb-2 opacity-50" />
                      <p>No lab results yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
