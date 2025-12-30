import { useAuth } from "@/_core/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import { getLoginUrl } from "@/const";
import { useIsMobile } from "@/hooks/useMobile";
import { 
  LayoutDashboard, 
  LogOut, 
  PanelLeft, 
  Building2,
  Coins,
  Sprout,
  GraduationCap,
  Heart,
  Briefcase,
  Map,
  Handshake,
  FileText,
  Users,
  Settings,
  ChevronDown,
  Shield,
  Calendar,
  Phone,
  Plane,
  UserCheck,
  Wallet,
  Megaphone,
  Mail,
  BarChart3,
  Landmark,
  CircleDollarSign,
  UserCog
} from "lucide-react";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from './DashboardLayoutSkeleton';
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import ProfileDialog from "./ProfileDialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

type MenuItem = {
  icon: typeof LayoutDashboard;
  label: string;
  path: string;
  color?: string;
};

type MenuGroup = {
  label: string;
  items: MenuItem[];
};

const menuGroups: MenuGroup[] = [
  {
    label: "Overview",
    items: [
      { icon: LayoutDashboard, label: "Tableau de Bord", path: "/" },
    ]
  },
  {
    label: "Modules Principaux",
    items: [
      { icon: Building2, label: "e-Gouvernorat", path: "/gouvernorat", color: "text-blue-600" },
      { icon: Coins, label: "e-Recettes", path: "/recettes", color: "text-amber-600" },
      { icon: Sprout, label: "Agri-Kasaï", path: "/agriculture", color: "text-green-600" },
      { icon: GraduationCap, label: "Éducation", path: "/education", color: "text-cyan-600" },
      { icon: Heart, label: "Santé", path: "/health", color: "text-red-600" },
      { icon: Briefcase, label: "Emploi Jeunesse", path: "/employment", color: "text-purple-600" },
    ]
  },
  {
    label: "Services Citoyens",
    items: [
      { icon: UserCheck, label: "Portail Citoyen", path: "/citizen-portal", color: "text-emerald-600" },
      { icon: Megaphone, label: "Annonces", path: "/announcements", color: "text-orange-600" },
    ]
  },
  {
    label: "Outils Administratifs",
    items: [
      { icon: Calendar, label: "Réunions", path: "/meetings", color: "text-indigo-600" },
      { icon: Phone, label: "Appels", path: "/phone-calls", color: "text-teal-600" },
      { icon: Plane, label: "Déplacements", path: "/trips", color: "text-sky-600" },
      { icon: Mail, label: "Messagerie", path: "/messaging", color: "text-blue-500" },
    ]
  },
  {
    label: "Recettes Provinciales",
    items: [
      { icon: CircleDollarSign, label: "Péages", path: "/peages", color: "text-amber-600" },
      { icon: Landmark, label: "Entités Territoriales", path: "/entites", color: "text-indigo-600" },
    ]
  },
  {
    label: "Gestion",
    items: [
      { icon: Wallet, label: "Budget", path: "/budget", color: "text-green-700" },
      { icon: Map, label: "Feuille de Route", path: "/roadmap" },
      { icon: Handshake, label: "Partenariats", path: "/partnerships" },
    ]
  },
  {
    label: "Analytique",
    items: [
      { icon: BarChart3, label: "Tableau Analytique", path: "/analytics", color: "text-indigo-600" },
    ]
  },
  {
    label: "Administration",
    items: [
      { icon: Users, label: "Utilisateurs", path: "/users", color: "text-purple-600" },
    ]
  },
];

