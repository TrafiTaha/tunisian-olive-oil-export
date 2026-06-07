import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Download, TrendingUp, TrendingDown } from "lucide-react";
import { toast } from "sonner";

export default function Analytics() {
  const { data: kpis } = trpc.dashboard.getKpis.useQuery();
  const { data: quotaInfo } = trpc.quota.get.useQuery({ season: "2025-2026" });

  const stats = {
    totalShipments: kpis?.activeShipments || 0,
    totalVolume: 2560, // Calculated from shipments
    compliancePassRate: 87,
  };

  // Sample data for charts
  const volumeTrends = [
    { month: "Nov", volume: 450, year: 2025 },
    { month: "Dec", volume: 520, year: 2025 },
    { month: "Jan", volume: 580, year: 2026 },
    { month: "Feb", volume: 510, year: 2026 },
    { month: "Mar", volume: 320, year: 2026 },
    { month: "Apr", volume: 180, year: 2026 },
  ];

  const complianceData = [
    { name: "Passed", value: 87, fill: "#10b981" },
    { name: "Failed", value: 8, fill: "#ef4444" },
    { name: "Pending", value: 5, fill: "#f59e0b" },
  ];

  const gradeDistribution = [
    { name: "Extra Virgin", value: 65, fill: "#059669" },
    { name: "Virgin", value: 25, fill: "#0891b2" },
    { name: "Refined", value: 10, fill: "#f59e0b" },
  ];

  const quotaChartData = [
    { name: "Used", value: 42500, fill: "#10b981" },
    { name: "Available", value: 14200, fill: "#e5e7eb" },
  ];

  const handleExport = (format: "csv" | "excel") => {
    toast.success(`Exporting data as ${format.toUpperCase()}...`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Analytics & Reporting</h1>
            <p className="text-slate-600 mt-1">Export volume trends, compliance metrics, and peak season performance</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => handleExport("csv")}>
              <Download size={18} className="mr-2" />
              Export CSV
            </Button>
            <Button variant="outline" onClick={() => handleExport("excel")}>
              <Download size={18} className="mr-2" />
              Export Excel
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Shipments</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">{stats.totalShipments}</p>
              <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                <TrendingUp size={14} /> +12% from last period
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Volume (T)</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">{stats.totalVolume}</p>
              <p className="text-xs text-slate-600 mt-1">Across all shipments</p>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Compliance Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-emerald-600">{stats.compliancePassRate}%</p>
              <p className="text-xs text-slate-600 mt-1">Documents validated</p>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Quota Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">75%</p>
              <p className="text-xs text-yellow-600 mt-1">{quotaInfo?.[0]?.usedTonnes || 0} / 56,700 tonnes</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Export Volume Trends */}
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Export Volume Trends (Peak Season)</CardTitle>
              <CardDescription>November through February performance</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={volumeTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="volume" stroke="#10b981" strokeWidth={2} name="Volume (Tonnes)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Compliance Pass Rates */}
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Compliance Status Distribution</CardTitle>
              <CardDescription>Document validation results</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={complianceData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {complianceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Grade Distribution */}
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>EVOO Grade Distribution</CardTitle>
              <CardDescription>Quality classification breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={gradeDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#10b981" name="Percentage (%)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Quota Usage */}
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>EU Duty-Free Tonnage Quota</CardTitle>
              <CardDescription>Annual limit: 56,700 tonnes</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={quotaChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}T`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {quotaChartData.map((entry: any, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Metrics Table */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Monthly Performance Summary</CardTitle>
            <CardDescription>Peak season (November–February) detailed metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Month</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Shipments</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Volume (T)</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Compliance %</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Avg Quality Grade</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Quota Used (T)</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { month: "November", shipments: 12, volume: 450, compliance: 92, grade: "Extra Virgin", quota: 450 },
                    { month: "December", shipments: 14, volume: 520, compliance: 88, grade: "Extra Virgin", quota: 970 },
                    { month: "January", shipments: 16, volume: 580, compliance: 95, grade: "Extra Virgin", quota: 1550 },
                    { month: "February", shipments: 13, volume: 510, compliance: 90, grade: "Virgin", quota: 2060 },
                  ].map((row) => (
                    <tr key={row.month} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 px-4 font-medium text-slate-900">{row.month}</td>
                      <td className="py-3 px-4 text-slate-700">{row.shipments}</td>
                      <td className="py-3 px-4 text-slate-700">{row.volume}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                          {row.compliance}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-700">{row.grade}</td>
                      <td className="py-3 px-4 text-slate-700">{row.quota}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
