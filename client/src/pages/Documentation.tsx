import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Download, Play, FileText } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { 
  BookOpen, 
  Code, 
  Database, 
  Shield, 
  Layers, 
  Server,
  Monitor,
  Users,
  Coins,
  Sprout,
  GraduationCap,
  Heart,
  Briefcase,
  Building2,
  ArrowLeft,
  FileCode,
  Folder,
  CheckCircle2,
  Lightbulb
} from "lucide-react";
import { useLocation } from "wouter";

const CodeBlock = ({ code, language = "typescript" }: { code: string; language?: string }) => (
  <div className="relative">
    <Badge className="absolute top-2 right-2 text-xs" variant="secondary">{language}</Badge>
    <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
      <code>{code}</code>
    </pre>
  </div>
);

const SectionTitle = ({ icon: Icon, title, description }: { icon: any; title: string; description: string }) => (
  <div className="flex items-start gap-4 mb-6">
    <div className="p-3 bg-primary/10 rounded-lg">
      <Icon className="h-6 w-6 text-primary" />
    </div>
    <div>
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="text-muted-foreground">{description}</p>
    </div>
  </div>
);

const SimpleExplanation = ({ children }: { children: React.ReactNode }) => (
  <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg mb-4">
    <div className="flex items-start gap-2">
      <Lightbulb className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
      <div className="text-amber-900">{children}</div>
    </div>
  </div>
);

