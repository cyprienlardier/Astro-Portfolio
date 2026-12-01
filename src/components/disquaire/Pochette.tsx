// Une pochette de disque (300 × 300 par défaut, 220 dans la discothèque, 520 sur la page projet).
// Le visuel du projet est imprimé sur la pochette, entre le titre et l'info du bas.
import type { Projet } from './types';

interface Props {
	projet: Projet;
	actif?: boolean;
	taille?: number;
	// Visuel à afficher (par défaut : la couverture du projet)
	visuel?: { src: string; alt: string };
}

export default function Pochette({ projet, actif = false, taille = 300, visuel }: Props) {
	const clair = projet.texte === 'clair';
	const variante = clair ? 'claire' : 'sombre';
	const image = visuel ?? { src: projet.image, alt: '' };

	return (
		<div
			className={`flex flex-col items-start p-[18px] ${clair ? 'text-creme' : 'text-encre'} ${actif ? 'border-3 border-encre' : ''}`}
			style={{ backgroundColor: projet.couleur, width: taille, height: taille }}
		>
			<div className="flex w-full flex-col gap-1.5 overflow-hidden">
				<p className="text-[11px] font-semibold opacity-75">RÉF. {projet.ref}</p>
				<p className="text-[28px] leading-none font-bold tracking-[-0.04em]">{projet.name}</p>
			</div>

			{/* Grande pochette (page projet) : marges de la maquette, cadre de 476 × 360 */}
			<div
				className={`min-h-0 flex-1 self-stretch overflow-hidden rounded-[4px] ${taille >= 400 ? 'mx-1 mt-8 mb-[27px]' : 'my-3'}`}
			>
				{/* key : nouvelle image = nouveau fondu de 200 ms */}
				<img
					key={image.src}
					src={image.src}
					alt={image.alt}
					loading="lazy"
					draggable={false}
					className="size-full object-cover motion-safe:animate-[fondu_200ms_ease-out]"
				/>
			</div>

			<div className="flex w-full items-center justify-between gap-2 overflow-hidden">
				<p className="truncate text-[11px] font-medium uppercase opacity-75">{projet.tag}</p>
				<img src={`/images/accueil/pastille-${variante}.svg`} width={14} height={14} alt="" />
			</div>
		</div>
	);
}
