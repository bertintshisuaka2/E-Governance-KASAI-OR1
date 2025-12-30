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
  Handshake, 
  Building2, 
  Globe2, 
  Users, 
  DollarSign, 
  Plus,
  Briefcase,
  Heart,
  Flag,
  TrendingUp
} from "lucide-react";

export default function Partnerships() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const utils = trpc.useUtils();

  const [partnerOpen, setPartnerOpen] = useState(false);

  // Queries
  const { data: partnerships, isLoading: loadingPartnerships } = trpc.partnerships.getAll.useQuery();
  // Calculate stats from partnerships data
  const stats = {
    totalPartners: partnerships?.length || 0,
    totalContributions: partnerships?.reduce((sum, p) => sum + (parseInt(p.contributionValue || '0') || 0), 0) || 0,
    activePartners: partnerships?.filter(p => p.status === 'active').length || 0,
    countries: new Set(partnerships?.map(p => p.country).filter(Boolean)).size || 0
  };
  const loadingStats = loadingPartnerships;

  // Mutations
  const createPartnership = trpc.partnerships.create.useMutation({
    onSuccess: () => {
      toast.success("Partenariat enregistré avec succès");
      setPartnerOpen(false);
      utils.partnerships.getAll.invalidate();
      
    },
    onError: (error) => toast.error(error.message)
  });

  const handleCreatePartnership = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createPartnership.mutate({
      partnerName: formData.get('partnerName') as string,
      type: formData.get('type') as 'private_sector' | 'diaspora' | 'international' | 'ngo' | 'government',
      country: formData.get('country') as string,
      contactPerson: formData.get('contactPerson') as string,
      contactEmail: formData.get('contactEmail') as string,
      contactPhone: formData.get('contactPhone') as string,
      description: formData.get('description') as string,
      contributionType: formData.get('contributionType') as 'financial' | 'technical' | 'equipment' | 'training' | 'other',
      contributionValue: formData.get('contributionValue') as string,
    });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'private_sector': return Building2;
      case 'diaspora': return Users;
      case 'international': return Globe2;
      case 'ngo': return Heart;
      case 'government': return Flag;
      default: return Handshake;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'private_sector': return 'Secteur Privé';
      case 'diaspora': return 'Diaspora';
      case 'international': return 'Coopération Internationale';
      case 'ngo': return 'ONG';
      case 'government': return 'Gouvernement';
      default: return type;
    }
  };

  const getContributionLabel = (type: string) => {
    switch (type) {
      case 'financial': return 'Financier';
      case 'technical': return 'Technique';
      case 'equipment': return 'Équipement';
      case 'training': return 'Formation';
      default: return 'Autre';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'pending': return 'secondary';
      case 'completed': return 'outline';
      default: return 'destructive';
    }
  };

  // Group partnerships by type
  const privateSector = partnerships?.filter(p => p.type === 'private_sector') || [];
  const diaspora = partnerships?.filter(p => p.type === 'diaspora') || [];
  const international = partnerships?.filter(p => p.type === 'international' || p.type === 'ngo' || p.type === 'government') || [];

  return (
    <div className="space-y-6">
      {/* Header Image */}
      <div className="relative h-48 rounded-xl overflow-hidden">
        <img 
          src="/images/partnerships.jpg" 
          alt="Partenariats Financiers" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/80 to-indigo-600/40 flex items-center">
          <div className="px-8">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Handshake className="h-8 w-8" />
              Partenariats Financiers
            </h1>
            <p className="text-indigo-100 mt-2 text-lg">
              Secteur privé, diaspora et coopération internationale
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4">
        {isAdmin && (
          <Dialog open={partnerOpen} onOpenChange={setPartnerOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Nouveau Partenaire
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <form onSubmit={handleCreatePartnership}>
                <DialogHeader>
                  <DialogTitle>Enregistrer un Partenaire</DialogTitle>
                  <DialogDescription>
                    Ajouter un nouveau partenaire au programme
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="partnerName">Nom du Partenaire *</Label>
                    <Input id="partnerName" name="partnerName" required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="type">Type</Label>
                      <Select name="type" defaultValue="private_sector">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="private_sector">Secteur Privé</SelectItem>
                          <SelectItem value="diaspora">Diaspora</SelectItem>
                          <SelectItem value="international">Coopération Internationale</SelectItem>
                          <SelectItem value="ngo">ONG</SelectItem>
                          <SelectItem value="government">Gouvernement</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="country">Pays</Label>
                      <Input id="country" name="country" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="contactPerson">Contact</Label>
                      <Input id="contactPerson" name="contactPerson" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="contactPhone">Téléphone</Label>
                      <Input id="contactPhone" name="contactPhone" type="tel" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="contactEmail">Email</Label>
                    <Input id="contactEmail" name="contactEmail" type="email" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="contributionType">Type de Contribution</Label>
                      <Select name="contributionType" defaultValue="financial">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="financial">Financier</SelectItem>
                          <SelectItem value="technical">Technique</SelectItem>
                          <SelectItem value="equipment">Équipement</SelectItem>
                          <SelectItem value="training">Formation</SelectItem>
                          <SelectItem value="other">Autre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="contributionValue">Valeur (USD)</Label>
                      <Input id="contributionValue" name="contributionValue" type="number" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" name="description" rows={3} />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createPartnership.isPending}>
                    {createPartnership.isPending ? "Enregistrement..." : "Enregistrer"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Handshake className="h-8 w-8 text-primary" />
              <div>
                {loadingStats ? (
                  <Skeleton className="h-7 w-16" />
                ) : (
                  <p className="text-2xl font-bold">{stats?.totalPartners || 0}</p>
                )}
                <p className="text-xs text-muted-foreground">Partenaires</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <DollarSign className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">
                  ${((stats?.totalContributions || 0) / 1000000).toFixed(1)}M
                </p>
                <p className="text-xs text-muted-foreground">Contributions</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{stats?.activePartners || 0}</p>
                <p className="text-xs text-muted-foreground">Actifs</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Globe2 className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{stats?.countries || 0}</p>
                <p className="text-xs text-muted-foreground">Pays</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">Tous</TabsTrigger>
          <TabsTrigger value="private">Secteur Privé ({privateSector.length})</TabsTrigger>
          <TabsTrigger value="diaspora">Diaspora ({diaspora.length})</TabsTrigger>
          <TabsTrigger value="international">International ({international.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Tous les Partenaires</CardTitle>
              <CardDescription>Vue d'ensemble des partenariats du programme</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingPartnerships ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : partnerships?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Handshake className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun partenaire enregistré</p>
                  {isAdmin && <p className="text-sm">Cliquez sur "Nouveau Partenaire" pour commencer</p>}
                </div>
              ) : (
                <div className="space-y-3">
                  {partnerships?.map((partner) => {
                    const TypeIcon = getTypeIcon(partner.type);
                    return (
                      <div key={partner.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <TypeIcon className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{partner.partnerName}</p>
                            <p className="text-sm text-muted-foreground">
                              {partner.country || 'RDC'} • {partner.contactPerson || 'Contact non défini'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {partner.contributionValue && (
                            <div className="text-right">
                              <p className="font-medium">${parseInt(partner.contributionValue).toLocaleString()}</p>
                              <p className="text-xs text-muted-foreground">{getContributionLabel(partner.contributionType)}</p>
                            </div>
                          )}
                          <Badge variant={getStatusColor(partner.status) as "default" | "secondary" | "outline" | "destructive"}>
                            {getTypeLabel(partner.type)}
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

        <TabsContent value="private" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Secteur Privé
              </CardTitle>
              <CardDescription>Entreprises et investisseurs privés</CardDescription>
            </CardHeader>
            <CardContent>
              {privateSector.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Building2 className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun partenaire du secteur privé</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {privateSector.map((partner) => (
                    <div key={partner.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{partner.partnerName}</p>
                        <p className="text-sm text-muted-foreground">{partner.description || 'Pas de description'}</p>
                      </div>
                      <Badge variant="outline">{getContributionLabel(partner.contributionType)}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="diaspora" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Diaspora Congolaise
              </CardTitle>
              <CardDescription>Contributions de la diaspora</CardDescription>
            </CardHeader>
            <CardContent>
              {diaspora.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun partenaire de la diaspora</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {diaspora.map((partner) => (
                    <div key={partner.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{partner.partnerName}</p>
                        <p className="text-sm text-muted-foreground">{partner.country || 'Pays non spécifié'}</p>
                      </div>
                      {partner.contributionValue && (
                        <span className="font-medium">${parseInt(partner.contributionValue).toLocaleString()}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="international" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe2 className="h-5 w-5" />
                Coopération Internationale
              </CardTitle>
              <CardDescription>Organisations internationales, ONG et gouvernements</CardDescription>
            </CardHeader>
            <CardContent>
              {international.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Globe2 className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun partenaire international</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {international.map((partner) => (
                    <div key={partner.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{partner.partnerName}</p>
                        <p className="text-sm text-muted-foreground">
                          {getTypeLabel(partner.type)} • {partner.country || 'International'}
                        </p>
                      </div>
                      <Badge variant="outline">{getContributionLabel(partner.contributionType)}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Funding Sources Overview */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Secteur Privé Local</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Opérateurs télécom</span>
                <span>Partenariat technique</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Banques/Mobile Money</span>
                <span>Infrastructure paiement</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Entreprises locales</span>
                <span>Sponsoring</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Diaspora</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Crowdfunding</span>
                <span>Plateforme dédiée</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Expertise technique</span>
                <span>Bénévolat</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Investissements</span>
                <span>Startups locales</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Coopération Internationale</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Banque Mondiale</span>
                <span>Financement</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Union Européenne</span>
                <span>Assistance technique</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Agences UN</span>
                <span>Programmes sectoriels</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
