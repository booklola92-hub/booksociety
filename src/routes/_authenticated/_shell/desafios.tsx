import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, CalendarDays, Plus, Sparkles, Target, Trash2, Trophy, Hourglass, Crown, Castle, Star, Landmark, Heart, Compass, LockKeyhole, Flower2, MoonStar, Gem, WandSparkles, Flame, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";

type AchievementBadge = { title: string; description: string; key?: string; Icon: LucideIcon };
const achievementCatalog: AchievementBadge[] = [
  { title: "Primeiro capítulo", description: "Você concluiu seu primeiro livro!", key: "books_read_1", Icon: BookOpen },
  { title: "Leitor dedicado", description: "Você já concluiu 5 livros. Continue assim!", key: "books_read_5", Icon: Hourglass },
  { title: "Dez histórias", description: "Dez livros concluídos e muitas histórias vividas.", key: "books_read_10", Icon: Crown },
  { title: "Explorador literário", description: "Você chegou a 25 livros concluídos.", key: "books_read_25", Icon: Castle },
  { title: "Apaixonado por leitura", description: "Você concluiu 50 livros!", key: "books_read_50", Icon: Star },
  { title: "Lenda literária", description: "Uma marca incrível: 100 livros concluídos!", key: "books_read_100", Icon: Landmark },
  { title: "Amante de Romance", description: "Leia 15 romances.", Icon: Heart },
  { title: "Coração das Sombras", description: "Conclua 20 livros de Romance Dark.", Icon: MoonStar },
  { title: "Explorador de Mundos", description: "Leia 20 livros de aventura.", Icon: Compass },
  { title: "Desafio Literário", description: "Complete 3 desafios em um mês.", Icon: LockKeyhole },
  { title: "Rosa Negra", description: "Conclua 1 livro de Romance Dark.", Icon: Flower2 },
  { title: "Rainha do Dark", description: "Conclua 50 livros de Romance Dark.", Icon: Crown },
  { title: "Amor Sobrenatural", description: "Conclua 50 livros de Romance Sobrenatural.", Icon: Gem },
  { title: "Caçadora de Vampiros", description: "Conclua 50 livros de Romance Sobrenatural.", Icon: Flame },
  { title: "Bruxa do Amor", description: "Conclua 50 livros de Romance Sobrenatural.", Icon: WandSparkles },
];

type ReadingChallenge = {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  goal_books: number;
  end_date: string;
  created_at: string;
};

export const Route = createFileRoute("/_authenticated/_shell/desafios")({
  head: () => ({ meta: [{ title: "Minhas Conquistas e Desafios — Book Society" }] }),
  component: DesafiosPage,
});

