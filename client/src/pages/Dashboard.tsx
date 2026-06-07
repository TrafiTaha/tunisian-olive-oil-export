import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, AlertCircle, CheckCircle, Clock, TrendingUp } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

export default function Dashboard() {
  const { data: kpis, isLoading, error } = trpc.dashboard.getKpis.useQuery();

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="animate-spin text-emerald-600" size={40} />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <AlertCircle className="mx-auto mb-4 text-red-600" size={40} />
          <p className="text-red-600">Failed to load dashboard data</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">Tunisian Olive Oil Export System</h1>
          <p className="text-emerald-100">
            Streamlined compliance, logistics, and quality management for EU exports
          </p>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Active Shipments */}
          <Card className="border-l-4 border-l-emerald-600 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Active Shipments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{kpis?.activeShipments || 0}</div>
              <p className="text-xs text-slate-500 mt-2">In transit or processing</p>
            </CardContent>
          </Card>

          {/* Compliance Status */}
          <Card className="border-l-4 border-l-blue-600 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Compliance Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-600">Passed</span>
                  <span className="text-lg font-bold text-green-600">{kpis?.complianceStatus?.passed || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-600">Pending</span>
                  <span className="text-lg font-bold text-yellow-600">{kpis?.complianceStatus?.pending || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-600">Failed</span>
                  <span className="text-lg font-bold text-red-600">{kpis?.complianceStatus?.failed || 0}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pending Lab Results */}
          <Card className="border-l-4 border-l-purple-600 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Lab Results Pending</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{kpis?.pendingLabResults || 0}</div>
              <p className="text-xs text-slate-500 mt-2">Awaiting analysis</p>
            </CardContent>
          </Card>

          {/* Active Alerts */}
          <Card className="border-l-4 border-l-red-600 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Active Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{kpis?.activeAlerts || 0}</div>
              <p className="text-xs text-slate-500 mt-2">Require attention</p>
            </CardContent>
          </Card>
        </div>

        {/* Quota Usage Section */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="text-emerald-600" size={20} />
              EU Duty-Free Quota Usage
            </CardTitle>
            <CardDescription>
              Annual limit: 56,700 tonnes | Peak season: November–February
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-slate-700">Used Tonnage</span>
                  <span className="text-lg font-bold text-slate-900">
                    {kpis?.quotaUsage?.used.toLocaleString() || 0} / 56,700 tonnes
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      (kpis?.quotaUsage?.percentage || 0) > 80
                        ? "bg-red-600"
                        : (kpis?.quotaUsage?.percentage || 0) > 50
                        ? "bg-yellow-600"
                        : "bg-emerald-600"
                    }`}
                    style={{ width: `${Math.min(kpis?.quotaUsage?.percentage || 0, 100)}%` }}
                  />
                </div>
                <p className="text-sm text-slate-600">
                  {(kpis?.quotaUsage?.percentage || 0).toFixed(1)}% utilization
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle className="text-emerald-600" size={20} />
                Create Shipment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">Start a new olive oil export batch</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="text-blue-600" size={20} />
                Submit Lab Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">Input chemical parameters and analysis</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="text-purple-600" size={20} />
                View Escalations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">Review Manager Agent escalation queue</p>
            </CardContent>
          </Card>
        </div>

        {/* System Status */}
        <Card className="shadow-sm bg-slate-50">
          <CardHeader>
            <CardTitle className="text-base">System Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-slate-600">Compliance Auditor Agent</p>
                <p className="font-semibold text-emerald-600">Operational</p>
              </div>
              <div>
                <p className="text-slate-600">Lab Results Analyst Agent</p>
                <p className="font-semibold text-emerald-600">Operational</p>
              </div>
              <div>
                <p className="text-slate-600">Logistics Coordinator Agent</p>
                <p className="font-semibold text-emerald-600">Operational</p>
              </div>
              <div>
                <p className="text-slate-600">Manager Agent</p>
                <p className="font-semibold text-emerald-600">Operational</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
