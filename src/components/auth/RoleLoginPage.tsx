import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Loader2, Store, Wrench } from "lucide-react";
import { z } from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { getHomePath, getLoginPath } from "@/lib/authPaths";
import type { AppRole } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const loginSchema = z.object({
  email: z.string().trim().email("Email inválido").max(255),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres").max(128),
});

interface RoleLoginPageProps {
  role: AppRole;
}

const contentByRole = {
  mechanic: {
    title: "Acesso da oficina",
    subtitle: "Login para mecânico ou outro funcionário da oficina acompanhar e mandar cotações.",
    submitLabel: "Entrar na oficina",
    helper: "A oficina do usuário vem do backend no login. Não é preciso selecionar oficina aqui.",
    icon: Wrench,
  },
  seller: {
    title: "Acesso do vendedor",
    subtitle: "Login para vendedores responderem solicitações e montarem ofertas no browser.",
    submitLabel: "Entrar como vendedor",
    helper: "Use este acesso para responder pedidos e montar ofertas da sua loja.",
    icon: Store,
  },
} satisfies Record<"mechanic" | "seller", {
  title: string;
  subtitle: string;
  submitLabel: string;
  helper: string;
  icon: typeof Wrench;
}>;

export default function RoleLoginPage({ role }: RoleLoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { isAuthenticated, user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const resolvedRole = role === "mechanic" ? "mechanic" : "seller";
  const ui = useMemo(() => contentByRole[resolvedRole], [resolvedRole]);
  const isMechanicTheme = resolvedRole === "mechanic";
  const Icon = ui.icon;
  const fromPath = location.state && typeof location.state === "object" && "from" in location.state
    ? (location.state.from as { pathname?: string } | undefined)?.pathname
    : undefined;

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getHomePath(user.role), { replace: true });
    }
  }, [isAuthenticated, navigate, user]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = loginSchema.safeParse({ email, password });

    if (!parsed.success) {
      toast({ title: "Erro", description: parsed.error.errors[0].message, variant: "destructive" });
      return;
    }

    setLoading(true);

    try {
      const nextUser = await login(parsed.data.email, parsed.data.password, [resolvedRole]);
      const destination = fromPath && nextUser.role === resolvedRole ? fromPath : getHomePath(nextUser.role);
      navigate(destination, { replace: true });
    } catch (error) {
      toast({
        title: "Erro ao entrar",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={isMechanicTheme ? "role-theme-mechanic flex min-h-screen items-center justify-center bg-primary p-4" : "flex min-h-screen items-center justify-center bg-primary p-4"}>
      <Card className="w-full max-w-md border-0 shadow-2xl">
        <CardHeader className="pb-2 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Icon className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Mecanice</h1>
          <div className="mt-3 flex justify-center">
            <Badge variant="secondary">Escolha seu tipo de acesso</Badge>
          </div>
          <p className="mt-3 text-lg font-semibold text-foreground">{ui.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{ui.subtitle}</p>
        </CardHeader>
        <CardContent>
          <div className="mb-5 grid grid-cols-2 gap-2">
            <Button asChild variant={resolvedRole === "seller" ? "default" : "outline"}>
              <Link to={getLoginPath("seller")}>Sou vendedor</Link>
            </Button>
            <Button asChild variant={resolvedRole === "mechanic" ? "default" : "outline"}>
              <Link to={getLoginPath("mechanic")}>Sou da oficina</Link>
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {loading ? "Entrando..." : ui.submitLabel}
            </Button>
          </form>

          <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">{ui.helper}</p>
        </CardContent>
      </Card>
    </div>
  );
}
