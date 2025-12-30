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
import { Plane, Car, Ship, Train, MapPin, Calendar, Users, DollarSign, Plus, CheckCircle, XCircle, Clock, Loader2, FileText } from "lucide-react";
import { toast } from "sonner";

export default function Trips() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    purpose: "",
    type: "official" as "official" | "inspection" | "conference" | "diplomatic" | "other",
    destination: "",
    departureLocation: "",
    departureDate: "",
    returnDate: "",
    travelers: "",
    transportMode: "car" as "car" | "plane" | "boat" | "train" | "other",
    accommodationDetails: "",
    estimatedBudget: "",
  });

  const utils = trpc.useUtils();
  const { data: trips, isLoading } = trpc.trips.getAll.useQuery();
  const { data: upcomingTrips } = trpc.trips.getUpcoming.useQuery({ limit: 5 });
  
  const createMutation = trpc.trips.create.useMutation({
    onSuccess: () => {
      toast.success("Voyage créé avec succès");
      setIsDialogOpen(false);
      setFormData({
        title: "",
        purpose: "",
        type: "official",
        destination: "",
        departureLocation: "",
        departureDate: "",
        returnDate: "",
        travelers: "",
        transportMode: "car",
        accommodationDetails: "",
        estimatedBudget: "",
      });
      utils.trips.getAll.invalidate();
      utils.trips.getUpcoming.invalidate();
    },
    onError: (error) => {
      toast.error("Erreur lors de la création: " + error.message);
    },
  });

  const updateMutation = trpc.trips.update.useMutation({
    onSuccess: () => {
      toast.success("Voyage mis à jour");
      utils.trips.getAll.invalidate();
      utils.trips.getUpcoming.invalidate();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      returnDate: formData.returnDate || undefined,
      estimatedBudget: formData.estimatedBudget || undefined,
    });
  };

  const getTransportIcon = (mode: string) => {
    switch (mode) {
      case "plane": return <Plane className="h-4 w-4" />;
      case "car": return <Car className="h-4 w-4" />;
      case "boat": return <Ship className="h-4 w-4" />;
      case "train": return <Train className="h-4 w-4" />;
      default: return <Car className="h-4 w-4" />;
    }
  };

  const getTransportLabel = (mode: string) => {
    const labels: Record<string, string> = {
      car: "Voiture",
      plane: "Avion",
      boat: "Bateau",
      train: "Train",
      other: "Autre",
    };
    return labels[mode] || mode;
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ReactNode; label: string }> = {
      planned: { variant: "secondary", icon: <Clock className="h-3 w-3" />, label: "Planifié" },
      approved: { variant: "default", icon: <CheckCircle className="h-3 w-3" />, label: "Approuvé" },
      in_progress: { variant: "default", icon: <Plane className="h-3 w-3" />, label: "En cours" },
      completed: { variant: "outline", icon: <CheckCircle className="h-3 w-3" />, label: "Terminé" },
      cancelled: { variant: "destructive", icon: <XCircle className="h-3 w-3" />, label: "Annulé" },
    };
    const style = styles[status] || styles.planned;
    return (
      <Badge variant={style.variant} className="flex items-center gap-1">
        {style.icon}
        {style.label}
      </Badge>
    );
  };

  const getTypeBadge = (type: string) => {
    const labels: Record<string, string> = {
      official: "Officiel",
      inspection: "Inspection",
      conference: "Conférence",
      diplomatic: "Diplomatique",
      other: "Autre",
    };
    return <Badge variant="outline">{labels[type] || type}</Badge>;
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      dateStyle: 'medium',
    });
  };

  const formatCurrency = (amount: string | number | null) => {
    if (!amount) return "-";
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'CDF',
      minimumFractionDigits: 0,
    }).format(Number(amount));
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
          src="/images/trips.jpg" 
          alt="Déplacements & Missions" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-sky-900/80 to-sky-600/40 flex items-center">
          <div className="px-8">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Plane className="h-8 w-8" />
              Déplacements & Missions
            </h1>
            <p className="text-sky-100 mt-2 text-lg">
              Gestion des voyages officiels et missions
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
              Nouveau Voyage
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Planifier un Voyage</DialogTitle>
              <DialogDescription>Créer un nouveau voyage ou mission officielle</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="title">Titre du voyage *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Mission à Kinshasa, Visite d'inspection..."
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
                      <SelectItem value="official">Officiel</SelectItem>
                      <SelectItem value="inspection">Inspection</SelectItem>
                      <SelectItem value="conference">Conférence</SelectItem>
                      <SelectItem value="diplomatic">Diplomatique</SelectItem>
                      <SelectItem value="other">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="transportMode">Mode de transport</Label>
                  <Select value={formData.transportMode} onValueChange={(v: any) => setFormData({ ...formData, transportMode: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="car">
                        <span className="flex items-center gap-2"><Car className="h-4 w-4" /> Voiture</span>
                      </SelectItem>
                      <SelectItem value="plane">
                        <span className="flex items-center gap-2"><Plane className="h-4 w-4" /> Avion</span>
                      </SelectItem>
                      <SelectItem value="boat">
                        <span className="flex items-center gap-2"><Ship className="h-4 w-4" /> Bateau</span>
                      </SelectItem>
                      <SelectItem value="train">
                        <span className="flex items-center gap-2"><Train className="h-4 w-4" /> Train</span>
                      </SelectItem>
                      <SelectItem value="other">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="departureLocation">Lieu de départ</Label>
                  <Input
                    id="departureLocation"
                    value={formData.departureLocation}
                    onChange={(e) => setFormData({ ...formData, departureLocation: e.target.value })}
                    placeholder="Kananga, Tshikapa..."
                  />
                </div>
                <div>
                  <Label htmlFor="destination">Destination *</Label>
                  <Input
                    id="destination"
                    value={formData.destination}
                    onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                    placeholder="Kinshasa, Lubumbashi..."
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="departureDate">Date de départ *</Label>
                  <Input
                    id="departureDate"
                    type="date"
                    value={formData.departureDate}
                    onChange={(e) => setFormData({ ...formData, departureDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="returnDate">Date de retour</Label>
                  <Input
                    id="returnDate"
                    type="date"
                    value={formData.returnDate}
                    onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="travelers">Voyageurs</Label>
                  <Input
                    id="travelers"
                    value={formData.travelers}
                    onChange={(e) => setFormData({ ...formData, travelers: e.target.value })}
                    placeholder="Noms des participants"
                  />
                </div>
                <div>
                  <Label htmlFor="estimatedBudget">Budget estimé (CDF)</Label>
                  <Input
                    id="estimatedBudget"
                    type="number"
                    value={formData.estimatedBudget}
                    onChange={(e) => setFormData({ ...formData, estimatedBudget: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="purpose">Objectif du voyage</Label>
                  <Textarea
                    id="purpose"
                    value={formData.purpose}
                    onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                    placeholder="Décrivez l'objectif et les activités prévues..."
                    rows={3}
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="accommodationDetails">Détails d'hébergement</Label>
                  <Textarea
                    id="accommodationDetails"
                    value={formData.accommodationDetails}
                    onChange={(e) => setFormData({ ...formData, accommodationDetails: e.target.value })}
                    placeholder="Hôtel, adresse, réservations..."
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
                  Créer le Voyage
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Upcoming Trips */}
      {upcomingTrips && upcomingTrips.length > 0 && (
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plane className="h-5 w-5 text-blue-500" />
              Prochains Voyages
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingTrips.map((trip: any) => (
                <div key={trip.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-blue-100 rounded-full">
                      {getTransportIcon(trip.transportMode)}
                    </div>
                    <div>
                      <p className="font-medium">{trip.title}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {trip.departureLocation && `${trip.departureLocation} → `}{trip.destination}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {formatDate(trip.departureDate)}
                        {trip.returnDate && ` - ${formatDate(trip.returnDate)}`}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getTypeBadge(trip.type)}
                    {getStatusBadge(trip.status)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Trips */}
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">Tous</TabsTrigger>
          <TabsTrigger value="planned">Planifiés</TabsTrigger>
          <TabsTrigger value="approved">Approuvés</TabsTrigger>
          <TabsTrigger value="completed">Terminés</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {trips?.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Plane className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Aucun voyage enregistré</p>
                <Button className="mt-4" onClick={() => setIsDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Planifier un voyage
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {trips?.map((trip: any) => (
                <Card key={trip.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-muted rounded-lg">
                          {getTransportIcon(trip.transportMode)}
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-lg">{trip.title}</h3>
                            {getStatusBadge(trip.status)}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {trip.departureLocation && `${trip.departureLocation} → `}{trip.destination}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {formatDate(trip.departureDate)}
                              {trip.returnDate && ` - ${formatDate(trip.returnDate)}`}
                            </span>
                            {trip.travelers && (
                              <span className="flex items-center gap-1">
                                <Users className="h-4 w-4" />
                                {trip.travelers}
                              </span>
                            )}
                          </div>
                          {trip.purpose && (
                            <p className="text-sm text-muted-foreground">{trip.purpose}</p>
                          )}
                          <div className="flex items-center gap-4 text-sm">
                            {trip.estimatedBudget && (
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-4 w-4" />
                                Budget: {formatCurrency(trip.estimatedBudget)}
                              </span>
                            )}
                            {trip.actualCost && (
                              <span className="flex items-center gap-1 text-green-600">
                                Coût réel: {formatCurrency(trip.actualCost)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-2">
                          {getTypeBadge(trip.type)}
                          <Badge variant="outline" className="flex items-center gap-1">
                            {getTransportIcon(trip.transportMode)}
                            {getTransportLabel(trip.transportMode)}
                          </Badge>
                        </div>
                        {trip.status === "planned" && (
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateMutation.mutate({ id: trip.id, status: "approved" })}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Approuver
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateMutation.mutate({ id: trip.id, status: "cancelled" })}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                        {trip.status === "approved" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateMutation.mutate({ id: trip.id, status: "in_progress" })}
                          >
                            <Plane className="h-4 w-4 mr-1" />
                            Démarrer
                          </Button>
                        )}
                        {trip.status === "in_progress" && (
                          <Button
                            size="sm"
                            onClick={() => updateMutation.mutate({ id: trip.id, status: "completed" })}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Terminer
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

        {["planned", "approved", "completed"].map((status) => (
          <TabsContent key={status} value={status}>
            <div className="grid gap-4">
              {trips?.filter((t: any) => t.status === status).map((trip: any) => (
                <Card key={trip.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-muted rounded-full">
                          {getTransportIcon(trip.transportMode)}
                        </div>
                        <div>
                          <h3 className="font-semibold">{trip.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {trip.destination} • {formatDate(trip.departureDate)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getTypeBadge(trip.type)}
                        {getStatusBadge(trip.status)}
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
