// Un projet du fichier src/database/projects.json = un disque.
export interface Projet {
	slug: string;
	ref: string;
	name: string;
	// slug d'un genre de src/database/genres.json
	genre: string;
	// Petite ligne en bas de la pochette
	tag: string;
	// Couleur de la pochette, et couleur du texte dessus : "clair" (crème) ou "sombre" (encre)
	couleur: string;
	texte: string;
	// Page du projet : couleur de fond et couleur d'accent (lisible sur le fond)
	fond: string;
	accent: string;
	// « SAÉ 4.02 », « Projet scolaire », « Stage »…
	cadre: string;
	kind: string;
	description: string;
	// Chaque section = une piste de la tracklist
	sections: { titre: string; texte: string }[];
	outils: string[];
	liens: { label: string; href: string }[];
	// Visuel de couverture, affiché sur la pochette
	image: string;
	// Tous les visuels du projet (le premier = la couverture), à afficher sur la pochette
	gallery: { src: string; alt: string }[];
}

// Un genre = un intercalaire de la discothèque.
export interface Genre {
	slug: string;
	nom: string;
	couleur: string;
	texte: string;
}
