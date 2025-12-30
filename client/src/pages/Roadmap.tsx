import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { 
  Map, 
  Target, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Plus,
  Flag,
  Milestone
} from "lucide-react";

export default function Roadmap() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const utils = trpc.useUtils();

  const [milestoneOpen, setMilestoneOpen] = useState(false);

  // Queries
  const { data: phases, isLoading: loadingPhases } = trpc.roadmap.getPhases.useQuery();
  const { data: milestones, isLoading: loadingMilestones } = trpc.roadmap.getMilestones.useQuery();

  // Mutations
  const createMilestone = trpc.roadmap.createMilestone.useMutation({
    onSuccess: () => {
      toast.success("Jalon créé avec succès");
      setMilestoneOpen(false);
      utils.roadmap.getMilestones.invalidate();
    },
    onError: (error) => toast.error(error.message)
  });

  const updateMilestone = trpc.roadmap.updateMilestone.useMutation({
    onSuccess: () => {
      toast.success("Jalon mis à jour");
      utils.roadmap.getMilestones.invalidate();
    }
  });

  const handleCreateMilestone = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const phaseValue = formData.get('phase') as string;
    const phaseId = phaseValue === 'pilot' ? 1 : phaseValue === 'extension' ? 2 : 3;
    createMilestone.mutate({
      phaseId,
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      module: formData.get('module') as 'gouvernorat' | 'recettes' | 'agriculture' | 'education' | 'health' | 'employment',
      dueDate: formData.get('targetDate') as string,
      assignedTo: formData.get('responsibleEntity') as string,
    });
  };

  const getPhaseInfo = (phase: string) => {
    switch (phase) {
      case 'pilot':
        return { 
          label: 'Phase Pilote', 
          duration: '0-3 mois', 
          color: 'bg-blue-500',
          lightColor: 'bg-blue-100 text-blue-700'
        };
      case 'extension':
        return { 
          label: 'Phase Extension', 
          duration: '4-6 mois', 
          color: 'bg-amber-500',
          lightColor: 'bg-amber-100 text-amber-700'
        };
      case 'consolidation':
        return { 
          label: 'Phase Consolidation', 
          duration: '7-12 mois', 
          color: 'bg-green-500',
          lightColor: 'bg-green-100 text-green-700'
        };
      default:
        return { 
          label: phase, 
          duration: '', 
          color: 'bg-gray-500',
          lightColor: 'bg-gray-100 text-gray-700'
        };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle2;
      case 'in_progress': return Clock;
      case 'delayed': return AlertCircle;
      default: return Target;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600';
      case 'in_progress': return 'text-blue-600';
      case 'delayed': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  // Program phases data
  const programPhases = [
    {
      id: 'pilot',
      title: 'Phase Pilote',
      duration: '0-3 mois',
      objectives: [
        'Déploiement de l\'infrastructure de base',
        'Formation des équipes provinciales',
        'Lancement des modules prioritaires',
        'Tests et ajustements initiaux'
      ],
      modules: ['e-Gouvernorat', 'e-Recettes'],
      progress: phases?.find(p => p.phaseNumber === 1)?.progress || 30
    },
    {
      id: 'extension',
      title: 'Phase Extension',
      duration: '4-6 mois',
      objectives: [
        'Extension aux territoires',
        'Intégration des modules secondaires',
        'Partenariats secteur privé',
        'Formation continue'
      ],
      modules: ['Agri-Kasaï', 'Éducation Numérique'],
      progress: phases?.find(p => p.phaseNumber === 2)?.progress || 10
    },
    {
      id: 'consolidation',
      title: 'Phase Consolidation',
      duration: '7-12 mois',
      objectives: [
        'Couverture provinciale complète',
        'Optimisation des processus',
        'Autonomisation des équipes locales',
        'Préparation de la pérennisation'
      ],
      modules: ['Santé Digitale', 'Emploi Jeunesse'],
      progress: phases?.find(p => p.phaseNumber === 3)?.progress || 0
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Image */}
      <div className="relative h-48 rounded-xl overflow-hidden">
        <img 
          src="/images/roadmap.webp" 
          alt="Feuille de Route" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 to-blue-600/40 flex items-center">
          <div className="px-8">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Map className="h-8 w-8" />
              Feuille de Route 2026-2030
            </h1>
            <p className="text-blue-100 mt-2 text-lg">
              Suivi des phases du programme KASAÏ DIGITAL
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4">
        {isAdmin && (
          <Dialog open={milestoneOpen} onOpenChange={setMilestoneOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Nouveau Jalon
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <form onSubmit={handleCreateMilestone}>
                <DialogHeader>
                  <DialogTitle>Créer un Jalon</DialogTitle>
                  <DialogDescription>
                    Ajouter un nouveau jalon au programme
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="title">Titre *</Label>
                    <Input id="title" name="title" required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="phase">Phase</Label>
                      <Select name="phase" defaultValue="pilot">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pilot">Phase Pilote</SelectItem>
                          <SelectItem value="extension">Phase Extension</SelectItem>
                          <SelectItem value="consolidation">Phase Consolidation</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="module">Module</Label>
                      <Select name="module">
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="gouvernorat">e-Gouvernorat</SelectItem>
                          <SelectItem value="recettes">e-Recettes</SelectItem>
                          <SelectItem value="agriculture">Agri-Kasaï</SelectItem>
                          <SelectItem value="education">Éducation</SelectItem>
                          <SelectItem value="health">Santé</SelectItem>
                          <SelectItem value="employment">Emploi</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="targetDate">Date Cible</Label>
                      <Input id="targetDate" name="targetDate" type="date" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="responsibleEntity">Responsable</Label>
                      <Input id="responsibleEntity" name="responsibleEntity" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" name="description" rows={3} />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createMilestone.isPending}>
                    {createMilestone.isPending ? "Création..." : "Créer"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Program Timeline */}
      <div className="grid lg:grid-cols-3 gap-6">
        {programPhases.map((phase, index) => {
          const phaseInfo = getPhaseInfo(phase.id);
          return (
            <Card key={phase.id} className={`relative overflow-hidden ${index === 0 ? 'ring-2 ring-primary' : ''}`}>
              <div className={`absolute top-0 left-0 right-0 h-1 ${phaseInfo.color}`} />
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge className={phaseInfo.lightColor}>{phase.duration}</Badge>
                  {index === 0 && <Badge variant="default">En cours</Badge>}
                </div>
                <CardTitle className="flex items-center gap-2">
                  <Flag className="h-5 w-5" />
                  {phase.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Progression</span>
                    <span className="font-medium">{phase.progress}%</span>
                  </div>
                  <Progress value={phase.progress} className="h-2" />
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-2">Objectifs</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {phase.objectives.map((obj, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3 w-3 mt-1 text-muted-foreground/50" />
                        {obj}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-sm font-medium mb-2">Modules Prioritaires</h4>
                  <div className="flex flex-wrap gap-1">
                    {phase.modules.map((mod, i) => (
                      <Badge key={i} variant="outline" className="text-xs">{mod}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Milestones */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Milestone className="h-5 w-5" />
            Jalons du Programme
          </CardTitle>
          <CardDescription>Suivi des étapes clés et livrables</CardDescription>
        </CardHeader>
        <CardContent>
          {loadingMilestones ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : milestones?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Target className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>Aucun jalon enregistré</p>
              {isAdmin && <p className="text-sm">Cliquez sur "Nouveau Jalon" pour commencer</p>}
            </div>
          ) : (
            <div className="space-y-3">
              {milestones?.map((milestone) => {
                const phaseInfo = getPhaseInfo(milestone.phaseId === 1 ? 'pilot' : milestone.phaseId === 2 ? 'extension' : 'consolidation');
                const StatusIcon = getStatusIcon(milestone.status);
                return (
                  <div key={milestone.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`h-10 w-10 rounded-lg ${phaseInfo.lightColor} flex items-center justify-center`}>
                        <StatusIcon className={`h-5 w-5 ${getStatusColor(milestone.status)}`} />
                      </div>
                      <div>
                        <p className="font-medium">{milestone.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {milestone.module || 'Général'} • {milestone.assignedTo || 'Non assigné'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {milestone.dueDate && (
                        <div className="text-right text-sm">
                          <p className="text-muted-foreground">Échéance</p>
                          <p>{new Date(milestone.dueDate).toLocaleDateString('fr-FR')}</p>
                        </div>
                      )}
                      <Badge className={phaseInfo.lightColor}>{phaseInfo.label}</Badge>
                      {isAdmin && milestone.status !== 'completed' && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => updateMilestone.mutate({ 
                            id: milestone.id, 
                            status: milestone.status === 'pending' ? 'in_progress' : 'completed' 
                          })}
                        >
                          {milestone.status === 'pending' ? 'Démarrer' : 'Terminer'}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Key Indicators */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Objectifs Stratégiques</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <span className="text-sm">Augmentation des recettes provinciales</span>
              <Badge variant="outline">+30-60%</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <span className="text-sm">Agriculteurs enregistrés</span>
              <Badge variant="outline">10,000+</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <span className="text-sm">Écoles digitalisées</span>
              <Badge variant="outline">50+</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <span className="text-sm">Emplois créés</span>
              <Badge variant="outline">500+</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Calendrier 2026-2030</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <Calendar className="h-5 w-5 text-blue-600" />
              <div>
                <p className="font-medium text-sm">Phase Pilote</p>
                <p className="text-xs text-muted-foreground">Janvier - Mars 2026</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg">
              <Calendar className="h-5 w-5 text-amber-600" />
              <div>
                <p className="font-medium text-sm">Phase Extension</p>
                <p className="text-xs text-muted-foreground">Avril - Juin 2026</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <Calendar className="h-5 w-5 text-green-600" />
              <div>
                <p className="font-medium text-sm">Phase Consolidation</p>
                <p className="text-xs text-muted-foreground">Juillet 2026 - Décembre 2030</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
