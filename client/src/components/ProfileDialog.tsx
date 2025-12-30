import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { User, Mail, Phone, Building, Briefcase, AtSign } from "lucide-react";

interface ProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ProfileDialog({ open, onOpenChange }: ProfileDialogProps) {
  const { data: profile, isLoading, refetch } = trpc.auth.getProfile.useQuery(undefined, {
    enabled: open,
  });
  
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");
  
  // Update form when profile data loads
  useEffect(() => {
    if (profile) {
      setUsername(profile.username || "");
      setName(profile.name || "");
      setEmail(profile.email || "");
      setPhone(profile.phone || "");
      setDepartment(profile.department || "");
      setPosition(profile.position || "");
    }
  }, [profile]);
  
  const updateMutation = trpc.auth.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Profil mis à jour", {
        description: "Vos informations ont été enregistrées avec succès.",
      });
      refetch();
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error("Erreur", {
        description: error.message,
      });
    },
  });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error("Erreur", {
        description: "Le nom est obligatoire",
      });
      return;
    }
    
    updateMutation.mutate({
      username: username || undefined,
      name,
      email: email || null,
      phone: phone || null,
      department: department || null,
      position: position || null,
    });
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Modifier le Profil
          </DialogTitle>
          <DialogDescription>
            Modifiez vos informations personnelles et vos identifiants de connexion.
          </DialogDescription>
        </DialogHeader>
        
        {isLoading ? (
          <div className="py-8 text-center text-muted-foreground">
            Chargement...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="profile-username" className="flex items-center gap-1">
                  <AtSign className="h-3 w-3" />
                  Nom d'utilisateur
                </Label>
                <Input
                  id="profile-username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ex: jean_paul"
                />
                <p className="text-xs text-muted-foreground">
                  Utilisé pour la connexion (lettres, chiffres, _)
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="profile-name" className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  Nom complet *
                </Label>
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ex: Jean Paul Mbwebwa"
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="profile-email" className="flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  Email
                </Label>
                <Input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ex: jean@kasai.cd"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="profile-phone" className="flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  Téléphone
                </Label>
                <Input
                  id="profile-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="ex: +243 XXX XXX XXX"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="profile-department" className="flex items-center gap-1">
                  <Building className="h-3 w-3" />
                  Département
                </Label>
                <Input
                  id="profile-department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="ex: Administration"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="profile-position" className="flex items-center gap-1">
                  <Briefcase className="h-3 w-3" />
                  Fonction
                </Label>
                <Input
                  id="profile-position"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="ex: Directeur"
                />
              </div>
            </div>
            
            <div className="bg-muted/50 rounded-lg p-3 text-sm">
              <p className="text-muted-foreground">
                <strong>Rôle:</strong> {profile?.role === "admin" ? "Administrateur" : "Utilisateur"}
              </p>
              <p className="text-muted-foreground">
                <strong>Statut:</strong> {profile?.status === "active" ? "Actif" : profile?.status === "pending" ? "En attente" : "Inactif"}
              </p>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