function DesafiosPage() {
  const [creating, setCreating] = useState(false);
  const queryClient = useQueryClient();
  const { data: userData } = useQuery({
    queryKey: ["challenge-current-user"],
    queryFn: async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      return data.user;
    },
  });
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["reading-challenges"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("reading_challenges")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ReadingChallenge[];
    },
  });

  const { data: earnedAchievements = [] } = useQuery({
    queryKey: ["my-profile-achievements", userData?.id],
    enabled: Boolean(userData?.id),
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("profile_achievements")
        .select("id, achievement_key, title, description, unlocked_at")
        .eq("user_id", userData!.id)
        .order("unlocked_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as { id: string; achievement_key: string; title: string; description: string; unlocked_at: string }[];
    },
  });

  async function removeChallenge(challenge: ReadingChallenge) {
    if (!window.confirm("Tem certeza de que deseja excluir este desafio?")) return;
    const { error } = await (supabase as any)
      .from("reading_challenges")
      .delete()
      .eq("id", challenge.id);
    if (error) {
      toast.error("Não foi possível excluir o desafio.");
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ["reading-challenges"] });
    toast.success("Desafio excluído.");
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-primary sm:text-4xl">
            Seu próximo capítulo
          </h1>
          <p className="mt-3 text-base text-muted-foreground">
            Pequenas leituras. Grandes conquistas.
          </p>
        </div>
        <Button className="h-11 rounded-xl px-6 shadow-soft" onClick={() => setCreating(true)}>
          Personalizar meta
        </Button>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#f3d8d2] bg-gradient-to-br from-[#fff8f5] via-[#fff0ed] to-[#fde4e5] p-5 shadow-soft sm:p-7">
        <div className="flex flex-col items-center justify-between gap-4 border-b border-[#efd0cc] pb-5 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-[#d9a45e] bg-gradient-to-br from-amber-100 to-amber-400 text-[#8b4b24] shadow-md"><Trophy className="h-9 w-9"/></div>
            <div><h2 className="font-display text-3xl font-semibold text-[#8f1746] sm:text-4xl">Minhas Conquistas</h2><p className="mt-1 text-sm text-[#713c43]">Uma coleção de medalhas por sua dedicação à leitura. ♡</p></div>
          </div>
          <div className="rounded-full border border-[#e8b9b6] bg-white/70 px-5 py-2 text-center text-[#8f1746]"><span className="block font-display text-3xl font-bold">{achievementCatalog.length}</span><span className="text-xs font-semibold">Conquistas</span></div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {achievementCatalog.map((badge) => {
            const earned = badge.key ? earnedAchievements.find((item) => item.achievement_key === badge.key) : undefined;
            const Icon = badge.Icon;
            return <article key={badge.title} className={`flex min-h-[205px] flex-col items-center rounded-2xl border p-4 text-center transition-transform hover:-translate-y-0.5 ${earned ? "border-[#e7c59c] bg-white/85 shadow-sm" : "border-[#f0d7d3] bg-white/55"}`}>
              <div className={`relative grid h-24 w-24 shrink-0 place-items-center rounded-full border-[5px] shadow-inner ${earned ? "border-[#c88943] bg-gradient-to-br from-[#ffe9b7] via-[#e9a65b] to-[#a85c2d] text-[#71391f]" : "border-[#cda99f] bg-gradient-to-br from-[#f6e8e5] via-[#d9c4bf] to-[#a78c89] text-[#735957]"}`}>
                <span className="absolute inset-1 rounded-full border border-current/40"/><Icon className="h-11 w-11 drop-shadow-sm"/>
              </div>
              <h3 className="mt-3 font-display text-base font-semibold leading-tight text-[#2f1719]">{badge.title}</h3>
              <p className="mt-1 text-xs leading-snug text-[#59383a]">{badge.description}</p>
              <p className={`mt-auto pt-3 text-xs font-medium ${earned ? "text-[#c33f61]" : "text-[#987d78]"}`}>{earned ? new Date(earned.unlocked_at).toLocaleDateString("pt-BR") : "Em progresso"}</p>
            </article>;
          })}
        </div>
        <div className="mt-7 flex items-center gap-3 text-[#b42c59]"><span className="h-px flex-1 bg-[#e7aab5]"/><Heart className="h-4 w-4 fill-current"/><span className="font-display text-xl font-semibold">Em Progresso</span><Heart className="h-4 w-4 fill-current"/><span className="h-px flex-1 bg-[#e7aab5]"/></div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6">
        <h2 className="flex items-center gap-3 text-xl font-semibold text-foreground">
          <Trophy className="h-6 w-6 text-primary" /> Sua próxima leitura
        </h2>
        <p className="mt-4 text-sm text-muted-foreground sm:text-base">
          Todo grande universo começa com a primeira página.
        </p>
        <div className="relative mt-5 flex h-28 items-center justify-between overflow-hidden rounded-xl bg-secondary/40 px-5">
          <Sparkles className="h-7 w-7 text-primary/70" />
          <BookOpen className="mr-1 h-16 w-16 text-primary" strokeWidth={1.35} />
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          Escolha uma meta e transforme sua próxima leitura em uma conquista.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-medium text-primary">Desafios da comunidade</h2>
            <p className="mt-1 text-sm text-muted-foreground">Metas literárias para ler junto com outros leitores.</p>
          </div>
          <Button variant="outline" className="rounded-xl" onClick={() => setCreating(true)}>
            <Plus className="mr-1 h-4 w-4" /> Criar desafio
          </Button>
        </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}
        </div>
      ) : isError ? (
        <EmptyState title="Não foi possível carregar os desafios">Tente novamente em instantes.</EmptyState>
      ) : data.length === 0 ? (
        <EmptyState title="Nenhum desafio por enquanto">
          Seja a primeira pessoa a criar um desafio de leitura para a comunidade!
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((challenge) => {
            const ended = challenge.end_date < new Date().toISOString().slice(0, 10);
            return (
              <Card key={challenge.id} className="overflow-hidden rounded-2xl border-border shadow-soft">
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Trophy className="h-5 w-5" />
                    </div>
                    {userData?.id === challenge.owner_id ? (
                      <Button variant="ghost" size="icon" aria-label="Excluir desafio" onClick={() => void removeChallenge(challenge)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    ) : null}
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-semibold text-foreground">{challenge.title}</h2>
                    <p className="mt-1 min-h-10 whitespace-pre-wrap text-sm text-muted-foreground">
                      {challenge.description || "Sem descrição."}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 border-t border-border pt-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Target className="h-4 w-4 text-primary" /> {challenge.goal_books} {challenge.goal_books === 1 ? "livro" : "livros"}</span>
                    <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-primary" /> Até {new Date(`${challenge.end_date}T12:00:00`).toLocaleDateString("pt-BR")}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{challenge.owner_id === userData?.id ? "Criado por você" : "Desafio da comunidade"}</span>
                    <span className={ended ? "font-medium text-muted-foreground" : "font-medium text-primary"}>{ended ? "Encerrado" : "Em andamento"}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      </section>

      <CreateChallengeDialog
        open={creating}
        onOpenChange={setCreating}
        onCreated={() => queryClient.invalidateQueries({ queryKey: ["reading-challenges"] })}
      />
    </div>
  );
}

function CreateChallengeDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [goalBooks, setGoalBooks] = useState("5");
  const [endDate, setEndDate] = useState("");
  const [busy, setBusy] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    try {
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user) throw new Error("Entre na sua conta para criar um desafio.");
      const { error } = await (supabase as any).from("reading_challenges").insert({
        owner_id: auth.user.id,
        title: title.trim(),
        description: description.trim(),
        goal_books: Number(goalBooks),
        end_date: endDate,
      });
      if (error) throw error;
      toast.success("Desafio criado com sucesso!");
      setTitle("");
      setDescription("");
      setGoalBooks("5");
      setEndDate("");
      onCreated();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível criar o desafio.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-primary">Criar desafio</DialogTitle>
        </DialogHeader>
        <form className="space-y-4" onSubmit={submit}>
          <div className="space-y-1.5">
            <Label htmlFor="challenge-title">Nome do desafio</Label>
            <Input id="challenge-title" required minLength={3} maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Maratona de fantasia" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="challenge-description">Descrição</Label>
            <Textarea id="challenge-description" rows={4} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Conte as regras e o objetivo do desafio..." />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="challenge-goal">Meta de livros</Label>
              <Input id="challenge-goal" type="number" min="1" max="100" required value={goalBooks} onChange={(e) => setGoalBooks(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="challenge-date">Data final</Label>
              <Input id="challenge-date" type="date" min={today} required value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={busy}>{busy ? "Criando…" : "Criar desafio"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
