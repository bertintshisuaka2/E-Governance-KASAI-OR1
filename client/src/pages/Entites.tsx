import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { useState } from "react";
import { 
  Plus, 
  MapPin, 
  Users, 
  Building,
  Home,
  FileText,
  FolderKanban,
  TrendingUp,
  Phone,
  Mail,
  User,
  Landmark
} from "lucide-react";

const entityTypeLabels: Record<string, string> = {
  province: "Province",
  ville: "Ville",
  commune: "Commune",
  secteur: "Secteur",
  chefferie: "Chefferie",
  groupement: "Groupement",
  village: "Village"
};

const entityTypeIcons: Record<string, any> = {
  province: Landmark,
  ville: Building,
  commune: Building,
  secteur: MapPin,
  chefferie: Home,
  groupement: Users,
  village: Home
};

const projectCategoryLabels: Record<string, string> = {
  infrastructure: "Infrastructure",
  education: "Éducation",
  health: "Santé",
  agriculture: "Agriculture",
  water: "Eau",
  electricity: "Électricité",
  security: "Sécurité",
  other: "Autre"
};

const projectStatusLabels: Record<string, string> = {
  planned: "Planifié",
  in_progress: "En cours",
  completed: "Terminé",
  suspended: "Suspendu",
  cancelled: "Annulé"
};

