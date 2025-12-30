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
  Building2, 
  Mail, 
  FileText, 
  Gavel, 
  Plus, 
  Search,
  Clock,
  CheckCircle2,
  AlertCircle,
  Archive,
  Send
} from "lucide-react";

export default function Gouvernorat() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const utils = trpc.useUtils();

  const [correspondenceOpen, setCorrespondenceOpen] = useState(false);
  const [decisionOpen, setDecisionOpen] = useState(false);

  // Queries
  const { data: correspondences, isLoading: loadingCorr } = trpc.gouvernorat.getCorrespondences.useQuery();
  const { data: decisions, isLoading: loadingDec } = trpc.gouvernorat.getDecisions.useQuery();
  const { data: documents, isLoading: loadingDocs } = trpc.gouvernorat.getDocuments.useQuery();

  // Mutations
  const createCorrespondence = trpc.gouvernorat.createCorrespondence.useMutation({
    onSuccess: () => {
      toast.success("Correspondance créée avec succès");
      setCorrespondenceOpen(false);
      utils.gouvernorat.getCorrespondences.invalidate();
    },
    onError: (error) => toast.error(error.message)
  });

  const createDecision = trpc.gouvernorat.createDecision.useMutation({
    onSuccess: () => {
      toast.success("Décision créée avec succès");
      setDecisionOpen(false);
      utils.gouvernorat.getDecisions.invalidate();
    },
    onError: (error) => toast.error(error.message)
  });

  const updateDecision = trpc.gouvernorat.updateDecision.useMutation({
    onSuccess: () => {
      toast.success("Décision mise à jour");
      utils.gouvernorat.getDecisions.invalidate();
    }
  });

  const handleCreateCorrespondence = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createCorrespondence.mutate({
      subject: formData.get('subject') as string,
      content: formData.get('content') as string,
      type: formData.get('type') as 'incoming' | 'outgoing' | 'internal',
      priority: formData.get('priority') as 'low' | 'normal' | 'high' | 'urgent',
      sender: formData.get('sender') as string,
      recipient: formData.get('recipient') as string,
      department: formData.get('department') as string,
    });
  };

  const handleCreateDecision = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createDecision.mutate({
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      category: formData.get('category') as 'appointment' | 'budget' | 'policy' | 'infrastructure' | 'other',
      responsibleMinistry: formData.get('responsibleMinistry') as string,
      deadline: formData.get('deadline') as string,
    });
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; icon: typeof Clock }> = {
      draft: { variant: "secondary", icon: FileText },
      pending: { variant: "outline", icon: Clock },
      approved: { variant: "default", icon: CheckCircle2 },
      sent: { variant: "default", icon: Send },
      archived: { variant: "secondary", icon: Archive },
      implemented: { variant: "default", icon: CheckCircle2 },
      cancelled: { variant: "destructive", icon: AlertCircle },
    };
    const style = styles[status] || { variant: "secondary" as const, icon: Clock };
    const Icon = style.icon;
    return (
      <Badge variant={style.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const colors: Record<string, string> = {
      low: "bg-gray-100 text-gray-700",
      normal: "bg-blue-100 text-blue-700",
      high: "bg-orange-100 text-orange-700",
      urgent: "bg-red-100 text-red-700",
    };
    return (
      <span className={`px-2 py-0.5 rounded text-xs font-medium ${colors[priority] || colors.normal}`}>
        {priority.toUpperCase()}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header with Image */}
      <div className="relative h-48 rounded-xl overflow-hidden">
        <img src="/images/admin.jpg" alt="Administration" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 to-blue-700/40 flex items-center justify-between px-8">
          <div className="text-white">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              <Building2 className="h-8 w-8" />
              e-Gouvernorat
            </h1>
            <p className="text-lg opacity-90 mt-2">
              Gestion de l'administration provinciale numérique
            </p>
          </div>
        </div>
      </div>
      {isAdmin && (
          <div className="flex gap-2">
            <Dialog open={correspondenceOpen} onOpenChange={setCorrespondenceOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Mail className="h-4 w-4 mr-2" />
                  Nouveau Courrier
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <form onSubmit={handleCreateCorrespondence}>
                  <DialogHeader>
                    <DialogTitle>Nouvelle Correspondance</DialogTitle>
                    <DialogDescription>
                      Créer un nouveau courrier officiel
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="subject">Objet *</Label>
                      <Input id="subject" name="subject" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="type">Type</Label>
                        <Select name="type" defaultValue="outgoing">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="incoming">Entrant</SelectItem>
                            <SelectItem value="outgoing">Sortant</SelectItem>
                            <SelectItem value="internal">Interne</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="priority">Priorité</Label>
                        <Select name="priority" defaultValue="normal">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Basse</SelectItem>
                            <SelectItem value="normal">Normale</SelectItem>
                            <SelectItem value="high">Haute</SelectItem>
                            <SelectItem value="urgent">Urgente</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="sender">Expéditeur</Label>
                        <Input id="sender" name="sender" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="recipient">Destinataire</Label>
                        <Input id="recipient" name="recipient" />
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="department">Département</Label>
                      <Input id="department" name="department" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="content">Contenu</Label>
                      <Textarea id="content" name="content" rows={4} />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={createCorrespondence.isPending}>
                      {createCorrespondence.isPending ? "Création..." : "Créer"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={decisionOpen} onOpenChange={setDecisionOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Gavel className="h-4 w-4 mr-2" />
                  Nouvelle Décision
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <form onSubmit={handleCreateDecision}>
                  <DialogHeader>
                    <DialogTitle>Nouvelle Décision du Gouverneur</DialogTitle>
                    <DialogDescription>
                      Enregistrer une nouvelle décision officielle
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="title">Titre *</Label>
                      <Input id="title" name="title" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="category">Catégorie</Label>
                      <Select name="category" defaultValue="policy">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="appointment">Nomination</SelectItem>
                          <SelectItem value="budget">Budget</SelectItem>
                          <SelectItem value="policy">Politique</SelectItem>
                          <SelectItem value="infrastructure">Infrastructure</SelectItem>
                          <SelectItem value="other">Autre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="responsibleMinistry">Ministère Responsable</Label>
                        <Input id="responsibleMinistry" name="responsibleMinistry" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="deadline">Date Limite</Label>
                        <Input id="deadline" name="deadline" type="date" />
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea id="description" name="description" rows={4} />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={createDecision.isPending}>
                      {createDecision.isPending ? "Création..." : "Créer"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="module-gouvernorat">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Mail className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{correspondences?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Correspondances</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-gouvernorat">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Gavel className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{decisions?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Décisions</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-gouvernorat">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{documents?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Documents</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-gouvernorat">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">
                  {decisions?.filter(d => d.status === 'implemented').length || 0}
                </p>
                <p className="text-xs text-muted-foreground">Implémentées</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="correspondences" className="space-y-4">
        <TabsList>
          <TabsTrigger value="correspondences">Correspondances</TabsTrigger>
          <TabsTrigger value="decisions">Décisions du Gouverneur</TabsTrigger>
          <TabsTrigger value="documents">Archives</TabsTrigger>
        </TabsList>

        <TabsContent value="correspondences" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Courriers Officiels</CardTitle>
              <CardDescription>Gestion des correspondances entrantes et sortantes</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingCorr ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : correspondences?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Mail className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucune correspondance enregistrée</p>
                  {isAdmin && <p className="text-sm">Cliquez sur "Nouveau Courrier" pour commencer</p>}
                </div>
              ) : (
                <div className="space-y-3">
                  {correspondences?.map((corr) => (
                    <div key={corr.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                          corr.type === 'incoming' ? 'bg-green-100' : 
                          corr.type === 'outgoing' ? 'bg-blue-100' : 'bg-gray-100'
                        }`}>
                          <Mail className={`h-5 w-5 ${
                            corr.type === 'incoming' ? 'text-green-600' : 
                            corr.type === 'outgoing' ? 'text-blue-600' : 'text-gray-600'
                          }`} />
                        </div>
                        <div>
                          <p className="font-medium">{corr.subject}</p>
                          <p className="text-sm text-muted-foreground">
                            {corr.referenceNumber} • {corr.department || 'Non assigné'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getPriorityBadge(corr.priority)}
                        {getStatusBadge(corr.status)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="decisions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Décisions du Gouverneur</CardTitle>
              <CardDescription>Suivi des décisions et leur implémentation</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingDec ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}
                </div>
              ) : decisions?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Gavel className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucune décision enregistrée</p>
                  {isAdmin && <p className="text-sm">Cliquez sur "Nouvelle Décision" pour commencer</p>}
                </div>
              ) : (
                <div className="space-y-3">
                  {decisions?.map((dec) => (
                    <div key={dec.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium">{dec.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {dec.decisionNumber} • {dec.responsibleMinistry || 'Non assigné'}
                          </p>
                        </div>
                        {getStatusBadge(dec.status)}
                      </div>
                      {dec.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{dec.description}</p>
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>Catégorie: {dec.category}</span>
                          {dec.deadline && <span>Échéance: {new Date(dec.deadline).toLocaleDateString('fr-FR')}</span>}
                        </div>
                        {isAdmin && dec.status !== 'implemented' && dec.status !== 'cancelled' && (
                          <div className="flex gap-2">
                            {dec.status === 'pending' && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => updateDecision.mutate({ id: dec.id, status: 'approved' })}
                              >
                                Approuver
                              </Button>
                            )}
                            {dec.status === 'approved' && (
                              <Button 
                                size="sm"
                                onClick={() => updateDecision.mutate({ id: dec.id, status: 'implemented' })}
                              >
                                Marquer Implémentée
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                      {dec.progress !== null && dec.progress !== undefined && (
                        <div className="mt-3">
                          <div className="flex justify-between text-xs mb-1">
                            <span>Progression</span>
                            <span>{dec.progress}%</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary transition-all"
                              style={{ width: `${dec.progress}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Archives Électroniques</CardTitle>
              <CardDescription>Documents officiels archivés</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingDocs ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : documents?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Archive className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun document archivé</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {documents?.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <FileText className="h-8 w-8 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{doc.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {doc.category} • {doc.department || 'Général'}
                          </p>
                        </div>
                      </div>
                      <Badge variant={doc.isPublic ? "default" : "secondary"}>
                        {doc.isPublic ? "Public" : "Privé"}
                      </Badge>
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
