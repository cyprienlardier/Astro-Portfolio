// Affiche un contenu dessiné à taille fixe (comme dans Figma) et le réduit
// proportionnellement quand la place manque (tablette, mobile).
import { useEffect, useRef, useState, type ReactNode } from 'react';

interface Props {
	largeur: number;
	hauteur: number;
	children: ReactNode;
}

export default function ScaleBox({ largeur, hauteur, children }: Props) {
	const ref = useRef<HTMLDivElement>(null);
	const [echelle, setEchelle] = useState(1);

	useEffect(() => {
		const observateur = new ResizeObserver(([entree]) => {
			setEchelle(Math.min(1, entree.contentRect.width / largeur));
		});
		observateur.observe(ref.current!);
		return () => observateur.disconnect();
	}, [largeur]);

	return (
		<div ref={ref} className="relative w-full" style={{ maxWidth: largeur, height: hauteur * echelle }}>
			<div
				className="absolute top-0 left-0 origin-top-left"
				style={{ width: largeur, height: hauteur, transform: `scale(${echelle})` }}
			>
				{children}
			</div>
		</div>
	);
}
