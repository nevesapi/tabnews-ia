'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'novo-lar-iris-denis-magenta-v1';
const DEFAULT_CAT_NAME = 'Gatinho sem nome';
const NAME_SUGGESTIONS = ['Amora', 'Canela', 'Pudim', 'Sol'];
const CELEBRATION_SYMBOLS = ['💛', '🐾', '🌸', '✨', '🌿', '💗'];

const INITIAL_STATE = {
  adopted: false,
  catName: '',
  pets: 0,
};

function persistState(nextState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignora indisponibilidade de storage
  }
}

function launchCelebration(originEl) {
  if (
    !originEl ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const rect = originEl.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;

  for (let i = 0; i < 16; i += 1) {
    const particle = document.createElement('span');
    particle.className = 'celebration-particle';
    particle.setAttribute('aria-hidden', 'true');
    particle.textContent = CELEBRATION_SYMBOLS[i % CELEBRATION_SYMBOLS.length];

    const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
    const distance = 75 + Math.random() * 115;

    particle.style.left = `${originX}px`;
    particle.style.top = `${originY}px`;
    particle.style.setProperty('--dx', `${Math.round(Math.cos(angle) * distance)}px`);
    particle.style.setProperty('--dy', `${Math.round(Math.sin(angle) * distance - 55)}px`);
    particle.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 90)}deg`);

    document.body.appendChild(particle);
    particle.addEventListener('animationend', () => particle.remove(), { once: true });
    setTimeout(() => particle.remove(), 2200);
  }
}

export default function HomeScene() {
  const [state, setState] = useState(INITIAL_STATE);
  const [nameInput, setNameInput] = useState('');
  const [admireMode, setAdmireMode] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const adoptBtnRef = useRef(null);
  const adoptedHeadingRef = useRef(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      const restoredName =
        typeof parsed.catName === 'string' ? parsed.catName.trim() : '';
      setState({
        adopted: Boolean(parsed.adopted),
        catName: restoredName,
        pets: Number.isFinite(parsed.pets) ? parsed.pets : 0,
      });
      setNameInput(restoredName);
    } catch {
      // Ignora indisponibilidade de storage
    }
  }, []);

  const displayName = state.catName || DEFAULT_CAT_NAME;

  function announce(message) {
    setAnnouncement('');
    requestAnimationFrame(() => setAnnouncement(message));
  }

  function updateState(updater) {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      persistState(next);
      return next;
    });
  }

  function handleAdopt(event) {
    if (state.adopted) return;
    launchCelebration(event.currentTarget);
    updateState((prev) => ({ ...prev, adopted: true }));
    announce(
      'Surpresa revelada! Você adotou o novo gatinho sem nome para a casa de Iris, Denis e Magenta.'
    );
    requestAnimationFrame(() => {
      adoptedHeadingRef.current?.focus({ preventScroll: true });
    });
  }

  function handleSaveName(event) {
    event.preventDefault();
    const chosenName = nameInput.trim();
    updateState((prev) => ({ ...prev, catName: chosenName }));
    if (chosenName) {
      launchCelebration(adoptedHeadingRef.current);
      announce(`O novo gatinho agora se chama ${chosenName}!`);
    } else {
      announce('O gatinho voltou a ficar sem nome por enquanto.');
    }
  }

  function handleSelectSuggestion(name, originEl) {
    setNameInput(name);
    updateState((prev) => ({ ...prev, catName: name }));
    launchCelebration(originEl);
    announce(`Nome ${name} escolhido para o novo gatinho!`);
  }

  function handlePet(event) {
    const nextPets = state.pets + 1;
    updateState((prev) => ({ ...prev, pets: prev.pets + 1 }));
    launchCelebration(event.currentTarget);
    announce(`Carinho feito em ${displayName}. Total de carinhos: ${nextPets}.`);
  }

  function handleReset() {
    if (!state.adopted) return;
    setNameInput('');
    updateState(INITIAL_STATE);
    announce('Surpresa reiniciada. O gatinho voltou a se esconder entre as plantas.');
    requestAnimationFrame(() => {
      adoptBtnRef.current?.focus({ preventScroll: true });
    });
  }

  function handleToggleAdmire() {
    setAdmireMode((prev) => {
      const next = !prev;
      announce(
        next
          ? 'Exibindo a casa nova ao fundo sem distrações.'
          : 'Exibindo os cartões da família novamente.'
      );
      return next;
    });
  }

  return (
    <div className={admireMode ? 'app-shell admire-mode' : 'app-shell'}>
      <a href="#conteudo-principal" className="skip-link visually-hidden">
        Ir para o conteúdo principal
      </a>

      {/* Cenário de fundo: casa nova aconchegante com árvores e plantas */}
      <div className="scene-backdrop" aria-hidden="true">
        <Image
          src="/images/casa-aconchegante.jpg"
          alt=""
          fill
          sizes="100vw"
          preload
          className="scene-image"
        />
        <div className="scene-vignette" />
        <div className="sunlight-glow" />
      </div>

      <header className="site-header">
        <div className="header-inner">
          <div className="home-plaque">
            <span className="plaque-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 10.5 12 3l9 7.5" />
                <path d="M5.5 9.5V20h13V9.5" />
                <path d="M10 20v-5.5h4V20" />
              </svg>
            </span>
            <span className="plaque-text">Nosso Novo Lar</span>
          </div>

          <div className="header-controls">
            <p className={state.adopted ? 'family-counter celebrating' : 'family-counter'}>
              <span className="counter-dot" aria-hidden="true" />
              <span>
                {state.adopted
                  ? '4 moradores — Família completa!'
                  : '3 moradores na casa'}
              </span>
            </p>
            <button
              type="button"
              className="btn-ghost"
              data-active={String(admireMode)}
              onClick={handleToggleAdmire}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span>{admireMode ? 'Voltar aos cartões' : 'Admirar a casa'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="page-main" id="conteudo-principal" tabIndex={-1}>
        <section className="hero-section">
          <div className="hero-card">
            <p className="eyebrow">Bem-vindos ao nosso cantinho</p>
            <h1>Iris, Denis &amp; Magenta</h1>
            <p className="hero-subtitle">
              Uma casa nova cercada de árvores, flores e sol da tarde — feita para
              acolher nossas histórias, nossos planos e o ronronar da nossa família.
            </p>

            <ul className="residents-strip" role="list" aria-label="Moradores da casa">
              <li className="resident-pill resident-iris">
                <span className="resident-avatar" aria-hidden="true">I</span>
                <div>
                  <strong>Iris</strong>
                  <span>Dona da casa &amp; do jardim</span>
                </div>
              </li>
              <li className="resident-pill resident-denis">
                <span className="resident-avatar" aria-hidden="true">D</span>
                <div>
                  <strong>Denis</strong>
                  <span>Dono da casa &amp; guardião</span>
                </div>
              </li>
              <li className="resident-pill resident-magenta">
                <span className="resident-avatar" aria-hidden="true">M</span>
                <div>
                  <strong>Magenta</strong>
                  <span>Gata oficial do lar</span>
                </div>
              </li>
              <li
                className="resident-pill resident-newcomer"
                hidden={!state.adopted}
              >
                <span className="resident-avatar" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                    <path d="M12 21s-6.8-4.35-9.2-8.2C.9 9.7 2.5 5.8 6 5.2c1.9-.3 3.7.6 4.7 2 1-1.4 2.8-2.3 4.7-2 3.5.6 5.1 4.5 3.2 7.6C18.8 16.65 12 21 12 21Z" />
                  </svg>
                </span>
                <div>
                  <strong>{displayName}</strong>
                  <span>Recém-adotado</span>
                </div>
              </li>
            </ul>
          </div>
        </section>

        <section className="cats-section" aria-labelledby="cats-heading">
          <h2 id="cats-heading" className="visually-hidden">
            Os gatos da casa
          </h2>

          <div className="cats-grid">
            {/* Cartão da Magenta */}
            <article className="cat-card magenta-card">
              <figure className="cat-figure">
                <Image
                  src="/images/magenta-gato.jpg"
                  alt="Magenta, uma gata frajola preta e branca de olhos dourados usando um lacinho magenta, sentada entre flores e folhas no jardim ensolarado."
                  width={1024}
                  height={1024}
                  sizes="(max-width: 820px) 100vw, 50vw"
                />
                <figcaption className="cat-badge badge-magenta">
                  Gato da casa
                </figcaption>
              </figure>
              <div className="cat-body">
                <div className="cat-title-row">
                  <h3>Magenta</h3>
                  <span className="tag-pill">Frajola curiosa</span>
                </div>
                <p className="cat-description">
                  A primeira felina a explorar cada cantinho da casa nova. Adora
                  cochilar onde o sol bate na janela e vigiar as borboletas perto dos
                  vasos de flores.
                </p>
                <div className="cat-footer-note">
                  <span className="paw-icon" aria-hidden="true">🐾</span>
                  <span>
                    {state.adopted
                      ? state.catName
                        ? `Já virou melhor amiga de ${state.catName} no jardim!`
                        : 'Já ganhou um novo companheiro no jardim!'
                      : 'Esperando uma companhia para brincar no quintal.'}
                  </span>
                </div>
              </div>
            </article>

            {/* Cartão interativo: Mistério -> Revelação e Adoção */}
            <article className="cat-card adoption-card">
              <div className="mystery-state" hidden={state.adopted}>
                <div className="mystery-visual" aria-hidden="true">
                  <div className="foliage-ring">
                    <svg
                      className="mystery-silhouette"
                      viewBox="0 0 120 120"
                      width="112"
                      height="112"
                      fill="none"
                    >
                      <circle
                        cx="60"
                        cy="60"
                        r="54"
                        fill="rgba(169, 45, 99, 0.08)"
                        stroke="rgba(169, 45, 99, 0.28)"
                        strokeWidth="2"
                        strokeDasharray="6 6"
                      />
                      <path
                        d="M36 52 L32 28 L50 40 C56 38 64 38 70 40 L88 28 L84 52 C88 60 87 72 80 80 C74 87 67 90 60 90 C53 90 46 87 40 80 C33 72 32 60 36 52 Z"
                        fill="rgba(44, 58, 43, 0.85)"
                      />
                      <circle cx="49" cy="59" r="4.5" fill="#F9E08D" />
                      <circle cx="71" cy="59" r="4.5" fill="#F9E08D" />
                      <circle cx="50.5" cy="57.5" r="1.5" fill="#FFFFFF" />
                      <circle cx="72.5" cy="57.5" r="1.5" fill="#FFFFFF" />
                      <path d="M57 67 L63 67 L60 70 Z" fill="#F29CB0" />
                    </svg>
                  </div>
                  <span className="rustle-badge">
                    Algo se mexeu entre as plantas...
                  </span>
                </div>

                <div className="cat-body mystery-body">
                  <h3>Quem está escondido no jardim?</h3>
                  <p className="cat-description">
                    Perto do caminho de pedras, entre as samambaias e as margaridas da
                    casa nova, dois olhinhos curiosos observam Iris, Denis e Magenta. É
                    um outro gatinho — ainda sem nome — procurando um lar cheio de
                    carinho.
                  </p>

                  <button
                    ref={adoptBtnRef}
                    type="button"
                    className="btn-adopt"
                    aria-expanded={state.adopted}
                    aria-controls="revealed-state"
                    onClick={handleAdopt}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      width="20"
                      height="20"
                      fill="currentColor"
                    >
                      <path d="M12 21s-6.8-4.35-9.2-8.2C.9 9.7 2.5 5.8 6 5.2c1.9-.3 3.7.6 4.7 2 1-1.4 2.8-2.3 4.7-2 3.5.6 5.1 4.5 3.2 7.6C18.8 16.65 12 21 12 21Z" />
                    </svg>
                    <span>Revelar e adotar este gato</span>
                  </button>
                  <p className="adopt-hint">
                    Ao clicar, o gatinho sai das plantas e passa a fazer parte da nossa
                    família.
                  </p>
                </div>
              </div>

              <div
                className="revealed-state"
                id="revealed-state"
                hidden={!state.adopted}
              >
                <figure className="cat-figure">
                  <Image
                    src="/images/novo-gato.jpg"
                    alt="Um filhote de gato rajado caramelo e branco com grandes olhos brilhantes e curiosos, espiando carinhosamente por trás das folhas e flores do jardim."
                    width={1024}
                    height={1024}
                    sizes="(max-width: 820px) 100vw, 50vw"
                  />
                  <figcaption className="cat-badge badge-adopted">
                    Adotado com amor!
                  </figcaption>
                </figure>

                <div className="cat-body">
                  <div className="cat-title-row">
                    <h3 ref={adoptedHeadingRef} tabIndex={-1}>
                      {displayName}
                    </h3>
                    <span className="tag-pill tag-new">Novo morador</span>
                  </div>

                  <div className="adoption-banner">
                    <p>
                      <strong>Adoção confirmada!</strong> Agora{' '}
                      {state.catName ? (
                        <strong>{state.catName}</strong>
                      ) : (
                        <>
                          este <strong>gatinho sem nome</strong>
                        </>
                      )}{' '}
                      mora na casa nova com <strong>Iris</strong>,{' '}
                      <strong>Denis</strong> e <strong>Magenta</strong>.
                    </p>
                  </div>

                  <form className="naming-form" onSubmit={handleSaveName} noValidate>
                    <label htmlFor="cat-name-input" className="naming-label">
                      Quer escolher um nome para ele agora?{' '}
                      <span className="optional-note">(opcional)</span>
                    </label>
                    <p id="naming-hint" className="naming-hint">
                      Se preferir, ele continua como &ldquo;Gatinho sem nome&rdquo; até
                      vocês decidirem.
                    </p>
                    <div className="naming-controls">
                      <input
                        id="cat-name-input"
                        name="catName"
                        type="text"
                        maxLength={28}
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="Ex.: Amora, Canela, Sol..."
                        aria-describedby="naming-hint"
                        autoComplete="off"
                      />
                      <button type="submit" className="btn-save-name">
                        Dar nome
                      </button>
                    </div>
                    <div className="suggestions-row" aria-label="Sugestões de nomes">
                      <span className="suggestions-label">Ideias:</span>
                      {NAME_SUGGESTIONS.map((name) => (
                        <button
                          key={name}
                          type="button"
                          className="chip-btn"
                          onClick={(e) =>
                            handleSelectSuggestion(name, e.currentTarget)
                          }
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </form>

                  <div className="adopted-actions">
                    <button
                      type="button"
                      className="btn-text"
                      onClick={handlePet}
                    >
                      💛 Fazer carinho no gatinho ({state.pets})
                    </button>
                    <button
                      type="button"
                      className="btn-text subtle"
                      onClick={handleReset}
                    >
                      Rever surpresa
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p>
          Feito com carinho para o novo lar de <strong>Iris</strong>,{' '}
          <strong>Denis</strong>, <strong>Magenta</strong>{' '}
          {state.adopted
            ? state.catName
              ? `e ${state.catName}`
              : 'e o novo gatinho adotado'
            : 'e quem mais chegar no jardim'}
          .
        </p>
      </footer>

      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
  );
}
