import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { 
  GraduationCap, 
  School, 
  BookOpen, 
  Users, 
  Plus, 
  Wifi,
  Monitor,
  Award,
  Code,
  Wrench,
  Zap,
  TestTube
} from "lucide-react";

export default function Education() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const utils = trpc.useUtils();

  const [schoolOpen, setSchoolOpen] = useState(false);
  const [courseOpen, setCourseOpen] = useState(false);

  // Queries
  const { data: schools, isLoading: loadingSchools } = trpc.education.getSchools.useQuery();
  const { data: courses, isLoading: loadingCourses } = trpc.education.getCourses.useQuery();
  const { data: centers, isLoading: loadingCenters } = trpc.education.getTrainingCenters.useQuery();
  const { data: stats, isLoading: loadingStats } = trpc.education.getStats.useQuery();

  // Mutations
  const createSchool = trpc.education.createSchool.useMutation({
    onSuccess: (data) => {
      toast.success(`École enregistrée: ${data.schoolCode}`);
      setSchoolOpen(false);
      utils.education.getSchools.invalidate();
      utils.education.getStats.invalidate();
    },
    onError: (error) => toast.error(error.message)
  });

  const createCourse = trpc.education.createCourse.useMutation({
    onSuccess: (data) => {
      toast.success(`Formation créée: ${data.courseCode}`);
      setCourseOpen(false);
      utils.education.getCourses.invalidate();
      utils.education.getStats.invalidate();
    },
    onError: (error) => toast.error(error.message)
  });

  const updateSchool = trpc.education.updateSchool.useMutation({
    onSuccess: () => {
      toast.success("École mise à jour");
      utils.education.getSchools.invalidate();
      utils.education.getStats.invalidate();
    }
  });

  const handleCreateSchool = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createSchool.mutate({
      name: formData.get('name') as string,
      type: formData.get('type') as 'primary' | 'secondary' | 'technical' | 'university',
      address: formData.get('address') as string,
      territory: formData.get('territory') as string,
      principalName: formData.get('principalName') as string,
      phone: formData.get('phone') as string,
      studentCount: parseInt(formData.get('studentCount') as string) || undefined,
      teacherCount: parseInt(formData.get('teacherCount') as string) || undefined,
    });
  };

  const handleCreateCourse = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createCourse.mutate({
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      category: formData.get('category') as 'software_dev' | 'qa_testing' | 'electrical' | 'maintenance' | 'other',
      duration: parseInt(formData.get('duration') as string) || undefined,
      maxStudents: parseInt(formData.get('maxStudents') as string) || undefined,
      instructorName: formData.get('instructorName') as string,
      startDate: formData.get('startDate') as string,
      endDate: formData.get('endDate') as string,
    });
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'software_dev': return Code;
      case 'qa_testing': return TestTube;
      case 'electrical': return Zap;
      case 'maintenance': return Wrench;
      default: return BookOpen;
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'software_dev': return 'Développement Logiciel';
      case 'qa_testing': return 'QA Testing';
      case 'electrical': return 'Électricité';
      case 'maintenance': return 'Maintenance';
      default: return 'Autre';
    }
  };

  const getPhaseProgress = (phase: string) => {
    switch (phase) {
      case 'completed': return 100;
      case 'in_progress': return 60;
      case 'pilot': return 30;
      default: return 0;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Image */}
      <div className="relative h-48 rounded-xl overflow-hidden">
        <img 
          src="/images/education.jpg" 
          alt="Éducation Numérique" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-900/80 to-cyan-600/40 flex items-center">
          <div className="px-8">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <GraduationCap className="h-8 w-8" />
              Éducation Numérique Kasaï
            </h1>
            <p className="text-cyan-100 mt-2 text-lg">
              Digitalisation de l'éducation et formation professionnelle
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4">
        {isAdmin && (
          <div className="flex gap-2">
            <Dialog open={schoolOpen} onOpenChange={setSchoolOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <School className="h-4 w-4 mr-2" />
                  Nouvelle École
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <form onSubmit={handleCreateSchool}>
                  <DialogHeader>
                    <DialogTitle>Enregistrer une École</DialogTitle>
                    <DialogDescription>
                      Ajouter un établissement scolaire au programme
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Nom de l'École *</Label>
                      <Input id="name" name="name" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="type">Type</Label>
                        <Select name="type" defaultValue="secondary">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="primary">Primaire</SelectItem>
                            <SelectItem value="secondary">Secondaire</SelectItem>
                            <SelectItem value="technical">Technique</SelectItem>
                            <SelectItem value="university">Université</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="territory">Territoire</Label>
                        <Input id="territory" name="territory" />
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="address">Adresse</Label>
                      <Input id="address" name="address" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="principalName">Directeur</Label>
                        <Input id="principalName" name="principalName" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="phone">Téléphone</Label>
                        <Input id="phone" name="phone" type="tel" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="studentCount">Nombre d'Élèves</Label>
                        <Input id="studentCount" name="studentCount" type="number" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="teacherCount">Nombre d'Enseignants</Label>
                        <Input id="teacherCount" name="teacherCount" type="number" />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={createSchool.isPending}>
                      {createSchool.isPending ? "Enregistrement..." : "Enregistrer"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={courseOpen} onOpenChange={setCourseOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Nouvelle Formation
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <form onSubmit={handleCreateCourse}>
                  <DialogHeader>
                    <DialogTitle>Créer une Formation</DialogTitle>
                    <DialogDescription>
                      Ajouter un nouveau programme de formation
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="title">Titre de la Formation *</Label>
                      <Input id="title" name="title" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="category">Catégorie</Label>
                        <Select name="category" defaultValue="software_dev">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="software_dev">Développement Logiciel</SelectItem>
                            <SelectItem value="qa_testing">QA Testing</SelectItem>
                            <SelectItem value="electrical">Électricité</SelectItem>
                            <SelectItem value="maintenance">Maintenance</SelectItem>
                            <SelectItem value="other">Autre</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="duration">Durée (semaines)</Label>
                        <Input id="duration" name="duration" type="number" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="maxStudents">Places Max</Label>
                        <Input id="maxStudents" name="maxStudents" type="number" defaultValue="30" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="instructorName">Formateur</Label>
                        <Input id="instructorName" name="instructorName" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="startDate">Date de Début</Label>
                        <Input id="startDate" name="startDate" type="date" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="endDate">Date de Fin</Label>
                        <Input id="endDate" name="endDate" type="date" />
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="description">Description</Label>
                      <Input id="description" name="description" />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={createCourse.isPending}>
                      {createCourse.isPending ? "Création..." : "Créer"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="module-education">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <School className="h-8 w-8 text-cyan-600" />
              <div>
                {loadingStats ? (
                  <Skeleton className="h-7 w-16" />
                ) : (
                  <p className="text-2xl font-bold">{stats?.totalSchools || 0}</p>
                )}
                <p className="text-xs text-muted-foreground">Écoles</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-education">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Monitor className="h-8 w-8 text-cyan-600" />
              <div>
                <p className="text-2xl font-bold">{stats?.digitalizedSchools || 0}</p>
                <p className="text-xs text-muted-foreground">Digitalisées</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-education">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-cyan-600" />
              <div>
                <p className="text-2xl font-bold">{stats?.totalStudents?.toLocaleString() || 0}</p>
                <p className="text-xs text-muted-foreground">Élèves</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-education">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <BookOpen className="h-8 w-8 text-cyan-600" />
              <div>
                <p className="text-2xl font-bold">{stats?.totalCourses || 0}</p>
                <p className="text-xs text-muted-foreground">Formations</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="schools" className="space-y-4">
        <TabsList>
          <TabsTrigger value="schools">Écoles</TabsTrigger>
          <TabsTrigger value="courses">Formations</TabsTrigger>
          <TabsTrigger value="centers">Centres de Formation</TabsTrigger>
        </TabsList>

        <TabsContent value="schools" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Établissements Scolaires</CardTitle>
              <CardDescription>Écoles participant au programme de digitalisation</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingSchools ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}
                </div>
              ) : schools?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <School className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucune école enregistrée</p>
                  {isAdmin && <p className="text-sm">Cliquez sur "Nouvelle École" pour commencer</p>}
                </div>
              ) : (
                <div className="space-y-3">
                  {schools?.map((school) => (
                    <div key={school.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-cyan-100 flex items-center justify-center">
                            <School className="h-5 w-5 text-cyan-600" />
                          </div>
                          <div>
                            <p className="font-medium">{school.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {school.schoolCode} • {school.territory || 'N/A'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {school.hasInternet && (
                            <Badge variant="outline" className="gap-1">
                              <Wifi className="h-3 w-3" />
                              Internet
                            </Badge>
                          )}
                          {school.computerCount && school.computerCount > 0 && (
                            <Badge variant="outline" className="gap-1">
                              <Monitor className="h-3 w-3" />
                              {school.computerCount}
                            </Badge>
                          )}
                          <Badge variant={school.isDigitalized ? 'default' : 'secondary'}>
                            {school.isDigitalized ? 'Digitalisée' : 'En attente'}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex gap-4 text-muted-foreground">
                          <span>{school.studentCount || 0} élèves</span>
                          <span>{school.teacherCount || 0} enseignants</span>
                          <span className="capitalize">{school.type}</span>
                        </div>
                        {school.digitalizationPhase && school.digitalizationPhase !== 'not_started' && (
                          <div className="flex items-center gap-2 w-32">
                            <Progress value={getPhaseProgress(school.digitalizationPhase)} className="h-2" />
                            <span className="text-xs">{getPhaseProgress(school.digitalizationPhase)}%</span>
                          </div>
                        )}
                      </div>
                      {isAdmin && !school.isDigitalized && (
                        <div className="mt-3 pt-3 border-t flex justify-end">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateSchool.mutate({ id: school.id, isDigitalized: true, digitalizationPhase: 'pilot' })}
                          >
                            Démarrer Digitalisation
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="courses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Programmes de Formation</CardTitle>
              <CardDescription>Formations professionnelles disponibles</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingCourses ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : courses?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucune formation enregistrée</p>
                  {isAdmin && <p className="text-sm">Cliquez sur "Nouvelle Formation" pour commencer</p>}
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {courses?.map((course) => {
                    const CategoryIcon = getCategoryIcon(course.category);
                    return (
                      <div key={course.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-start gap-3 mb-3">
                          <div className="h-10 w-10 rounded-lg bg-cyan-100 flex items-center justify-center">
                            <CategoryIcon className="h-5 w-5 text-cyan-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{course.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {getCategoryLabel(course.category)}
                            </p>
                          </div>
                          <Badge variant={
                            course.status === 'ongoing' ? 'default' :
                            course.status === 'completed' ? 'secondary' :
                            course.status === 'upcoming' ? 'outline' : 'destructive'
                          }>
                            {course.status === 'ongoing' ? 'En cours' :
                             course.status === 'completed' ? 'Terminé' :
                             course.status === 'upcoming' ? 'À venir' : 'Annulé'}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>{course.duration || '?'} semaines</span>
                          <span>{course.currentStudents || 0}/{course.maxStudents || 30} places</span>
                          {course.instructorName && <span>{course.instructorName}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="centers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Centres de Formation</CardTitle>
              <CardDescription>Centres de formation professionnelle</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingCenters ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : centers?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Award className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun centre de formation enregistré</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {centers?.map((center) => (
                    <div key={center.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <Award className="h-8 w-8 text-cyan-600" />
                        <div>
                          <p className="font-medium">{center.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {center.centerCode} • {center.territory || 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{center.currentEnrollment || 0}/{center.capacity || 0}</p>
                        <p className="text-xs text-muted-foreground">Inscrits</p>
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