export default function Documentation() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [showVideoTutorials, setShowVideoTutorials] = useState(false);

  // Generate PDF documentation
  const handleExportPDF = () => {
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Documentation KASAÏ DIGITAL 2026-2030</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; }
          h1 { color: #1e40af; border-bottom: 2px solid #1e40af; padding-bottom: 10px; }
          h2 { color: #1e3a8a; margin-top: 30px; }
          h3 { color: #3b82f6; }
          .section { margin-bottom: 30px; }
          .code { background: #f1f5f9; padding: 15px; border-radius: 8px; font-family: monospace; white-space: pre-wrap; font-size: 12px; }
          .highlight { background: #fef3c7; padding: 15px; border-left: 4px solid #f59e0b; margin: 15px 0; }
          table { width: 100%; border-collapse: collapse; margin: 15px 0; }
          th, td { border: 1px solid #e2e8f0; padding: 10px; text-align: left; }
          th { background: #f1f5f9; }
          .footer { margin-top: 50px; text-align: center; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 20px; }
        </style>
      </head>
      <body>
        <h1>Documentation KASAÏ DIGITAL 2026-2030</h1>
        <p><strong>Plateforme de Gouvernance Numérique - Province du Kasaï Oriental</strong></p>
        <p>S.E. Jean Paul Mbwebwa Kapo - Gouverneur</p>
        <p>Powered by Divalaser Software Solution</p>
        
        <div class="section">
          <h2>1. Vue d'ensemble</h2>
          <p>KASAÏ DIGITAL est une plateforme complète de gouvernance numérique conçue pour moderniser l'administration provinciale du Kasaï en République Démocratique du Congo.</p>
          <div class="highlight">
            <strong>Technologies utilisées:</strong> React 19, TypeScript, tRPC, Drizzle ORM, Tailwind CSS, MySQL
          </div>
        </div>

        <div class="section">
          <h2>2. Modules Principaux</h2>
          <table>
            <tr><th>Module</th><th>Description</th></tr>
            <tr><td>e-Gouvernorat</td><td>Gestion administrative, correspondances officielles, décisions du gouverneur</td></tr>
            <tr><td>e-Recettes</td><td>Collecte des taxes, paiements Mobile Money, QR codes</td></tr>
            <tr><td>Agri-Kasaï</td><td>Enregistrement agriculteurs, suivi des cultures (manioc, maïs, riz), subventions</td></tr>
            <tr><td>Éducation Numérique</td><td>Gestion écoles, formations techniques, e-learning</td></tr>
            <tr><td>Santé Digitale</td><td>Dossiers médicaux électroniques, inventaire pharmacie, statistiques santé</td></tr>
            <tr><td>Emploi Jeunesse</td><td>Incubateurs startups, formations travail à distance, plateforme freelance</td></tr>
            <tr><td>Péages</td><td>Gestion des postes de péage, collecte des taxes routières</td></tr>
            <tr><td>Entités Territoriales</td><td>Communes de Mbujimayi, secteurs, villages sous contrôle du gouverneur</td></tr>
            <tr><td>Budget</td><td>Gestion budgétaire, allocations, suivi des dépenses</td></tr>
            <tr><td>Portail Citoyen</td><td>Services aux citoyens, demandes de documents</td></tr>
          </table>
        </div>

        <div class="section">
          <h2>3. Architecture Technique</h2>
          <div class="code">kasai-digital/
├── client/              # Interface utilisateur (React + Vite)
│   ├── src/pages/       # Pages de l'application
│   ├── src/components/  # Composants réutilisables
│   └── public/          # Assets statiques
├── server/              # API Backend (tRPC + Express)
│   ├── routers.ts       # Définition des endpoints API
│   └── db.ts            # Requêtes base de données
├── drizzle/             # Schéma base de données
│   └── schema.ts        # Définition des tables
└── shared/              # Code partagé client/serveur</div>
        </div>

        <div class="section">
          <h2>4. Base de Données</h2>
          <p>La base de données utilise MySQL/TiDB avec Drizzle ORM. Tables principales:</p>
          <ul>
            <li><strong>users</strong> - Utilisateurs et authentification (rôles: admin, user)</li>
            <li><strong>correspondences</strong> - Correspondances officielles</li>
            <li><strong>documents</strong> - Archives électroniques</li>
            <li><strong>decisions</strong> - Décisions du gouverneur</li>
            <li><strong>taxpayers</strong> - Contribuables enregistrés avec QR codes</li>
            <li><strong>payments</strong> - Paiements de taxes (Mobile Money)</li>
            <li><strong>farmers</strong> - Agriculteurs enregistrés</li>
            <li><strong>crops</strong> - Cultures et récoltes</li>
            <li><strong>schools</strong> - Établissements scolaires</li>
            <li><strong>healthFacilities</strong> - Établissements de santé</li>
            <li><strong>tollStations</strong> - Postes de péage</li>
            <li><strong>tollPayments</strong> - Paiements de péage</li>
            <li><strong>territorialEntities</strong> - Entités territoriales</li>
            <li><strong>budgetAllocations</strong> - Allocations budgétaires</li>
          </ul>
        </div>

        <div class="section">
          <h2>5. Sécurité</h2>
          <ul>
            <li>Authentification par PIN à 4 chiffres (3495 pour accès principal)</li>
            <li>Contrôle d'accès basé sur les rôles (admin/user)</li>
            <li>Sessions sécurisées avec JWT</li>
            <li>OAuth Manus intégré</li>
            <li>Documentation technique protégée (PIN: 0222)</li>
          </ul>
        </div>

        <div class="section">
          <h2>6. Exemples de Code</h2>
          <h3>Création d'une table (Drizzle Schema)</h3>
          <div class="code">export const taxpayers = mysqlTable("taxpayers", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  taxType: mysqlEnum("taxType", ["market", "transport", "property"]),
  qrCode: varchar("qrCode", { length: 100 }).unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});</div>

          <h3>Endpoint API (tRPC Router)</h3>
          <div class="code">recettes: router({
  getTaxpayers: protectedProcedure.query(async () => {
    return await getTaxpayers();
  }),
  createPayment: protectedProcedure
    .input(z.object({
      taxpayerId: z.number(),
      amount: z.number(),
      method: z.enum(["mobile_money", "cash", "bank"]),
    }))
    .mutation(async ({ input }) => {
      return await createPayment(input);
    }),
})</div>

          <h3>Composant React</h3>
          <div class="code">const { data: taxpayers } = trpc.recettes.getTaxpayers.useQuery();
const mutation = trpc.recettes.createPayment.useMutation({
  onSuccess: () => {
    toast.success("Paiement enregistré");
    refetch();
  },
});</div>
        </div>

        <div class="footer">
          <p>KASAÏ DIGITAL 2026-2030</p>
          <p>Province du Kasaï Oriental | République Démocratique du Congo</p>
          <p>Powered by Divalaser Software Solution - Solutions Numériques pour l'Afrique</p>
          <p>Document généré le ${new Date().toLocaleDateString('fr-FR')}</p>
        </div>
      </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary rounded-lg">
                  <BookOpen className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">Documentation KASAÏ DIGITAL</h1>
                  <p className="text-sm text-muted-foreground">Guide complet du projet e-Gouvernance</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-sm">Version 2026-2030</Badge>
              <Button variant="outline" size="sm" onClick={handleExportPDF}>
                <Download className="h-4 w-4 mr-1" />
                PDF
              </Button>
              <Button 
                variant={showVideoTutorials ? "default" : "outline"} 
                size="sm" 
                onClick={() => setShowVideoTutorials(!showVideoTutorials)}
              >
                <Play className="h-4 w-4 mr-1" />
                Vidéos
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher dans la documentation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          {searchQuery && (
            <p className="text-sm text-muted-foreground mt-2">
              Recherche: "{searchQuery}" - Naviguez dans les onglets pour trouver les sections pertinentes
            </p>
          )}
        </div>

        {/* Video Tutorials Section */}
        {showVideoTutorials && (
          <Card className="mb-8 border-2 border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Play className="h-5 w-5 text-purple-600" />
                Tutoriels Vidéo
              </CardTitle>
              <CardDescription>Apprenez à utiliser KASAÏ DIGITAL avec nos guides vidéo</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <Card className="border hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center mb-3">
                      <div className="text-center">
                        <Play className="h-12 w-12 text-slate-400 mx-auto" />
                        <p className="text-xs text-slate-500 mt-1">Vidéo à venir</p>
                      </div>
                    </div>
                    <h4 className="font-semibold text-sm">1. Introduction à KASAÏ DIGITAL</h4>
                    <p className="text-xs text-muted-foreground">Vue d'ensemble de la plateforme (10 min)</p>
                  </CardContent>
                </Card>
                <Card className="border hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center mb-3">
                      <div className="text-center">
                        <Play className="h-12 w-12 text-slate-400 mx-auto" />
                        <p className="text-xs text-slate-500 mt-1">Vidéo à venir</p>
                      </div>
                    </div>
                    <h4 className="font-semibold text-sm">2. Module e-Recettes</h4>
                    <p className="text-xs text-muted-foreground">Collecte des taxes et paiements (15 min)</p>
                  </CardContent>
                </Card>
                <Card className="border hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center mb-3">
                      <div className="text-center">
                        <Play className="h-12 w-12 text-slate-400 mx-auto" />
                        <p className="text-xs text-slate-500 mt-1">Vidéo à venir</p>
                      </div>
                    </div>
                    <h4 className="font-semibold text-sm">3. Module Agri-Kasaï</h4>
                    <p className="text-xs text-muted-foreground">Gestion agricole (12 min)</p>
                  </CardContent>
                </Card>
                <Card className="border hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center mb-3">
                      <div className="text-center">
                        <Play className="h-12 w-12 text-slate-400 mx-auto" />
                        <p className="text-xs text-slate-500 mt-1">Vidéo à venir</p>
                      </div>
                    </div>
                    <h4 className="font-semibold text-sm">4. Gestion des Entités</h4>
                    <p className="text-xs text-muted-foreground">Communes et territoires (8 min)</p>
                  </CardContent>
                </Card>
                <Card className="border hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center mb-3">
                      <div className="text-center">
                        <Play className="h-12 w-12 text-slate-400 mx-auto" />
                        <p className="text-xs text-slate-500 mt-1">Vidéo à venir</p>
                      </div>
                    </div>
                    <h4 className="font-semibold text-sm">5. Rapports et Analytique</h4>
                    <p className="text-xs text-muted-foreground">Tableaux de bord (10 min)</p>
                  </CardContent>
                </Card>
                <Card className="border hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center mb-3">
                      <div className="text-center">
                        <Play className="h-12 w-12 text-slate-400 mx-auto" />
                        <p className="text-xs text-slate-500 mt-1">Vidéo à venir</p>
                      </div>
                    </div>
                    <h4 className="font-semibold text-sm">6. Administration Système</h4>
                    <p className="text-xs text-muted-foreground">Configuration avancée (20 min)</p>
                  </CardContent>
                </Card>
              </div>
              <p className="text-sm text-muted-foreground mt-4 text-center">
                Les tutoriels vidéo seront bientôt disponibles. Contactez Divalaser Software Solution pour plus d'informations.
              </p>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="overview" className="space-y-8">
          <TabsList className="grid grid-cols-6 w-full max-w-4xl mx-auto">
            <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="architecture">Architecture</TabsTrigger>
            <TabsTrigger value="database">Base de données</TabsTrigger>
            <TabsTrigger value="modules">Modules</TabsTrigger>
            <TabsTrigger value="api">API</TabsTrigger>
            <TabsTrigger value="frontend">Interface</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-8">
            <Card>
              <CardHeader>
                <SectionTitle 
                  icon={BookOpen} 
                  title="Qu'est-ce que KASAÏ DIGITAL?" 
                  description="Une plateforme de gouvernance numérique pour la Province du Kasaï"
                />
              </CardHeader>
              <CardContent className="space-y-6">
                <SimpleExplanation>
                  <strong>Imagine que tu as une grande boîte à outils magique.</strong> Cette boîte t'aide à gérer tout ce qui se passe dans une grande province (comme un très grand quartier). 
                  KASAÏ DIGITAL est cette boîte à outils, mais sur un ordinateur! Elle aide le Gouverneur et son équipe à:
                  <ul className="list-disc ml-6 mt-2 space-y-1">
                    <li>Collecter l'argent des taxes (comme quand on paie pour utiliser la route)</li>
                    <li>Aider les fermiers à vendre leurs légumes</li>
                    <li>S'assurer que les écoles et hôpitaux fonctionnent bien</li>
                    <li>Aider les jeunes à trouver du travail</li>
                  </ul>
                </SimpleExplanation>

                <div className="grid md:grid-cols-2 gap-6">
                  <Card className="border-2 border-blue-200">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                        Technologies Utilisées
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span>React 19</span>
                          <Badge>Frontend</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>TypeScript</span>
                          <Badge>Langage</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>tRPC</span>
                          <Badge>API</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Drizzle ORM</span>
                          <Badge>Database</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Tailwind CSS</span>
                          <Badge>Styling</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-2 border-green-200">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Layers className="h-5 w-5 text-blue-600" />
                        Modules Principaux
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-blue-600" />
                          <span>e-Gouvernorat - Administration</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Coins className="h-4 w-4 text-amber-600" />
                          <span>e-Recettes - Taxes & Revenus</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Sprout className="h-4 w-4 text-green-600" />
                          <span>Agri-Kasaï - Agriculture</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <GraduationCap className="h-4 w-4 text-cyan-600" />
                          <span>Éducation Numérique</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Heart className="h-4 w-4 text-red-600" />
                          <span>Santé Digitale</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4 text-purple-600" />
                          <span>Emploi Jeunesse</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Separator />

                <div>
                  <h3 className="text-lg font-semibold mb-4">Structure du Projet</h3>
                  <CodeBlock language="text" code={`kasai-digital/
├── client/                 # Interface utilisateur (ce que tu vois)
│   ├── src/
│   │   ├── components/     # Boutons, cartes, menus réutilisables
│   │   ├── pages/          # Les différentes pages de l'application
│   │   ├── lib/            # Outils et fonctions utilitaires
│   │   └── App.tsx         # Le point d'entrée de l'application
│   └── public/             # Images et fichiers statiques
│
├── server/                 # Le cerveau de l'application
│   ├── routers.ts          # Les routes API (comment parler au serveur)
│   ├── db.ts               # Les requêtes à la base de données
│   └── _core/              # Configuration du serveur
│
├── drizzle/                # Définition de la base de données
│   └── schema.ts           # Structure des tables
│
└── shared/                 # Code partagé entre client et serveur`} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Architecture Tab */}
          <TabsContent value="architecture" className="space-y-8">
            <Card>
              <CardHeader>
                <SectionTitle 
                  icon={Layers} 
                  title="Architecture de l'Application" 
                  description="Comment les différentes parties travaillent ensemble"
                />
              </CardHeader>
              <CardContent className="space-y-6">
                <SimpleExplanation>
                  <strong>Pense à un restaurant:</strong>
                  <ul className="list-disc ml-6 mt-2 space-y-1">
                    <li><strong>Le Client (Frontend)</strong> = Le menu et la salle où tu manges. C'est ce que tu vois et touches.</li>
                    <li><strong>Le Serveur (Backend)</strong> = La cuisine. C'est là où on prépare ta commande.</li>
                    <li><strong>La Base de données</strong> = Le réfrigérateur et le garde-manger. C'est là où on stocke tous les ingrédients.</li>
                    <li><strong>tRPC</strong> = Le serveur (la personne) qui prend ta commande et l'apporte à la cuisine.</li>
                  </ul>
                </SimpleExplanation>

                <div className="bg-slate-100 p-6 rounded-lg">
                  <h3 className="font-semibold mb-4 text-center">Flux de Données</h3>
                  <div className="flex items-center justify-center gap-4 flex-wrap">
                    <div className="bg-blue-500 text-white p-4 rounded-lg text-center">
                      <Monitor className="h-8 w-8 mx-auto mb-2" />
                      <span className="text-sm font-medium">Navigateur</span>
                    </div>
                    <span className="text-2xl">→</span>
                    <div className="bg-green-500 text-white p-4 rounded-lg text-center">
                      <Code className="h-8 w-8 mx-auto mb-2" />
                      <span className="text-sm font-medium">tRPC Client</span>
                    </div>
                    <span className="text-2xl">→</span>
                    <div className="bg-purple-500 text-white p-4 rounded-lg text-center">
                      <Server className="h-8 w-8 mx-auto mb-2" />
                      <span className="text-sm font-medium">Serveur Express</span>
                    </div>
                    <span className="text-2xl">→</span>
                    <div className="bg-amber-500 text-white p-4 rounded-lg text-center">
                      <Database className="h-8 w-8 mx-auto mb-2" />
                      <span className="text-sm font-medium">MySQL/TiDB</span>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-lg font-semibold mb-4">Configuration tRPC</h3>
                  <p className="text-muted-foreground mb-4">
                    tRPC permet de créer des APIs typées de bout en bout. Voici comment c'est configuré:
                  </p>
                  <CodeBlock code={`// server/routers.ts - Définition des routes API
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { z } from "zod";

export const appRouter = router({
  // Route publique - accessible sans connexion
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      // Déconnexion de l'utilisateur
      ctx.res.clearCookie(COOKIE_NAME);
      return { success: true };
    }),
  }),

  // Route protégée - nécessite une connexion
  gouvernorat: router({
    getCorrespondances: protectedProcedure.query(async () => {
      // Récupère les correspondances depuis la base de données
      return db.getAllCorrespondances();
    }),
    
    createCorrespondance: protectedProcedure
      .input(z.object({
        subject: z.string().min(1),
        content: z.string().min(1),
        type: z.enum(['incoming', 'outgoing']),
      }))
      .mutation(async ({ input }) => {
        // Crée une nouvelle correspondance
        return db.createCorrespondance(input);
      }),
  }),
});`} />
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Utilisation côté Client</h3>
                  <CodeBlock code={`// client/src/pages/Gouvernorat.tsx
import { trpc } from "@/lib/trpc";

export default function Gouvernorat() {
  // Récupérer les données (comme demander au serveur)
  const { data: correspondances, isLoading } = trpc.gouvernorat.getCorrespondances.useQuery();
  
  // Créer une mutation (comme envoyer une commande)
  const createMutation = trpc.gouvernorat.createCorrespondance.useMutation({
    onSuccess: () => {
      // Rafraîchir la liste après création
      trpc.useUtils().gouvernorat.getCorrespondances.invalidate();
    }
  });

  // Afficher un loader pendant le chargement
  if (isLoading) return <div>Chargement...</div>;

  return (
    <div>
      {correspondances?.map(c => (
        <div key={c.id}>{c.subject}</div>
      ))}
    </div>
  );
}`} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Database Tab */}
          <TabsContent value="database" className="space-y-8">
            <Card>
              <CardHeader>
                <SectionTitle 
                  icon={Database} 
                  title="Base de Données" 
                  description="Comment les données sont organisées et stockées"
                />
              </CardHeader>
              <CardContent className="space-y-6">
                <SimpleExplanation>
                  <strong>La base de données, c'est comme un grand classeur avec plein de tiroirs.</strong>
                  Chaque tiroir (table) contient des fiches (lignes) avec des informations spécifiques:
                  <ul className="list-disc ml-6 mt-2 space-y-1">
                    <li><strong>Table "users"</strong> = Tiroir des utilisateurs (nom, email, rôle)</li>
                    <li><strong>Table "farmers"</strong> = Tiroir des agriculteurs (nom, cultures, localisation)</li>
                    <li><strong>Table "taxPayments"</strong> = Tiroir des paiements de taxes</li>
                  </ul>
                </SimpleExplanation>

                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="users">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Table: users (Utilisateurs)
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <CodeBlock code={`// drizzle/schema.ts
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

// Type TypeScript généré automatiquement
export type User = typeof users.$inferSelect;
// Résultat: { id: number, openId: string, name: string | null, ... }`} />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="farmers">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Sprout className="h-5 w-5" />
                        Table: farmers (Agriculteurs)
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <CodeBlock code={`export const farmers = mysqlTable("farmers", {
  id: int("id").autoincrement().primaryKey(),
  
  // Informations personnelles
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  gender: mysqlEnum("gender", ["male", "female"]).notNull(),
  
  // Localisation
  village: varchar("village", { length: 100 }),
  territory: varchar("territory", { length: 100 }),
  
  // Informations agricoles
  farmSize: int("farmSize"), // en hectares
  mainCrop: mysqlEnum("mainCrop", ["manioc", "mais", "riz", "arachide", "other"]),
  
  // Statut
  registrationNumber: varchar("registrationNumber", { length: 50 }).unique(),
  isActive: boolean("isActive").default(true),
  
  // Dates
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});`} />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="taxpayers">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Coins className="h-5 w-5" />
                        Table: taxPayers (Contribuables)
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <CodeBlock code={`export const taxPayers = mysqlTable("taxPayers", {
  id: int("id").autoincrement().primaryKey(),
  
  // Identification
  name: varchar("name", { length: 200 }).notNull(),
  taxId: varchar("taxId", { length: 50 }).unique(),
  qrCode: varchar("qrCode", { length: 500 }), // Code QR unique
  
  // Type de contribuable
  type: mysqlEnum("type", ["individual", "business", "market", "transport"]).notNull(),
  
  // Contact
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  address: text("address"),
  
  // Statut
  status: mysqlEnum("status", ["active", "inactive", "suspended"]).default("active"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});`} />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="payments">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Coins className="h-5 w-5" />
                        Table: taxPayments (Paiements)
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <CodeBlock code={`export const taxPayments = mysqlTable("taxPayments", {
  id: int("id").autoincrement().primaryKey(),
  
  // Référence au contribuable
  taxPayerId: int("taxPayerId").notNull(),
  
  // Détails du paiement
  amount: int("amount").notNull(), // Montant en francs congolais
  taxType: mysqlEnum("taxType", ["market", "transport", "property", "business", "other"]).notNull(),
  
  // Mode de paiement
  paymentMethod: mysqlEnum("paymentMethod", ["cash", "mobile_money", "bank_transfer"]).notNull(),
  transactionRef: varchar("transactionRef", { length: 100 }),
  
  // Période
  period: varchar("period", { length: 20 }), // Ex: "2025-01" pour janvier 2025
  
  // Statut
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending"),
  
  paidAt: timestamp("paidAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});`} />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="tollstations">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-5 w-5" />
                        Table: tollStations (Péages)
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <CodeBlock code={`export const tollStations = mysqlTable("tollStations", {
  id: int("id").autoincrement().primaryKey(),
  
  // Identification
  name: varchar("name", { length: 200 }).notNull(),
  code: varchar("code", { length: 20 }).unique(),
  
  // Localisation
  location: varchar("location", { length: 200 }).notNull(),
  route: varchar("route", { length: 100 }).notNull(), // Ex: "RN1", "RP5"
  gpsLatitude: varchar("gpsLatitude", { length: 20 }),
  gpsLongitude: varchar("gpsLongitude", { length: 20 }),
  
  // Type et tarifs
  type: mysqlEnum("type", ["national", "provincial", "local"]).default("provincial"),
  
  // Responsable
  managerName: varchar("managerName", { length: 100 }),
  managerPhone: varchar("managerPhone", { length: 20 }),
  
  // Statut
  status: mysqlEnum("status", ["active", "inactive", "maintenance"]).default("active"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});`} />
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>

                <Separator />

                <div>
                  <h3 className="text-lg font-semibold mb-4">Requêtes à la Base de Données</h3>
                  <p className="text-muted-foreground mb-4">
                    Voici comment on interroge la base de données avec Drizzle ORM:
                  </p>
                  <CodeBlock code={`// server/db.ts - Fonctions pour accéder aux données

// Récupérer tous les agriculteurs
export async function getAllFarmers() {
  const db = await getDb();
  if (!db) return [];
  
  // SELECT * FROM farmers ORDER BY createdAt DESC
  return db.select().from(farmers).orderBy(desc(farmers.createdAt));
}

// Créer un nouvel agriculteur
export async function createFarmer(data: {
  firstName: string;
  lastName: string;
  phone?: string;
  gender: "male" | "female";
  village?: string;
  mainCrop?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Générer un numéro d'enregistrement unique
  const registrationNumber = \`AGR-\${Date.now()}\`;
  
  // INSERT INTO farmers (...) VALUES (...)
  await db.insert(farmers).values({
    ...data,
    registrationNumber,
  });
  
  return { success: true, registrationNumber };
}

// Rechercher des agriculteurs par culture
export async function getFarmersByCrop(crop: string) {
  const db = await getDb();
  if (!db) return [];
  
  // SELECT * FROM farmers WHERE mainCrop = ?
  return db.select()
    .from(farmers)
    .where(eq(farmers.mainCrop, crop));
}

// Calculer les statistiques
export async function getFarmerStats() {
  const db = await getDb();
  if (!db) return { total: 0, byGender: {}, byCrop: {} };
  
  const allFarmers = await db.select().from(farmers);
  
  return {
    total: allFarmers.length,
    male: allFarmers.filter(f => f.gender === "male").length,
    female: allFarmers.filter(f => f.gender === "female").length,
    totalFarmSize: allFarmers.reduce((sum, f) => sum + (f.farmSize || 0), 0),
  };
}`} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Modules Tab */}
          <TabsContent value="modules" className="space-y-8">
            <Card>
              <CardHeader>
                <SectionTitle 
                  icon={Folder} 
                  title="Les Modules de l'Application" 
                  description="Chaque module gère un domaine spécifique"
                />
              </CardHeader>
              <CardContent className="space-y-6">
                <SimpleExplanation>
                  <strong>Chaque module est comme un département dans une entreprise.</strong>
                  Le département des finances s'occupe de l'argent, le département agricole s'occupe des fermiers, etc.
                  Chaque module a ses propres pages, ses propres données, et ses propres fonctions.
                </SimpleExplanation>

                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="gouvernorat">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-5 w-5 text-blue-600" />
                        Module e-Gouvernorat
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4">
                      <p className="text-muted-foreground">
                        Gère l'administration provinciale: correspondances, documents, décisions du gouverneur.
                      </p>
                      <CodeBlock code={`// Exemple: Créer une correspondance officielle
const createCorrespondance = async (data) => {
  // 1. Valider les données entrantes
  const validated = correspondanceSchema.parse(data);
  
  // 2. Générer un numéro de référence unique
  const reference = \`GOUV-\${new Date().getFullYear()}-\${Date.now()}\`;
  
  // 3. Sauvegarder dans la base de données
  await db.insert(correspondances).values({
    ...validated,
    reference,
    status: "draft",
    createdAt: new Date(),
  });
  
  // 4. Retourner le résultat
  return { success: true, reference };
};

// Utilisation dans l'interface
const mutation = trpc.gouvernorat.createCorrespondance.useMutation();

const handleSubmit = () => {
  mutation.mutate({
    subject: "Convocation réunion mensuelle",
    content: "Vous êtes convoqué à la réunion...",
    type: "outgoing",
    recipient: "Ministère de l'Intérieur",
  });
};`} />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="recettes">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Coins className="h-5 w-5 text-amber-600" />
                        Module e-Recettes
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4">
                      <p className="text-muted-foreground">
                        Gère la collecte des taxes: contribuables, paiements, rapports financiers.
                      </p>
                      <CodeBlock code={`// Exemple: Enregistrer un paiement de taxe
const createPayment = async (data) => {
  const db = await getDb();
  
  // 1. Vérifier que le contribuable existe
  const taxpayer = await db.select()
    .from(taxPayers)
    .where(eq(taxPayers.id, data.taxPayerId))
    .limit(1);
  
  if (!taxpayer.length) {
    throw new Error("Contribuable non trouvé");
  }
  
  // 2. Générer une référence de transaction
  const transactionRef = \`PAY-\${Date.now()}-\${Math.random().toString(36).substr(2, 9)}\`;
  
  // 3. Créer le paiement
  await db.insert(taxPayments).values({
    taxPayerId: data.taxPayerId,
    amount: data.amount,
    taxType: data.taxType,
    paymentMethod: data.paymentMethod,
    transactionRef,
    period: data.period,
    status: "completed",
    paidAt: new Date(),
  });
  
  return { success: true, transactionRef };
};

// Calculer le total des recettes
const getRevenueStats = async () => {
  const payments = await db.select().from(taxPayments)
    .where(eq(taxPayments.status, "completed"));
  
  return {
    totalRevenue: payments.reduce((sum, p) => sum + p.amount, 0),
    totalPayments: payments.length,
    byType: {
      market: payments.filter(p => p.taxType === "market").reduce((s, p) => s + p.amount, 0),
      transport: payments.filter(p => p.taxType === "transport").reduce((s, p) => s + p.amount, 0),
    }
  };
};`} />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="agriculture">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Sprout className="h-5 w-5 text-green-600" />
                        Module Agri-Kasaï
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4">
                      <p className="text-muted-foreground">
                        Gère les agriculteurs: enregistrement, suivi des cultures, subventions.
                      </p>
                      <CodeBlock code={`// Exemple: Enregistrer un agriculteur
const registerFarmer = async (data) => {
  // Générer un numéro d'enregistrement unique
  const registrationNumber = \`AGR-KAS-\${Date.now()}\`;
  
  // Créer l'agriculteur
  await db.insert(farmers).values({
    firstName: data.firstName,
    lastName: data.lastName,
    phone: data.phone,
    gender: data.gender,
    village: data.village,
    territory: data.territory,
    farmSize: data.farmSize,
    mainCrop: data.mainCrop,
    registrationNumber,
    isActive: true,
  });
  
  return { success: true, registrationNumber };
};

// Exemple: Enregistrer une récolte
const recordHarvest = async (data) => {
  await db.insert(harvests).values({
    farmerId: data.farmerId,
    cropType: data.cropType,
    quantity: data.quantity, // en kg
    harvestDate: data.harvestDate,
    season: data.season,
    quality: data.quality,
  });
  
  return { success: true };
};

// Statistiques agricoles
const getAgricultureStats = async () => {
  const allFarmers = await db.select().from(farmers);
  const allHarvests = await db.select().from(harvests);
  
  return {
    totalFarmers: allFarmers.length,
    totalHectares: allFarmers.reduce((sum, f) => sum + (f.farmSize || 0), 0),
    totalProduction: allHarvests.reduce((sum, h) => sum + h.quantity, 0),
    byCrop: {
      manioc: allHarvests.filter(h => h.cropType === "manioc").reduce((s, h) => s + h.quantity, 0),
      mais: allHarvests.filter(h => h.cropType === "mais").reduce((s, h) => s + h.quantity, 0),
      riz: allHarvests.filter(h => h.cropType === "riz").reduce((s, h) => s + h.quantity, 0),
    }
  };
};`} />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="peages">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-5 w-5 text-amber-600" />
                        Module Péages
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4">
                      <p className="text-muted-foreground">
                        Gère les postes de péage: stations, véhicules, collecte des revenus routiers.
                      </p>
                      <CodeBlock code={`// Exemple: Créer une station de péage
const createTollStation = async (data) => {
  // Générer un code unique pour la station
  const code = \`PEA-\${data.route}-\${Date.now().toString(36).toUpperCase()}\`;
  
  await db.insert(tollStations).values({
    name: data.name,
    code,
    location: data.location,
    route: data.route,
    type: data.type || "provincial",
    managerName: data.managerName,
    managerPhone: data.managerPhone,
    status: "active",
  });
  
  return { success: true, code };
};

// Enregistrer un passage de véhicule
const recordTollPayment = async (data) => {
  const transactionRef = \`TOLL-\${Date.now()}-\${Math.random().toString(36).substr(2, 6)}\`;
  
  await db.insert(tollPayments).values({
    stationId: data.stationId,
    vehicleType: data.vehicleType, // car, truck, bus, motorcycle
    plateNumber: data.plateNumber,
    amount: data.amount,
    paymentMethod: data.paymentMethod,
    transactionRef,
    status: "completed",
    paidAt: new Date(),
  });
  
  return { success: true, transactionRef };
};

// Statistiques des péages
const getTollStats = async () => {
  const stations = await db.select().from(tollStations);
  const payments = await db.select().from(tollPayments);
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todayPayments = payments.filter(p => new Date(p.paidAt) >= today);
  
  return {
    totalStations: stations.length,
    activeStations: stations.filter(s => s.status === "active").length,
    totalRevenue: payments.reduce((sum, p) => sum + p.amount, 0),
    todayRevenue: todayPayments.reduce((sum, p) => sum + p.amount, 0),
    todayVehicles: todayPayments.length,
  };
};`} />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="entites">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-indigo-600" />
                        Module Entités Territoriales
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4">
                      <p className="text-muted-foreground">
                        Gère les communes, secteurs et villages sous tutelle du Gouverneur.
                      </p>
                      <CodeBlock code={`// Exemple: Créer une entité territoriale
const createEntity = async (data) => {
  // Générer un code administratif
  const code = \`KO-\${data.type.toUpperCase().substr(0, 3)}-\${Date.now().toString(36)}\`;
  
  await db.insert(territorialEntities).values({
    name: data.name,
    type: data.type, // commune, secteur, chefferie, village
    code,
    population: data.population,
    area: data.area,
    chiefName: data.chiefName,
    chiefTitle: data.chiefTitle,
    chiefPhone: data.chiefPhone,
    status: "active",
  });
  
  return { success: true, code };
};

// Créer un projet de développement
const createProject = async (data) => {
  await db.insert(entityProjects).values({
    entityId: data.entityId,
    name: data.name,
    description: data.description,
    category: data.category, // infrastructure, education, health, water
    budget: data.budget,
    status: "planned",
    progress: 0,
  });
  
  return { success: true };
};

// Soumettre un rapport périodique
const submitReport = async (data) => {
  await db.insert(entityReports).values({
    entityId: data.entityId,
    reportType: data.reportType, // monthly, quarterly, annual
    title: data.title,
    period: data.period,
    population: data.population,
    births: data.births,
    deaths: data.deaths,
    revenueCollected: data.revenueCollected,
    achievements: data.achievements,
    issues: data.issues,
    status: "submitted",
    submittedAt: new Date(),
  });
  
  return { success: true };
};`} />
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>

          {/* API Tab */}
          <TabsContent value="api" className="space-y-8">
            <Card>
              <CardHeader>
                <SectionTitle 
                  icon={Server} 
                  title="API et Routes" 
                  description="Comment le frontend communique avec le backend"
                />
              </CardHeader>
              <CardContent className="space-y-6">
                <SimpleExplanation>
                  <strong>L'API, c'est comme un serveur dans un restaurant.</strong>
                  Tu lui donnes ta commande (requête), il va à la cuisine (serveur), et il te ramène ton plat (réponse).
                  Avec tRPC, c'est encore plus simple car le serveur connaît exactement ce que tu veux commander!
                </SimpleExplanation>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Structure des Routes</h3>
                  <CodeBlock code={`// server/routers.ts - Toutes les routes de l'application

export const appRouter = router({
  // ===== AUTHENTIFICATION =====
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(/* ... */),
  }),

  // ===== E-GOUVERNORAT =====
  gouvernorat: router({
    getCorrespondances: protectedProcedure.query(/* ... */),
    createCorrespondance: protectedProcedure.input(z.object({...})).mutation(/* ... */),
    getDocuments: protectedProcedure.query(/* ... */),
    createDocument: protectedProcedure.input(z.object({...})).mutation(/* ... */),
    getDecisions: protectedProcedure.query(/* ... */),
  }),

  // ===== E-RECETTES =====
  recettes: router({
    getTaxPayers: protectedProcedure.query(/* ... */),
    createTaxPayer: protectedProcedure.input(z.object({...})).mutation(/* ... */),
    getPayments: protectedProcedure.query(/* ... */),
    createPayment: protectedProcedure.input(z.object({...})).mutation(/* ... */),
    getStats: protectedProcedure.query(/* ... */),
  }),

  // ===== AGRICULTURE =====
  agriculture: router({
    getFarmers: protectedProcedure.query(/* ... */),
    createFarmer: protectedProcedure.input(z.object({...})).mutation(/* ... */),
    getHarvests: protectedProcedure.query(/* ... */),
    recordHarvest: protectedProcedure.input(z.object({...})).mutation(/* ... */),
    getStats: protectedProcedure.query(/* ... */),
  }),

  // ===== PÉAGES =====
  peages: router({
    getAllStations: protectedProcedure.query(/* ... */),
    createStation: adminProcedure.input(z.object({...})).mutation(/* ... */),
    getAllPayments: protectedProcedure.query(/* ... */),
    recordPayment: protectedProcedure.input(z.object({...})).mutation(/* ... */),
    getStats: protectedProcedure.query(/* ... */),
  }),

  // ===== ENTITÉS TERRITORIALES =====
  entites: router({
    getAll: protectedProcedure.query(/* ... */),
    create: adminProcedure.input(z.object({...})).mutation(/* ... */),
    getAllProjects: protectedProcedure.query(/* ... */),
    createProject: adminProcedure.input(z.object({...})).mutation(/* ... */),
    getAllReports: protectedProcedure.query(/* ... */),
    submitReport: protectedProcedure.input(z.object({...})).mutation(/* ... */),
    getStats: protectedProcedure.query(/* ... */),
  }),
});`} />
                </div>

                <Separator />

                <div>
                  <h3 className="text-lg font-semibold mb-4">Validation avec Zod</h3>
                  <p className="text-muted-foreground mb-4">
                    Zod permet de valider les données entrantes pour s'assurer qu'elles sont correctes:
                  </p>
                  <CodeBlock code={`import { z } from "zod";

// Schéma de validation pour créer un agriculteur
const createFarmerSchema = z.object({
  firstName: z.string().min(1, "Le prénom est requis"),
  lastName: z.string().min(1, "Le nom est requis"),
  phone: z.string().optional(),
  gender: z.enum(["male", "female"]),
  village: z.string().optional(),
  territory: z.string().optional(),
  farmSize: z.number().positive().optional(),
  mainCrop: z.enum(["manioc", "mais", "riz", "arachide", "other"]).optional(),
});

// Utilisation dans une route
createFarmer: protectedProcedure
  .input(createFarmerSchema) // Validation automatique
  .mutation(async ({ input }) => {
    // 'input' est maintenant typé et validé
    return db.createFarmer(input);
  }),

// Si les données sont invalides, tRPC renvoie automatiquement une erreur
// Exemple d'erreur:
// {
//   "code": "BAD_REQUEST",
//   "message": "Le prénom est requis"
// }`} />
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Procédures Protégées vs Admin</h3>
                  <CodeBlock code={`// server/_core/trpc.ts

// Procédure publique - accessible à tous
export const publicProcedure = t.procedure;

// Procédure protégée - nécessite une connexion
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

// Procédure admin - nécessite le rôle admin
export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ 
      code: "FORBIDDEN",
      message: "Accès réservé aux administrateurs"
    });
  }
  return next({ ctx });
});

// Utilisation:
// - publicProcedure: page de connexion, infos publiques
// - protectedProcedure: consultation des données
// - adminProcedure: création, modification, suppression`} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Frontend Tab */}
          <TabsContent value="frontend" className="space-y-8">
            <Card>
              <CardHeader>
                <SectionTitle 
                  icon={Monitor} 
                  title="Interface Utilisateur" 
                  description="Comment créer les pages et composants"
                />
              </CardHeader>
              <CardContent className="space-y-6">
                <SimpleExplanation>
                  <strong>L'interface, c'est comme décorer une maison.</strong>
                  Tu as des meubles (composants) que tu peux réutiliser: des boutons, des cartes, des tableaux.
                  Tu les assembles pour créer des pièces (pages) qui forment ta maison (application).
                </SimpleExplanation>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Structure d'une Page</h3>
                  <CodeBlock code={`// client/src/pages/Agriculture.tsx
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useState } from "react";
import { Plus, Sprout } from "lucide-react";

export default function Agriculture() {
  const { user } = useAuth();
  const [isAddOpen, setIsAddOpen] = useState(false);
  
  // Récupérer les données
  const { data: farmers, isLoading, refetch } = trpc.agriculture.getFarmers.useQuery();
  const { data: stats } = trpc.agriculture.getStats.useQuery();
  
  // Mutation pour créer
  const createMutation = trpc.agriculture.createFarmer.useMutation({
    onSuccess: () => {
      toast.success("Agriculteur enregistré!");
      setIsAddOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createMutation.mutate({
      firstName: formData.get("firstName") as string,
      lastName: formData.get("lastName") as string,
      gender: formData.get("gender") as "male" | "female",
      // ... autres champs
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* En-tête avec statistiques */}
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">{stats?.totalFarmers || 0}</div>
              <div className="text-sm text-muted-foreground">Agriculteurs</div>
            </CardContent>
          </Card>
          {/* ... autres cartes de stats */}
        </div>

        {/* Tableau des agriculteurs */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Liste des Agriculteurs</CardTitle>
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="h-4 w-4 mr-2" />Ajouter</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nouvel Agriculteur</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="firstName">Prénom</Label>
                      <Input id="firstName" name="firstName" required />
                    </div>
                    {/* ... autres champs */}
                  </div>
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Création..." : "Créer"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Village</TableHead>
                  <TableHead>Culture</TableHead>
                  <TableHead>Superficie</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {farmers?.map((farmer) => (
                  <TableRow key={farmer.id}>
                    <TableCell>{farmer.firstName} {farmer.lastName}</TableCell>
                    <TableCell>{farmer.village}</TableCell>
                    <TableCell>{farmer.mainCrop}</TableCell>
                    <TableCell>{farmer.farmSize} ha</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}`} />
                </div>

                <Separator />

                <div>
                  <h3 className="text-lg font-semibold mb-4">Composants UI (shadcn/ui)</h3>
                  <p className="text-muted-foreground mb-4">
                    Nous utilisons shadcn/ui pour des composants prêts à l'emploi:
                  </p>
                  <CodeBlock code={`// Exemples de composants disponibles

// Boutons
<Button>Cliquez-moi</Button>
<Button variant="outline">Bouton contour</Button>
<Button variant="destructive">Supprimer</Button>
<Button disabled>Désactivé</Button>

// Cartes
<Card>
  <CardHeader>
    <CardTitle>Titre</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Contenu de la carte</CardContent>
  <CardFooter>Pied de carte</CardFooter>
</Card>

// Formulaires
<Input placeholder="Entrez du texte" />
<Textarea placeholder="Texte long..." />
<Select>
  <SelectTrigger><SelectValue placeholder="Choisir..." /></SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Option 1</SelectItem>
    <SelectItem value="option2">Option 2</SelectItem>
  </SelectContent>
</Select>

// Dialogues (modales)
<Dialog>
  <DialogTrigger asChild>
    <Button>Ouvrir</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Titre du dialogue</DialogTitle>
    </DialogHeader>
    Contenu du dialogue
  </DialogContent>
</Dialog>

// Tableaux
<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Colonne 1</TableHead>
      <TableHead>Colonne 2</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>Donnée 1</TableCell>
      <TableCell>Donnée 2</TableCell>
    </TableRow>
  </TableBody>
</Table>

// Notifications
import { toast } from "sonner";
toast.success("Opération réussie!");
toast.error("Une erreur est survenue");
toast.info("Information importante");`} />
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Gestion des États</h3>
                  <CodeBlock code={`// États de chargement
const { data, isLoading, error, refetch } = trpc.module.getData.useQuery();

if (isLoading) {
  return <Skeleton className="h-20 w-full" />;
}

if (error) {
  return <div className="text-red-500">Erreur: {error.message}</div>;
}

if (!data || data.length === 0) {
  return (
    <div className="text-center py-8 text-muted-foreground">
      <Icon className="h-12 w-12 mx-auto mb-4 opacity-50" />
      <p>Aucune donnée trouvée</p>
    </div>
  );
}

// Mutations avec états
const mutation = trpc.module.create.useMutation({
  onMutate: () => {
    // Avant l'envoi - montrer un loader
  },
  onSuccess: () => {
    toast.success("Créé avec succès!");
    refetch(); // Rafraîchir les données
  },
  onError: (error) => {
    toast.error(error.message);
  },
  onSettled: () => {
    // Après (succès ou erreur) - cacher le loader
  }
});

<Button 
  onClick={() => mutation.mutate(data)}
  disabled={mutation.isPending}
>
  {mutation.isPending ? "Chargement..." : "Créer"}
</Button>`} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="text-center py-8 text-muted-foreground">
          <p>Documentation KASAÏ DIGITAL 2026-2030</p>
          <p className="text-sm">Développé par Divalaser Software Solution</p>
        </div>
      </div>
    </div>
  );
}
