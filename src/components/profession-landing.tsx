import type { Metadata } from "next";
import Link from "next/link";
import { GlowButton } from "@/components/glow-button";
import { ListingCard } from "@/components/related-listings";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ArrowRightIcon, CheckIcon, Eyebrow, buttonClasses } from "@/components/ui";
import { displayCity } from "@/lib/city-text";
import { BILLING_TYPES, BILLING_TYPE_KEYS, BILLING_UNIT, formatPrice } from "@/lib/listing-options";
import { PROFESSION_PAGES, cityTypeHref, cityTypePairs, getProfessionListings, type ProfessionPage } from "@/lib/profession-pages";
import { SITE_URL } from "@/lib/site";

/** Página para quem procura sala, por profissão. Preços, cidades e salas saem dos anúncios no ar e mudam sozinhos. */

const H2 = "text-h1 font-bold text-balance text-ink-900";
const list = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} e ${items.at(-1)}`);
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

async function load(page: ProfessionPage) {
  const { listings, also } = await getProfessionListings(page.type);
  const prices = BILLING_TYPE_KEYS.map((billing) => {
    const values = listings.filter((listing) => listing.billing_type === billing).map((listing) => listing.price);
    return values.length ? { billing, min: Math.min(...values), max: Math.max(...values) } : null;
  }).filter((row) => row !== null);
  const cities = [...new Set(listings.map((listing) => displayCity(listing.city)))];
  return { listings, also, prices, cities, pairs: cityTypePairs(listings) };
}

export async function professionMetadata(page: ProfessionPage): Promise<Metadata> {
  const { listings, prices } = await load(page);
  const from = prices[0] ? `, a partir de ${formatPrice(prices[0].min)} por ${BILLING_UNIT[prices[0].billing]}` : "";
  const description = `${capital(page.plural)} para alugar${from}. Veja fotos, bairro e preço e fale direto com quem anuncia pelo WhatsApp, sem comissão.`;
  return {
    title: page.title,
    description,
    alternates: { canonical: page.path },
    robots: listings.length ? undefined : { index: false, follow: true },
    openGraph: { type: "website", url: page.path, title: `${page.title} | Subleasy`, description },
    twitter: { title: `${page.title} | Subleasy`, description },
  };
}

export async function ProfessionLanding({ page }: { page: ProfessionPage }) {
  const { listings, also, prices, cities, pairs } = await load(page);
  const priceAnswer = prices.length
    ? `Nos anúncios do Subleasy, os preços de ${page.noun} são ${list(
        prices.map((row) => (row.min === row.max ? `${formatPrice(row.min)} por ${BILLING_UNIT[row.billing]}` : `de ${formatPrice(row.min)} a ${formatPrice(row.max)} por ${BILLING_UNIT[row.billing]}`)),
      )}. O valor muda com a cidade, o bairro e o que está incluso.`
    : "Ainda não há sala no ar para servir de referência. Os anúncios novos aparecem aqui assim que são aprovados.";

  const faq = [
    { question: `Quanto custa alugar ${page.noun}?`, answer: priceAnswer },
    ...(cities.length ? [{ question: `Em quais cidades há ${page.plural} no Subleasy?`, answer: `Hoje há ${page.plural} nestas cidades: ${list(cities)}. A lista muda conforme entram anúncios novos.` }] : []),
    ...page.faq,
    {
      question: "Como falo com quem anuncia?",
      answer: "Abra o anúncio e toque em falar pelo WhatsApp. A conversa é direta com o dono da sala. Visita, contrato e pagamento são combinados entre vocês.",
    },
    { question: "O Subleasy cobra comissão?", answer: "Não. Buscar sala é grátis, anunciar é grátis e o Subleasy não fica com parte do aluguel." },
  ];

  const url = `${SITE_URL}${page.path}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", "@id": `${url}#webpage`, url, name: page.h1, inLanguage: "pt-BR", isPartOf: { "@id": `${SITE_URL}/#website` }, mainEntity: { "@id": `${url}#salas` } },
      {
        "@type": "ItemList",
        "@id": `${url}#salas`,
        name: `${capital(page.plural)} para alugar`,
        numberOfItems: listings.length,
        itemListElement: listings.map((listing, index) => ({ "@type": "ListItem", position: index + 1, url: `${SITE_URL}/espaco/${listing.slug}`, name: listing.title })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Salas", item: `${SITE_URL}/espacos` },
          { "@type": "ListItem", position: 3, name: page.label, item: url },
        ],
      },
      { "@type": "FAQPage", mainEntity: faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <SiteHeader />
      <main className="flex-1">
        {/* ── Topo: a busca confirmada e o preço, na primeira tela ── */}
        <section aria-labelledby="titulo" className="relative isolate overflow-hidden border-b border-ink-200 bg-white">
          <div aria-hidden className="absolute inset-0 -z-10 [background-image:linear-gradient(to_right,var(--color-ink-100)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-ink-100)_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(ellipse_80%_60%_at_70%_0%,black,transparent)]" />
          <div className="container-page pt-8 pb-14 sm:pt-12 sm:pb-20">
            <nav aria-label="Você está em" className="text-sm text-ink-600">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li><Link href="/" className="hover:text-ink-900">Início</Link></li>
                <li aria-hidden>/</li>
                <li><Link href="/espacos" className="hover:text-ink-900">Salas</Link></li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="font-bold text-ink-900">{page.label}</li>
              </ol>
            </nav>
            <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              <div className="max-w-[40rem]">
                <h1 id="titulo" className="text-display font-bold text-balance text-ink-900">{page.h1}</h1>
                <p className="mt-5 text-base leading-relaxed text-ink-600 sm:text-lg">
                  {page.intro} Veja fotos, bairro e preço e chame quem anuncia pelo WhatsApp.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a href="#salas" className={buttonClasses("primary", "lg")}>
                    Ver as salas disponíveis
                    <ArrowRightIcon />
                  </a>
                  <Link href={`/espacos?tipo=${page.type}`} className={buttonClasses("secondary", "lg")}>Buscar no mapa</Link>
                </div>
                <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-600">
                  {["Sem comissão", "Contato direto pelo WhatsApp", "Anúncios revisados antes de entrar no ar"].map((item) => (
                    <li key={item} className="flex items-center gap-1.5">
                      <CheckIcon className="size-4 text-mint-700" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              {prices.length > 0 && (
                <div className="overflow-hidden rounded-panel bg-white ring-1 ring-ink-200">
                  <table className="w-full text-left">
                    <caption className="border-b border-ink-200 bg-ink-50 px-5 py-3.5 text-left font-bold text-ink-900">Preços dos anúncios no ar hoje</caption>
                    <tbody className="divide-y divide-ink-200">
                      {prices.map((row) => (
                        <tr key={row.billing}>
                          <th scope="row" className="px-5 py-4 font-bold text-ink-900">{BILLING_TYPES[row.billing]}</th>
                          <td className="px-5 py-4 text-right text-lg font-bold text-brand-700 tabular-nums">
                            {row.min === row.max ? formatPrice(row.min) : `${formatPrice(row.min)} a ${formatPrice(row.max)}`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="border-t border-ink-200 px-5 py-3.5 text-sm text-ink-600">
                    Em dúvida entre hora e sala fixa?{" "}
                    <Link href="/vale-a-pena-alugar-consultorio-por-hora" className="font-bold text-brand-600 hover:text-brand-700">Calcule qual compensa</Link>.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── Salas ───────────────────────────────────────────── */}
        <section id="salas" aria-labelledby="salas-titulo" className="scroll-mt-20 bg-white py-16 sm:py-20">
          <div className="container-page">
            <Eyebrow>Salas no ar agora</Eyebrow>
            <h2 id="salas-titulo" className={`${H2} mt-3`}>{capital(page.plural)} para alugar</h2>
            {pairs.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {pairs.map((pair) => (
                  <li key={`${pair.city}${pair.state}`}>
                    <Link href={cityTypeHref(pair.city, pair.type)} className="focus-ring inline-flex h-11 items-center rounded-full bg-white px-4 text-sm font-bold text-ink-800 ring-1 ring-ink-200 hover:ring-ink-400">
                      {pair.city}, {pair.state}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {listings.length ? (
              <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                {listings.map((listing) => <li key={listing.slug}><ListingCard listing={listing} /></li>)}
              </ul>
            ) : (
              <p className="mt-8 max-w-xl rounded-panel bg-ink-50 p-6 text-ink-600 ring-1 ring-ink-200">
                Nenhuma sala deste tipo no ar neste momento. <Link href="/espacos" className="font-bold text-brand-600 hover:text-brand-700">Veja todas as salas</Link>.
              </p>
            )}
            {also.length > 0 && (
              <div className="mt-16">
                <h3 className="text-h3 font-bold text-ink-900">{page.alsoTitle}</h3>
                <p className="mt-1 text-ink-600">São de outro tipo, mas o anúncio menciona a sua área. Confirme com o anunciante.</p>
                <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                  {also.map((listing) => <li key={listing.slug}><ListingCard listing={listing} /></li>)}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* ── O que conferir ──────────────────────────────────── */}
        <section aria-labelledby="visita-titulo" className="bg-ink-50 py-16 sm:py-20">
          <div className="container-page">
            <h2 id="visita-titulo" className={H2}>O que conferir na visita</h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {page.checklist.map((item, index) => (
                <Reveal key={item.title} as="li" delay={index * 80} className="rounded-panel bg-white p-6 ring-1 ring-ink-200">
                  <h3 className="text-h3 font-bold text-ink-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{item.text}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Perguntas ───────────────────────────────────────── */}
        <section aria-labelledby="faq-titulo" className="bg-white py-16 sm:py-20">
          <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <h2 id="faq-titulo" className={H2}>Dúvidas de quem procura {page.noun}</h2>
              <p className="mt-8 text-sm font-bold text-ink-900">Outros tipos de sala</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {PROFESSION_PAGES.filter((other) => other !== page).map((other) => (
                  <li key={other.path}>
                    <Link href={other.path} className="focus-ring inline-flex h-11 items-center rounded-full bg-white px-4 text-sm font-bold text-ink-800 ring-1 ring-ink-200 hover:ring-ink-400">{other.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="divide-y divide-ink-200 border-y border-ink-200">
              {faq.map((item) => (
                <details key={item.question} className="group">
                  <summary className="focus-ring flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-bold text-ink-900 [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full ring-1 ring-ink-300 transition-transform duration-300 group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-2xl pb-6 leading-relaxed text-ink-600">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Quem tem sala ───────────────────────────────────── */}
        <section aria-labelledby="anunciar-titulo" className="bg-white pb-16 sm:pb-20">
          <div className="container-page">
            <div className="rounded-panel bg-brand-600 p-8 text-white shadow-brand sm:p-12">
              <h2 id="anunciar-titulo" className="max-w-[24ch] text-h1 font-bold text-balance">Tem uma sala livre em alguns horários?</h2>
              <p className="mt-4 mb-8 max-w-2xl text-lg text-brand-100">O anúncio é grátis e você não paga comissão sobre o aluguel.</p>
              <GlowButton href="/anunciar">
                Anunciar minha sala grátis
                <ArrowRightIcon />
              </GlowButton>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
