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
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { DollarSign, TrendingUp, TrendingDown, PieChart, Plus, CheckCircle, XCircle, Clock, FileText } from "lucide-react";

const categories = {
  personnel: "Personnel",
  operations: "Opérations",
  infrastructure: "Infrastructure",
  programs: "Programmes",
  other: "Autres",
};

const departments = [
  "Cabinet du Gouverneur",
  "Ministère des Finances",
  "Ministère de l'Agriculture",
  "Ministère de la Santé",
  "Ministère de l'Éducation",
  "Ministère de l'Emploi",
  "Ministère des Infrastructures",
  "Administration Générale",
];

const statusColors: Record<string, string> = {
  draft: "bg-gray-100 text-gray-800",
  approved: "bg-blue-100 text-blue-800",
  active: "bg-green-100 text-green-800",
  closed: "bg-purple-100 text-purple-800",
  pending: "bg-yellow-100 text-yellow-800",
  paid: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const statusLabels: Record<string, string> = {
  draft: "Brouillon",
  approved: "Approuvé",
  active: "Actif",
  closed: "Clôturé",
  pending: "En attente",
  paid: "Payé",
  rejected: "Rejeté",
};

export default function Budget() {
  const [activeTab, setActiveTab] = useState("allocations");
  const [showNewAllocation, setShowNewAllocation] = useState(false);
  const [showNewExpenditure, setShowNewExpenditure] = useState(false);
  const currentYear = new Date().getFullYear();

  const [allocationForm, setAllocationForm] = useState({
    fiscalYear: currentYear,
    department: "",
    category: "" as any,
    allocatedAmount: "",
    notes: "",
  });

  const [expenditureForm, setExpenditureForm] = useState({
    budgetAllocationId: 0,
    description: "",
    amount: "",
    vendor: "",
    invoiceNumber: "",
    notes: "",
  });

  const { data: stats } = trpc.budget.getStats.useQuery({ fiscalYear: currentYear });
  const { data: allocations, refetch: refetchAllocations } = trpc.budget.getAllocations.useQuery({ fiscalYear: currentYear });
  const { data: expenditures, refetch: refetchExpenditures } = trpc.budget.getExpenditures.useQuery({});

  const createAllocation = trpc.budget.createAllocation.useMutation({
    onSuccess: () => {
      toast.success("Allocation budgétaire créée");
      setShowNewAllocation(false);
      setAllocationForm({ fiscalYear: currentYear, department: "", category: "", allocatedAmount: "", notes: "" });
      refetchAllocations();
    },
    onError: () => toast.error("Erreur lors de la création"),
  });

  const updateAllocation = trpc.budget.updateAllocation.useMutation({
    onSuccess: () => {
      toast.success("Allocation mise à jour");
      refetchAllocations();
    },
  });

  const createExpenditure = trpc.budget.createExpenditure.useMutation({
    onSuccess: () => {
      toast.success("Dépense enregistrée");
      setShowNewExpenditure(false);
      setExpenditureForm({ budgetAllocationId: 0, description: "", amount: "", vendor: "", invoiceNumber: "", notes: "" });
      refetchExpenditures();
      refetchAllocations();
    },
    onError: () => toast.error("Erreur lors de l'enregistrement"),
  });

  const approveExpenditure = trpc.budget.approveExpenditure.useMutation({
    onSuccess: () => {
      toast.success("Dépense mise à jour");
      refetchExpenditures();
      refetchAllocations();
    },
  });

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('fr-CD', { style: 'currency', currency: 'CDF' }).format(num || 0);
  };

  const totalAllocated = stats?.totalAllocated || 0;
  const totalSpent = stats?.totalSpent || 0;
  const utilizationRate = totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header with Image */}
        <div className="relative h-48 rounded-xl overflow-hidden">
          <img src="/images/budget.jpg" alt="Gestion Budgétaire" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/80 to-emerald-700/40 flex items-center">
            <div className="px-8 text-white">
              <h1 className="text-3xl font-bold">Gestion Budgétaire</h1>
              <p className="text-lg opacity-90">Allocations et suivi des dépenses provinciales</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <DollarSign className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Budget Total {currentYear}</p>
                  <p className="text-xl font-bold">{formatCurrency(totalAllocated)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-red-100 rounded-lg">
                  <TrendingDown className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Dépenses</p>
                  <p className="text-xl font-bold">{formatCurrency(totalSpent)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Solde Disponible</p>
                  <p className="text-xl font-bold">{formatCurrency(totalAllocated - totalSpent)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <PieChart className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Taux d'Utilisation</p>
                  <p className="text-xl font-bold">{utilizationRate.toFixed(1)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Budget Utilization Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Utilisation du Budget {currentYear}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progression</span>
                <span>{utilizationRate.toFixed(1)}% utilisé</span>
              </div>
              <Progress value={utilizationRate} className="h-3" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Dépensé: {formatCurrency(totalSpent)}</span>
                <span>Disponible: {formatCurrency(totalAllocated - totalSpent)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex justify-between items-center">
            <TabsList>
              <TabsTrigger value="allocations">Allocations Budgétaires</TabsTrigger>
              <TabsTrigger value="expenditures">Dépenses</TabsTrigger>
            </TabsList>
            <div className="flex gap-2">
              {activeTab === "allocations" && (
                <Dialog open={showNewAllocation} onOpenChange={setShowNewAllocation}>
                  <DialogTrigger asChild>
                    <Button><Plus className="h-4 w-4 mr-2" /> Nouvelle Allocation</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Nouvelle Allocation Budgétaire</DialogTitle>
                      <DialogDescription>Créer une nouvelle allocation pour un département</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Année Fiscale</Label>
                          <Input type="number" value={allocationForm.fiscalYear} onChange={(e) => setAllocationForm({ ...allocationForm, fiscalYear: parseInt(e.target.value) })} />
                        </div>
                        <div>
                          <Label>Catégorie *</Label>
                          <Select value={allocationForm.category} onValueChange={(v) => setAllocationForm({ ...allocationForm, category: v })}>
                            <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                            <SelectContent>
                              {Object.entries(categories).map(([key, label]) => (
                                <SelectItem key={key} value={key}>{label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div>
                        <Label>Département *</Label>
                        <Select value={allocationForm.department} onValueChange={(v) => setAllocationForm({ ...allocationForm, department: v })}>
                          <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                          <SelectContent>
                            {departments.map((dept) => (
                              <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Montant Alloué (CDF) *</Label>
                        <Input type="number" value={allocationForm.allocatedAmount} onChange={(e) => setAllocationForm({ ...allocationForm, allocatedAmount: e.target.value })} placeholder="0" />
                      </div>
                      <div>
                        <Label>Notes</Label>
                        <Textarea value={allocationForm.notes} onChange={(e) => setAllocationForm({ ...allocationForm, notes: e.target.value })} />
                      </div>
                      <Button className="w-full" onClick={() => createAllocation.mutate(allocationForm)} disabled={!allocationForm.department || !allocationForm.category || !allocationForm.allocatedAmount}>
                        Créer l'Allocation
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
              {activeTab === "expenditures" && (
                <Dialog open={showNewExpenditure} onOpenChange={setShowNewExpenditure}>
                  <DialogTrigger asChild>
                    <Button><Plus className="h-4 w-4 mr-2" /> Nouvelle Dépense</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Enregistrer une Dépense</DialogTitle>
                      <DialogDescription>Enregistrer une nouvelle dépense budgétaire</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>Allocation Budgétaire *</Label>
                        <Select value={expenditureForm.budgetAllocationId.toString()} onValueChange={(v) => setExpenditureForm({ ...expenditureForm, budgetAllocationId: parseInt(v) })}>
                          <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                          <SelectContent>
                            {allocations?.filter((a: any) => a.status === 'active' || a.status === 'approved').map((alloc: any) => (
                              <SelectItem key={alloc.id} value={alloc.id.toString()}>
                                {alloc.department} - {categories[alloc.category as keyof typeof categories]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Description *</Label>
                        <Input value={expenditureForm.description} onChange={(e) => setExpenditureForm({ ...expenditureForm, description: e.target.value })} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Montant (CDF) *</Label>
                          <Input type="number" value={expenditureForm.amount} onChange={(e) => setExpenditureForm({ ...expenditureForm, amount: e.target.value })} />
                        </div>
                        <div>
                          <Label>N° Facture</Label>
                          <Input value={expenditureForm.invoiceNumber} onChange={(e) => setExpenditureForm({ ...expenditureForm, invoiceNumber: e.target.value })} />
                        </div>
                      </div>
                      <div>
                        <Label>Fournisseur</Label>
                        <Input value={expenditureForm.vendor} onChange={(e) => setExpenditureForm({ ...expenditureForm, vendor: e.target.value })} />
                      </div>
                      <Button className="w-full" onClick={() => createExpenditure.mutate(expenditureForm)} disabled={!expenditureForm.budgetAllocationId || !expenditureForm.description || !expenditureForm.amount}>
                        Enregistrer la Dépense
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          <TabsContent value="allocations" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Allocations Budgétaires {currentYear}</CardTitle>
                <CardDescription>Budget alloué par département et catégorie</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Département</TableHead>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Alloué</TableHead>
                      <TableHead>Dépensé</TableHead>
                      <TableHead>Utilisation</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allocations?.map((alloc: any) => {
                      const allocated = parseFloat(alloc.allocatedAmount || '0');
                      const spent = parseFloat(alloc.spentAmount || '0');
                      const usage = allocated > 0 ? (spent / allocated) * 100 : 0;
                      return (
                        <TableRow key={alloc.id}>
                          <TableCell className="font-medium">{alloc.department}</TableCell>
                          <TableCell>{categories[alloc.category as keyof typeof categories]}</TableCell>
                          <TableCell>{formatCurrency(allocated)}</TableCell>
                          <TableCell>{formatCurrency(spent)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Progress value={usage} className="w-20 h-2" />
                              <span className="text-sm">{usage.toFixed(0)}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={statusColors[alloc.status]}>{statusLabels[alloc.status]}</Badge>
                          </TableCell>
                          <TableCell>
                            {alloc.status === 'draft' && (
                              <Button variant="ghost" size="sm" onClick={() => updateAllocation.mutate({ id: alloc.id, status: 'approved' })}>
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              </Button>
                            )}
                            {alloc.status === 'approved' && (
                              <Button variant="ghost" size="sm" onClick={() => updateAllocation.mutate({ id: alloc.id, status: 'active' })}>
                                Activer
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {(!allocations || allocations.length === 0) && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          Aucune allocation trouvée
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="expenditures" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Dépenses</CardTitle>
                <CardDescription>Suivi des dépenses par allocation</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Fournisseur</TableHead>
                      <TableHead>Montant</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenditures?.map((exp: any) => (
                      <TableRow key={exp.id}>
                        <TableCell>{new Date(exp.createdAt).toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell className="max-w-[200px]">
                          <p className="font-medium truncate">{exp.description}</p>
                          {exp.invoiceNumber && <p className="text-xs text-muted-foreground">Facture: {exp.invoiceNumber}</p>}
                        </TableCell>
                        <TableCell>{exp.vendor || '-'}</TableCell>
                        <TableCell className="font-medium">{formatCurrency(exp.amount)}</TableCell>
                        <TableCell>
                          <Badge className={statusColors[exp.status]}>{statusLabels[exp.status]}</Badge>
                        </TableCell>
                        <TableCell>
                          {exp.status === 'pending' && (
                            <div className="flex gap-1">
                              <Button variant="ghost" size="sm" onClick={() => approveExpenditure.mutate({ id: exp.id, status: 'approved' })}>
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => approveExpenditure.mutate({ id: exp.id, status: 'rejected' })}>
                                <XCircle className="h-4 w-4 text-red-600" />
                              </Button>
                            </div>
                          )}
                          {exp.status === 'approved' && (
                            <Button variant="ghost" size="sm" onClick={() => approveExpenditure.mutate({ id: exp.id, status: 'paid' })}>
                              Payer
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {(!expenditures || expenditures.length === 0) && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          Aucune dépense trouvée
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
