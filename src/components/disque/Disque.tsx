// Îlot React de la page d'un projet (/projets/[slug]) : la pochette et son disque, la tracklist
// (une piste = une section du projet) et la barre de lecture qui suit le défilement de la page.
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';
import Pochette from '../disquaire/Pochette';
import ScaleBox from '../disquaire/ScaleBox';
import Vinyle from '../disquaire/Vinyle';
import { formatDuree, pistesDuProjet } from '../disquaire/duree';
import type { Projet } from '../disquaire/types';

interface Props {
	projet: Projet;
	precedent: Projet;
	suivant: Projet;
}

const VITESSE_LECTURE = 0.05; // px par milliseconde pendant la lecture automatique

export default function Disque({ projet, precedent, suivant }: Props) {
	const pistes = pistesDuProjet(projet);
	const total = pistes.reduce((t, p) => t + p.secondes, 0);
	const [premierLien, ...autresLiens] = projet.liens;

	const visuels = projet.gallery;
	const [visuelActif, setVisuelActif] = useState(0); // index dans gallery, affiché sur la pochette
	const [progression, setProgression] = useState(0); // 0 → 1 : défilement de la page
	const [pisteActive, setPisteActive] = useState(0);
	const [lecture, setLecture] = useState(false);
	const sections = useRef<(HTMLElement | null)[]>([]);

	// Couleurs de la page, calculées à partir du fond et de l'accent du projet
	const couleurs = {
		'--fond': projet.fond,
		'--accent': projet.accent,
		'--ligne': `color-mix(in srgb, #f3ebdd 15%, ${projet.fond})`,
		'--attenue': `color-mix(in srgb, #f3ebdd 62%, ${projet.fond})`,
		'--doux': `color-mix(in srgb, #f3ebdd 82%, ${projet.fond})`,
	} as CSSProperties;

	// Défilement → position de la barre de lecture et piste en cours
	useEffect(() => {
		function suivre() {
			const max = document.documentElement.scrollHeight - innerHeight;
			setProgression(max > 0 ? Math.min(1, scrollY / max) : 0);
			let active = 0;
			sections.current.forEach((s, i) => {
				if (s && s.getBoundingClientRect().top < innerHeight * 0.5) active = i;
			});
			setPisteActive(active);
		}
		suivre();
		addEventListener('scroll', suivre, { passive: true });
		addEventListener('resize', suivre);
		return () => {
			removeEventListener('scroll', suivre);
			removeEventListener('resize', suivre);
		};
	}, []);

	// ▶ : la page défile toute seule, à vitesse de lecture. Molette, doigt ou clavier l'arrêtent.
	useEffect(() => {
		if (!lecture) return;
		let image = 0;
		let avant = performance.now();
		function avancer(maintenant: number) {
			scrollBy(0, (maintenant - avant) * VITESSE_LECTURE);
			avant = maintenant;
			if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) setLecture(false);
			else image = requestAnimationFrame(avancer);
		}
		image = requestAnimationFrame(avancer);
		const arreter = () => setLecture(false);
		addEventListener('wheel', arreter, { passive: true });
		addEventListener('touchstart', arreter, { passive: true });
		addEventListener('keydown', arreter);
		return () => {
			cancelAnimationFrame(image);
			removeEventListener('wheel', arreter);
			removeEventListener('touchstart', arreter);
			removeEventListener('keydown', arreter);
		};
	}, [lecture]);

	// ← → : change le visuel imprimé sur la pochette (sauf si on est sur la barre de lecture ou un champ)
	useEffect(() => {
		if (visuels.length < 2) return;
		function onKeyDown(e: globalThis.KeyboardEvent) {
			if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
			if ((e.target as HTMLElement).closest('input, textarea, select, [role="slider"]')) return;
			e.preventDefault();
			const sens = e.key === 'ArrowRight' ? 1 : -1;
			setVisuelActif((i) => (i + sens + visuels.length) % visuels.length);
		}
		addEventListener('keydown', onKeyDown);
		return () => removeEventListener('keydown', onKeyDown);
	}, [visuels.length]);

	const allerALaPiste = (i: number) => sections.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' });

	function allerA(part: number) {
		const max = document.documentElement.scrollHeight - innerHeight;
		scrollTo({ top: Math.max(0, Math.min(1, part)) * max, behavior: 'smooth' });
	}

	function cliquerBarre(e: MouseEvent<HTMLDivElement>) {
		const r = e.currentTarget.getBoundingClientRect();
		allerA((e.clientX - r.left) / r.width);
	}

	function clavierBarre(e: KeyboardEvent<HTMLDivElement>) {
		if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
			e.preventDefault();
			allerA(progression + (e.key === 'ArrowRight' ? 0.1 : -0.1));
		}
	}

	const piste = pistes[pisteActive];

	return (
		<div style={couleurs} className="text-creme">
			{/* Barre du haut */}
			<nav className="grid grid-cols-2 items-baseline gap-4 pt-8 text-sm font-medium md:grid-cols-[1fr_auto_1fr]">
				<a href="/" className="text-[15px] text-creme">
					← Retour
				</a>
				<p className="hidden text-(--attenue) md:block">
					RÉF. {projet.ref} — {projet.name}
				</p>
				<div className="flex justify-end gap-[26px]">
					<a href={`/projets/${precedent.slug}`} className="max-w-[160px] truncate text-creme" title={`Disque précédent : ${precedent.name}`}>
						◀◀ {precedent.name}
					</a>
					<a href={`/projets/${suivant.slug}`} className="max-w-[160px] truncate text-creme" title={`Disque suivant : ${suivant.name}`}>
						{suivant.name} ▶▶
					</a>
				</div>
			</nav>

			<div className="mt-16 grid gap-12 min-[1100px]:mt-[96px] min-[1100px]:grid-cols-[802fr_492fr] min-[1100px]:gap-[50px]">
				{/* Pochette + disque, puis les miniatures */}
				<div className="min-w-0">
				<ScaleBox largeur={802} hauteur={520}>
					<div className="relative h-[520px] w-[802px]">
						{/* À l'arrivée, le disque sort de la pochette, puis tourne lentement */}
						<div className="absolute top-0 left-[282px] motion-safe:animate-[sortie_1s_ease-out_0.3s_both]">
							<div className="motion-safe:animate-[tourne_8s_linear_1.3s_infinite]">
								<Vinyle projet={projet} taille={520} />
							</div>
						</div>
						{/* La pochette affiche le visuel choisi dans les miniatures */}
						<div className="absolute top-0 left-0" aria-live="polite">
							<Pochette projet={projet} taille={520} visuel={visuels[visuelActif]} />
						</div>
					</div>
				</ScaleBox>

				{visuels.length > 1 && (
					<div className="mt-[30px] w-full max-w-[520px]">
						<ul className="flex gap-6 overflow-x-auto pb-1" aria-label="Visuels du projet">
							{visuels.map((v, i) => (
								<li key={v.src} className="shrink-0">
									<button
										type="button"
										onClick={() => setVisuelActif(i)}
										aria-label={`Afficher : ${v.alt}`}
										aria-pressed={i === visuelActif}
										className={`m-0 block h-[80px] w-[112px] cursor-pointer overflow-hidden rounded-[4px] bg-(--ligne) p-0 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent) ${i === visuelActif ? 'border-3 border-creme' : 'border-0 opacity-70 hover:opacity-100'}`}
									>
										<img src={v.src} alt="" loading="lazy" className="size-full object-cover" />
									</button>
								</li>
							))}
						</ul>
						<p className="mt-4 text-[13px] font-medium text-(--attenue)">
							{visuels.length} visuels — clique pour changer la pochette
						</p>
					</div>
				)}
				</div>

				{/* Infos du disque */}
				<div className="min-w-0">
					<p className="text-[13px] font-semibold text-(--accent) uppercase">
						{projet.cadre} · {projet.kind}
					</p>
					<h1 className="mt-2 text-[48px] leading-[0.92] font-bold tracking-[-0.04em] text-creme sm:text-[72px]">{projet.name}</h1>
					<p className="mt-4 max-w-[480px] text-lg text-(--doux)">{projet.description}</p>

					<ol className="mt-10">
						{pistes.map((p, i) => {
							const active = i === pisteActive;
							return (
								<li key={p.numero}>
									<button
										type="button"
										onClick={() => allerALaPiste(i)}
										aria-current={active || undefined}
										className={`m-0 flex h-[52px] w-full cursor-pointer items-center gap-4 border-0 border-t border-(--ligne) px-3 text-left transition-colors ${i === pistes.length - 1 ? 'border-b' : ''} ${active ? 'bg-(--accent) text-encre' : 'bg-transparent text-creme hover:bg-creme/5'}`}
									>
										<span className={`w-5 shrink-0 text-sm font-semibold ${active ? '' : 'text-(--attenue)'}`}>{active ? '▶' : p.numero}</span>
										<span className="min-w-0 flex-1 truncate text-[17px] font-medium">{p.titre}</span>
										<span className={`shrink-0 text-sm font-medium tabular-nums ${active ? '' : 'text-(--attenue)'}`}>{formatDuree(p.secondes)}</span>
									</button>
								</li>
							);
						})}
					</ol>

					<p className="mt-8 text-xs font-semibold text-(--accent)">Crédits</p>
					<ul className="mt-2 text-sm leading-[1.65] text-(--doux)">
						<li>Conception — Cyprien Lardier</li>
						<li>Projet — {projet.kind}</li>
						<li>Cadre — {projet.cadre}</li>
						<li>Outils — {projet.outils.join(', ')}</li>
					</ul>

					<div className="mt-7 flex flex-wrap gap-3">
						{premierLien && (
							<a
								href={premierLien.href}
								target="_blank"
								rel="noopener"
								className="rounded-full bg-(--accent) px-[18px] py-[11px] text-sm font-semibold whitespace-pre text-encre hover:no-underline hover:brightness-110"
							>
								{`▶  Écouter — ${premierLien.label.toLowerCase()}`}
							</a>
						)}
					</div>
				</div>
			</div>

			{/* Le contenu du projet : une section par piste */}
			<div className="mt-[200px] border-t border-(--ligne)">
				{pistes.map((p, i) => (
					<section
						key={p.numero}
						id={`piste-${p.numero.toLowerCase()}`}
						ref={(el) => {
							sections.current[i] = el;
						}}
						className="grid scroll-mt-8 gap-4 border-b border-(--ligne) py-16 min-[1100px]:grid-cols-[242px_1fr]"
					>
						<p className="text-sm font-semibold text-(--attenue) tabular-nums">
							{p.numero} · {formatDuree(p.secondes)}
						</p>
						<div>
							<h2 className="text-[32px] leading-none font-bold tracking-[-0.03em] text-creme sm:text-[40px]">{p.titre}</h2>
							<p className="mt-5 max-w-[680px] text-lg leading-relaxed text-(--doux)">{p.texte}</p>
						</div>
					</section>
				))}
				{autresLiens.length > 0 && (
					<section className="grid gap-4 border-b border-(--ligne) py-16 min-[1100px]:grid-cols-[242px_1fr]">
						<p className="text-sm font-semibold text-(--attenue)">Bonus tracks</p>
						<ul className="flex flex-wrap gap-3">
							{autresLiens.map((lien) => (
								<li key={lien.href}>
									<a
										href={lien.href}
										target="_blank"
										rel="noopener"
										className="inline-block rounded-full border border-creme px-[18px] py-[11px] text-sm font-semibold text-creme hover:bg-creme/10 hover:no-underline"
									>
										↗ {lien.label}
									</a>
								</li>
							))}
						</ul>
					</section>
				)}
			</div>

			{/* Barre de lecture : collée en bas de l'écran, elle suit le défilement */}
			<div className="sticky bottom-0 z-10 mt-[120px] bg-(--fond)">
				<div className="h-px bg-(--ligne)" />
				<div className="flex items-center gap-5 py-[22px]">
					<button
						type="button"
						onClick={() => setLecture((l) => !l)}
						aria-label={lecture ? 'Mettre en pause' : 'Lire : faire défiler la page'}
						className="m-0 w-5 shrink-0 cursor-pointer border-0 bg-transparent p-0 text-[20px] leading-none text-creme"
					>
						{lecture ? '❚❚' : '▶'}
					</button>
					<button
						type="button"
						onClick={() => allerALaPiste(pisteActive)}
						className="m-0 w-[152px] shrink-0 cursor-pointer truncate border-0 bg-transparent p-0 text-left text-sm font-medium text-creme"
					>
						{piste.numero} · {piste.titre}
					</button>
					<div
						role="slider"
						tabIndex={0}
						aria-label="Progression dans le projet"
						aria-valuemin={0}
						aria-valuemax={100}
						aria-valuenow={Math.round(progression * 100)}
						onClick={cliquerBarre}
						onKeyDown={clavierBarre}
						className="relative h-[14px] min-w-0 flex-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)"
					>
						<div className="absolute top-1/2 h-[3px] w-full -translate-y-1/2 rounded-[2px] bg-(--ligne)" />
						<div className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-[2px] bg-(--accent)" style={{ width: `${progression * 100}%` }} />
						<div
							className="absolute top-0 size-[14px] -translate-x-1/2 rounded-full bg-(--accent)"
							style={{ left: `${progression * 100}%` }}
						/>
					</div>
					<p className="ml-[10px] hidden shrink-0 text-sm font-medium text-(--attenue) tabular-nums sm:block">
						{formatDuree(progression * total)} / {formatDuree(total)}
					</p>				</div>
			</div>
		</div>
	);
}
