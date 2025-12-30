import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Calendar, Clock, MapPin, Users, Video, Plus, CheckCircle, XCircle, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function Meetings() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "internal" as const,
    location: "",
    isVirtual: false,
    meetingLink: "",
    startDateTime: "",
    endDateTime: "",
    attendees: "",
    organizer: "",
    priority: "normal" as const,
    notes: "",
  });

  const utils = trpc.useUtils();
  const { data: meetings, isLoading } = trpc.meetings.getAll.useQuery();
  const { data: upcomingMeetings } = trpc.meetings.getUpcoming.useQuery({ limit: 5 });
  
  const createMutation = trpc.meetings.create.useMutation({
    onSuccess: () => {
      toast.success("Réunion créée avec succès");
      setIsDialogOpen(false);
      setFormData({
        title: "",
        description: "",
        type: "internal",
        location: "",
        isVirtual: false,
        meetingLink: "",
        startDateTime: "",
        endDateTime: "",
        attendees: "",
        organizer: "",
        priority: "normal",
        notes: "",
      });
      utils.meetings.getAll.invalidate();
      utils.meetings.getUpcoming.invalidate();
    },
    onError: (error) => {
      toast.error("Erreur lors de la création: " + error.message);
    },
  });

  const updateMutation = trpc.meetings.update.useMutation({
    onSuccess: () => {
      toast.success("Réunion mise à jour");
      utils.meetings.getAll.invalidate();
      utils.meetings.getUpcoming.invalidate();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ReactNode }> = {
      scheduled: { variant: "default", icon: <Clock className="h-3 w-3" /> },
      in_progress: { variant: "secondary", icon: <AlertCircle className="h-3 w-3" /> },
      completed: { variant: "outline", icon: <CheckCircle className="h-3 w-3" /> },
      cancelled: { variant: "destructive", icon: <XCircle className="h-3 w-3" /> },
      postponed: { variant: "secondary", icon: <Clock className="h-3 w-3" /> },
    };
    const style = styles[status] || styles.scheduled;
    return (
      <Badge variant={style.variant} className="flex items-center gap-1">
        {style.icon}
        {status === "scheduled" ? "Planifiée" : 
         status === "in_progress" ? "En cours" :
         status === "completed" ? "Terminée" :
         status === "cancelled" ? "Annulée" : "Reportée"}
      </Badge>
    );
  };

  const getTypeBadge = (type: string) => {
    const labels: Record<string, string> = {
      internal: "Interne",
      external: "Externe",
      council: "Conseil",
      ministerial: "Ministériel",
      public: "Public",
    };
    return <Badge variant="outline">{labels[type] || type}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const styles: Record<string, string> = {
      low: "bg-gray-100 text-gray-800",
      normal: "bg-blue-100 text-blue-800",
      high: "bg-orange-100 text-orange-800",
      urgent: "bg-red-100 text-red-800",
    };
    const labels: Record<string, string> = {
      low: "Basse",
      normal: "Normale",
      high: "Haute",
      urgent: "Urgente",
    };
    return <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[priority]}`}>{labels[priority]}</span>;
  };

  const formatDateTime = (date: Date | string) => {
    return new Date(date).toLocaleString('fr-FR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Image */}
      <div className="relative h-48 rounded-xl overflow-hidden">
        <img 
          src="/images/meetings.jpg" 
          alt="Réunions & Rendez-vous" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 to-slate-600/40 flex items-center">
          <div className="px-8">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Calendar className="h-8 w-8" />
              Réunions & Rendez-vous
            </h1>
            <p className="text-slate-100 mt-2 text-lg">
              Gestion des réunions et rendez-vous officiels
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle Réunion
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Planifier une Réunion</DialogTitle>
              <DialogDescription>Créer une nouvelle réunion ou rendez-vous</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="title">Titre *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Titre de la réunion"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="type">Type *</Label>
                  <Select value={formData.type} onValueChange={(v: any) => setFormData({ ...formData, type: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="internal">Interne</SelectItem>
                      <SelectItem value="external">Externe</SelectItem>
                      <SelectItem value="council">Conseil</SelectItem>
                      <SelectItem value="ministerial">Ministériel</SelectItem>
                      <SelectItem value="public">Public</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="priority">Priorité</Label>
                  <Select value={formData.priority} onValueChange={(v: any) => setFormData({ ...formData, priority: v })}>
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
                <div>
                  <Label htmlFor="startDateTime">Date et heure de début *</Label>
                  <Input
                    id="startDateTime"
                    type="datetime-local"
                    value={formData.startDateTime}
                    onChange={(e) => setFormData({ ...formData, startDateTime: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="endDateTime">Date et heure de fin</Label>
                  <Input
                    id="endDateTime"
                    type="datetime-local"
                    value={formData.endDateTime}
                    onChange={(e) => setFormData({ ...formData, endDateTime: e.target.value })}
                  />
                </div>
                <div className="col-span-2 flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={formData.isVirtual}
                      onCheckedChange={(v) => setFormData({ ...formData, isVirtual: v })}
                    />
                    <Label>Réunion virtuelle</Label>
                  </div>
                </div>
                {formData.isVirtual ? (
                  <div className="col-span-2">
                    <Label htmlFor="meetingLink">Lien de la réunion</Label>
                    <Input
                      id="meetingLink"
                      value={formData.meetingLink}
                      onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                ) : (
                  <div className="col-span-2">
                    <Label htmlFor="location">Lieu</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="Salle de réunion, adresse..."
                    />
                  </div>
                )}
                <div>
                  <Label htmlFor="organizer">Organisateur</Label>
                  <Input
                    id="organizer"
                    value={formData.organizer}
                    onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                    placeholder="Nom de l'organisateur"
                  />
                </div>
                <div>
                  <Label htmlFor="attendees">Participants</Label>
                  <Input
                    id="attendees"
                    value={formData.attendees}
                    onChange={(e) => setFormData({ ...formData, attendees: e.target.value })}
                    placeholder="Liste des participants"
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Ordre du jour, objectifs..."
                    rows={3}
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Notes supplémentaires..."
                    rows={2}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Créer la Réunion
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Upcoming Meetings */}
      {upcomingMeetings && upcomingMeetings.length > 0 && (
        <Card className="border-l-4 border-l-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Prochaines Réunions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingMeetings.map((meeting: any) => (
                <div key={meeting.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="text-center bg-primary/10 rounded-lg p-2 min-w-[60px]">
                      <div className="text-xs text-muted-foreground">
                        {new Date(meeting.startDateTime).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                      </div>
                      <div className="font-bold text-primary">
                        {new Date(meeting.startDateTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <div>
                      <p className="font-medium">{meeting.title}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {meeting.isVirtual ? (
                          <><Video className="h-3 w-3" /> Virtuelle</>
                        ) : (
                          <><MapPin className="h-3 w-3" /> {meeting.location || "Non spécifié"}</>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getTypeBadge(meeting.type)}
                    {getPriorityBadge(meeting.priority)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Meetings */}
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">Toutes</TabsTrigger>
          <TabsTrigger value="scheduled">Planifiées</TabsTrigger>
          <TabsTrigger value="completed">Terminées</TabsTrigger>
          <TabsTrigger value="cancelled">Annulées</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {meetings?.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Aucune réunion enregistrée</p>
                <Button className="mt-4" onClick={() => setIsDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Planifier une réunion
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {meetings?.map((meeting: any) => (
                <Card key={meeting.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-lg">{meeting.title}</h3>
                          {getStatusBadge(meeting.status)}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {formatDateTime(meeting.startDateTime)}
                          </span>
                          {meeting.isVirtual ? (
                            <span className="flex items-center gap-1">
                              <Video className="h-4 w-4" />
                              Virtuelle
                            </span>
                          ) : meeting.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {meeting.location}
                            </span>
                          )}
                          {meeting.attendees && (
                            <span className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              {meeting.attendees}
                            </span>
                          )}
                        </div>
                        {meeting.description && (
                          <p className="text-sm text-muted-foreground">{meeting.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {getTypeBadge(meeting.type)}
                        {getPriorityBadge(meeting.priority)}
                        {meeting.status === "scheduled" && (
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateMutation.mutate({ id: meeting.id, status: "completed" })}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateMutation.mutate({ id: meeting.id, status: "cancelled" })}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="scheduled">
          <div className="grid gap-4">
            {meetings?.filter((m: any) => m.status === "scheduled").map((meeting: any) => (
              <Card key={meeting.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{meeting.title}</h3>
                      <p className="text-sm text-muted-foreground">{formatDateTime(meeting.startDateTime)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {getTypeBadge(meeting.type)}
                      {getPriorityBadge(meeting.priority)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="completed">
          <div className="grid gap-4">
            {meetings?.filter((m: any) => m.status === "completed").map((meeting: any) => (
              <Card key={meeting.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{meeting.title}</h3>
                      <p className="text-sm text-muted-foreground">{formatDateTime(meeting.startDateTime)}</p>
                    </div>
                    {getStatusBadge(meeting.status)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="cancelled">
          <div className="grid gap-4">
            {meetings?.filter((m: any) => m.status === "cancelled").map((meeting: any) => (
              <Card key={meeting.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{meeting.title}</h3>
                      <p className="text-sm text-muted-foreground">{formatDateTime(meeting.startDateTime)}</p>
                    </div>
                    {getStatusBadge(meeting.status)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
