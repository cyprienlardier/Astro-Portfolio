// Îlot React de la page d'accueil : regroupe la platine et le bac,
// car les deux ont besoin de savoir quel disque est sélectionné et lequel est joué.
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import Bac from './Bac';
import Platine from './Platine';
import Pochette from './Pochette';
import ScaleBox from './ScaleBox';
import type { Projet } from './types';

interface Props {
	projets: Projet[];
	// Le texte d'intro, écrit dans index.astro
	children?: ReactNode;
}

const SEUIL_GLISSER = 6; // px à parcourir avant qu'un clic devienne un glisser-déposer

export default function Disquaire({ projets, children }: Props) {
	// Pochette sortie au chargement : la 3e, comme sur la maquette.
	const [actif, setActif] = useState(Math.min(2, projets.length - 1));
	const [enLecture, setEnLecture] = useState<number | null>(null);
	const [glisse, setGlisse] = useState<{ index: number; x: number; y: number } | null>(null);
	const [survolPlatine, setSurvolPlatine] = useState(false);

	const platineRef = useRef<HTMLDivElement>(null);
	const depart = useRef<{ index: number; x: number; y: number } | null>(null);
	const vientDeGlisser = useRef(false);

	const feuilleter = useCallback(
		(sens: 1 | -1) => {
			setActif((a) => Math.max(0, Math.min(projets.length - 1, a + sens)));
		},
		[projets.length],
	);

	const jouer = useCallback(
		(index: number) => {
			if (enLecture !== null) return;
			setActif(index);
			setEnLecture(index);
			// On laisse le disque tourner un instant, puis on ouvre la page du projet.
			const delai = matchMedia('(prefers-reduced-motion: reduce)').matches ? 400 : 1800;
			setTimeout(() => {
				window.location.href = `/projets/${projets[index].slug}`;
			}, delai);
		},
		[enLecture, projets],
	);

	// Retour arrière du navigateur : la page peut être restaurée telle quelle, on arrête la lecture.
	useEffect(() => {
		function onPageShow(e: PageTransitionEvent) {
			if (e.persisted) setEnLecture(null);
		}
		window.addEventListener('pageshow', onPageShow);
		return () => window.removeEventListener('pageshow', onPageShow);
	}, []);

	// Clavier : ← → pour feuilleter, Entrée pour écouter.
	useEffect(() => {
		function onKeyDown(e: KeyboardEvent) {
			const cible = e.target as HTMLElement;
			if (cible.closest('input, textarea, select, [contenteditable]')) return;
			if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
				e.preventDefault();
				feuilleter(e.key === 'ArrowRight' ? 1 : -1);
			} else if (e.key === 'Enter' && !cible.closest('a, button')) {
				jouer(actif);
			}
		}
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [actif, feuilleter, jouer]);

	function estSurPlatine(x: number, y: number) {
		const r = platineRef.current?.getBoundingClientRect();
		return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
	}

	// --- Glisser-déposer (événements « pointer » : souris, doigt et stylet) ---

	function onPointerDown(index: number, e: PointerEvent<HTMLButtonElement>) {
		if (enLecture !== null || e.button !== 0) return;
		depart.current = { index, x: e.clientX, y: e.clientY };
		e.currentTarget.setPointerCapture(e.pointerId);
	}

	function onPointerMove(e: PointerEvent<HTMLButtonElement>) {
		const d = depart.current;
		if (!d) return;
		if (!glisse && Math.hypot(e.clientX - d.x, e.clientY - d.y) < SEUIL_GLISSER) return;
		setGlisse({ index: d.index, x: e.clientX, y: e.clientY });
		setSurvolPlatine(estSurPlatine(e.clientX, e.clientY));
	}

	function onPointerUp(e: PointerEvent<HTMLButtonElement>) {
		depart.current = null;
		if (!glisse) return;
		vientDeGlisser.current = true; // le « click » qui suit ne doit pas être traité
		if (e.type === 'pointerup' && estSurPlatine(e.clientX, e.clientY)) jouer(glisse.index);
		setGlisse(null);
		setSurvolPlatine(false);
	}

	function onClic(index: number) {
		if (vientDeGlisser.current) {
			vientDeGlisser.current = false;
			return;
		}
		if (index === actif) jouer(index);
		else {
			setActif(index);
		}
	}

	const projetEnLecture = enLecture === null ? null : projets[enLecture];

	return (
		<div className="grid gap-12 pt-12 min-[1100px]:grid-cols-[500fr_780fr] min-[1100px]:gap-16 min-[1100px]:pt-[118px]">
			<div className="flex flex-col">
				{children}
				<div className="mt-12 min-[1100px]:mt-[125px]">
					<ScaleBox largeur={500} hauteur={300}>
						<Platine
							zoneRef={platineRef}
							enLecture={projetEnLecture}
							glisseEnCours={glisse !== null}
							survolee={survolPlatine}
							onLancer={() => jouer(actif)}
						/>
					</ScaleBox>
				</div>
			</div>

			<div className="min-[1100px]:mt-[58px]">
				<ScaleBox largeur={780} hauteur={600}>
					<Bac
						projets={projets}
						actif={actif}
						indexGlisse={glisse?.index ?? null}
						onFeuilleter={feuilleter}
						onClic={onClic}
						onPointerDown={onPointerDown}
						onPointerMove={onPointerMove}
						onPointerUp={onPointerUp}
					/>
				</ScaleBox>
			</div>

			{/* Pochette qui suit le pointeur pendant le glisser-déposer */}
			{glisse &&
				createPortal(
					<div
						className="pointer-events-none fixed z-50 origin-top-left scale-50 rotate-3 shadow-2xl"
						style={{ left: glisse.x - 75, top: glisse.y - 75 }}
					>
						<Pochette projet={projets[glisse.index]} />
					</div>,
					document.body,
				)}
		</div>
	);
}