export default function Entites() {
  const { user } = useAuth();
  const [isAddEntityOpen, setIsAddEntityOpen] = useState(false);
  const [isAddProjectOpen, setIsAddProjectOpen] = useState(false);
  const [isAddReportOpen, setIsAddReportOpen] = useState(false);
  const [selectedEntityId, setSelectedEntityId] = useState<number | null>(null);
  
  const { data: stats, isLoading: statsLoading } = trpc.entites.getStats.useQuery();
  const { data: entities, isLoading: entitiesLoading, refetch: refetchEntities } = trpc.entites.getAll.useQuery();
  const { data: projects, isLoading: projectsLoading, refetch: refetchProjects } = trpc.entites.getAllProjects.useQuery();
  const { data: reports, isLoading: reportsLoading, refetch: refetchReports } = trpc.entites.getAllReports.useQuery();
  
  const createEntityMutation = trpc.entites.create.useMutation({
    onSuccess: () => {
      toast.success("Entité territoriale créée avec succès");
      setIsAddEntityOpen(false);
      refetchEntities();
    },
    onError: (error) => {
      toast.error(error.message || "Erreur lors de la création");
    }
  });
  
  const createProjectMutation = trpc.entites.createProject.useMutation({
    onSuccess: () => {
      toast.success("Projet créé avec succès");
      setIsAddProjectOpen(false);
      refetchProjects();
    },
    onError: (error) => {
      toast.error(error.message || "Erreur lors de la création");
    }
  });
  
  const createReportMutation = trpc.entites.createReport.useMutation({
    onSuccess: () => {
      toast.success("Rapport soumis avec succès");
      setIsAddReportOpen(false);
      refetchReports();
    },
    onError: (error) => {
      toast.error(error.message || "Erreur lors de la soumission");
    }
  });

  const handleCreateEntity = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createEntityMutation.mutate({
      name: formData.get("name") as string,
      type: formData.get("type") as any,
      code: formData.get("code") as string || undefined,
      population: parseInt(formData.get("population") as string) || undefined,
      area: parseInt(formData.get("area") as string) || undefined,
      chiefName: formData.get("chiefName") as string || undefined,
      chiefTitle: formData.get("chiefTitle") as string || undefined,
      chiefPhone: formData.get("chiefPhone") as string || undefined,
      chiefEmail: formData.get("chiefEmail") as string || undefined,
      address: formData.get("address") as string || undefined,
    });
  };

  const handleCreateProject = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createProjectMutation.mutate({
      entityId: parseInt(formData.get("entityId") as string),
      name: formData.get("name") as string,
      description: formData.get("description") as string || undefined,
      category: formData.get("category") as any,
      budget: parseInt(formData.get("budget") as string) || undefined,
      contractor: formData.get("contractor") as string || undefined,
    });
  };

  const handleCreateReport = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createReportMutation.mutate({
      entityId: parseInt(formData.get("entityId") as string),
      reportType: formData.get("reportType") as any,
      title: formData.get("title") as string,
      period: formData.get("period") as string,
      population: parseInt(formData.get("population") as string) || undefined,
      births: parseInt(formData.get("births") as string) || undefined,
      deaths: parseInt(formData.get("deaths") as string) || undefined,
      revenueCollected: parseInt(formData.get("revenueCollected") as string) || undefined,
      achievements: formData.get("achievements") as string || undefined,
      issues: formData.get("issues") as string || undefined,
      status: "submitted",
    });
  };

  const isAdmin = user?.role === 'admin';

  // Group entities by type
  const communes = entities?.filter(e => e.type === 'commune') || [];
  const secteurs = entities?.filter(e => e.type === 'secteur') || [];
  const villages = entities?.filter(e => e.type === 'village') || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header with Image */}
        <div className="relative h-48 rounded-xl overflow-hidden">
          <img 
            src="/images/partnership.jpg" 
            alt="Entités Territoriales" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/90 to-indigo-700/50 flex items-center">
            <div className="px-8 text-white">
              <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                <Landmark className="h-8 w-8" />
                Entités Territoriales - Kasaï Oriental
              </h1>
              <p className="text-lg opacity-90 mt-2">
                Gestion des communes de Mbujimayi et entités sous tutelle du Gouverneur
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-7 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 rounded-lg">
                  <Landmark className="h-5 w-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Entités</p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-12" />
                  ) : (
                    <p className="text-xl font-bold">{stats?.totalEntities || 0}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Building className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Communes</p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-12" />
                  ) : (
                    <p className="text-xl font-bold">{stats?.communes || 0}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <MapPin className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Secteurs</p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-12" />
                  ) : (
                    <p className="text-xl font-bold">{stats?.secteurs || 0}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <Home className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Villages</p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-12" />
                  ) : (
                    <p className="text-xl font-bold">{stats?.villages || 0}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Users className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Population</p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-16" />
                  ) : (
                    <p className="text-xl font-bold">{(stats?.totalPopulation || 0).toLocaleString()}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-cyan-100 rounded-lg">
                  <FolderKanban className="h-5 w-5 text-cyan-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Projets</p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-12" />
                  ) : (
                    <p className="text-xl font-bold">{stats?.totalProjects || 0}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">En Cours</p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-12" />
                  ) : (
                    <p className="text-xl font-bold">{stats?.activeProjects || 0}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="entities" className="space-y-4">
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="entities">Entités</TabsTrigger>
              <TabsTrigger value="projects">Projets</TabsTrigger>
              <TabsTrigger value="reports">Rapports</TabsTrigger>
            </TabsList>
            
            <div className="flex gap-2">
              {isAdmin && (
                <Dialog open={isAddEntityOpen} onOpenChange={setIsAddEntityOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Nouvelle Entité
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Ajouter une Entité Territoriale</DialogTitle>
                      <DialogDescription>
                        Enregistrez une commune, secteur ou village
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateEntity}>
                      <div className="grid grid-cols-2 gap-4 py-4">
                        <div className="grid gap-2">
                          <Label htmlFor="name">Nom</Label>
                          <Input id="name" name="name" placeholder="Ex: Commune de Bipemba" required />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="type">Type</Label>
                          <Select name="type" required>
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner le type" />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(entityTypeLabels).map(([value, label]) => (
                                <SelectItem key={value} value={value}>{label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="code">Code Administratif</Label>
                          <Input id="code" name="code" placeholder="Ex: KO-MBJ-BIP" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="population">Population</Label>
                          <Input id="population" name="population" type="number" placeholder="Ex: 150000" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="area">Superficie (km²)</Label>
                          <Input id="area" name="area" type="number" placeholder="Ex: 45" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="chiefTitle">Titre du Chef</Label>
                          <Input id="chiefTitle" name="chiefTitle" placeholder="Ex: Bourgmestre" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="chiefName">Nom du Chef</Label>
                          <Input id="chiefName" name="chiefName" placeholder="Ex: Jean Mukendi" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="chiefPhone">Téléphone</Label>
                          <Input id="chiefPhone" name="chiefPhone" placeholder="Ex: +243 XXX XXX XXX" />
                        </div>
                        <div className="col-span-2 grid gap-2">
                          <Label htmlFor="chiefEmail">Email</Label>
                          <Input id="chiefEmail" name="chiefEmail" type="email" placeholder="Ex: chef@commune.cd" />
                        </div>
                        <div className="col-span-2 grid gap-2">
                          <Label htmlFor="address">Adresse</Label>
                          <Input id="address" name="address" placeholder="Adresse du bureau" />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={createEntityMutation.isPending}>
                          {createEntityMutation.isPending ? "Création..." : "Créer l'Entité"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              )}
              
              {isAdmin && (
                <Dialog open={isAddProjectOpen} onOpenChange={setIsAddProjectOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline">
                      <FolderKanban className="h-4 w-4 mr-2" />
                      Nouveau Projet
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Créer un Projet</DialogTitle>
                      <DialogDescription>
                        Ajoutez un projet de développement pour une entité
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateProject}>
                      <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                          <Label htmlFor="entityId">Entité</Label>
                          <Select name="entityId" required>
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner l'entité" />
                            </SelectTrigger>
                            <SelectContent>
                              {entities?.map((entity) => (
                                <SelectItem key={entity.id} value={entity.id.toString()}>
                                  {entity.name} ({entityTypeLabels[entity.type]})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="name">Nom du Projet</Label>
                          <Input id="name" name="name" placeholder="Ex: Construction École Primaire" required />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="category">Catégorie</Label>
                          <Select name="category" required>
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner la catégorie" />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(projectCategoryLabels).map(([value, label]) => (
                                <SelectItem key={value} value={value}>{label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="budget">Budget (CDF)</Label>
                          <Input id="budget" name="budget" type="number" placeholder="Ex: 50000000" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="contractor">Entrepreneur</Label>
                          <Input id="contractor" name="contractor" placeholder="Ex: Entreprise ABC" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="description">Description</Label>
                          <Textarea id="description" name="description" placeholder="Détails du projet..." />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={createProjectMutation.isPending}>
                          {createProjectMutation.isPending ? "Création..." : "Créer le Projet"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              )}
              
              <Dialog open={isAddReportOpen} onOpenChange={setIsAddReportOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <FileText className="h-4 w-4 mr-2" />
                    Soumettre Rapport
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Soumettre un Rapport</DialogTitle>
                    <DialogDescription>
                      Rapport périodique d'une entité territoriale
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateReport}>
                    <div className="grid grid-cols-2 gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="entityId">Entité</Label>
                        <Select name="entityId" required>
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner l'entité" />
                          </SelectTrigger>
                          <SelectContent>
                            {entities?.map((entity) => (
                              <SelectItem key={entity.id} value={entity.id.toString()}>
                                {entity.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="reportType">Type de Rapport</Label>
                        <Select name="reportType" required>
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner le type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="monthly">Mensuel</SelectItem>
                            <SelectItem value="quarterly">Trimestriel</SelectItem>
                            <SelectItem value="annual">Annuel</SelectItem>
                            <SelectItem value="special">Spécial</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="title">Titre</Label>
                        <Input id="title" name="title" placeholder="Ex: Rapport Mensuel Janvier 2025" required />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="period">Période</Label>
                        <Input id="period" name="period" placeholder="Ex: Janvier 2025" required />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="population">Population</Label>
                        <Input id="population" name="population" type="number" placeholder="Population actuelle" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="births">Naissances</Label>
                        <Input id="births" name="births" type="number" placeholder="Nombre de naissances" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="deaths">Décès</Label>
                        <Input id="deaths" name="deaths" type="number" placeholder="Nombre de décès" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="revenueCollected">Recettes (CDF)</Label>
                        <Input id="revenueCollected" name="revenueCollected" type="number" placeholder="Recettes collectées" />
                      </div>
                      <div className="col-span-2 grid gap-2">
                        <Label htmlFor="achievements">Réalisations</Label>
                        <Textarea id="achievements" name="achievements" placeholder="Principales réalisations de la période..." />
                      </div>
                      <div className="col-span-2 grid gap-2">
                        <Label htmlFor="issues">Problèmes</Label>
                        <Textarea id="issues" name="issues" placeholder="Problèmes rencontrés..." />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="submit" disabled={createReportMutation.isPending}>
                        {createReportMutation.isPending ? "Soumission..." : "Soumettre le Rapport"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <TabsContent value="entities">
            <Card>
              <CardHeader>
                <CardTitle>Entités Territoriales</CardTitle>
                <CardDescription>Communes de Mbujimayi et entités sous tutelle</CardDescription>
              </CardHeader>
              <CardContent>
                {entitiesLoading ? (
                  <div className="space-y-2">
                    {[...Array(5)].map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : entities?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Landmark className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Aucune entité territoriale enregistrée</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Entité</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Population</TableHead>
                        <TableHead>Chef</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Statut</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {entities?.map((entity) => {
                        const EntityIcon = entityTypeIcons[entity.type] || Building;
                        return (
                          <TableRow key={entity.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <EntityIcon className="h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">{entity.name}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{entityTypeLabels[entity.type]}</Badge>
                            </TableCell>
                            <TableCell className="font-mono text-xs">{entity.code || "-"}</TableCell>
                            <TableCell>{entity.population?.toLocaleString() || "-"}</TableCell>
                            <TableCell>
                              {entity.chiefName ? (
                                <div className="flex items-center gap-2">
                                  <User className="h-4 w-4 text-muted-foreground" />
                                  <div>
                                    <p className="text-sm">{entity.chiefName}</p>
                                    <p className="text-xs text-muted-foreground">{entity.chiefTitle}</p>
                                  </div>
                                </div>
                              ) : "-"}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {entity.chiefPhone && (
                                  <Phone className="h-4 w-4 text-muted-foreground" />
                                )}
                                {entity.chiefEmail && (
                                  <Mail className="h-4 w-4 text-muted-foreground" />
                                )}
                                {!entity.chiefPhone && !entity.chiefEmail && "-"}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={entity.status === 'active' ? 'default' : 'secondary'}>
                                {entity.status === 'active' ? 'Actif' : 'Inactif'}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="projects">
            <Card>
              <CardHeader>
                <CardTitle>Projets de Développement</CardTitle>
                <CardDescription>Projets en cours dans les entités territoriales</CardDescription>
              </CardHeader>
              <CardContent>
                {projectsLoading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-20 w-full" />
                    ))}
                  </div>
                ) : projects?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FolderKanban className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Aucun projet enregistré</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {projects?.map((project) => (
                      <Card key={project.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <h4 className="font-medium">{project.name}</h4>
                              <p className="text-sm text-muted-foreground">{project.description}</p>
                              <div className="flex items-center gap-4 text-sm">
                                <Badge variant="outline">{projectCategoryLabels[project.category]}</Badge>
                                <Badge variant={
                                  project.status === 'completed' ? 'default' :
                                  project.status === 'in_progress' ? 'secondary' :
                                  project.status === 'suspended' ? 'destructive' : 'outline'
                                }>
                                  {projectStatusLabels[project.status]}
                                </Badge>
                                {project.budget && (
                                  <span className="text-muted-foreground">
                                    Budget: {project.budget.toLocaleString()} CDF
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          {project.progress !== undefined && project.progress !== null && project.progress > 0 && (
                            <div className="mt-4">
                              <div className="flex items-center justify-between text-sm mb-1">
                                <span>Progression</span>
                                <span>{project.progress}%</span>
                              </div>
                              <Progress value={project.progress} />
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports">
            <Card>
              <CardHeader>
                <CardTitle>Rapports Périodiques</CardTitle>
                <CardDescription>Rapports soumis par les entités territoriales</CardDescription>
              </CardHeader>
              <CardContent>
                {reportsLoading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : reports?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Aucun rapport soumis</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Titre</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Période</TableHead>
                        <TableHead>Population</TableHead>
                        <TableHead>Recettes</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reports?.map((report) => (
                        <TableRow key={report.id}>
                          <TableCell className="font-medium">{report.title}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {report.reportType === 'monthly' ? 'Mensuel' :
                               report.reportType === 'quarterly' ? 'Trimestriel' :
                               report.reportType === 'annual' ? 'Annuel' : 'Spécial'}
                            </Badge>
                          </TableCell>
                          <TableCell>{report.period}</TableCell>
                          <TableCell>{report.population?.toLocaleString() || "-"}</TableCell>
                          <TableCell>{report.revenueCollected?.toLocaleString() || "-"} CDF</TableCell>
                          <TableCell>
                            <Badge variant={
                              report.status === 'approved' ? 'default' :
                              report.status === 'reviewed' ? 'secondary' :
                              report.status === 'submitted' ? 'outline' : 'destructive'
                            }>
                              {report.status === 'approved' ? 'Approuvé' :
                               report.status === 'reviewed' ? 'Revu' :
                               report.status === 'submitted' ? 'Soumis' : 'Brouillon'}
                            </Badge>
                          </TableCell>
                          <TableCell>{new Date(report.submittedAt).toLocaleDateString('fr-FR')}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
