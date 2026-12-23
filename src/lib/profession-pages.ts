import { cacheLife, cacheTag } from "next/cache";
import type { CityListing } from "@/lib/city-pages";
import { displayCity, normalizeCity } from "@/lib/city-text";
import { parsePhotoSizes, type SpaceType } from "@/lib/listing-options";
import { createPublicClient } from "@/lib/supabase/public";

/**
 * Páginas para quem procura sala, por profissão. Cada uma tem rota fixa em src/app (estática) e usa ProfessionLanding.
 * A busca /espacos?tipo=[tipo] aponta o canonical para cá. Palavras-chave e volumes: docs/profissoes/seo.md.
 */
export type ProfessionPage = {
  path: string;
  type: SpaceType;
  /** Texto dos links: "Salas para psicólogos". */
  label: string;
  title: string;
  h1: string;
  /** "sala para psicólogo", no meio de uma frase. */
  noun: string;
  /** Artigo e plural para os textos: "As salas de psicologia". */
  plural: string;
  intro: string;
  /** Acha, no título ou na descrição de outros tipos de sala, a menção a esta profissão. */
  mention: RegExp;
  /** Título da seção das salas de outros tipos que citam a profissão. */
  alsoTitle: string;
  checklist: { title: string; text: string }[];
  faq: { question: string; answer: string }[];
};

export const PROFESSION_PAGES: ProfessionPage[] = [
  {
    path: "/sala-para-psicologo",
    type: "psicologia",
    label: "Salas para psicólogos",
    title: "Sala para psicólogo: alugue por hora, turno ou mês",
    h1: "Sala para psicólogo, por hora, turno ou mês",
    noun: "sala para psicólogo",
    plural: "salas de psicologia",
    intro: "Atenda presencialmente sem montar um consultório.",
    mention: /psic[oó]log|psicanalist|psicoterap|atendimentos? de psicologia/i,
    alsoTitle: "Outras salas que citam psicólogos",
    checklist: [
      { title: "Teste o som", text: "Peça para alguém conversar dentro da sala com a porta fechada e ouça do corredor. O sigilo depende disso." },
      { title: "Olhe a sala de espera", text: "Veja se um paciente cruza com o outro e se quem espera ouve a sessão." },
      { title: "Combine horário fixo", text: "Pergunte se o mesmo dia e horário fica reservado para você toda semana." },
      { title: "Acerte faltas e cancelamento", text: "Combine por escrito quem paga a hora quando o paciente desmarca." },
    ],
    faq: [
      {
        question: "Vale mais a pena alugar por hora ou por mês?",
        answer: "Por hora costuma compensar para quem atende poucos pacientes presenciais por semana. Com a agenda cheia, o turno ou o mês tende a sair mais barato por sessão. A calculadora do Subleasy compara os dois com os seus números.",
      },
    ],
  },
  {
    path: "/sala-de-estetica-para-alugar",
    type: "estetica",
    label: "Salas de estética",
    title: "Sala de estética para alugar por hora, turno ou mês",
    h1: "Sala de estética para alugar, por hora, turno ou mês",
    noun: "sala de estética",
    plural: "salas de estética",
    intro: "Atenda suas clientes em um espaço pronto, sem pagar a montagem de um estúdio.",
    mention: /esteticista|profissionais d[ae] (?:[a-zà-ú]+ e )?(?:d[ae] )?est[eé]tica|psic[oó]logos, est[eé]tica/i,
    alsoTitle: "Outras salas que aceitam estética",
    checklist: [
      { title: "Pergunte da licença sanitária", text: "Veja qual licença o local tem e se ela cobre os procedimentos que você faz." },
      { title: "Confira pia, maca e tomadas", text: "Se você usa aparelho, pergunte se a rede elétrica da sala aguenta a potência dele." },
      { title: "Veja onde guardar seu material", text: "Pergunte se há armário com chave e quem recolhe o lixo dos procedimentos." },
      { title: "Teste a chegada da cliente", text: "Veja se há recepção, estacionamento e acesso fácil no horário em que você atende." },
    ],
    faq: [
      {
        question: "Posso fazer qualquer procedimento na sala alugada?",
        answer: "Depende da licença do local, da sua habilitação e das regras de quem anuncia. Diga quais procedimentos você faz antes de fechar e peça a confirmação por escrito.",
      },
    ],
  },
  {
    path: "/consultorio-medico-para-alugar",
    type: "consultorio_medico",
    label: "Consultórios médicos",
    title: "Consultório médico para alugar por hora, turno ou mês",
    h1: "Consultório médico para alugar, por hora, turno ou mês",
    noun: "consultório médico",
    plural: "consultórios médicos",
    intro: "Atenda em consultório pronto e pague pelo tempo que usa.",
    mention: /\bm[eé]dicos?\b/i,
    alsoTitle: "Outras salas que citam médicos",
    checklist: [
      { title: "Peça a licença sanitária", text: "Confirme se ela está em dia e se cobre o que você faz, principalmente procedimentos." },
      { title: "Veja o que está incluso", text: "Recepção, secretária, limpeza, internet e coleta de resíduos podem estar no preço ou ser cobrados à parte." },
      { title: "Confira a estrutura", text: "Veja se há pia, maca e espaço para o seu equipamento, e se o acesso serve para paciente com mobilidade reduzida." },
      { title: "Some condomínio e IPTU", text: "No aluguel por mês, pergunte se esses valores já entram. Eles mudam a conta." },
    ],
    faq: [
      {
        question: "Dá para usar o consultório só um dia por semana?",
        answer: "Sim, quando o anunciante aceita. Procure anúncios por turno ou por dia, ou combine um dia fixo por semana direto com quem anuncia.",
      },
    ],
  },
];

