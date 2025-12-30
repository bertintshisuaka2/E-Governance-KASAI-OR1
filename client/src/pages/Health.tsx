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
  Heart, 
  Building2, 
  Users, 
  Pill, 
  Activity, 
  Plus, 
  FileText,
  AlertTriangle,
  CheckCircle2,
  Stethoscope,
  Syringe,
  Baby
} from "lucide-react";

export default function Health() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const utils = trpc.useUtils();

  const [facilityOpen, setFacilityOpen] = useState(false);

  // Queries
  const { data: facilities, isLoading: loadingFacilities } = trpc.health.getFacilities.useQuery();
  const { data: records, isLoading: loadingRecords } = trpc.health.getRecords.useQuery();
  const { data: inventory, isLoading: loadingInventory } = trpc.health.getInventory.useQuery();
  const { data: stats, isLoading: loadingStats } = trpc.health.getStats.useQuery();

  // Mutations
  const createFacility = trpc.health.createFacility.useMutation({
    onSuccess: (data) => {
      toast.success(`Établissement enregistré: ${data.facilityCode}`);
      setFacilityOpen(false);
      utils.health.getFacilities.invalidate();
      utils.health.getStats.invalidate();
    },
    onError: (error) => toast.error(error.message)
  });

  const handleCreateFacility = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createFacility.mutate({
      name: formData.get('name') as string,
      type: formData.get('type') as 'hospital' | 'health_center' | 'clinic' | 'pharmacy',
      address: formData.get('address') as string,
      territory: formData.get('territory') as string,
      directorName: formData.get('directorName') as string,
      phone: formData.get('phone') as string,
      bedCount: parseInt(formData.get('bedCount') as string) || undefined,
      staffCount: parseInt(formData.get('staffCount') as string) || undefined,
    });
  };

  const getFacilityIcon = (type: string) => {
    switch (type) {
      case 'hospital': return Building2;
      case 'health_center': return Heart;
      case 'clinic': return Stethoscope;
      case 'pharmacy': return Pill;
      case 'laboratory': return Activity;
      default: return Building2;
    }
  };

  const getFacilityLabel = (type: string) => {
    switch (type) {
      case 'hospital': return 'Hôpital';
      case 'health_center': return 'Centre de Santé';
      case 'clinic': return 'Clinique';
      case 'pharmacy': return 'Pharmacie';
      case 'laboratory': return 'Laboratoire';
      default: return type;
    }
  };

  const getStockStatus = (quantity: number | null, minStock: number) => {
    const qty = quantity || 0;
    if (qty <= 0) return { label: 'Rupture', variant: 'destructive' as const, icon: AlertTriangle };
    if (qty <= minStock) return { label: 'Bas', variant: 'secondary' as const, icon: AlertTriangle };
    return { label: 'OK', variant: 'default' as const, icon: CheckCircle2 };
  };

  return (
    <div className="space-y-6">
      {/* Header Image */}
      <div className="relative h-48 rounded-xl overflow-hidden">
        <img 
          src="/images/health.jpg" 
          alt="Santé Digitale" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-red-900/80 to-red-600/40 flex items-center">
          <div className="px-8">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Heart className="h-8 w-8" />
              Santé Digitale Kasaï
            </h1>
            <p className="text-red-100 mt-2 text-lg">
              Gestion des établissements de santé et dossiers médicaux
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4">
        {isAdmin && (
          <Dialog open={facilityOpen} onOpenChange={setFacilityOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Building2 className="h-4 w-4 mr-2" />
                Nouvel Établissement
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <form onSubmit={handleCreateFacility}>
                <DialogHeader>
                  <DialogTitle>Enregistrer un Établissement</DialogTitle>
                  <DialogDescription>
                    Ajouter un établissement de santé au système
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Nom de l'Établissement *</Label>
                    <Input id="name" name="name" required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="type">Type</Label>
                      <Select name="type" defaultValue="health_center">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hospital">Hôpital</SelectItem>
                          <SelectItem value="health_center">Centre de Santé</SelectItem>
                          <SelectItem value="clinic">Clinique</SelectItem>
                          <SelectItem value="pharmacy">Pharmacie</SelectItem>
                          <SelectItem value="laboratory">Laboratoire</SelectItem>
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
                      <Label htmlFor="directorName">Directeur</Label>
                      <Input id="directorName" name="directorName" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="phone">Téléphone</Label>
                      <Input id="phone" name="phone" type="tel" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="bedCount">Nombre de Lits</Label>
                      <Input id="bedCount" name="bedCount" type="number" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="staffCount">Personnel</Label>
                      <Input id="staffCount" name="staffCount" type="number" />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createFacility.isPending}>
                    {createFacility.isPending ? "Enregistrement..." : "Enregistrer"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="module-health">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Building2 className="h-8 w-8 text-red-600" />
              <div>
                {loadingStats ? (
                  <Skeleton className="h-7 w-16" />
                ) : (
                  <p className="text-2xl font-bold">{stats?.totalFacilities || 0}</p>
                )}
                <p className="text-xs text-muted-foreground">Établissements</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-health">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-red-600" />
              <div>
                <p className="text-2xl font-bold">0</p>
                <p className="text-xs text-muted-foreground">Personnel</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-health">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-red-600" />
              <div>
                <p className="text-2xl font-bold">{stats?.totalRecords?.toLocaleString() || 0}</p>
                <p className="text-xs text-muted-foreground">Dossiers Médicaux</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-health">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Activity className="h-8 w-8 text-red-600" />
              <div>
                <p className="text-2xl font-bold">{stats?.totalBeds || 0}</p>
                <p className="text-xs text-muted-foreground">Lits Disponibles</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="facilities" className="space-y-4">
        <TabsList>
          <TabsTrigger value="facilities">Établissements</TabsTrigger>
          <TabsTrigger value="records">Dossiers Médicaux</TabsTrigger>
          <TabsTrigger value="pharmacy">Pharmacie</TabsTrigger>
          <TabsTrigger value="statistics">Statistiques</TabsTrigger>
        </TabsList>

        <TabsContent value="facilities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Établissements de Santé</CardTitle>
              <CardDescription>Réseau sanitaire de la province</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingFacilities ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : facilities?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Building2 className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun établissement enregistré</p>
                  {isAdmin && <p className="text-sm">Cliquez sur "Nouvel Établissement" pour commencer</p>}
                </div>
              ) : (
                <div className="space-y-3">
                  {facilities?.map((facility) => {
                    const FacilityIcon = getFacilityIcon(facility.type);
                    return (
                      <div key={facility.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center">
                            <FacilityIcon className="h-5 w-5 text-red-600" />
                          </div>
                          <div>
                            <p className="font-medium">{facility.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {facility.facilityCode} • {facility.territory || 'N/A'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right text-sm">
                            <p>{facility.bedCount || 0} lits</p>
                            <p className="text-muted-foreground">{facility.staffCount || 0} personnel</p>
                          </div>
                          <Badge variant="default">
                            {getFacilityLabel(facility.type)}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="records" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Dossiers Médicaux Électroniques</CardTitle>
              <CardDescription>Gestion des dossiers patients</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingRecords ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : records?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun dossier médical enregistré</p>
                  <p className="text-sm">Les dossiers sont créés lors des consultations</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {records?.slice(0, 10).map((record) => (
                    <div key={record.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center">
                          <FileText className="h-5 w-5 text-red-600" />
                        </div>
                        <div>
                          <p className="font-medium">{record.recordNumber}</p>
                          <p className="text-sm text-muted-foreground">
                            {record.diagnosis || 'Consultation générale'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline">Consultation</Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(record.visitDate).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pharmacy" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Inventaire Pharmaceutique</CardTitle>
              <CardDescription>Stock de médicaments et fournitures</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingInventory ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : inventory?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Pill className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun inventaire enregistré</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {inventory?.map((item) => {
                    const stockStatus = getStockStatus(item.quantity || 0, item.reorderLevel || 10);
                    const StatusIcon = stockStatus.icon;
                    return (
                      <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Pill className="h-8 w-8 text-red-600" />
                          <div>
                            <p className="font-medium">{item.medicationName}</p>
                            <p className="text-sm text-muted-foreground">
                              {item.category} • {item.unit}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="font-medium">{item.quantity || 0} {item.unit || 'unités'}</p>
                            <p className="text-xs text-muted-foreground">
                              Min: {item.reorderLevel || 10}
                            </p>
                          </div>
                          <Badge variant={stockStatus.variant} className="gap-1">
                            <StatusIcon className="h-3 w-3" />
                            {stockStatus.label}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="statistics" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Résumé des Établissements</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingStats ? (
                  <div className="space-y-3">
                    {[1,2,3].map(i => <Skeleton key={i} className="h-10 w-full" />)}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-red-600" />
                        <span className="text-sm">Total Établissements</span>
                      </div>
                      <Badge variant="outline">{stats?.totalFacilities || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4 text-blue-600" />
                        <span className="text-sm">Lits Disponibles</span>
                      </div>
                      <Badge variant="outline">{stats?.totalBeds || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-green-600" />
                        <span className="text-sm">Dossiers Médicaux</span>
                      </div>
                      <Badge variant="outline">{stats?.totalRecords || 0}</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                        <span className="text-sm">Médicaments en Rupture</span>
                      </div>
                      <Badge variant="destructive">{stats?.lowStockItems || 0}</Badge>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Indicateurs de Santé</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Syringe className="h-4 w-4 text-blue-600" />
                      <span className="text-sm">Vaccinations</span>
                    </div>
                    <span className="font-medium">En cours</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Baby className="h-4 w-4 text-pink-600" />
                      <span className="text-sm">Santé Maternelle</span>
                    </div>
                    <span className="font-medium">Suivi actif</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-green-600" />
                      <span className="text-sm">Maladies Chroniques</span>
                    </div>
                    <span className="font-medium">Programme en place</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
