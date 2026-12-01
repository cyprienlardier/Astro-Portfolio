// Le bac à vinyles (780 × 600) : les pochettes rangées en éventail, la pochette active est sortie du bac.
import { useEffect, useRef, type PointerEvent } from 'react';
import Pochette from './Pochette';
import type { Projet } from './types';

interface Props {
	projets: Projet[];
	actif: number;
	indexGlisse: number | null;
	onFeuilleter: (sens: 1 | -1) => void;
	onClic: (index: number) => void;
	onPointerDown: (index: number, e: PointerEvent<HTMLButtonElement>) => void;
	onPointerMove: (e: PointerEvent<HTMLButtonElement>) => void;
	onPointerUp: (e: PointerEvent<HTMLButtonElement>) => void;
}

// Positions reprises de la maquette : centres répartis de x = 179 à x = 623,
// pochettes alternativement inclinées de -2° et +2°.
function position(index: number, total: number, actif: boolean) {
	const pas = total > 1 ? 444 / (total - 1) : 0;
	const left = 179 + index * pas - 150;
	if (actif) return { left, top: 40, rotation: 0 };
	return index % 2 === 0 ? { left, top: 205, rotation: -2 } : { left, top: 223, rotation: 2 };
}

export default function Bac({ projets, actif, indexGlisse, onFeuilleter, onClic, onPointerDown, onPointerMove, onPointerUp }: Props) {
	const ref = useRef<HTMLDivElement>(null);
	const dernierCran = useRef(0);

	// Molette : une pochette par cran. On laisse la page défiler une fois au bout du bac.
	useEffect(() => {
		const bac = ref.current!;
		function onWheel(e: WheelEvent) {
			const sens = e.deltaY > 0 ? 1 : -1;
			if ((sens === 1 && actif === projets.length - 1) || (sens === -1 && actif === 0)) return;
			e.preventDefault();
			const maintenant = Date.now();
			if (maintenant - dernierCran.current < 150) return;
			dernierCran.current = maintenant;
			onFeuilleter(sens);
		}
		bac.addEventListener('wheel', onWheel, { passive: false });
		return () => bac.removeEventListener('wheel', onWheel);
	}, [actif, projets.length, onFeuilleter]);

	const positionActive = position(actif, projets.length, true);
	// La bulle d'aide se place à droite de la pochette active, ou à gauche s'il n'y a pas la place.
	const bulleLeft = positionActive.left + 320 + 200 > 780 ? positionActive.left - 220 : positionActive.left + 320;

	return (
		<div ref={ref} className="relative h-[600px] w-[780px]">
			{projets.map((projet, index) => {
				const estActif = index === actif;
				const { left, top, rotation } = position(index, projets.length, estActif);
				return (
					<button
						key={projet.slug}
						type="button"
						aria-label={`${projet.name} — ${projet.tag}${estActif ? ' (sélectionné, Entrée pour écouter)' : ''}`}
						aria-current={estActif || undefined}
						onClick={() => onClic(index)}
						
						onPointerDown={(e) => onPointerDown(index, e)}
						onPointerMove={onPointerMove}
						onPointerUp={onPointerUp}
						onPointerCancel={onPointerUp}
						className={`absolute m-0 cursor-grab touch-none border-0 bg-transparent p-0 text-left transition-[top,rotate,translate,opacity] duration-300 ease-out focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-orange ${estActif ? '' : 'hover:-translate-y-4'} ${indexGlisse === index ? 'opacity-30' : ''}`}
						style={{ left, top, rotate: `${rotation}deg` }}
					>
						<Pochette projet={projet} actif={estActif} />
					</button>
				);
			})}

			{/* Façade du bac : passe devant les pochettes */}
			<div className="pointer-events-none absolute top-[350px] left-0 h-[250px] w-[780px] overflow-hidden rounded-md border border-bois-fonce bg-bois">
				<div className="absolute top-[89px] left-[-1px] h-[2px] w-[780px] bg-bois-fonce" />
				<div className="absolute top-[169px] left-[-1px] h-[2px] w-[780px] bg-bois-fonce" />
				<div className="absolute top-[21px] left-[309px] h-[26px] w-[160px] rounded-[13px] bg-poignee" />
				{/* Étiquette = lien vers la discothèque */}
				<a
					href="/projets"
					className="pointer-events-auto absolute top-[109px] left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 rounded-md bg-encre px-6 py-3.5 whitespace-nowrap transition-[translate] duration-200 hover:-translate-y-0.5 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-orange"
				>
					<span className="text-[13px] font-bold text-creme">LA DISCOTHÈQUE</span>
					<span className="text-sm font-semibold text-moutarde">Voir les {projets.length} disques →</span>
				</a>
			</div>

			{indexGlisse === null && (
				<p
					className="pointer-events-none absolute top-[60px] rounded-full bg-orange px-3.5 py-2 text-[13px] font-medium whitespace-nowrap text-creme transition-[left] duration-300"
					style={{ left: bulleLeft }}
				>
					↑ Glisse pour écouter
				</p>
			)}
		</div>
	);
}
