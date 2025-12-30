import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { FileText, MessageSquare, Users, Clock, CheckCircle, AlertCircle, Plus, Eye, Send } from "lucide-react";

const documentTypes = {
  birth_certificate: "Acte de Naissance",
  residence_certificate: "Attestation de Résidence",
  business_permit: "Permis Commercial",
  land_title: "Titre Foncier",
  tax_clearance: "Quitus Fiscal",
  other: "Autre",
};

const feedbackCategories = {
  complaint: "Plainte",
  suggestion: "Suggestion",
  inquiry: "Demande d'Information",
  appreciation: "Remerciement",
};

const statusColors: Record<string, string> = {
  submitted: "bg-blue-100 text-blue-800",
  processing: "bg-yellow-100 text-yellow-800",
  ready: "bg-green-100 text-green-800",
  delivered: "bg-gray-100 text-gray-800",
  rejected: "bg-red-100 text-red-800",
  new: "bg-blue-100 text-blue-800",
  in_review: "bg-yellow-100 text-yellow-800",
  responded: "bg-green-100 text-green-800",
  closed: "bg-gray-100 text-gray-800",
};

const statusLabels: Record<string, string> = {
  submitted: "Soumis",
  processing: "En traitement",
  ready: "Prêt",
  delivered: "Livré",
  rejected: "Rejeté",
  new: "Nouveau",
  in_review: "En examen",
  responded: "Répondu",
  closed: "Fermé",
};