const SIDEBAR_WIDTH_KEY = "sidebar-width";
const DEFAULT_WIDTH = 280;
const MIN_WIDTH = 200;
const MAX_WIDTH = 480;

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY);
    return saved ? parseInt(saved, 10) : DEFAULT_WIDTH;
  });
  const { loading, user } = useAuth();

  useEffect(() => {
    localStorage.setItem(SIDEBAR_WIDTH_KEY, sidebarWidth.toString());
  }, [sidebarWidth]);

  if (loading) {
    return <DashboardLayoutSkeleton />
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
        <div className="flex flex-col items-center gap-8 p-8 max-w-md w-full">
          <div className="flex flex-col items-center gap-4">
            <div className="h-20 w-20 rounded-2xl gov-badge flex items-center justify-center">
              <Shield className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-center">
              KASAÏ DIGITAL
            </h1>
            <p className="text-sm text-muted-foreground text-center">
              Plateforme de Gouvernance Numérique
            </p>
          </div>
          <div className="flex flex-col items-center gap-6 w-full">
            <h2 className="text-lg font-semibold text-center">
              Connectez-vous pour continuer
            </h2>
            <p className="text-sm text-muted-foreground text-center max-w-sm">
              L'accès à cette plateforme nécessite une authentification. Cliquez ci-dessous pour vous connecter.
            </p>
          </div>
          <Button
            onClick={() => {
              window.location.href = getLoginUrl();
            }}
            size="lg"
            className="w-full shadow-lg hover:shadow-xl transition-all"
          >
            Se connecter
          </Button>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": `${sidebarWidth}px`,
        } as CSSProperties
      }
    >
      <DashboardLayoutContent setSidebarWidth={setSidebarWidth}>
        {children}
      </DashboardLayoutContent>
    </SidebarProvider>
  );
}

type DashboardLayoutContentProps = {
  children: React.ReactNode;
  setSidebarWidth: (width: number) => void;
};

