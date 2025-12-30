import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { 
  Briefcase, 
  Building2, 
  Users, 
  Laptop, 
  Globe, 
  Plus, 
  Rocket,
  GraduationCap,
  TrendingUp,
  Award,
  UserCheck
} from "lucide-react";

export default function Employment() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const utils = trpc.useUtils();

  const [startupOpen, setStartupOpen] = useState(false);
  const [freelancerOpen, setFreelancerOpen] = useState(false);

  // Queries
  const { data: startups, isLoading: loadingStartups } = trpc.employment.getStartups.useQuery();
  const { data: freelancers, isLoading: loadingFreelancers } = trpc.employment.getFreelancers.useQuery();
  const { data: trainings, isLoading: loadingTrainings } = trpc.employment.getTrainings.useQuery();
  const { data: stats, isLoading: loadingStats } = trpc.employment.getStats.useQuery();

  // Mutations
  const createStartup = trpc.employment.createStartup.useMutation({
    onSuccess: (data) => {
      toast.success(`Startup enregistrée: ${data.startupId}`);
      setStartupOpen(false);
      utils.employment.getStartups.invalidate();
      utils.employment.getStats.invalidate();
    },
    onError: (error) => toast.error(error.message)
  });

  const createFreelancer = trpc.employment.createFreelancer.useMutation({
    onSuccess: (data) => {
      toast.success(`Freelancer enregistré: ${data.freelancerId}`);
      setFreelancerOpen(false);
      utils.employment.getFreelancers.invalidate();
      utils.employment.getStats.invalidate();
    },
    onError: (error) => toast.error(error.message)
  });

  const handleCreateStartup = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createStartup.mutate({
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      sector: formData.get('sector') as 'tech' | 'agriculture' | 'commerce' | 'services' | 'manufacturing' | 'other',
      founderName: formData.get('founderName') as string,
      founderEmail: formData.get('founderEmail') as string,
      founderPhone: formData.get('founderPhone') as string,
      teamSize: parseInt(formData.get('employeeCount') as string) || undefined,
    });
  };

  const handleCreateFreelancer = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createFreelancer.mutate({
      firstName: formData.get('firstName') as string,
      lastName: formData.get('lastName') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      skills: formData.get('skills') as string,
      primarySkill: formData.get('primarySkill') as 'web_dev' | 'mobile_dev' | 'design' | 'writing' | 'marketing' | 'data_entry' | 'other',
      portfolioUrl: formData.get('portfolioUrl') as string,
      hourlyRate: formData.get('hourlyRate') as string,
    });
  };

  const getSectorIcon = (sector: string) => {
    switch (sector) {
      case 'tech': return Laptop;
      case 'agriculture': return Building2;
      case 'commerce': return Briefcase;
      case 'services': return Users;
      default: return Building2;
    }
  };

  const getSectorLabel = (sector: string) => {
    switch (sector) {
      case 'tech': return 'Technologie';
      case 'agriculture': return 'Agriculture';
      case 'commerce': return 'Commerce';
      case 'services': return 'Services';
      case 'manufacturing': return 'Industrie';
      default: return 'Autre';
    }
  };

  const getSkillLabel = (skill: string) => {
    switch (skill) {
      case 'web_dev': return 'Développement Web';
      case 'mobile_dev': return 'Développement Mobile';
      case 'design': return 'Design';
      case 'writing': return 'Rédaction';
      case 'marketing': return 'Marketing';
      case 'data_entry': return 'Data/Analytics';
      default: return 'Autre';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Image */}
      <div className="relative h-48 rounded-xl overflow-hidden">
        <img 
          src="/images/employment.jpg" 
          alt="Jeunesse & Emploi" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900/80 to-purple-600/40 flex items-center">
          <div className="px-8">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Briefcase className="h-8 w-8" />
              Jeunesse & Emploi Kasaï
            </h1>
            <p className="text-purple-100 mt-2 text-lg">
              Incubateurs, formation au travail à distance et freelance
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4">
        <div className="flex gap-2">
          <Dialog open={startupOpen} onOpenChange={setStartupOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Rocket className="h-4 w-4 mr-2" />
                Nouvelle Startup
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <form onSubmit={handleCreateStartup}>
                <DialogHeader>
                  <DialogTitle>Enregistrer une Startup</DialogTitle>
                  <DialogDescription>
                    Ajouter une startup à l'incubateur provincial
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Nom de la Startup *</Label>
                    <Input id="name" name="name" required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="sector">Secteur</Label>
                      <Select name="sector" defaultValue="tech">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tech">Technologie</SelectItem>
                          <SelectItem value="agriculture">Agriculture</SelectItem>
                          <SelectItem value="commerce">Commerce</SelectItem>
                          <SelectItem value="services">Services</SelectItem>
                          <SelectItem value="manufacturing">Industrie</SelectItem>
                          <SelectItem value="other">Autre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="employeeCount">Employés</Label>
                      <Input id="employeeCount" name="employeeCount" type="number" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="founderName">Fondateur *</Label>
                      <Input id="founderName" name="founderName" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="founderPhone">Téléphone</Label>
                      <Input id="founderPhone" name="founderPhone" type="tel" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="founderEmail">Email</Label>
                      <Input id="founderEmail" name="founderEmail" type="email" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="website">Site Web</Label>
                      <Input id="website" name="website" type="url" placeholder="https://" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" name="description" rows={3} />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createStartup.isPending}>
                    {createStartup.isPending ? "Enregistrement..." : "Enregistrer"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={freelancerOpen} onOpenChange={setFreelancerOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Globe className="h-4 w-4 mr-2" />
                Nouveau Freelancer
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <form onSubmit={handleCreateFreelancer}>
                <DialogHeader>
                  <DialogTitle>Enregistrer un Freelancer</DialogTitle>
                  <DialogDescription>
                    Ajouter un professionnel à la plateforme freelance
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="firstName">Prénom *</Label>
                      <Input id="firstName" name="firstName" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="lastName">Nom *</Label>
                      <Input id="lastName" name="lastName" required />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" name="email" type="email" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="phone">Téléphone</Label>
                      <Input id="phone" name="phone" type="tel" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="primarySkill">Compétence Principale</Label>
                      <Select name="primarySkill" defaultValue="web_dev">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="web_dev">Développement Web</SelectItem>
                          <SelectItem value="mobile_dev">Développement Mobile</SelectItem>
                          <SelectItem value="design">Design</SelectItem>
                          <SelectItem value="writing">Rédaction</SelectItem>
                          <SelectItem value="marketing">Marketing</SelectItem>
                          <SelectItem value="data_entry">Data/Analytics</SelectItem>
                          <SelectItem value="other">Autre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="hourlyRate">Tarif Horaire (USD)</Label>
                      <Input id="hourlyRate" name="hourlyRate" type="number" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="skills">Compétences (séparées par virgule)</Label>
                    <Input id="skills" name="skills" placeholder="React, Node.js, Python..." />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="portfolioUrl">Portfolio URL</Label>
                    <Input id="portfolioUrl" name="portfolioUrl" type="url" placeholder="https://" />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createFreelancer.isPending}>
                    {createFreelancer.isPending ? "Enregistrement..." : "Enregistrer"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="module-employment">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Rocket className="h-8 w-8 text-purple-600" />
              <div>
                {loadingStats ? (
                  <Skeleton className="h-7 w-16" />
                ) : (
                  <p className="text-2xl font-bold">{stats?.totalStartups || 0}</p>
                )}
                <p className="text-xs text-muted-foreground">Startups</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-employment">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Globe className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{stats?.totalFreelancers || 0}</p>
                <p className="text-xs text-muted-foreground">Freelancers</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-employment">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{stats?.jobsCreated || 0}</p>
                <p className="text-xs text-muted-foreground">Emplois Créés</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-employment">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{trainings?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Jeunes Formés</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="startups" className="space-y-4">
        <TabsList>
          <TabsTrigger value="startups">Startups & Incubateurs</TabsTrigger>
          <TabsTrigger value="freelancers">Plateforme Freelance</TabsTrigger>
          <TabsTrigger value="trainings">Formations Remote</TabsTrigger>
        </TabsList>

        <TabsContent value="startups" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Incubateur Provincial</CardTitle>
              <CardDescription>Startups accompagnées par le programme</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingStartups ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}
                </div>
              ) : startups?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Rocket className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucune startup enregistrée</p>
                  <p className="text-sm">Cliquez sur "Nouvelle Startup" pour commencer</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {startups?.map((startup) => {
                    const SectorIcon = getSectorIcon(startup.sector);
                    return (
                      <div key={startup.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                              <SectorIcon className="h-5 w-5 text-purple-600" />
                            </div>
                            <div>
                              <p className="font-medium">{startup.name}</p>
                              <p className="text-sm text-muted-foreground">{startup.startupId}</p>
                            </div>
                          </div>
                          <Badge variant={
                            startup.stage === 'growth' ? 'default' :
                            startup.stage === 'scaling' ? 'secondary' :
                            'outline'
                          }>
                            {startup.stage === 'idea' ? 'Idée' :
                             startup.stage === 'mvp' ? 'MVP' :
                             startup.stage === 'growth' ? 'Croissance' : 'Expansion'}
                          </Badge>
                        </div>
                        {startup.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{startup.description}</p>
                        )}
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{startup.founderName}</span>
                          <div className="flex items-center gap-2">
                            <Users className="h-3 w-3" />
                            <span>{startup.teamSize || 1} employés</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="freelancers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Plateforme Freelance Kasaï</CardTitle>
              <CardDescription>Professionnels disponibles pour le travail à distance</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingFreelancers ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : freelancers?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Globe className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun freelancer enregistré</p>
                  <p className="text-sm">Cliquez sur "Nouveau Freelancer" pour commencer</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {freelancers?.map((freelancer) => (
                    <div key={freelancer.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                          <span className="text-sm font-medium text-purple-600">
                            {freelancer.firstName?.charAt(0)}{freelancer.lastName?.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{freelancer.firstName} {freelancer.lastName}</p>
                          <p className="text-sm text-muted-foreground">
                            {getSkillLabel(freelancer.primarySkill || 'other')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {freelancer.hourlyRate && (
                          <span className="text-sm font-medium">${freelancer.hourlyRate}/h</span>
                        )}
                        <Badge variant={freelancer.isAvailable ? 'default' : 'secondary'}>
                          {freelancer.isAvailable ? 'Disponible' : 'Occupé'}
                        </Badge>
                        
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trainings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Formations au Travail à Distance</CardTitle>
              <CardDescription>Programmes de formation pour les jeunes</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingTrainings ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : trainings?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <GraduationCap className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucune formation enregistrée</p>
                  {isAdmin && <p className="text-sm">Les administrateurs peuvent créer des formations</p>}
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {trainings?.map((training) => (
                    <div key={training.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Award className="h-5 w-5 text-purple-600" />
                          <p className="font-medium">{training.programName}</p>
                        </div>
                        <Badge variant={
                          training.status === 'in_progress' ? 'default' :
                          training.status === 'completed' ? 'secondary' : 'outline'
                        }>
                          {training.status === 'in_progress' ? 'En cours' :
                           training.status === 'completed' ? 'Terminé' :
                           training.status === 'enrolled' ? 'Inscrit' : 'Abandonné'}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        Participant: {training.participantName}
                      </p>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>Catégorie: {training.category.replace('_', ' ')}</span>
                        <span>ID: {training.participantId}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
