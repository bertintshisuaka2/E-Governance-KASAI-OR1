import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Building2, 
  Coins, 
  Sprout, 
  GraduationCap, 
  Heart, 
  Briefcase,
  TrendingUp,
  Users,
  Landmark,
  Activity
} from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery();

  const modules = [
    {
      title: "e-Gouvernorat",
      description: "Administration provinciale numérique",
      icon: Building2,
      color: "bg-blue-500",
      textColor: "text-blue-600",
      bgLight: "bg-blue-50",
      path: "/gouvernorat",
      stats: "Gestion des courriers et décisions"
    },
    {
      title: "e-Recettes",
      description: "Collecte des recettes provinciales",
      icon: Coins,
      color: "bg-amber-500",
      textColor: "text-amber-600",
      bgLight: "bg-amber-50",
      path: "/recettes",
      stats: stats?.revenue ? `${stats.revenue.total.toLocaleString()} CDF collectés` : "Chargement..."
    },
    {
      title: "Agri-Kasaï",
      description: "Agriculture numérique",
      icon: Sprout,
      color: "bg-green-500",
      textColor: "text-green-600",
      bgLight: "bg-green-50",
      path: "/agriculture",
      stats: stats?.agriculture ? `${stats.agriculture.totalFarmers} agriculteurs enregistrés` : "Chargement..."
    },
    {
      title: "Éducation Numérique",
      description: "Formation et écoles digitalisées",
      icon: GraduationCap,
      color: "bg-cyan-500",
      textColor: "text-cyan-600",
      bgLight: "bg-cyan-50",
      path: "/education",
      stats: stats?.education ? `${stats.education.totalSchools} écoles, ${stats.education.totalCourses} formations` : "Chargement..."
    },
    {
      title: "Santé Digitale",
      description: "Gestion sanitaire provinciale",
      icon: Heart,
      color: "bg-red-500",
      textColor: "text-red-600",
      bgLight: "bg-red-50",
      path: "/health",
      stats: stats?.health ? `${stats.health.totalFacilities} établissements` : "Chargement..."
    },
    {
      title: "Emploi Jeunesse",
      description: "Startups et freelance",
      icon: Briefcase,
      color: "bg-purple-500",
      textColor: "text-purple-600",
      bgLight: "bg-purple-50",
      path: "/employment",
      stats: stats?.employment ? `${stats.employment.totalStartups} startups, ${stats.employment.jobsCreated} emplois` : "Chargement..."
    },
  ];

  const quickStats = [
    {
      label: "Recettes Totales",
      value: stats?.revenue?.total ? `${(stats.revenue.total / 1000000).toFixed(1)}M CDF` : "0",
      icon: Coins,
      change: "+30%",
      positive: true
    },
    {
      label: "Agriculteurs",
      value: stats?.agriculture?.totalFarmers?.toString() || "0",
      icon: Users,
      change: "Actifs",
      positive: true
    },
    {
      label: "Établissements Santé",
      value: stats?.health?.totalFacilities?.toString() || "0",
      icon: Landmark,
      change: "Opérationnels",
      positive: true
    },
    {
      label: "Emplois Créés",
      value: stats?.employment?.jobsCreated?.toString() || "0",
      icon: Activity,
      change: "Par startups",
      positive: true
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Header with Governor Photo and DRC Flag */}
      <div className="relative h-64 rounded-xl overflow-hidden">
        <img src="/images/gouvernorat.jpg" alt="Gouvernorat du Kasaï" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/95 to-primary/50 flex items-center">
          <div className="px-8 flex items-center gap-6">
            {/* Governor Photo */}
            <div className="w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-white/30 shadow-xl shrink-0">
              <img 
                src="/governor-photo.jpg?v=2" 
                alt="S.E. Jean Paul Mbwebwa Kapo" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-white">
              {/* DRC Flag and Country Name */}
              <div className="flex items-center gap-3 mb-2">
                <div className="flex flex-col w-8 h-5 rounded-sm overflow-hidden shadow-md border border-white/20">
                  <div className="h-1/3 bg-[#007FFF]"></div>
                  <div className="h-1/3 bg-[#CE1021]"></div>
                  <div className="h-1/3 bg-[#F7D618]"></div>
                </div>
                <span className="text-sm font-medium opacity-90">République Démocratique du Congo</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                Tableau de Bord
              </h1>
              <p className="text-base opacity-90 mt-1">
                Plateforme KASAÏ DIGITAL 2026-2030
              </p>
              <p className="text-sm opacity-75 mt-1">
                Province du Kasaï
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map((stat, index) => (
          <Card key={index} className="card-hover">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
                  {isLoading ? (
                    <Skeleton className="h-7 w-16" />
                  ) : (
                    <p className="text-xl md:text-2xl font-bold">{stat.value}</p>
                  )}
                  <p className={`text-xs ${stat.positive ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.change}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Module Cards */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Modules de la Plateforme</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((module, index) => (
            <Card 
              key={index} 
              className="card-hover cursor-pointer group"
              onClick={() => setLocation(module.path)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className={`h-12 w-12 rounded-xl ${module.bgLight} flex items-center justify-center`}>
                    <module.icon className={`h-6 w-6 ${module.textColor}`} />
                  </div>
                  <TrendingUp className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <CardTitle className="text-lg mt-3">{module.title}</CardTitle>
                <CardDescription>{module.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{module.stats}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Program Info */}
      <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Landmark className="h-5 w-5" />
            Programme KASAÏ DIGITAL 2026-2030
          </CardTitle>
          <CardDescription>
            Initiative de digitalisation de la Province du Kasaï
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-semibold text-sm mb-2">Objectifs Stratégiques</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Moderniser l'administration provinciale</li>
                <li>• Augmenter les recettes locales (+30-60%)</li>
                <li>• Digitaliser l'agriculture et l'éducation</li>
                <li>• Créer des emplois durables pour la jeunesse</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-2">Phases du Programme</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Phase Pilote (0-3 mois)</li>
                <li>• Phase Extension (4-6 mois)</li>
                <li>• Phase Consolidation (7-12 mois)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-2">Partenaires</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Secteur privé</li>
                <li>• Diaspora congolaise</li>
                <li>• Coopération internationale</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