function DashboardLayoutContent({
  children,
  setSidebarWidth,
}: DashboardLayoutContentProps) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const [openGroups, setOpenGroups] = useState<string[]>(["Modules Principaux", "Gestion"]);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);

  const toggleGroup = (label: string) => {
    setOpenGroups(prev => 
      prev.includes(label) 
        ? prev.filter(g => g !== label)
        : [...prev, label]
    );
  };

  // Find active menu item
  const activeMenuItem = menuGroups
    .flatMap(g => g.items)
    .find(item => item.path === location);

  useEffect(() => {
    if (isCollapsed) {
      setIsResizing(false);
    }
  }, [isCollapsed]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;

      const sidebarLeft = sidebarRef.current?.getBoundingClientRect().left ?? 0;
      const newWidth = e.clientX - sidebarLeft;
      if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) {
        setSidebarWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, setSidebarWidth]);

  return (
    <>
      <div className="relative" ref={sidebarRef}>
        <Sidebar
          collapsible="icon"
          className="border-r-0"
          disableTransition={isResizing}
        >
          <SidebarHeader className="h-16 justify-center border-b border-sidebar-border">
            <div className="flex items-center gap-3 px-2 transition-all w-full">
              <button
                onClick={toggleSidebar}
                className="h-9 w-9 flex items-center justify-center hover:bg-sidebar-accent rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
                aria-label="Toggle navigation"
              >
                <PanelLeft className="h-4 w-4 text-sidebar-foreground/70" />
              </button>
              {!isCollapsed ? (
                <div className="flex items-center gap-2 min-w-0">
                  <div className="h-9 w-9 rounded-full overflow-hidden border-2 border-sidebar-primary/30 shrink-0">
                    <img 
                      src="/governor-photo.jpg?v=2" 
                      alt="Gouverneur" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-sm tracking-tight truncate text-sidebar-foreground">
                      KASAÏ DIGITAL
                    </span>
                    <span className="text-[10px] text-sidebar-foreground/60 truncate">
                      2026-2030
                    </span>
                  </div>
                </div>
              ) : (
                <div className="h-9 w-9 rounded-full overflow-hidden border-2 border-sidebar-primary/30 mx-auto">
                  <img 
                    src="/governor-photo.jpg?v=2" 
                    alt="Gouverneur" 
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </SidebarHeader>

          <SidebarContent className="gap-0 sidebar-scroll">
            {menuGroups.map((group) => (
              <SidebarGroup key={group.label}>
                {group.items.length === 1 ? (
                  <SidebarMenu className="px-2 py-1">
                    {group.items.map(item => {
                      const isActive = location === item.path;
                      return (
                        <SidebarMenuItem key={item.path}>
                          <SidebarMenuButton
                            isActive={isActive}
                            onClick={() => setLocation(item.path)}
                            tooltip={item.label}
                            className="h-10 transition-all font-normal"
                          >
                            <item.icon
                              className={`h-4 w-4 ${isActive ? "text-sidebar-primary" : ""}`}
                            />
                            <span>{item.label}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                ) : (
                  <Collapsible 
                    open={openGroups.includes(group.label)} 
                    onOpenChange={() => toggleGroup(group.label)}
                  >
                    <SidebarGroupLabel asChild className="px-4 py-2">
                      <CollapsibleTrigger className="flex w-full items-center justify-between text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider hover:text-sidebar-foreground/70 transition-colors">
                        {!isCollapsed && group.label}
                        {!isCollapsed && (
                          <ChevronDown className={`h-3 w-3 transition-transform ${openGroups.includes(group.label) ? '' : '-rotate-90'}`} />
                        )}
                      </CollapsibleTrigger>
                    </SidebarGroupLabel>
                    <CollapsibleContent>
                      <SidebarGroupContent>
                        <SidebarMenu className="px-2 py-1">
                          {group.items.map(item => {
                            const isActive = location === item.path;
                            return (
                              <SidebarMenuItem key={item.path}>
                                <SidebarMenuButton
                                  isActive={isActive}
                                  onClick={() => setLocation(item.path)}
                                  tooltip={item.label}
                                  className="h-10 transition-all font-normal"
                                >
                                  <item.icon
                                    className={`h-4 w-4 ${item.color || ''} ${isActive ? "opacity-100" : "opacity-70"}`}
                                  />
                                  <span>{item.label}</span>
                                </SidebarMenuButton>
                              </SidebarMenuItem>
                            );
                          })}
                        </SidebarMenu>
                      </SidebarGroupContent>
                    </CollapsibleContent>
                  </Collapsible>
                )}
              </SidebarGroup>
            ))}
          </SidebarContent>

          <SidebarFooter className="p-3 border-t border-sidebar-border">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 rounded-lg px-1 py-1 hover:bg-sidebar-accent/50 transition-colors w-full text-left group-data-[collapsible=icon]:justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <Avatar className="h-9 w-9 border border-sidebar-border shrink-0">
                    <AvatarFallback className="text-xs font-medium bg-sidebar-primary text-sidebar-primary-foreground">
                      {user?.name?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate leading-none text-sidebar-foreground">
                        {user?.name || "-"}
                      </p>
                      {user?.role === 'admin' && (
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 bg-sidebar-primary/20 text-sidebar-primary">
                          Admin
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-sidebar-foreground/60 truncate mt-1">
                      {user?.email || "-"}
                    </p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setProfileDialogOpen(true)}
                  className="cursor-pointer"
                >
                  <UserCog className="mr-2 h-4 w-4" />
                  <span>Modifier le profil</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Se déconnecter</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>
        <div
          className={`absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-sidebar-primary/20 transition-colors ${isCollapsed ? "hidden" : ""}`}
          onMouseDown={() => {
            if (isCollapsed) return;
            setIsResizing(true);
          }}
          style={{ zIndex: 50 }}
        />
      </div>

      <SidebarInset>
        {/* Divalaser Software Solution Branding */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b">
          <div className="px-4 md:px-6 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-primary/80">Powered by</span>
              <span className="text-sm font-bold text-primary tracking-wide">Divalaser Software Solution</span>
            </div>
            <span className="text-[10px] text-muted-foreground hidden sm:block">Solutions Numériques pour l'Afrique</span>
          </div>
        </div>
        {isMobile && (
          <div className="flex border-b h-14 items-center justify-between bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:backdrop-blur sticky top-0 z-40">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="h-9 w-9 rounded-lg" />
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-md bg-primary flex items-center justify-center">
                  <Shield className="h-3.5 w-3.5 text-primary-foreground" />
                </div>
                <span className="font-semibold text-sm">
                  {activeMenuItem?.label ?? "KASAÏ DIGITAL"}
                </span>
              </div>
            </div>
          </div>
        )}
        <main className="flex-1 p-4 md:p-6 bg-muted/30 min-h-screen">{children}</main>
      </SidebarInset>
      
      <ProfileDialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen} />
    </>
  );
}
