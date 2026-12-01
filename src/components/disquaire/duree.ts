// « Durée » d'un morceau = temps de lecture du texte, à 200 mots par minute.
import type { Projet } from './types';

export function secondesDeLecture(texte: string) {
	const mots = texte.split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round((mots / 200) * 60));
}

export function formatDuree(secondes: number) {
	const s = Math.round(secondes);
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Les pistes d'un projet : ses sections, ou à défaut son résumé.
export function pistesDuProjet(projet: Projet) {
	const sections = projet.sections.length > 0 ? projet.sections : [{ titre: 'Le projet', texte: projet.description }];
	const surFaceA = Math.ceil(sections.length / 2);
	return sections.map((section, i) => ({
		...section,
		// A1, A2… puis B1, B2… comme les deux faces d'un vinyle
		numero: i < surFaceA ? `A${i + 1}` : `B${i - surFaceA + 1}`,
		secondes: secondesDeLecture(section.texte),
	}));
}

export function dureeDuProjet(projet: Projet) {
	return pistesDuProjet(projet).reduce((total, piste) => total + piste.secondes, 0);
}
