"use client";

import type { PerfilCosmeticos } from "@/components/profile/ProfileSections";
import { setLendarioAtivo } from "@/lib/gamification/patentes";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import {
  ProfileHeader,
  StatsGrid,
  CertList,
  BadgesList,
  CodigoAlunoCard,
  ProfileBioBlock,
  type BadgeDisplay,
} from "@/components/profile/ProfileSections";
import { PublicProfileActions } from "@/components/profile/PublicProfileActions";
import { ProfileFriendsSection } from "@/components/profile/ProfileFriendsSection";
import { ProfileEmblemasMarcoSection } from "@/components/profile/ProfileEmblemasMarcoSection";
import { Card } from "@/components/ui/Card";
import type { Profile, Streak, ProgressoTrilha, Turma } from "@/types/database";
import { buildTurmaDisplayInfo } from "@/lib/data/turma";
import { isOnlineLastSeen } from "@/lib/presence/online";
import { PRESENCE_HEARTBEAT_MS } from "@/hooks/usePresenceHeartbeat";
import { fetchBadgesForProfile } from "@/lib/data/badges";
import {
  listarEmblemasMarcoPerfil,
  type EmblemaMarco,
} from "@/lib/data/emblemas-marco";

export default function PerfilPublicoPage() {
  const params = useParams();
  const router = useRouter();
  const username = decodeURIComponent(String(params.username ?? "")).trim();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [trilhas, setTrilhas] = useState<ProgressoTrilha[]>([]);
  const [badges, setBadges] = useState<BadgeDisplay[]>([]);
  const [badgesTotal, setBadgesTotal] = useState(0);
  const [tagTexto, setTagTexto] = useState<string | null>(null);
  const [tagTone, setTagTone] = useState<string | null>(null);
  const [cosmeticos, setCosmeticos] = useState<PerfilCosmeticos | null>(null);
  const [molduraCss, setMolduraCss] = useState<string | null>(null);
  const [turma, setTurma] = useState<Turma | null>(null);
  const [pontosArena, setPontosArena] = useState(0);
  const [posicaoArena, setPosicaoArena] = useState<number | null>(null);
  const [online, setOnline] = useState<boolean | null>(null);
  const [lastSeenAt, setLastSeenAt] = useState<string | null>(null);
  const [emblemaMarcoAtivo, setEmblemaMarcoAtivo] = useState<EmblemaMarco | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!username) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const supabase = createClient();

    async function load(opts?: { silent?: boolean }) {
      if (!opts?.silent) setLoading(true);
      setNotFound(false);

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: p, error } = await supabase
        .from("profiles")
        .select("*, last_seen_at")
        .ilike("username", username)
        .maybeSingle();

      if (cancelled) return;

      if (error || !p) {
        setNotFound(true);
        setProfile(null);
        setLoading(false);
        return;
      }

      const typed = p as Profile;
      setProfile(typed);
      setLastSeenAt(typed.last_seen_at ?? null);
      setOnline(isOnlineLastSeen(typed.last_seen_at));

      const ids = [
        typed.tag_equipada_id,
        typed.moldura_equipada_id,
        typed.banner_equipado_id,
        typed.efeito_nome_equipado_id,
        typed.medalha_equipada_id,
      ].filter(Boolean) as string[];
      if (ids.length > 0) {
        const { data: cos } = await supabase
          .from("loja_itens")
          .select("id, tipo, payload")
          .in("id", ids);
        const rows =
          (cos as { id: string; tipo: string; payload: Record<string, unknown> }[] | null) ??
          [];
        const tag = rows.find((r) => r.tipo === "tag");
        const moldura = rows.find((r) => r.tipo === "moldura");
        setTagTexto((tag?.payload?.texto as string) ?? null);
        setTagTone((tag?.payload?.tone as string) ?? null);
        setMolduraCss((moldura?.payload?.cssClass as string) ?? null);
        setCosmeticos({
          bannerEstilo: (rows.find((r) => r.tipo === "banner")?.payload?.estilo as string) ?? null,
          efeitoNome: (rows.find((r) => r.tipo === "efeito_nome")?.payload?.classe as string) ?? null,
          medalha: rows.find((r) => r.tipo === "medalha")?.payload ?? null,
        });
      } else {
        setTagTexto(null);
        setTagTone(null);
        setMolduraCss(null);
        setCosmeticos(null);
      }

      const [
        { data: s },
        { data: trilhasRpc },
        { data: tempAtiva },
        badgesList,
        emblemasMarco,
      ] = await Promise.all([
        supabase
          .from("streaks")
          .select("*")
          .eq("profile_id", typed.id)
          .maybeSingle(),
        supabase.rpc("get_progresso_trilhas_aluno", {
          p_profile_id: typed.id,
        }),
        supabase
          .from("arena_temporadas")
          .select("id")
          .eq("ativa", true)
          .maybeSingle(),
        fetchBadgesForProfile(supabase, typed.id),
        listarEmblemasMarcoPerfil(supabase, typed.id).catch(
          () => [] as EmblemaMarco[]
        ),
      ]);

      if (cancelled) return;

      let pa = 0;
      let posicao: number | null = null;
      if (tempAtiva?.id) {
        const { data: ar } = await supabase
          .from("arena_ranking")
          .select("pontos_temporada")
          .eq("profile_id", typed.id)
          .eq("temporada_id", tempAtiva.id)
          .maybeSingle();
        pa = ar?.pontos_temporada ?? 0;

        if (!opts?.silent) {
          const [{ data: posicaoRpc }, { data: lend }] = await Promise.all([
            supabase.rpc("obter_posicao_ranking_arena", { p_profile_id: typed.id }),
            supabase.rpc("arena_lendario_ativo"),
          ]);
          setLendarioAtivo(lend === true);
          if (typeof posicaoRpc === "number") posicao = posicaoRpc;
        }
      }

      let turmaRow: Turma | null = null;
      if (typed.turma_id) {
        const { data: t } = await supabase
          .from("turmas")
          .select("*")
          .eq("id", typed.turma_id)
          .maybeSingle();
        turmaRow = (t as Turma | null) ?? null;
      }

      if (cancelled) return;

      setStreak(s as Streak | null);
      setTrilhas(
        ((trilhasRpc as ProgressoTrilha[] | null) ?? []).map((t) => ({
          ...t,
          profile_id: typed.id,
        }))
      );
      setBadges(badgesList.all);
      setBadgesTotal(badgesList.totalCount);
      setTurma(turmaRow);
      setPontosArena(pa);
      if (posicao != null || !opts?.silent) {
        setPosicaoArena(posicao);
      }
      setEmblemaMarcoAtivo(
        emblemasMarco.find((e) => e.ativo_nome) ?? null
      );
      setLoading(false);
    }

    void load();
    const poll = setInterval(() => {
      void load({ silent: true });
    }, PRESENCE_HEARTBEAT_MS);
    return () => {
      cancelled = true;
      clearInterval(poll);
    };
  }, [username, router]);

  if (loading) {
    return (
      <Card className="text-center py-12">
        <p className="text-muted">Carregando perfil...</p>
      </Card>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="space-y-4">
        <Link
          href="/pratica#ranking"
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Voltar à Arena
        </Link>
        <Card className="text-center py-12">
          <p className="font-semibold mb-1">Perfil não encontrado</p>
          <p className="text-sm text-muted">
            O usuário @{username} não existe ou foi removido.
          </p>
        </Card>
      </div>
    );
  }

  const turmaInfo = buildTurmaDisplayInfo(profile, turma);

  return (
    <div>
      <Link
        href="/pratica#ranking"
        className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground mb-4"
      >
        <ArrowLeft size={16} />
        Voltar à Arena
      </Link>
      <ProfileHeader
        profile={profile}
        turmaLabel={turmaInfo.turmaLabel}
        online={online}
        lastSeenAt={lastSeenAt}
        pontosArena={pontosArena}
        isTop3Global={posicaoArena}
        tagTexto={tagTexto}
        tagTone={tagTone}
        molduraCssClass={molduraCss}
        cosmeticos={cosmeticos}
        emblemaMarco={emblemaMarcoAtivo}
      />
      <ProfileBioBlock bio={profile.bio} />
      {profile.codigo_aluno && (
        <CodigoAlunoCard codigo={profile.codigo_aluno} isOwn={false} />
      )}
      <PublicProfileActions
        profileId={profile.id}
        username={profile.username}
        displayName={profile.display_name}
        codigoAluno={profile.codigo_aluno}
      />
      <ProfileFriendsSection profileId={profile.id} />
      <ProfileEmblemasMarcoSection profileId={profile.id} />
      <StatsGrid
        streak={streak}
        xpTotal={profile.xp_total}
        pontosArena={pontosArena}
        isTop3Global={posicaoArena}
      />
      <CertList trilhas={trilhas} />
      <BadgesList badges={badges} totalCount={badgesTotal} />
    </div>
  );
}
