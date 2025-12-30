import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Bell, Plus, Eye, Calendar, AlertTriangle, Megaphone, FileText, Globe, Lock, Trash2, Edit } from "lucide-react";

const categories = {
  general: { label: "Général", color: "bg-blue-100 text-blue-800", icon: Megaphone },
  policy: { label: "Politique", color: "bg-purple-100 text-purple-800", icon: FileText },
  event: { label: "Événement", color: "bg-green-100 text-green-800", icon: Calendar },
  emergency: { label: "Urgence", color: "bg-red-100 text-red-800", icon: AlertTriangle },
  press_release: { label: "Communiqué de Presse", color: "bg-orange-100 text-orange-800", icon: Bell },
};

const priorities = {
  low: { label: "Basse", color: "bg-gray-100 text-gray-800" },
  normal: { label: "Normale", color: "bg-blue-100 text-blue-800" },
  high: { label: "Haute", color: "bg-orange-100 text-orange-800" },
  urgent: { label: "Urgente", color: "bg-red-100 text-red-800" },
};

export default function Announcements() {
  const [showNewAnnouncement, setShowNewAnnouncement] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<any>(null);
  const [filter, setFilter] = useState<string>("all");

  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "" as any,
    priority: "normal" as any,
    isPublic: true,
    expiresAt: "",
  });

  const { data: announcements, refetch } = trpc.announcements.getAll.useQuery({});

  const createAnnouncement = trpc.announcements.create.useMutation({
    onSuccess: () => {
      toast.success("Annonce publiée avec succès");
      setShowNewAnnouncement(false);
      setForm({ title: "", content: "", category: "", priority: "normal", isPublic: true, expiresAt: "" });
      refetch();
    },
    onError: () => toast.error("Erreur lors de la publication"),
  });

  const deleteAnnouncement = trpc.announcements.delete.useMutation({
    onSuccess: () => {
      toast.success("Annonce supprimée");
      refetch();
    },
  });

  const filteredAnnouncements = announcements?.filter((a: any) => {
    if (filter === "all") return true;
    return a.category === filter;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="relative h-48 rounded-xl overflow-hidden">
          <img src="/images/announcements.jpg" alt="Annonces" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/80 to-purple-600/40 flex items-center justify-between px-8">
            <div className="text-white">
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <Megaphone className="h-8 w-8" />
                Annonces & Communiqués
              </h1>
              <p className="text-lg opacity-90 mt-2">Publications officielles du Gouvernorat</p>
            </div>
            <Dialog open={showNewAnnouncement} onOpenChange={setShowNewAnnouncement}>
              <DialogTrigger asChild>
                <Button size="lg" variant="secondary">
                  <Plus className="h-5 w-5 mr-2" /> Nouvelle Annonce
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Publier une Annonce</DialogTitle>
                  <DialogDescription>Créer une nouvelle annonce officielle</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Titre *</Label>
                    <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Titre de l'annonce" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Catégorie *</Label>
                      <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                        <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                        <SelectContent>
                          {Object.entries(categories).map(([key, { label }]) => (
                            <SelectItem key={key} value={key}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Priorité</Label>
                      <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {Object.entries(priorities).map(([key, { label }]) => (
                            <SelectItem key={key} value={key}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label>Contenu *</Label>
                    <Textarea rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Contenu de l'annonce..." />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Date d'expiration (optionnel)</Label>
                      <Input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
                    </div>
                    <div className="flex items-center gap-3 pt-6">
                      <Switch checked={form.isPublic} onCheckedChange={(v) => setForm({ ...form, isPublic: v })} />
                      <Label>Annonce publique</Label>
                    </div>
                  </div>
                  <Button className="w-full" onClick={() => createAnnouncement.mutate(form)} disabled={!form.title || !form.content || !form.category}>
                    Publier l'Annonce
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Filter */}
        <div className="flex gap-2 flex-wrap">
          <Button variant={filter === "all" ? "default" : "outline"} size="sm" onClick={() => setFilter("all")}>
            Toutes
          </Button>
          {Object.entries(categories).map(([key, { label, icon: Icon }]) => (
            <Button key={key} variant={filter === key ? "default" : "outline"} size="sm" onClick={() => setFilter(key)}>
              <Icon className="h-4 w-4 mr-1" /> {label}
            </Button>
          ))}
        </div>

        {/* Announcements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAnnouncements?.map((announcement: any) => {
            const cat = categories[announcement.category as keyof typeof categories];
            const priority = priorities[announcement.priority as keyof typeof priorities];
            const Icon = cat?.icon || Megaphone;
            
            return (
              <Card key={announcement.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-2 rounded-lg ${cat?.color || 'bg-gray-100'}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <Badge className={cat?.color}>{cat?.label}</Badge>
                    </div>
                    <div className="flex items-center gap-1">
                      {announcement.isPublic ? (
                        <Globe className="h-4 w-4 text-green-600" />
                      ) : (
                        <Lock className="h-4 w-4 text-gray-400" />
                      )}
                      <Badge className={priority?.color} variant="outline">{priority?.label}</Badge>
                    </div>
                  </div>
                  <CardTitle className="text-lg mt-3 line-clamp-2">{announcement.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{announcement.content}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(announcement.publishedAt).toLocaleDateString('fr-FR')}
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {announcement.views || 0} vues
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => setSelectedAnnouncement(announcement)}>
                          <Eye className="h-4 w-4 mr-1" /> Voir
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={cat?.color}>{cat?.label}</Badge>
                            <Badge className={priority?.color} variant="outline">{priority?.label}</Badge>
                          </div>
                          <DialogTitle className="text-xl">{announcement.title}</DialogTitle>
                          <DialogDescription>
                            Publié le {new Date(announcement.publishedAt).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="prose prose-sm max-w-none">
                          <p className="whitespace-pre-wrap">{announcement.content}</p>
                        </div>
                        {announcement.expiresAt && (
                          <p className="text-sm text-muted-foreground">
                            Expire le: {new Date(announcement.expiresAt).toLocaleDateString('fr-FR')}
                          </p>
                        )}
                      </DialogContent>
                    </Dialog>
                    <Button variant="ghost" size="sm" onClick={() => deleteAnnouncement.mutate({ id: announcement.id })}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {(!filteredAnnouncements || filteredAnnouncements.length === 0) && (
          <Card className="py-12">
            <CardContent className="text-center">
              <Megaphone className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">Aucune annonce</h3>
              <p className="text-muted-foreground">Publiez votre première annonce pour commencer</p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
