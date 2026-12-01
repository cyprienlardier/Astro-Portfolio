// Le disque vinyle de la maquette (composant Figma « Vinyle »), à n'importe quelle taille.
// L'étiquette reprend la forme du SVG Figma, colorée avec la couleur du projet.
import type { Projet } from './types';

interface Props {
	// Seules la couleur et la couleur de texte servent (un projet, ou { couleur, texte } à la main)
	projet: Pick<Projet, 'couleur' | 'texte'>;
	// En px, ou une valeur CSS (ex : "100%") pour un disque qui s'adapte à la place disponible
	taille: number | string;
	// Grand texte centré sur l'étiquette à la place de « FACE A » (ex : « CL. »)
	etiquette?: string;
}

// [fichier, marge depuis le bord] : sillons concentriques
const sillons = [
	['sillon-1', '2.5%'],
	['sillon-2', '7%'],
	['sillon-3', '11.5%'],
	['sillon-4', '16%'],
	['sillon-5', '20.5%'],
	['sillon-6', '25%'],
];

export default function Vinyle({ projet, taille, etiquette }: Props) {
	const couleurTexte = projet.texte === 'clair' ? 'text-creme' : 'text-encre';
	return (
		<div className="relative" style={{ width: taille, aspectRatio: '1', containerType: 'inline-size' }}>
			<img src="/images/vinyle/fond.svg" alt="" className="absolute inset-0 block size-full" />
			{sillons.map(([fichier, marge]) => (
				<div key={fichier} className="absolute" style={{ inset: marge }}>
					<img src={`/images/vinyle/${fichier}.svg`} alt="" className="block size-full" />
				</div>
			))}
			<div
				className="absolute inset-[33%]"
				style={{
					backgroundColor: projet.couleur,
					mask: 'url(/images/vinyle/etiquette.svg) center / contain no-repeat',
				}}
			/>
			<div className="absolute inset-[48.75%]">
				<img src="/images/vinyle/trou.svg" alt="" className="block size-full" />
			</div>
			{etiquette ? (
				// Taille du texte proportionnelle au disque (7,3 % de sa largeur)
				<p className={`absolute inset-x-[33%] top-[36%] text-center leading-none font-bold tracking-[-0.04em] ${couleurTexte}`} style={{ fontSize: '7.3cqw' }}>
					{etiquette}
				</p>
			) : (
				<p className={`absolute top-[40%] left-1/2 -translate-x-1/2 text-[11px] font-semibold whitespace-nowrap ${couleurTexte}`}>
					FACE A
				</p>
			)}
		</div>
	);
}
