import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useState } from "react";
import { 
  Plus, 
  MapPin, 
  Route, 
  Car, 
  Bike, 
  Bus, 
  Truck,
  CreditCard,
  Banknote,
  Smartphone,
  TrendingUp,
  Building2,
  Receipt
} from "lucide-react";

const vehicleTypeLabels: Record<string, string> = {
  moto: "Moto",
  voiture: "Voiture",
  minibus: "Minibus",
  bus: "Bus",
  camion_leger: "Camion Léger",
  camion_lourd: "Camion Lourd",
  remorque: "Remorque"
};

const vehicleTypeIcons: Record<string, any> = {
  moto: Bike,
  voiture: Car,
  minibus: Bus,
  bus: Bus,
  camion_leger: Truck,
  camion_lourd: Truck,
  remorque: Truck
};

const paymentMethodLabels: Record<string, string> = {
  cash: "Espèces",
  mobile_money: "Mobile Money",
  card: "Carte"
};

const paymentMethodIcons: Record<string, any> = {
  cash: Banknote,
  mobile_money: Smartphone,
  card: CreditCard
};

export default function Peages() {
  const { user } = useAuth();
  const [isAddStationOpen, setIsAddStationOpen] = useState(false);
  const [isAddPaymentOpen, setIsAddPaymentOpen] = useState(false);
  const [selectedStation, setSelectedStation] = useState<number | null>(null);
  
  const { data: stats, isLoading: statsLoading } = trpc.peages.getStats.useQuery();
  const { data: stations, isLoading: stationsLoading, refetch: refetchStations } = trpc.peages.getAllStations.useQuery();
  const { data: payments, isLoading: paymentsLoading, refetch: refetchPayments } = trpc.peages.getAllPayments.useQuery();
  
  const createStationMutation = trpc.peages.createStation.useMutation({
    onSuccess: () => {
      toast.success("Station de péage créée avec succès");
      setIsAddStationOpen(false);
      refetchStations();
    },
    onError: (error) => {
      toast.error(error.message || "Erreur lors de la création");
    }
  });
  
  const createPaymentMutation = trpc.peages.createPayment.useMutation({
    onSuccess: (data) => {
      toast.success(`Paiement enregistré - Reçu: ${data.receiptNumber}`);
      setIsAddPaymentOpen(false);
      refetchPayments();
    },
    onError: (error) => {
      toast.error(error.message || "Erreur lors de l'enregistrement");
    }
  });

  const handleCreateStation = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createStationMutation.mutate({
      name: formData.get("name") as string,
      location: formData.get("location") as string,
      route: formData.get("route") as string,
      type: formData.get("type") as "national" | "provincial" | "local",
      dailyTarget: parseInt(formData.get("dailyTarget") as string) || 0,
    });
  };

  const handleCreatePayment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createPaymentMutation.mutate({
      stationId: parseInt(formData.get("stationId") as string),
      vehicleType: formData.get("vehicleType") as any,
      plateNumber: formData.get("plateNumber") as string || undefined,
      amount: parseInt(formData.get("amount") as string),
      paymentMethod: formData.get("paymentMethod") as "cash" | "mobile_money" | "card",
      notes: formData.get("notes") as string || undefined,
    });
  };

  const isAdmin = user?.role === 'admin';

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header with Image */}
        <div className="relative h-48 rounded-xl overflow-hidden">
          <img 
            src="/images/finance.jpg" 
            alt="Péages" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-amber-900/90 to-amber-700/50 flex items-center">
            <div className="px-8 text-white">
              <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                <Route className="h-8 w-8" />
                Péages - Taxes Routières
              </h1>
              <p className="text-lg opacity-90 mt-2">
                Gestion des postes de péage et collecte des taxes routières
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <Building2 className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Stations</p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-12" />
                  ) : (
                    <p className="text-xl font-bold">{stats?.totalStations || 0}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Actives</p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-12" />
                  ) : (
                    <p className="text-xl font-bold">{stats?.activeStations || 0}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Banknote className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Recettes Totales</p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-20" />
                  ) : (
                    <p className="text-xl font-bold">{(stats?.totalRevenue || 0).toLocaleString()} CDF</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Receipt className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Aujourd'hui</p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-20" />
                  ) : (
                    <p className="text-xl font-bold">{(stats?.todayRevenue || 0).toLocaleString()} CDF</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-cyan-100 rounded-lg">
                  <Car className="h-5 w-5 text-cyan-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Transactions</p>
                  {statsLoading ? (
                    <Skeleton className="h-6 w-12" />
                  ) : (
                    <p className="text-xl font-bold">{stats?.totalPayments || 0}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="stations" className="space-y-4">
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="stations">Stations de Péage</TabsTrigger>
              <TabsTrigger value="payments">Paiements</TabsTrigger>
            </TabsList>
            
            <div className="flex gap-2">
              {isAdmin && (
                <Dialog open={isAddStationOpen} onOpenChange={setIsAddStationOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Nouvelle Station
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Ajouter une Station de Péage</DialogTitle>
                      <DialogDescription>
                        Créez un nouveau poste de péage pour la collecte des taxes routières
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateStation}>
                      <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                          <Label htmlFor="name">Nom de la Station</Label>
                          <Input id="name" name="name" placeholder="Ex: Péage Mbujimayi-Est" required />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="location">Localisation</Label>
                          <Input id="location" name="location" placeholder="Ex: Sortie Est de Mbujimayi" required />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="route">Route</Label>
                          <Input id="route" name="route" placeholder="Ex: Mbujimayi - Kananga" required />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="type">Type</Label>
                          <Select name="type" defaultValue="provincial">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="national">National</SelectItem>
                              <SelectItem value="provincial">Provincial</SelectItem>
                              <SelectItem value="local">Local</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="dailyTarget">Objectif Journalier (CDF)</Label>
                          <Input id="dailyTarget" name="dailyTarget" type="number" placeholder="Ex: 500000" />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={createStationMutation.isPending}>
                          {createStationMutation.isPending ? "Création..." : "Créer la Station"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              )}
              
              <Dialog open={isAddPaymentOpen} onOpenChange={setIsAddPaymentOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Enregistrer Paiement
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Enregistrer un Paiement</DialogTitle>
                    <DialogDescription>
                      Enregistrez un nouveau paiement de péage
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreatePayment}>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="stationId">Station</Label>
                        <Select name="stationId" required>
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner une station" />
                          </SelectTrigger>
                          <SelectContent>
                            {stations?.map((station) => (
                              <SelectItem key={station.id} value={station.id.toString()}>
                                {station.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="vehicleType">Type de Véhicule</Label>
                        <Select name="vehicleType" required>
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner le type" />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(vehicleTypeLabels).map(([value, label]) => (
                              <SelectItem key={value} value={value}>{label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="plateNumber">Plaque d'Immatriculation</Label>
                        <Input id="plateNumber" name="plateNumber" placeholder="Ex: KS 1234 AB" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="amount">Montant (CDF)</Label>
                        <Input id="amount" name="amount" type="number" placeholder="Ex: 5000" required />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="paymentMethod">Mode de Paiement</Label>
                        <Select name="paymentMethod" defaultValue="cash">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="cash">Espèces</SelectItem>
                            <SelectItem value="mobile_money">Mobile Money</SelectItem>
                            <SelectItem value="card">Carte</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="notes">Notes</Label>
                        <Input id="notes" name="notes" placeholder="Notes additionnelles..." />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="submit" disabled={createPaymentMutation.isPending}>
                        {createPaymentMutation.isPending ? "Enregistrement..." : "Enregistrer"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <TabsContent value="stations">
            <Card>
              <CardHeader>
                <CardTitle>Stations de Péage</CardTitle>
                <CardDescription>Liste des postes de péage actifs</CardDescription>
              </CardHeader>
              <CardContent>
                {stationsLoading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : stations?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Route className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Aucune station de péage enregistrée</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Station</TableHead>
                        <TableHead>Localisation</TableHead>
                        <TableHead>Route</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Statut</TableHead>
                        <TableHead>Objectif/Jour</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stations?.map((station) => (
                        <TableRow key={station.id}>
                          <TableCell className="font-medium">{station.name}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              {station.location}
                            </div>
                          </TableCell>
                          <TableCell>{station.route}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {station.type === 'national' ? 'National' : station.type === 'provincial' ? 'Provincial' : 'Local'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={station.status === 'active' ? 'default' : station.status === 'maintenance' ? 'secondary' : 'destructive'}>
                              {station.status === 'active' ? 'Actif' : station.status === 'maintenance' ? 'Maintenance' : 'Inactif'}
                            </Badge>
                          </TableCell>
                          <TableCell>{(station.dailyTarget || 0).toLocaleString()} CDF</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments">
            <Card>
              <CardHeader>
                <CardTitle>Historique des Paiements</CardTitle>
                <CardDescription>Derniers paiements de péage enregistrés</CardDescription>
              </CardHeader>
              <CardContent>
                {paymentsLoading ? (
                  <div className="space-y-2">
                    {[...Array(5)].map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : payments?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Aucun paiement enregistré</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Reçu</TableHead>
                        <TableHead>Véhicule</TableHead>
                        <TableHead>Plaque</TableHead>
                        <TableHead>Montant</TableHead>
                        <TableHead>Mode</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments?.slice(0, 20).map((payment) => {
                        const VehicleIcon = vehicleTypeIcons[payment.vehicleType] || Car;
                        const PaymentIcon = paymentMethodIcons[payment.paymentMethod] || Banknote;
                        return (
                          <TableRow key={payment.id}>
                            <TableCell className="font-mono text-xs">{payment.receiptNumber}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <VehicleIcon className="h-4 w-4 text-muted-foreground" />
                                {vehicleTypeLabels[payment.vehicleType]}
                              </div>
                            </TableCell>
                            <TableCell>{payment.plateNumber || "-"}</TableCell>
                            <TableCell className="font-medium">{payment.amount.toLocaleString()} CDF</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <PaymentIcon className="h-4 w-4 text-muted-foreground" />
                                {paymentMethodLabels[payment.paymentMethod]}
                              </div>
                            </TableCell>
                            <TableCell>{new Date(payment.paidAt).toLocaleString('fr-FR')}</TableCell>
                          </TableRow>
                        );
                      })}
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
