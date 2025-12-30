import { useState, useRef } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { 
  BarChart3, 
  Download, 
  TrendingUp, 
  Users, 
  DollarSign, 
  Sprout, 
  GraduationCap, 
  Heart, 
  Briefcase,
  FileText,
  Calendar
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function Analytics() {
  const [period, setPeriod] = useState("month");
  const [activeTab, setActiveTab] = useState("overview");
  const reportRef = useRef<HTMLDivElement>(null);

  const { data: stats } = trpc.dashboard.stats.useQuery();

  // Mock data for charts (in production, this would come from API)
  const revenueData = [
    { month: 'Jan', recettes: 45000000, objectif: 50000000 },
    { month: 'Fév', recettes: 52000000, objectif: 50000000 },
    { month: 'Mar', recettes: 48000000, objectif: 55000000 },
    { month: 'Avr', recettes: 61000000, objectif: 55000000 },
    { month: 'Mai', recettes: 55000000, objectif: 60000000 },
    { month: 'Jun', recettes: 67000000, objectif: 60000000 },
  ];

  const taxDistribution = [
    { name: 'Marchés', value: 35, color: '#0088FE' },
    { name: 'Transport', value: 25, color: '#00C49F' },
    { name: 'Taxes Locales', value: 20, color: '#FFBB28' },
    { name: 'Patentes', value: 15, color: '#FF8042' },
    { name: 'Autres', value: 5, color: '#8884d8' },
  ];

  const agricultureData = [
    { crop: 'Manioc', production: 12500, farmers: 450 },
    { crop: 'Maïs', production: 8200, farmers: 320 },
    { crop: 'Riz', production: 5600, farmers: 180 },
    { crop: 'Autres', production: 3200, farmers: 150 },
  ];

  const educationData = [
    { type: 'Écoles Primaires', count: 45, digitalized: 28 },
    { type: 'Écoles Secondaires', count: 22, digitalized: 15 },
    { type: 'Centres de Formation', count: 8, digitalized: 8 },
    { type: 'Universités', count: 2, digitalized: 2 },
  ];

  const healthData = [
    { month: 'Jan', consultations: 1200, hospitalisations: 85 },
    { month: 'Fév', consultations: 1350, hospitalisations: 92 },
    { month: 'Mar', consultations: 1180, hospitalisations: 78 },
    { month: 'Avr', consultations: 1420, hospitalisations: 95 },
    { month: 'Mai', consultations: 1560, hospitalisations: 102 },
    { month: 'Jun', consultations: 1680, hospitalisations: 88 },
  ];

  const employmentData = [
    { sector: 'Tech/IT', jobs: 120, startups: 15 },
    { sector: 'Agriculture', jobs: 85, startups: 8 },
    { sector: 'Commerce', jobs: 95, startups: 12 },
    { sector: 'Services', jobs: 65, startups: 10 },
    { sector: 'Artisanat', jobs: 45, startups: 18 },
  ];

  const handleExportPDF = () => {
    // Create a printable version
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Rapport Analytique - KASAÏ DIGITAL</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
          h1 { color: #1e40af; border-bottom: 2px solid #1e40af; padding-bottom: 10px; }
          h2 { color: #1e40af; margin-top: 30px; }
          .header { text-align: center; margin-bottom: 40px; }
          .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin: 20px 0; }
          .stat-card { border: 1px solid #ddd; border-radius: 8px; padding: 15px; text-align: center; }
          .stat-value { font-size: 24px; font-weight: bold; color: #1e40af; }
          .stat-label { font-size: 12px; color: #666; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background-color: #f5f5f5; }
          .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>KASAÏ DIGITAL 2026-2030</h1>
          <p>Rapport Analytique Provincial</p>
          <p>Généré le: ${new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        
        <h2>Résumé Exécutif</h2>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-value">${stats?.revenue?.total ? (stats.revenue.total / 1000000).toFixed(1) : '0'}M</div>
            <div class="stat-label">Recettes (CDF)</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${stats?.agriculture?.totalFarmers || 0}</div>
            <div class="stat-label">Agriculteurs</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${stats?.health?.totalFacilities || 0}</div>
            <div class="stat-label">Établissements Santé</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${stats?.employment?.jobsCreated || 0}</div>
            <div class="stat-label">Emplois Créés</div>
          </div>
        </div>

        <h2>Recettes Provinciales</h2>
        <table>
          <tr><th>Mois</th><th>Recettes (CDF)</th><th>Objectif</th><th>Performance</th></tr>
          ${revenueData.map(r => `<tr><td>${r.month}</td><td>${r.recettes.toLocaleString()}</td><td>${r.objectif.toLocaleString()}</td><td>${((r.recettes/r.objectif)*100).toFixed(0)}%</td></tr>`).join('')}
        </table>

        <h2>Distribution des Taxes</h2>
        <table>
          <tr><th>Catégorie</th><th>Pourcentage</th></tr>
          ${taxDistribution.map(t => `<tr><td>${t.name}</td><td>${t.value}%</td></tr>`).join('')}
        </table>

        <h2>Production Agricole</h2>
        <table>
          <tr><th>Culture</th><th>Production (tonnes)</th><th>Agriculteurs</th></tr>
          ${agricultureData.map(a => `<tr><td>${a.crop}</td><td>${a.production.toLocaleString()}</td><td>${a.farmers}</td></tr>`).join('')}
        </table>

        <h2>Éducation</h2>
        <table>
          <tr><th>Type</th><th>Total</th><th>Digitalisées</th><th>Taux</th></tr>
          ${educationData.map(e => `<tr><td>${e.type}</td><td>${e.count}</td><td>${e.digitalized}</td><td>${((e.digitalized/e.count)*100).toFixed(0)}%</td></tr>`).join('')}
        </table>

        <h2>Emploi Jeunesse</h2>
        <table>
          <tr><th>Secteur</th><th>Emplois</th><th>Startups</th></tr>
          ${employmentData.map(e => `<tr><td>${e.sector}</td><td>${e.jobs}</td><td>${e.startups}</td></tr>`).join('')}
        </table>

        <div class="footer">
          <p>Province du Kasaï - République Démocratique du Congo</p>
          <p>Powered by Divalaser Software Solution</p>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('fr-CD', { notation: 'compact', compactDisplay: 'short' }).format(value);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6" ref={reportRef}>
        {/* Header */}
        <div className="relative h-48 rounded-xl overflow-hidden">
          <img src="/images/analytics.jpg" alt="Tableau Analytique" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/80 to-purple-600/40 flex items-center justify-between px-8">
            <div className="text-white">
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <BarChart3 className="h-8 w-8" />
                Tableau Analytique Avancé
              </h1>
              <p className="text-lg opacity-90 mt-2">Statistiques et rapports de la Province du Kasaï</p>
            </div>
            <div className="flex gap-3">
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger className="w-40 bg-white/20 border-white/30 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Cette Semaine</SelectItem>
                  <SelectItem value="month">Ce Mois</SelectItem>
                  <SelectItem value="quarter">Ce Trimestre</SelectItem>
                  <SelectItem value="year">Cette Année</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="secondary" onClick={handleExportPDF}>
                <Download className="h-4 w-4 mr-2" /> Exporter PDF
              </Button>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <DollarSign className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Recettes</p>
                  <p className="text-lg font-bold">{stats?.revenue?.total ? formatCurrency(stats.revenue.total) : '0'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Sprout className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Agriculteurs</p>
                  <p className="text-lg font-bold">{stats?.agriculture?.totalFarmers || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-cyan-100 rounded-lg">
                  <GraduationCap className="h-5 w-5 text-cyan-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Écoles</p>
                  <p className="text-lg font-bold">{stats?.education?.totalSchools || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <Heart className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Santé</p>
                  <p className="text-lg font-bold">{stats?.health?.totalFacilities || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Briefcase className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Startups</p>
                  <p className="text-lg font-bold">{stats?.employment?.totalStartups || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <Users className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Emplois</p>
                  <p className="text-lg font-bold">{stats?.employment?.jobsCreated || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-5 w-full max-w-2xl">
            <TabsTrigger value="overview">Vue Globale</TabsTrigger>
            <TabsTrigger value="revenue">Recettes</TabsTrigger>
            <TabsTrigger value="agriculture">Agriculture</TabsTrigger>
            <TabsTrigger value="education">Éducation</TabsTrigger>
            <TabsTrigger value="health">Santé</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Évolution des Recettes</CardTitle>
                  <CardDescription>Recettes vs Objectifs mensuels</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(v) => formatCurrency(v)} />
                      <Tooltip formatter={(v: number) => formatCurrency(v)} />
                      <Legend />
                      <Bar dataKey="recettes" name="Recettes" fill="#0088FE" />
                      <Bar dataKey="objectif" name="Objectif" fill="#82ca9d" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Distribution des Taxes</CardTitle>
                  <CardDescription>Répartition par catégorie</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={taxDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {taxDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="revenue" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Analyse Détaillée des Recettes</CardTitle>
                <CardDescription>Performance mensuelle des recettes provinciales</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(v) => formatCurrency(v)} />
                    <Tooltip formatter={(v: number) => formatCurrency(v)} />
                    <Legend />
                    <Area type="monotone" dataKey="recettes" name="Recettes" stroke="#0088FE" fill="#0088FE" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="objectif" name="Objectif" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="agriculture" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Production Agricole par Culture</CardTitle>
                <CardDescription>Tonnage et nombre d'agriculteurs par type de culture</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={agricultureData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="crop" type="category" width={80} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="production" name="Production (tonnes)" fill="#00C49F" />
                    <Bar dataKey="farmers" name="Agriculteurs" fill="#FFBB28" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="education" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Digitalisation des Établissements</CardTitle>
                <CardDescription>Progression de la digitalisation par type d'établissement</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={educationData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="type" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" name="Total" fill="#8884d8" />
                    <Bar dataKey="digitalized" name="Digitalisées" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="health" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Activité Sanitaire</CardTitle>
                <CardDescription>Consultations et hospitalisations mensuelles</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={healthData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="consultations" name="Consultations" stroke="#0088FE" strokeWidth={2} />
                    <Line type="monotone" dataKey="hospitalisations" name="Hospitalisations" stroke="#FF8042" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
