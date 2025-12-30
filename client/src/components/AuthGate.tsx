import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Lock, AlertCircle, BookOpen, ArrowLeft, User, Eye, EyeOff, UserPlus, LogIn } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const DOCS_PIN = "0222";
const DOCS_STORAGE_KEY = "kasai_digital_docs_access";

interface AuthGateProps {
  children: React.ReactNode;
}

export default function AuthGate({ children }: AuthGateProps) {
  const [, setLocation] = useLocation();
  
  const { data: user, isLoading: authLoading, refetch } = trpc.auth.me.useQuery();
  
  // UI State
  const [mode, setMode] = useState<"login" | "register" | "docs">("login");
  const [showPassword, setShowPassword] = useState(false);
  
  // Login form
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  
  // Register form
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regDepartment, setRegDepartment] = useState("");
  const [regPosition, setRegPosition] = useState("");
  const [regPhone, setRegPhone] = useState("");
  
  // Docs PIN
  const [docsPin, setDocsPin] = useState(["", "", "", ""]);
  const [docsError, setDocsError] = useState(false);
  
  // Mutations
  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: () => {
      toast.success("Connexion réussie", {
        description: "Bienvenue sur KASAÏ DIGITAL",
      });
      refetch();
    },
    onError: (error) => {
      toast.error("Erreur de connexion", {
        description: error.message,
      });
    },
  });
  
  const registerMutation = trpc.auth.register.useMutation({
    onSuccess: (data) => {
      toast.success("Inscription réussie", {
        description: data.message,
      });
      setMode("login");
      setRegUsername("");
      setRegPassword("");
      setRegConfirmPassword("");
      setRegName("");
      setRegEmail("");
      setRegDepartment("");
      setRegPosition("");
      setRegPhone("");
    },
    onError: (error) => {
      toast.error("Erreur d'inscription", {
        description: error.message,
      });
    },
  });
  
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername || !loginPassword) {
      toast.error("Champs requis", {
        description: "Veuillez remplir tous les champs",
      });
      return;
    }
    loginMutation.mutate({ username: loginUsername, password: loginPassword });
  };
  
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername || !regPassword || !regName) {
      toast.error("Champs requis", {
        description: "Veuillez remplir les champs obligatoires",
      });
      return;
    }
    if (regPassword !== regConfirmPassword) {
      toast.error("Erreur", {
        description: "Les mots de passe ne correspondent pas",
      });
      return;
    }
    registerMutation.mutate({
      username: regUsername,
      password: regPassword,
      name: regName,
      email: regEmail || undefined,
      department: regDepartment || undefined,
      position: regPosition || undefined,
      phone: regPhone || undefined,
    });
  };
  
  const handleDocsPinChange = (index: number, value: string) => {
    if (value && !/^\d$/.test(value)) return;
    
    const newPin = [...docsPin];
    newPin[index] = value;
    setDocsPin(newPin);
    setDocsError(false);
    
    // Auto-focus next input
    if (value && index < 3) {
      const nextInput = document.getElementById(`docs-pin-${index + 1}`);
      nextInput?.focus();
    }
    
    // Check PIN when all digits are entered
    if (index === 3 && value) {
      const enteredPin = newPin.join("");
      if (enteredPin === DOCS_PIN) {
        sessionStorage.setItem(DOCS_STORAGE_KEY, "true");
        setLocation("/documentation");
      } else {
        setDocsError(true);
        setTimeout(() => {
          setDocsPin(["", "", "", ""]);
          document.getElementById("docs-pin-0")?.focus();
        }, 500);
      }
    }
  };
  
  const handleDocsKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !docsPin[index] && index > 0) {
      const prevInput = document.getElementById(`docs-pin-${index - 1}`);
      prevInput?.focus();
    }
  };
  
  // Show loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10 flex items-center justify-center">
        <div className="animate-pulse text-primary">Chargement...</div>
      </div>
    );
  }
  
  // If user is authenticated, show children
  if (user) {
    return <>{children}</>;
  }
  
  // Documentation Access Screen
  if (mode === "docs") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-background to-amber-100/50 flex flex-col">
        {/* Divalaser Software Solution Branding */}
        <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-b">
          <div className="px-4 md:px-6 py-3 flex items-center justify-between max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-amber-700/80">Powered by</span>
              <span className="text-sm font-bold text-amber-700 tracking-wide">Divalaser Software Solution</span>
            </div>
            <span className="text-[10px] text-muted-foreground hidden sm:block">Solutions Numériques pour l'Afrique</span>
          </div>
        </div>
        
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-md shadow-xl border-amber-200">
            <CardHeader className="text-center space-y-3 pb-2">
              <div className="mx-auto w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center">
                <BookOpen className="h-10 w-10 text-amber-600" />
              </div>
              <div className="pt-2">
                <CardTitle className="text-2xl font-bold text-amber-800">Documentation</CardTitle>
                <CardDescription className="text-base mt-2">
                  Guide technique KASAÏ DIGITAL 2026-2030
                </CardDescription>
              </div>
              <div className="bg-amber-50 rounded-lg p-3 mt-2">
                <p className="text-xs text-amber-700 leading-relaxed">
                  Accédez à la documentation complète du projet avec des explications détaillées 
                  et des exemples de code pour chaque module.
                </p>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 text-muted-foreground mb-4">
                  <Lock className="h-4 w-4" />
                  <span className="text-sm">Entrez le code d'accès documentation</span>
                </div>
                
                <div className="flex justify-center gap-3">
                  {docsPin.map((digit, index) => (
                    <Input
                      key={index}
                      id={`docs-pin-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleDocsPinChange(index, e.target.value)}
                      onKeyDown={(e) => handleDocsKeyDown(index, e)}
                      className={`w-14 h-14 text-center text-2xl font-bold ${
                        docsError 
                          ? "border-destructive bg-destructive/10 animate-shake" 
                          : "border-amber-300 focus:border-amber-500"
                      }`}
                      autoFocus={index === 0}
                    />
                  ))}
                </div>

                {docsError && (
                  <div className="flex items-center justify-center gap-2 text-destructive mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm">Code incorrect. Veuillez réessayer.</span>
                  </div>
                )}
              </div>

              <Button 
                variant="ghost" 
                className="w-full"
                onClick={() => {
                  setMode("login");
                  setDocsPin(["", "", "", ""]);
                  setDocsError(false);
                }}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour à la connexion
              </Button>

              <div className="pt-4 border-t">
                <p className="text-xs text-center text-muted-foreground">
                  Province du Kasaï • République Démocratique du Congo
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
  
  // Registration Screen
  if (mode === "register") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10 flex flex-col">
        {/* Divalaser Software Solution Branding */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b">
          <div className="px-4 md:px-6 py-3 flex items-center justify-between max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-primary/80">Powered by</span>
              <span className="text-sm font-bold text-primary tracking-wide">Divalaser Software Solution</span>
            </div>
            <span className="text-[10px] text-muted-foreground hidden sm:block">Solutions Numériques pour l'Afrique</span>
          </div>
        </div>
        
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg shadow-xl border-primary/20">
            <CardHeader className="text-center space-y-3 pb-2">
              <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                <UserPlus className="h-10 w-10 text-primary" />
              </div>
              <div className="pt-2">
                <CardTitle className="text-2xl font-bold">Inscription</CardTitle>
                <CardDescription className="text-base mt-2">
                  Créez votre compte KASAÏ DIGITAL
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="reg-username">Nom d'utilisateur *</Label>
                    <Input
                      id="reg-username"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      placeholder="ex: jean_paul"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-name">Nom complet *</Label>
                    <Input
                      id="reg-name"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="ex: Jean Paul Mbwebwa"
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="reg-password">Mot de passe *</Label>
                    <div className="relative">
                      <Input
                        id="reg-password"
                        type={showPassword ? "text" : "password"}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Min. 6 caractères"
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-confirm">Confirmer le mot de passe *</Label>
                    <Input
                      id="reg-confirm"
                      type={showPassword ? "text" : "password"}
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="Répétez le mot de passe"
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="reg-email">Email</Label>
                    <Input
                      id="reg-email"
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="ex: jean@kasai.cd"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-phone">Téléphone</Label>
                    <Input
                      id="reg-phone"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="ex: +243 XXX XXX XXX"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="reg-department">Département</Label>
                    <Input
                      id="reg-department"
                      value={regDepartment}
                      onChange={(e) => setRegDepartment(e.target.value)}
                      placeholder="ex: Administration"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-position">Fonction</Label>
                    <Input
                      id="reg-position"
                      value={regPosition}
                      onChange={(e) => setRegPosition(e.target.value)}
                      placeholder="ex: Directeur"
                    />
                  </div>
                </div>
                
                <div className="bg-amber-50 rounded-lg p-3 text-xs text-amber-700">
                  <AlertCircle className="h-4 w-4 inline mr-2" />
                  Après inscription, votre compte sera en attente d'approbation par un administrateur.
                </div>
                
                <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
                  {registerMutation.isPending ? "Inscription en cours..." : "S'inscrire"}
                </Button>
                
                <div className="text-center">
                  <button
                    type="button"
                    className="text-sm text-primary hover:underline"
                    onClick={() => setMode("login")}
                  >
                    Déjà un compte ? Se connecter
                  </button>
                </div>
              </form>
              
              <div className="pt-4 mt-4 border-t">
                <p className="text-xs text-center text-muted-foreground">
                  Province du Kasaï • République Démocratique du Congo
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Login Screen (default)
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10 flex flex-col">
      {/* Divalaser Software Solution Branding */}
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b">
        <div className="px-4 md:px-6 py-3 flex items-center justify-between max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-primary/80">Powered by</span>
            <span className="text-sm font-bold text-primary tracking-wide">Divalaser Software Solution</span>
          </div>
          <span className="text-[10px] text-muted-foreground hidden sm:block">Solutions Numériques pour l'Afrique</span>
        </div>
      </div>
      
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-xl border-primary/20">
          <CardHeader className="text-center space-y-3 pb-2">
            <div className="mx-auto w-28 h-28 rounded-full overflow-hidden border-4 border-primary/20 shadow-lg">
              <img 
                src="/governor-photo.jpg?v=2" 
                alt="Son Excellence le Gouverneur" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-primary">S.E. Jean Paul Mbwebwa Kapo</p>
              <p className="text-xs text-muted-foreground">Gouverneur de la Province du Kasaï</p>
            </div>
            <div className="pt-2">
              <CardTitle className="text-2xl font-bold">KASAÏ DIGITAL</CardTitle>
              <CardDescription className="text-base mt-2">
                Plateforme de Gouvernance Numérique 2026-2030
              </CardDescription>
            </div>
            {/* Welcome Message */}
            <div className="bg-primary/5 rounded-lg p-3 mt-2">
              <p className="text-xs text-muted-foreground italic leading-relaxed">
                "Œuvrons ensemble pour la transformation numérique de notre province. 
                Un Kasaï moderne, connecté et prospère pour tous."
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Nom d'utilisateur</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="username"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="Entrez votre nom d'utilisateur"
                    className="pl-10"
                    autoFocus
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Entrez votre mot de passe"
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              
              <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
                <LogIn className="h-4 w-4 mr-2" />
                {loginMutation.isPending ? "Connexion..." : "Se connecter"}
              </Button>
            </form>
            
            <div className="text-center space-y-2">
              <button
                type="button"
                className="text-sm text-primary hover:underline"
                onClick={() => setMode("register")}
              >
                Pas encore de compte ? S'inscrire
              </button>
            </div>

            <div className="pt-4 border-t">
              <p className="text-xs text-center text-muted-foreground">
                Province du Kasaï • République Démocratique du Congo
              </p>
            </div>

            {/* Discreet Documentation Access Button */}
            <div className="flex justify-end">
              <button 
                className="text-[10px] text-muted-foreground/40 hover:text-muted-foreground/70 transition-colors px-1"
                onClick={() => setMode("docs")}
              >
                DOC
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
