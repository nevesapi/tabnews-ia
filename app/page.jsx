import { Suspense } from 'react';
import ConfettiBurst from './confetti-burst';

export const dynamic = 'force-dynamic';

const TABNEWS_API_URL =
  'https://www.tabnews.com.br/api/v1/contents?strategy=new&page=1&per_page=1';
const TABNEWS_OFFICIAL_URL = 'https://www.tabnews.com.br';

const ptBrNumberFormatter = new Intl.NumberFormat('pt-BR');

const brandIconSvg = (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 6h16" />
    <path d="M12 6v12" />
    <path d="M8 18h8" />
  </svg>
);

const externalLinkIconSvg = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </svg>
);

async function getTotalTabNewsContents() {
  try {
    const response = await fetch(TABNEWS_API_URL, {
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(5000),
    });

    const totalRowsHeader = response.ok
      ? response.headers.get('x-pagination-total-rows')
      : null;

    await response.body?.cancel();

    if (!totalRowsHeader) {
      return null;
    }

    const total = Number.parseInt(totalRowsHeader, 10);

    return Number.isInteger(total) && total >= 0 ? total : null;
  } catch {
    return null;
  }
}

async function TabNewsTotalMetric() {
  const totalContents = await getTotalTabNewsContents();

  if (totalContents === null) {
    return (
      <p className="metric-fallback">
        Não foi possível consultar o total no momento.
      </p>
    );
  }

  return (
    <p className="metric-value">{ptBrNumberFormatter.format(totalContents)}</p>
  );
}

function MetricValueSkeleton() {
  return (
    <p className="metric-value metric-skeleton" aria-busy="true">
      <span className="visually-hidden">Carregando total de conteúdos</span>
      <span className="metric-skeleton-bar" aria-hidden="true">
        &nbsp;
      </span>
    </p>
  );
}

export default function HomePage() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Home quebrada de propósito para testar o CI');
  }

  return (
    <div className="construction-shell">
      <main className="construction-card">
        <div className="brand-row">
          <div className="brand-mark">
            <span className="brand-icon" aria-hidden="true">
              {brandIconSvg}
            </span>
            <span>TabNews</span>
          </div>

          <span className="status-badge">
            <span className="status-dot" aria-hidden="true" />
            Em construção
          </span>
        </div>

        <h1 className="construction-title">TabNews em construção</h1>

        <p className="construction-message">
          Estamos neste exato momento reconstruindo o TabNews, um lugar da
          internet para quem trabalha com tecnologia e precisa consumir
          conteúdos com valor concreto.
        </p>

        <section className="metric-panel">
          <h2 className="metric-label">
            <span className="metric-live-dot" aria-hidden="true" />
            Total de conteúdos publicados no TabNews
          </h2>

          <Suspense fallback={<MetricValueSkeleton />}>
            <TabNewsTotalMetric />
          </Suspense>

          <p className="metric-caption">
            Dado lido em tempo real da API pública do TabNews a cada acesso.
          </p>
        </section>

        <div className="actions-row">
          <a
            href={TABNEWS_OFFICIAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="primary-link"
          >
            <span>Acessar o site oficial do TabNews</span>
            <span className="visually-hidden"> (abre em uma nova aba)</span>
            {externalLinkIconSvg}
          </a>

          <ConfettiBurst />
        </div>
      </main>

      <footer className="construction-footer">
        <p>Projeto em reconstrução · Fonte oficial: tabnews.com.br</p>
      </footer>
    </div>
  );
}
