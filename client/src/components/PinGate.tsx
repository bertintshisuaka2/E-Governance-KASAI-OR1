import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Lock, AlertCircle, BookOpen, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

const ACCESS_PIN = "3495";
const DOCS_PIN = "0222";
const STORAGE_KEY = "kasai_digital_access";
const DOCS_STORAGE_KEY = "kasai_digital_docs_access";

interface PinGateProps {
  children: React.ReactNode;
}

export default function PinGate({ children }: PinGateProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState(["", "", "", ""]);
  const [error, setError] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [showDocsAccess, setShowDocsAccess] = useState(false);
  const [docsPin, setDocsPin] = useState(["", "", "", ""]);
  const [docsError, setDocsError] = useState(false);
  const [, setLocation] = useLocation();
  
  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];
  
  const docsInputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  useEffect(() => {
    // Check if user has already authenticated in this session
    const accessGranted = sessionStorage.getItem(STORAGE_KEY);
    if (accessGranted === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const handlePinChange = (index: number, value: string) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;

    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);
    setError(false);

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs[index + 1].current?.focus();
    }

    // Check PIN when all digits are entered
    if (index === 3 && value) {
      const enteredPin = newPin.join("");
      if (enteredPin === ACCESS_PIN) {
        sessionStorage.setItem(STORAGE_KEY, "true");
        setIsAuthenticated(true);
      } else {
        setError(true);
        setAttempts(prev => prev + 1);
        // Clear PIN after wrong attempt
        setTimeout(() => {
          setPin(["", "", "", ""]);
          inputRefs[0].current?.focus();
        }, 500);
      }
    }
  };

  const handleDocsPinChange = (index: number, value: string) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;

    const newPin = [...docsPin];
    newPin[index] = value;
    setDocsPin(newPin);
    setDocsError(false);

    // Auto-focus next input
    if (value && index < 3) {
      docsInputRefs[index + 1].current?.focus();
    }

    // Check PIN when all digits are entered
    if (index === 3 && value) {
      const enteredPin = newPin.join("");
      if (enteredPin === DOCS_PIN) {
        sessionStorage.setItem(DOCS_STORAGE_KEY, "true");
        sessionStorage.setItem(STORAGE_KEY, "true");
        setIsAuthenticated(true);
        setLocation("/documentation");
      } else {
        setDocsError(true);
        // Clear PIN after wrong attempt
        setTimeout(() => {
          setDocsPin(["", "", "", ""]);
          docsInputRefs[0].current?.focus();
        }, 500);
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !pin[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handleDocsKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !docsPin[index] && index > 0) {
      docsInputRefs[index - 1].current?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 4);
    if (/^\d{1,4}$/.test(pastedData)) {
      const newPin = [...pin];
      pastedData.split("").forEach((digit, i) => {
        if (i < 4) newPin[i] = digit;
      });
      setPin(newPin);
      
      if (pastedData.length === 4) {
        if (pastedData === ACCESS_PIN) {
          sessionStorage.setItem(STORAGE_KEY, "true");
          setIsAuthenticated(true);
        } else {
          setError(true);
          setAttempts(prev => prev + 1);
          setTimeout(() => {
            setPin(["", "", "", ""]);
            inputRefs[0].current?.focus();
          }, 500);
        }
      } else {
        inputRefs[pastedData.length]?.current?.focus();
      }
    }
  };

  if (isAuthenticated) {
    return <>{children}</>;
  }

  // Documentation Access Screen
  if (showDocsAccess) {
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
                      ref={docsInputRefs[index]}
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
                  setShowDocsAccess(false);
                  setDocsPin(["", "", "", ""]);
                  setDocsError(false);
                }}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour à la connexion principale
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

  // Main Login Screen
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
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 text-muted-foreground mb-4">
              <Lock className="h-4 w-4" />
              <span className="text-sm">Entrez le code d'accès à 4 chiffres</span>
            </div>
            
            <div className="flex justify-center gap-3" onPaste={handlePaste}>
              {pin.map((digit, index) => (
                <Input
                  key={index}
                  ref={inputRefs[index]}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handlePinChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className={`w-14 h-14 text-center text-2xl font-bold ${
                    error 
                      ? "border-destructive bg-destructive/10 animate-shake" 
                      : "border-primary/30 focus:border-primary"
                  }`}
                  autoFocus={index === 0}
                />
              ))}
            </div>

            {error && (
              <div className="flex items-center justify-center gap-2 text-destructive mt-4">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">Code incorrect. Veuillez réessayer.</span>
              </div>
            )}

            {attempts >= 3 && (
              <p className="text-xs text-muted-foreground mt-4">
                Contactez l'administrateur si vous avez oublié le code d'accès.
              </p>
            )}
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
              onClick={() => setShowDocsAccess(true)}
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