export default function CitizenPortal() {
  const [activeTab, setActiveTab] = useState("requests");
  const [showNewRequest, setShowNewRequest] = useState(false);
  const [showNewFeedback, setShowNewFeedback] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [selectedFeedback, setSelectedFeedback] = useState<any>(null);

  // Form states
  const [requestForm, setRequestForm] = useState({
    citizenName: "",
    citizenPhone: "",
    citizenEmail: "",
    citizenAddress: "",
    documentType: "" as any,
    purpose: "",
  });

  const [feedbackForm, setFeedbackForm] = useState({
    citizenName: "",
    citizenPhone: "",
    citizenEmail: "",
    category: "" as any,
    subject: "",
    message: "",
    department: "",
  });

  const { data: stats } = trpc.citizen.getStats.useQuery();
  const { data: requests, refetch: refetchRequests } = trpc.citizen.getDocumentRequests.useQuery({});
  const { data: feedback, refetch: refetchFeedback } = trpc.citizen.getFeedback.useQuery({});

  const createRequest = trpc.citizen.createDocumentRequest.useMutation({
    onSuccess: () => {
      toast.success("Demande soumise avec succès");
      setShowNewRequest(false);
      setRequestForm({ citizenName: "", citizenPhone: "", citizenEmail: "", citizenAddress: "", documentType: "", purpose: "" });
      refetchRequests();
    },
    onError: () => toast.error("Erreur lors de la soumission"),
  });

  const updateRequest = trpc.citizen.updateDocumentRequest.useMutation({
    onSuccess: () => {
      toast.success("Demande mise à jour");
      setSelectedRequest(null);
      refetchRequests();
    },
  });

  const createFeedback = trpc.citizen.createFeedback.useMutation({
    onSuccess: () => {
      toast.success("Feedback soumis avec succès");
      setShowNewFeedback(false);
      setFeedbackForm({ citizenName: "", citizenPhone: "", citizenEmail: "", category: "", subject: "", message: "", department: "" });
      refetchFeedback();
    },
    onError: () => toast.error("Erreur lors de la soumission"),
  });

  const respondToFeedback = trpc.citizen.respondToFeedback.useMutation({
    onSuccess: () => {
      toast.success("Réponse envoyée");
      setSelectedFeedback(null);
      refetchFeedback();
    },
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header with Image */}
        <div className="relative h-48 rounded-xl overflow-hidden">
          <img src="/images/citizen.jpg" alt="Portail Citoyen" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary/40 flex items-center">
            <div className="px-8 text-white">
              <h1 className="text-3xl font-bold">Portail Citoyen</h1>
              <p className="text-lg opacity-90">Services aux citoyens et demandes de documents</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Demandes</p>
                  <p className="text-2xl font-bold">{stats?.totalRequests || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">En Attente</p>
                  <p className="text-2xl font-bold">{stats?.pendingRequests || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Complétées</p>
                  <p className="text-2xl font-bold">{stats?.completedRequests || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <MessageSquare className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Feedback</p>
                  <p className="text-2xl font-bold">{stats?.totalFeedback || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <AlertCircle className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Feedback en Attente</p>
                  <p className="text-2xl font-bold">{stats?.pendingFeedback || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex justify-between items-center">
            <TabsList>
              <TabsTrigger value="requests">Demandes de Documents</TabsTrigger>
              <TabsTrigger value="feedback">Feedback Citoyens</TabsTrigger>
            </TabsList>
            <div className="flex gap-2">
              {activeTab === "requests" && (
                <Dialog open={showNewRequest} onOpenChange={setShowNewRequest}>
                  <DialogTrigger asChild>
                    <Button><Plus className="h-4 w-4 mr-2" /> Nouvelle Demande</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Nouvelle Demande de Document</DialogTitle>
                      <DialogDescription>Remplissez le formulaire pour soumettre une demande</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Nom Complet *</Label>
                          <Input value={requestForm.citizenName} onChange={(e) => setRequestForm({ ...requestForm, citizenName: e.target.value })} />
                        </div>
                        <div>
                          <Label>Téléphone *</Label>
                          <Input value={requestForm.citizenPhone} onChange={(e) => setRequestForm({ ...requestForm, citizenPhone: e.target.value })} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Email</Label>
                          <Input type="email" value={requestForm.citizenEmail} onChange={(e) => setRequestForm({ ...requestForm, citizenEmail: e.target.value })} />
                        </div>
                        <div>
                          <Label>Type de Document *</Label>
                          <Select value={requestForm.documentType} onValueChange={(v) => setRequestForm({ ...requestForm, documentType: v })}>
                            <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                            <SelectContent>
                              {Object.entries(documentTypes).map(([key, label]) => (
                                <SelectItem key={key} value={key}>{label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div>
                        <Label>Adresse</Label>
                        <Input value={requestForm.citizenAddress} onChange={(e) => setRequestForm({ ...requestForm, citizenAddress: e.target.value })} />
                      </div>
                      <div>
                        <Label>Motif de la Demande</Label>
                        <Textarea value={requestForm.purpose} onChange={(e) => setRequestForm({ ...requestForm, purpose: e.target.value })} />
                      </div>
                      <Button className="w-full" onClick={() => createRequest.mutate(requestForm)} disabled={!requestForm.citizenName || !requestForm.citizenPhone || !requestForm.documentType}>
                        Soumettre la Demande
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
              {activeTab === "feedback" && (
                <Dialog open={showNewFeedback} onOpenChange={setShowNewFeedback}>
                  <DialogTrigger asChild>
                    <Button><Plus className="h-4 w-4 mr-2" /> Nouveau Feedback</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Soumettre un Feedback</DialogTitle>
                      <DialogDescription>Partagez vos commentaires, suggestions ou plaintes</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Nom Complet *</Label>
                          <Input value={feedbackForm.citizenName} onChange={(e) => setFeedbackForm({ ...feedbackForm, citizenName: e.target.value })} />
                        </div>
                        <div>
                          <Label>Catégorie *</Label>
                          <Select value={feedbackForm.category} onValueChange={(v) => setFeedbackForm({ ...feedbackForm, category: v })}>
                            <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                            <SelectContent>
                              {Object.entries(feedbackCategories).map(([key, label]) => (
                                <SelectItem key={key} value={key}>{label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Téléphone</Label>
                          <Input value={feedbackForm.citizenPhone} onChange={(e) => setFeedbackForm({ ...feedbackForm, citizenPhone: e.target.value })} />
                        </div>
                        <div>
                          <Label>Email</Label>
                          <Input type="email" value={feedbackForm.citizenEmail} onChange={(e) => setFeedbackForm({ ...feedbackForm, citizenEmail: e.target.value })} />
                        </div>
                      </div>
                      <div>
                        <Label>Sujet *</Label>
                        <Input value={feedbackForm.subject} onChange={(e) => setFeedbackForm({ ...feedbackForm, subject: e.target.value })} />
                      </div>
                      <div>
                        <Label>Message *</Label>
                        <Textarea rows={4} value={feedbackForm.message} onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })} />
                      </div>
                      <Button className="w-full" onClick={() => createFeedback.mutate(feedbackForm)} disabled={!feedbackForm.citizenName || !feedbackForm.category || !feedbackForm.subject || !feedbackForm.message}>
                        Soumettre
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          <TabsContent value="requests" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Demandes de Documents</CardTitle>
                <CardDescription>Liste des demandes de documents administratifs</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>N° Demande</TableHead>
                      <TableHead>Citoyen</TableHead>
                      <TableHead>Type Document</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests?.map((req: any) => (
                      <TableRow key={req.id}>
                        <TableCell className="font-mono text-sm">{req.requestNumber}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{req.citizenName}</p>
                            <p className="text-sm text-muted-foreground">{req.citizenPhone}</p>
                          </div>
                        </TableCell>
                        <TableCell>{documentTypes[req.documentType as keyof typeof documentTypes]}</TableCell>
                        <TableCell>{new Date(req.createdAt).toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell>
                          <Badge className={statusColors[req.status]}>{statusLabels[req.status]}</Badge>
                        </TableCell>
                        <TableCell>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="sm" onClick={() => setSelectedRequest(req)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Détails de la Demande</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div><Label>N° Demande</Label><p className="font-mono">{req.requestNumber}</p></div>
                                  <div><Label>Statut</Label><Badge className={statusColors[req.status]}>{statusLabels[req.status]}</Badge></div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                  <div><Label>Citoyen</Label><p>{req.citizenName}</p></div>
                                  <div><Label>Téléphone</Label><p>{req.citizenPhone}</p></div>
                                </div>
                                <div><Label>Type Document</Label><p>{documentTypes[req.documentType as keyof typeof documentTypes]}</p></div>
                                {req.purpose && <div><Label>Motif</Label><p>{req.purpose}</p></div>}
                                <div>
                                  <Label>Mettre à jour le statut</Label>
                                  <Select onValueChange={(v) => updateRequest.mutate({ id: req.id, status: v as any })}>
                                    <SelectTrigger><SelectValue placeholder="Changer le statut" /></SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="processing">En traitement</SelectItem>
                                      <SelectItem value="ready">Prêt</SelectItem>
                                      <SelectItem value="delivered">Livré</SelectItem>
                                      <SelectItem value="rejected">Rejeté</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                    {(!requests || requests.length === 0) && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          Aucune demande trouvée
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="feedback" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Feedback des Citoyens</CardTitle>
                <CardDescription>Plaintes, suggestions et demandes d'information</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>N° Feedback</TableHead>
                      <TableHead>Citoyen</TableHead>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Sujet</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {feedback?.map((fb: any) => (
                      <TableRow key={fb.id}>
                        <TableCell className="font-mono text-sm">{fb.feedbackNumber}</TableCell>
                        <TableCell>{fb.citizenName}</TableCell>
                        <TableCell>{feedbackCategories[fb.category as keyof typeof feedbackCategories]}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{fb.subject}</TableCell>
                        <TableCell>{new Date(fb.createdAt).toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell>
                          <Badge className={statusColors[fb.status]}>{statusLabels[fb.status]}</Badge>
                        </TableCell>
                        <TableCell>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-lg">
                              <DialogHeader>
                                <DialogTitle>Détails du Feedback</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div><Label>Citoyen</Label><p>{fb.citizenName}</p></div>
                                  <div><Label>Catégorie</Label><Badge>{feedbackCategories[fb.category as keyof typeof feedbackCategories]}</Badge></div>
                                </div>
                                <div><Label>Sujet</Label><p className="font-medium">{fb.subject}</p></div>
                                <div><Label>Message</Label><p className="bg-muted p-3 rounded-lg">{fb.message}</p></div>
                                {fb.response && (
                                  <div><Label>Réponse</Label><p className="bg-green-50 p-3 rounded-lg border border-green-200">{fb.response}</p></div>
                                )}
                                {fb.status !== 'closed' && fb.status !== 'responded' && (
                                  <div className="space-y-2">
                                    <Label>Répondre</Label>
                                    <Textarea id={`response-${fb.id}`} placeholder="Votre réponse..." />
                                    <Button onClick={() => {
                                      const response = (document.getElementById(`response-${fb.id}`) as HTMLTextAreaElement)?.value;
                                      if (response) respondToFeedback.mutate({ id: fb.id, response, status: 'responded' });
                                    }}>
                                      <Send className="h-4 w-4 mr-2" /> Envoyer la Réponse
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                    {(!feedback || feedback.length === 0) && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          Aucun feedback trouvé
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
