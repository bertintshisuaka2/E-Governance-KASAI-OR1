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
import { Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed, Plus, Clock, CheckCircle, AlertCircle, Loader2, Building, User } from "lucide-react";
import { toast } from "sonner";

export default function PhoneCalls() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    direction: "incoming" as "incoming" | "outgoing" | "missed",
    contactName: "",
    contactPhone: "",
    contactOrganization: "",
    subject: "",
    notes: "",
    callDateTime: "",
    duration: 0,
    status: "pending" as "pending" | "completed" | "to_call_back" | "no_answer",
    priority: "normal" as "low" | "normal" | "high" | "urgent",
    followUpRequired: false,
    followUpDate: "",
  });

  const utils = trpc.useUtils();
  const { data: calls, isLoading } = trpc.phoneCalls.getAll.useQuery();
  const { data: pendingCallbacks } = trpc.phoneCalls.getPendingCallbacks.useQuery();
  
  const createMutation = trpc.phoneCalls.create.useMutation({
    onSuccess: () => {
      toast.success("Appel enregistré avec succès");
      setIsDialogOpen(false);
      setFormData({
        direction: "incoming",
        contactName: "",
        contactPhone: "",
        contactOrganization: "",
        subject: "",
        notes: "",
        callDateTime: "",
        duration: 0,
        status: "pending",
        priority: "normal",
        followUpRequired: false,
        followUpDate: "",
      });
      utils.phoneCalls.getAll.invalidate();
      utils.phoneCalls.getPendingCallbacks.invalidate();
    },
    onError: (error) => {
      toast.error("Erreur lors de l'enregistrement: " + error.message);
    },
  });

  const updateMutation = trpc.phoneCalls.update.useMutation({
    onSuccess: () => {
      toast.success("Appel mis à jour");
      utils.phoneCalls.getAll.invalidate();
      utils.phoneCalls.getPendingCallbacks.invalidate();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      duration: formData.duration || undefined,
      followUpDate: formData.followUpDate || undefined,
    });
  };

  const getDirectionIcon = (direction: string) => {
    switch (direction) {
      case "incoming":
        return <PhoneIncoming className="h-4 w-4 text-green-600" />;
      case "outgoing":
        return <PhoneOutgoing className="h-4 w-4 text-blue-600" />;
      case "missed":
        return <PhoneMissed className="h-4 w-4 text-red-600" />;
      default:
        return <Phone className="h-4 w-4" />;
    }
  };

  const getDirectionLabel = (direction: string) => {
    switch (direction) {
      case "incoming": return "Entrant";
      case "outgoing": return "Sortant";
      case "missed": return "Manqué";
      default: return direction;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
      pending: { variant: "secondary", label: "En attente" },
      completed: { variant: "outline", label: "Terminé" },
      to_call_back: { variant: "default", label: "À rappeler" },
      no_answer: { variant: "destructive", label: "Pas de réponse" },
    };
    const style = styles[status] || styles.pending;
    return <Badge variant={style.variant}>{style.label}</Badge>;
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

  const formatDuration = (minutes: number | null) => {
    if (!minutes) return "-";
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}min`;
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
          src="/images/phonecalls.jpg" 
          alt="Appels Téléphoniques" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-teal-900/80 to-teal-600/40 flex items-center">
          <div className="px-8">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Phone className="h-8 w-8" />
              Appels Téléphoniques
            </h1>
            <p className="text-teal-100 mt-2 text-lg">
              Gestion des appels reçus et à effectuer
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
              Nouvel Appel
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Enregistrer un Appel</DialogTitle>
              <DialogDescription>Enregistrer un appel téléphonique reçu ou à effectuer</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="direction">Direction *</Label>
                  <Select value={formData.direction} onValueChange={(v: any) => setFormData({ ...formData, direction: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="incoming">
                        <span className="flex items-center gap-2">
                          <PhoneIncoming className="h-4 w-4 text-green-600" /> Entrant
                        </span>
                      </SelectItem>
                      <SelectItem value="outgoing">
                        <span className="flex items-center gap-2">
                          <PhoneOutgoing className="h-4 w-4 text-blue-600" /> Sortant
                        </span>
                      </SelectItem>
                      <SelectItem value="missed">
                        <span className="flex items-center gap-2">
                          <PhoneMissed className="h-4 w-4 text-red-600" /> Manqué
                        </span>
                      </SelectItem>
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
                  <Label htmlFor="contactName">Nom du contact *</Label>
                  <Input
                    id="contactName"
                    value={formData.contactName}
                    onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                    placeholder="Nom complet"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contactPhone">Téléphone *</Label>
                  <Input
                    id="contactPhone"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    placeholder="+243..."
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contactOrganization">Organisation</Label>
                  <Input
                    id="contactOrganization"
                    value={formData.contactOrganization}
                    onChange={(e) => setFormData({ ...formData, contactOrganization: e.target.value })}
                    placeholder="Entreprise, ministère..."
                  />
                </div>
                <div>
                  <Label htmlFor="callDateTime">Date et heure *</Label>
                  <Input
                    id="callDateTime"
                    type="datetime-local"
                    value={formData.callDateTime}
                    onChange={(e) => setFormData({ ...formData, callDateTime: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="duration">Durée (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={formData.duration || ""}
                    onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="status">Statut</Label>
                  <Select value={formData.status} onValueChange={(v: any) => setFormData({ ...formData, status: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">En attente</SelectItem>
                      <SelectItem value="completed">Terminé</SelectItem>
                      <SelectItem value="to_call_back">À rappeler</SelectItem>
                      <SelectItem value="no_answer">Pas de réponse</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label htmlFor="subject">Sujet</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Objet de l'appel"
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Détails de la conversation..."
                    rows={3}
                  />
                </div>
                <div className="col-span-2 flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={formData.followUpRequired}
                      onCheckedChange={(v) => setFormData({ ...formData, followUpRequired: v })}
                    />
                    <Label>Suivi requis</Label>
                  </div>
                </div>
                {formData.followUpRequired && (
                  <div className="col-span-2">
                    <Label htmlFor="followUpDate">Date de suivi</Label>
                    <Input
                      id="followUpDate"
                      type="date"
                      value={formData.followUpDate}
                      onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
                    />
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Enregistrer
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Pending Callbacks */}
      {pendingCallbacks && pendingCallbacks.length > 0 && (
        <Card className="border-l-4 border-l-orange-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              Rappels en Attente ({pendingCallbacks.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingCallbacks.map((call: any) => (
                <div key={call.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-orange-100 rounded-full">
                      <Phone className="h-4 w-4 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-medium">{call.contactName}</p>
                      <p className="text-sm text-muted-foreground">{call.contactPhone}</p>
                      {call.subject && <p className="text-sm">{call.subject}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {call.followUpDate && (
                      <span className="text-sm text-muted-foreground">
                        {new Date(call.followUpDate).toLocaleDateString('fr-FR')}
                      </span>
                    )}
                    <Button
                      size="sm"
                      onClick={() => updateMutation.mutate({ id: call.id, status: "completed" })}
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Fait
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Calls */}
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">Tous</TabsTrigger>
          <TabsTrigger value="incoming">Entrants</TabsTrigger>
          <TabsTrigger value="outgoing">Sortants</TabsTrigger>
          <TabsTrigger value="missed">Manqués</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {calls?.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Phone className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Aucun appel enregistré</p>
                <Button className="mt-4" onClick={() => setIsDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Enregistrer un appel
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {calls?.map((call: any) => (
                <Card key={call.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-muted rounded-full">
                          {getDirectionIcon(call.direction)}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{call.contactName}</h3>
                            {getStatusBadge(call.status)}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {call.contactPhone}
                            </span>
                            {call.contactOrganization && (
                              <span className="flex items-center gap-1">
                                <Building className="h-3 w-3" />
                                {call.contactOrganization}
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatDateTime(call.callDateTime)}
                            </span>
                            {call.duration && (
                              <span>{formatDuration(call.duration)}</span>
                            )}
                          </div>
                          {call.subject && (
                            <p className="text-sm"><strong>Sujet:</strong> {call.subject}</p>
                          )}
                          {call.notes && (
                            <p className="text-sm text-muted-foreground">{call.notes}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{getDirectionLabel(call.direction)}</Badge>
                        {getPriorityBadge(call.priority)}
                        {call.status !== "completed" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateMutation.mutate({ id: call.id, status: "completed" })}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {["incoming", "outgoing", "missed"].map((direction) => (
          <TabsContent key={direction} value={direction}>
            <div className="grid gap-4">
              {calls?.filter((c: any) => c.direction === direction).map((call: any) => (
                <Card key={call.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-muted rounded-full">
                          {getDirectionIcon(call.direction)}
                        </div>
                        <div>
                          <h3 className="font-semibold">{call.contactName}</h3>
                          <p className="text-sm text-muted-foreground">{call.contactPhone}</p>
                          <p className="text-sm text-muted-foreground">{formatDateTime(call.callDateTime)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(call.status)}
                        {getPriorityBadge(call.priority)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