export function findProfessionPage(type: string) {
  return PROFESSION_PAGES.find((page) => page.type === type) ?? null;
}

/** Cidade com pelo menos este número de salas do tipo ganha link e entrada no sitemap. */
export const MIN_CITY_TYPE = 3;

export const cityTypeHref = (city: string, type: string) => `/espacos?${new URLSearchParams({ local: city, tipo: type })}`;

/** Pares de cidade e tipo com salas suficientes para uma busca própria no Google. */
export function cityTypePairs(rows: { city: string; state: string; space_type: string }[]) {
  const groups = new Map<string, { city: string; state: string; type: string; count: number }>();
  for (const row of rows) {
    const key = `${normalizeCity(row.city)}|${row.state}|${row.space_type}`;
    const group = groups.get(key) ?? { city: displayCity(row.city), state: row.state, type: row.space_type, count: 0 };
    group.count += 1;
    groups.set(key, group);
  }
  return [...groups.values()].filter((group) => group.count >= MIN_CITY_TYPE).sort((a, b) => b.count - a.count);
}

/** Salas do tipo e salas de outros tipos que citam a profissão. Renova quando um anúncio entra ou sai (tag "listings"). */
export async function getProfessionListings(type: SpaceType) {
  "use cache";
  cacheTag("listings");
  cacheLife("minutes");

  const page = findProfessionPage(type)!;
  const { data, error } = await createPublicClient()
    .from("listings")
    .select("slug, title, description, space_type, neighborhood, city, state, price, billing_type, photos, photo_sizes")
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString())
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(2000);
  if (error) console.error("[getProfessionListings]", error);

  const listings: CityListing[] = [];
  const also: CityListing[] = [];
  for (const { description, ...row } of data ?? []) {
    const listing = { ...row, price: Number(row.price), photo_sizes: parsePhotoSizes(row.photo_sizes) };
    if (row.space_type === type) listings.push(listing);
    else if (page.mention.test(`${row.title} ${description ?? ""}`)) also.push(listing);
  }
  return { listings, also };
}
