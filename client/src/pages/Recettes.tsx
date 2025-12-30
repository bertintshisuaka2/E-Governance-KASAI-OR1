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
  Coins, 
  Users, 
  QrCode, 
  Smartphone, 
  Plus, 
  TrendingUp,
  CreditCard,
  Building,
  Truck,
  Store,
  CheckCircle2,
  Clock,
  XCircle
} from "lucide-react";

export default function Recettes() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const utils = trpc.useUtils();

  const [taxPayerOpen, setTaxPayerOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [selectedTaxPayer, setSelectedTaxPayer] = useState<number | null>(null);

  // Queries
  const { data: taxPayers, isLoading: loadingTaxPayers } = trpc.recettes.getTaxPayers.useQuery();
  const { data: payments, isLoading: loadingPayments } = trpc.recettes.getPayments.useQuery();
  const { data: stats, isLoading: loadingStats } = trpc.recettes.getRevenueStats.useQuery();

  // Mutations
  const createTaxPayer = trpc.recettes.createTaxPayer.useMutation({
    onSuccess: (data) => {
      toast.success(`Contribuable créé: ${data.taxId}`);
      setTaxPayerOpen(false);
      utils.recettes.getTaxPayers.invalidate();
    },
    onError: (error) => toast.error(error.message)
  });

  const createPayment = trpc.recettes.createPayment.useMutation({
    onSuccess: (data) => {
      toast.success(`Paiement enregistré: ${data.transactionId}`);
      setPaymentOpen(false);
      setSelectedTaxPayer(null);
      utils.recettes.getPayments.invalidate();
      utils.recettes.getRevenueStats.invalidate();
    },
    onError: (error) => toast.error(error.message)
  });

  const handleCreateTaxPayer = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createTaxPayer.mutate({
      name: formData.get('name') as string,
      type: formData.get('type') as 'individual' | 'business',
      businessType: formData.get('businessType') as string,
      address: formData.get('address') as string,
      phone: formData.get('phone') as string,
      email: formData.get('email') as string,
      sector: formData.get('sector') as 'market' | 'transport' | 'commerce' | 'other',
    });
  };

  const handleCreatePayment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedTaxPayer) return;
    const formData = new FormData(e.currentTarget);
    createPayment.mutate({
      taxPayerId: selectedTaxPayer,
      taxType: formData.get('taxType') as 'market_fee' | 'transport_fee' | 'business_license' | 'property_tax' | 'other',
      amount: formData.get('amount') as string,
      paymentMethod: formData.get('paymentMethod') as 'mobile_money' | 'cash' | 'bank_transfer' | 'qr_code',
      mobileMoneyProvider: formData.get('mobileMoneyProvider') as string,
      mobileMoneyRef: formData.get('mobileMoneyRef') as string,
      period: formData.get('period') as string,
    });
  };

  const getSectorIcon = (sector: string) => {
    switch (sector) {
      case 'market': return Store;
      case 'transport': return Truck;
      case 'commerce': return Building;
      default: return Building;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { variant: "default" | "secondary" | "destructive"; icon: typeof CheckCircle2 }> = {
      completed: { variant: "default", icon: CheckCircle2 },
      pending: { variant: "secondary", icon: Clock },
      failed: { variant: "destructive", icon: XCircle },
    };
    const style = styles[status] || styles.pending;
    const Icon = style.icon;
    return (
      <Badge variant={style.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {status === 'completed' ? 'Complété' : status === 'pending' ? 'En attente' : 'Échoué'}
      </Badge>
    );
  };

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('fr-CD', { style: 'currency', currency: 'CDF', maximumFractionDigits: 0 }).format(num);
  };

  return (
    <div className="space-y-6">
      {/* Header Image */}
      <div className="relative h-48 rounded-xl overflow-hidden">
        <img 
          src="/images/recettes.jpg" 
          alt="e-Recettes" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-amber-900/80 to-amber-600/40 flex items-center">
          <div className="px-8">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Coins className="h-8 w-8" />
              e-Recettes Provinciales
            </h1>
            <p className="text-amber-100 mt-2 text-lg">
              Système de collecte des recettes du Kasaï
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4">
        <div className="flex gap-2">
          {isAdmin && (
            <Dialog open={taxPayerOpen} onOpenChange={setTaxPayerOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Users className="h-4 w-4 mr-2" />
                  Nouveau Contribuable
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <form onSubmit={handleCreateTaxPayer}>
                  <DialogHeader>
                    <DialogTitle>Enregistrer un Contribuable</DialogTitle>
                    <DialogDescription>
                      Ajouter un nouveau contribuable au système
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Nom / Raison Sociale *</Label>
                      <Input id="name" name="name" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="type">Type</Label>
                        <Select name="type" defaultValue="individual">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="individual">Particulier</SelectItem>
                            <SelectItem value="business">Entreprise</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="sector">Secteur</Label>
                        <Select name="sector" defaultValue="commerce">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="market">Marché</SelectItem>
                            <SelectItem value="transport">Transport</SelectItem>
                            <SelectItem value="commerce">Commerce</SelectItem>
                            <SelectItem value="other">Autre</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="businessType">Type d'Activité</Label>
                      <Input id="businessType" name="businessType" placeholder="Ex: Vente de produits alimentaires" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="phone">Téléphone</Label>
                        <Input id="phone" name="phone" type="tel" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" />
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="address">Adresse</Label>
                      <Input id="address" name="address" />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={createTaxPayer.isPending}>
                      {createTaxPayer.isPending ? "Enregistrement..." : "Enregistrer"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}

          <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <CreditCard className="h-4 w-4 mr-2" />
                Nouveau Paiement
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <form onSubmit={handleCreatePayment}>
                <DialogHeader>
                  <DialogTitle>Enregistrer un Paiement</DialogTitle>
                  <DialogDescription>
                    Enregistrer une nouvelle collecte de taxe
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="taxPayer">Contribuable *</Label>
                    <Select value={selectedTaxPayer?.toString() || ''} onValueChange={(v) => setSelectedTaxPayer(parseInt(v))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un contribuable" />
                      </SelectTrigger>
                      <SelectContent>
                        {taxPayers?.map((tp) => (
                          <SelectItem key={tp.id} value={tp.id.toString()}>
                            {tp.name} ({tp.taxId})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="taxType">Type de Taxe</Label>
                      <Select name="taxType" defaultValue="market_fee">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="market_fee">Taxe de Marché</SelectItem>
                          <SelectItem value="transport_fee">Taxe Transport</SelectItem>
                          <SelectItem value="business_license">Patente</SelectItem>
                          <SelectItem value="property_tax">Taxe Foncière</SelectItem>
                          <SelectItem value="other">Autre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="amount">Montant (CDF) *</Label>
                      <Input id="amount" name="amount" type="number" required />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="paymentMethod">Mode de Paiement</Label>
                      <Select name="paymentMethod" defaultValue="mobile_money">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mobile_money">Mobile Money</SelectItem>
                          <SelectItem value="cash">Espèces</SelectItem>
                          <SelectItem value="bank_transfer">Virement</SelectItem>
                          <SelectItem value="qr_code">QR Code</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="period">Période</Label>
                      <Input id="period" name="period" placeholder="Ex: Janvier 2026" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="mobileMoneyProvider">Opérateur Mobile</Label>
                      <Select name="mobileMoneyProvider">
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mpesa">M-Pesa</SelectItem>
                          <SelectItem value="orange_money">Orange Money</SelectItem>
                          <SelectItem value="airtel_money">Airtel Money</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="mobileMoneyRef">Référence Mobile</Label>
                      <Input id="mobileMoneyRef" name="mobileMoneyRef" />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createPayment.isPending || !selectedTaxPayer}>
                    {createPayment.isPending ? "Enregistrement..." : "Enregistrer Paiement"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="module-recettes">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-amber-600" />
              <div>
                {loadingStats ? (
                  <Skeleton className="h-7 w-24" />
                ) : (
                  <p className="text-xl font-bold">{formatCurrency(stats?.total || 0)}</p>
                )}
                <p className="text-xs text-muted-foreground">Recettes Totales</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-recettes">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-amber-600" />
              <div>
                <p className="text-2xl font-bold">{taxPayers?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Contribuables</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-recettes">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CreditCard className="h-8 w-8 text-amber-600" />
              <div>
                <p className="text-2xl font-bold">{payments?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Transactions</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="module-recettes">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Smartphone className="h-8 w-8 text-amber-600" />
              <div>
                <p className="text-2xl font-bold">
                  {payments?.filter(p => p.paymentMethod === 'mobile_money').length || 0}
                </p>
                <p className="text-xs text-muted-foreground">Mobile Money</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="payments" className="space-y-4">
        <TabsList>
          <TabsTrigger value="payments">Paiements Récents</TabsTrigger>
          <TabsTrigger value="taxpayers">Contribuables</TabsTrigger>
          <TabsTrigger value="analytics">Analytique</TabsTrigger>
        </TabsList>

        <TabsContent value="payments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Transactions Récentes</CardTitle>
              <CardDescription>Historique des paiements de taxes</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingPayments ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : payments?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun paiement enregistré</p>
                  <p className="text-sm">Cliquez sur "Nouveau Paiement" pour commencer</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {payments?.slice(0, 10).map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                          payment.paymentMethod === 'mobile_money' ? 'bg-green-100' : 
                          payment.paymentMethod === 'qr_code' ? 'bg-purple-100' : 'bg-gray-100'
                        }`}>
                          {payment.paymentMethod === 'mobile_money' ? (
                            <Smartphone className="h-5 w-5 text-green-600" />
                          ) : payment.paymentMethod === 'qr_code' ? (
                            <QrCode className="h-5 w-5 text-purple-600" />
                          ) : (
                            <CreditCard className="h-5 w-5 text-gray-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{payment.transactionId}</p>
                          <p className="text-sm text-muted-foreground">
                            {payment.taxType.replace('_', ' ')} • {payment.period || 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-amber-600">{formatCurrency(payment.amount)}</p>
                        {getStatusBadge(payment.status)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="taxpayers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Registre des Contribuables</CardTitle>
              <CardDescription>Liste des contribuables enregistrés</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingTaxPayers ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : taxPayers?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun contribuable enregistré</p>
                  {isAdmin && <p className="text-sm">Cliquez sur "Nouveau Contribuable" pour commencer</p>}
                </div>
              ) : (
                <div className="space-y-3">
                  {taxPayers?.map((tp) => {
                    const SectorIcon = getSectorIcon(tp.sector);
                    return (
                      <div key={tp.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center">
                            <SectorIcon className="h-5 w-5 text-amber-600" />
                          </div>
                          <div>
                            <p className="font-medium">{tp.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {tp.taxId} • {tp.businessType || tp.sector}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {tp.qrCode && (
                            <Badge variant="outline" className="gap-1">
                              <QrCode className="h-3 w-3" />
                              QR
                            </Badge>
                          )}
                          <Badge variant={tp.status === 'active' ? 'default' : 'secondary'}>
                            {tp.status === 'active' ? 'Actif' : 'Inactif'}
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

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Recettes par Type de Taxe</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingStats ? (
                  <div className="space-y-3">
                    {[1,2,3].map(i => <Skeleton key={i} className="h-10 w-full" />)}
                  </div>
                ) : stats?.byType?.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">Aucune donnée disponible</p>
                ) : (
                  <div className="space-y-3">
                    {stats?.byType?.map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm capitalize">{item.taxType.replace('_', ' ')}</span>
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(item.total)}</p>
                          <p className="text-xs text-muted-foreground">{item.count} transactions</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recettes par Mode de Paiement</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingStats ? (
                  <div className="space-y-3">
                    {[1,2,3].map(i => <Skeleton key={i} className="h-10 w-full" />)}
                  </div>
                ) : stats?.byMethod?.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">Aucune donnée disponible</p>
                ) : (
                  <div className="space-y-3">
                    {stats?.byMethod?.map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {item.paymentMethod === 'mobile_money' && <Smartphone className="h-4 w-4 text-green-600" />}
                          {item.paymentMethod === 'qr_code' && <QrCode className="h-4 w-4 text-purple-600" />}
                          {item.paymentMethod === 'cash' && <Coins className="h-4 w-4 text-amber-600" />}
                          {item.paymentMethod === 'bank_transfer' && <Building className="h-4 w-4 text-blue-600" />}
                          <span className="text-sm capitalize">{item.paymentMethod.replace('_', ' ')}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(item.total)}</p>
                          <p className="text-xs text-muted-foreground">{item.count} transactions</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
