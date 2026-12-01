// La platine (500 × 300) : zone où l'on dépose une pochette. Le disque tourne pendant la lecture.
import type { RefObject } from 'react';
import type { Projet } from './types';

interface Props {
	zoneRef: RefObject<HTMLDivElement | null>;
	enLecture: Projet | null;
	glisseEnCours: boolean;
	survolee: boolean;
	onLancer: () => void;
}

export default function Platine({ zoneRef, enLecture, glisseEnCours, survolee, onLancer }: Props) {
	const anneau = survolee
		? 'ring-4 ring-orange ring-offset-4 ring-offset-creme'
		: glisseEnCours
			? 'ring-2 ring-orange/50 ring-offset-4 ring-offset-creme'
			: '';

	return (
		<div ref={zoneRef} className={`relative h-[300px] w-[500px] overflow-hidden rounded-2xl bg-platine transition-shadow ${anneau}`}>
			{/* Disque + étiquette : tournent ensemble pendant la lecture */}
			<div
				className="absolute top-[25px] left-[28px] size-[250px]"
				style={{ animation: enLecture ? 'tourne 1.8s linear infinite' : undefined }}
			>
				<img src="/images/accueil/platine-disque.svg" width={250} height={250} alt="" className="block" />
				{enLecture && (
					<div
						className={`absolute top-[80px] left-[80px] flex size-[90px] justify-center rounded-full pt-3 text-[9px] font-semibold ${enLecture.texte === 'clair' ? 'text-creme' : 'text-encre'}`}
						style={{ backgroundColor: enLecture.couleur }}
					>
						RÉF. {enLecture.ref}
					</div>
				)}
				<img src="/images/accueil/platine-centre.svg" width={14} height={14} alt="" className="absolute top-[118px] left-[118px]" />
			</div>

			<p
				aria-live="polite"
				className="absolute top-[190px] left-[153px] w-[140px] -translate-x-1/2 text-center text-[13px] font-medium text-platine-texte"
			>
				{enLecture ? `Lecture : ${enLecture.name}` : 'Glisse une pochette ici'}
			</p>

			{/* Le bras pivote autour de son axe (110px, 40px) pour poser l'aiguille sur le disque */}
			<img
				src="/images/accueil/platine-bras.svg"
				width={150}
				height={240}
				alt=""
				className="absolute top-[20px] left-[300px] origin-[110px_40px] transition-[rotate] duration-700 ease-out"
				style={{ rotate: enLecture ? '40deg' : '0deg' }}
			/>

			<p className="absolute top-[248px] left-[330px] text-xs font-semibold whitespace-pre text-creme">{'33 ⅓    45'}</p>

			<button
				type="button"
				onClick={onLancer}
				aria-label="Écouter le disque sélectionné"
				className="absolute top-[240px] left-[440px] m-0 size-[28px] cursor-pointer border-0 p-0 transition-transform hover:scale-110 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-creme"
			>
				<img src="/images/accueil/platine-bouton.svg" width={28} height={28} alt="" className="block" />
			</button>
		</div>
	);
}
