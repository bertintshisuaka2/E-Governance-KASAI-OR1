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
import { toast } from "sonner";
import { 
  Sprout, 
  Users, 
  Wheat, 
  HandCoins, 
  Store, 
  Plus, 
  MapPin,
  Leaf,
  TrendingUp
} from "lucide-react";

export default function Agriculture() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const utils = trpc.useUtils();

  const [farmerOpen, setFarmerOpen] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [selectedFarmer, setSelectedFarmer] = useState<number | null>(null);

  // Queries
  const { data: farmers, isLoading: loadingFarmers } = trpc.agriculture.getFarmers.useQuery();
  const { data: crops, isLoading: loadingCrops } = trpc.agriculture.getCrops.useQuery();
  const { data: subsidies, isLoading: loadingSubsidies } = trpc.agriculture.getSubsidies.useQuery();
  const { data: stats, isLoading: loadingStats } = trpc.agriculture.getStats.useQuery();

  // Mutations
  const createFarmer = trpc.agriculture.createFarmer.useMutation({
    onSuccess: (data) => {
      toast.success(`Agriculteur enregistré: ${data.farmerId}`);
      setFarmerOpen(false);
      utils.agriculture.getFarmers.invalidate();
      utils.agriculture.getStats.invalidate();
    },
    onError: (error) => toast.error(error.message)
  });

  const createCrop = trpc.agriculture.createCrop.useMutation({
    onSuccess: () => {
      toast.success("Culture enregistrée avec succès");
      setCropOpen(false);
      setSelectedFarmer(null);
      utils.agriculture.getCrops.invalidate();
      utils.agriculture.getStats.invalidate();
    },
    onError: (error) => toast.error(error.message)
  });

  const handleCreateFarmer = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createFarmer.mutate({
      firstName: formData.get('firstName') as string,
      lastName: formData.get('lastName') as string,
      gender: formData.get('gender') as 'male' | 'female' | 'other',
      phone: formData.get('phone') as string,
      village: formData.get('village') as string,
      territory: formData.get('territory') as string,
      farmSize: formData.get('farmSize') as string,
      primaryCrop: formData.get('primaryCrop') as 'manioc' | 'mais' | 'riz' | 'other',
      cooperativeName: formData.get('cooperativeName') as string,
    });
  };

  const handleCreateCrop = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedFarmer) return;
    const formData = new FormData(e.currentTarget);
    createCrop.mutate({
      farmerId: selectedFarmer,
      cropType: formData.get('cropType') as 'manioc' | 'mais' | 'riz' | 'other',
      season: formData.get('season') as string,
      year: parseInt(formData.get('year') as string),
      plantedArea: formData.get('plantedArea') as string,
      expectedYield: formData.get('expectedYield') as string,
    });
  };

  const getCropIcon = (cropType: string) => {
    switch (cropType) {
      case 'manioc': return '🥔';
      case 'mais': return '🌽';
      case 'riz': return '🌾';
      default: return '🌱';
    }
  };

  const getCropColor = (cropType: string) => {
    switch (cropType) {
      case 'manioc': return 'bg-orange-100 text-orange-700';
      case 'mais': return 'bg-yellow-100 text-yellow-700';
      case 'riz': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Image */}
      <div className="relative h-48 rounded-xl overflow-hidden">
        <img src="/images/agriculture.jpg" alt="Agriculture Kasaï" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-green-900/80 to-green-700/40 flex items-center">
          <div className="px-8 text-white">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              <Sprout className="h-8 w-8" />
              Agri-Kasaï
            </h1>
            <p className="text-lg opacity-90 mt-2">
              Plateforme d'agriculture numérique du Kasaï
            </p>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 justify-end">
          <Dialog open={farmerOpen} onOpenChange={setFarmerOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Users className="h-4 w-4 mr-2" />
                Nouvel Agriculteur
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <form onSubmit={handleCreateFarmer}>
                <DialogHeader>
                  <DialogTitle>Enregistrer un Agriculteur</DialogTitle>
                  <DialogDescription>
                    Ajouter un nouvel agriculteur au registre provincial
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
                      <Label htmlFor="gender">Genre</Label>
                      <Select name="gender" defaultValue="male">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Homme</SelectItem>
                          <SelectItem value="female">Femme</SelectItem>
                          <SelectItem value="other">Autre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="phone">Téléphone</Label>
                      <Input id="phone" name="phone" type="tel" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="village">Village</Label>
                      <Input id="village" name="village" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="territory">Territoire</Label>
                      <Input id="territory" name="territory" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="farmSize">Superficie (ha)</Label>
                      <Input id="farmSize" name="farmSize" type="number" step="0.1" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="primaryCrop">Culture Principale</Label>
                      <Select name="primaryCrop" defaultValue="manioc">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="manioc">Manioc</SelectItem>
                          <SelectItem value="mais">Maïs</SelectItem>
                          <SelectItem value="riz">Riz</SelectItem>
                          <SelectItem value="other">Autre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="cooperativeName">Coopérative</Label>
                    <Input id="cooperativeName" name="cooperativeName" placeholder="Nom de la coopérative (optionnel)" />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createFarmer.isPending}>
                    {createFarmer.isPending ? "Enregistrement..." : "Enregistrer"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={cropOpen} onOpenChange={setCropOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Wheat className="h-4 w-4 mr-2" />
                Nouvelle Culture
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <form onSubmit={handleCreateCrop}>
                <DialogHeader>
                  <DialogTitle>Enregistrer une Culture</DialogTitle>
                  <DialogDescription>
                    Suivre une nouvelle culture pour un agriculteur
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="farmer">Agriculteur *</Label>
                    <Select value={selectedFarmer?.toString() || ''} onValueChange={(v) => setSelectedFarmer(parseInt(v))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un agriculteur" />
                      </SelectTrigger>
                      <SelectContent>
                        {farmers?.map((f) => (
                          <SelectItem key={f.id} value={f.id.toString()}>
                            {f.firstName} {f.lastName} ({f.farmerId})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="cropType">Type de Culture</Label>
                      <Select name="cropType" defaultValue="manioc">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="manioc">🥔 Manioc</SelectItem>
                          <SelectItem value="mais">🌽 Maïs</SelectItem>
                          <SelectItem value="riz">🌾 Riz</SelectItem>
                          <SelectItem value="other">🌱 Autre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="season">Saison</Label>
                      <Select name="season" defaultValue="A">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="A">Saison A</SelectItem>
                          <SelectItem value="B">Saison B</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="year">Année</Label>
                      <Input id="year" name="year" type="number" defaultValue={new Date().getFullYear()} />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="plantedArea">Surface (ha)</Label>
                      <Input id="plantedArea" name="plantedArea" type="number" step="0.1" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="expectedYield">Rendement (kg)</Label>
                      <Input id="expectedYield" name="expectedYield" type="number" />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createCrop.isPending || !selectedFarmer}>
                    {createCrop.isPending ? "Enregistrement..." : "Enregistrer"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="module-agriculture">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-green-600" />
              <div>
                {loadingStats ? (
                  <Skeleton className="h-7 w-16" />
                ) : (
                  <p className="text-2xl font-bold">{stats?.totalFarmers || 0}</p>
                )}
                <p className="text-xs text-muted-foreground">Agriculteurs</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-agriculture">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Wheat className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{stats?.totalCrops || 0}</p>
                <p className="text-xs text-muted-foreground">Cultures Suivies</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-agriculture">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <HandCoins className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{subsidies?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Subventions</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-agriculture">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Store className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">
                  {farmers?.filter(f => f.cooperativeName).length || 0}
                </p>
                <p className="text-xs text-muted-foreground">En Coopérative</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="farmers" className="space-y-4">
        <TabsList>
          <TabsTrigger value="farmers">Agriculteurs</TabsTrigger>
          <TabsTrigger value="crops">Cultures</TabsTrigger>
          <TabsTrigger value="subsidies">Subventions</TabsTrigger>
          <TabsTrigger value="stats">Statistiques</TabsTrigger>
        </TabsList>

        <TabsContent value="farmers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Registre des Agriculteurs</CardTitle>
              <CardDescription>Agriculteurs enregistrés dans la province</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingFarmers ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : farmers?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun agriculteur enregistré</p>
                  <p className="text-sm">Cliquez sur "Nouvel Agriculteur" pour commencer</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {farmers?.map((farmer) => (
                    <div key={farmer.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-lg">
                          {getCropIcon(farmer.primaryCrop || 'other')}
                        </div>
                        <div>
                          <p className="font-medium">{farmer.firstName} {farmer.lastName}</p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {farmer.village || 'N/A'}, {farmer.territory || 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {farmer.farmSize && (
                          <Badge variant="outline">{farmer.farmSize} ha</Badge>
                        )}
                        {farmer.primaryCrop && (
                          <Badge className={getCropColor(farmer.primaryCrop)}>
                            {farmer.primaryCrop}
                          </Badge>
                        )}
                        {farmer.subsidyEligible && (
                          <Badge variant="default" className="bg-green-600">
                            <HandCoins className="h-3 w-3 mr-1" />
                            Éligible
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="crops" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Suivi des Cultures</CardTitle>
              <CardDescription>Cultures en cours et historique</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingCrops ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : crops?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Wheat className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucune culture enregistrée</p>
                  <p className="text-sm">Cliquez sur "Nouvelle Culture" pour commencer</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {crops?.map((crop) => (
                    <div key={crop.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center text-xl">
                          {getCropIcon(crop.cropType)}
                        </div>
                        <div>
                          <p className="font-medium capitalize">{crop.cropType}</p>
                          <p className="text-sm text-muted-foreground">
                            Saison {crop.season} {crop.year} • {crop.plantedArea || '?'} ha
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {crop.expectedYield && (
                          <span className="text-sm text-muted-foreground">
                            Attendu: {crop.expectedYield} kg
                          </span>
                        )}
                        <Badge variant={
                          crop.status === 'harvested' ? 'default' :
                          crop.status === 'sold' ? 'secondary' :
                          'outline'
                        }>
                          {crop.status === 'planted' ? 'Planté' :
                           crop.status === 'growing' ? 'En croissance' :
                           crop.status === 'harvested' ? 'Récolté' : 'Vendu'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subsidies" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Programmes de Subventions</CardTitle>
              <CardDescription>Subventions agricoles et leur statut</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingSubsidies ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : subsidies?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <HandCoins className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucune subvention enregistrée</p>
                  {isAdmin && <p className="text-sm">Les administrateurs peuvent créer des programmes de subvention</p>}
                </div>
              ) : (
                <div className="space-y-3">
                  {subsidies?.map((subsidy) => (
                    <div key={subsidy.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <HandCoins className="h-8 w-8 text-green-600" />
                        <div>
                          <p className="font-medium">{subsidy.programName}</p>
                          <p className="text-sm text-muted-foreground">
                            Type: {subsidy.type} • {subsidy.amount ? `${subsidy.amount} ${subsidy.currency}` : 'En nature'}
                          </p>
                        </div>
                      </div>
                      <Badge variant={
                        subsidy.status === 'disbursed' ? 'default' :
                        subsidy.status === 'approved' ? 'secondary' :
                        subsidy.status === 'rejected' ? 'destructive' : 'outline'
                      }>
                        {subsidy.status === 'pending' ? 'En attente' :
                         subsidy.status === 'approved' ? 'Approuvé' :
                         subsidy.status === 'disbursed' ? 'Décaissé' : 'Rejeté'}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Production par Type de Culture</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingStats ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : stats?.cropsByType?.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">Aucune donnée disponible</p>
              ) : (
                <div className="space-y-4">
                  {stats?.cropsByType?.map((item, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{getCropIcon(item.cropType)}</span>
                          <span className="font-medium capitalize">{item.cropType}</span>
                        </div>
                        <Badge variant="outline">{item.count} cultures</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Surface Totale</p>
                          <p className="font-medium">{parseFloat(item.totalArea).toFixed(1)} ha</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Production Totale</p>
                          <p className="font-medium">{parseFloat(item.totalYield).toFixed(0)} kg</p>
                        </div>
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
