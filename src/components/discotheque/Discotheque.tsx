// Îlot React de la page /projets : les projets rangés par genre sur des étagères (vue « Bacs »)
// ou en liste façon dos de pochette (vue « Tracklist »). Les intercalaires filtrent par genre.
import { useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import Pochette from '../disquaire/Pochette';
import Vinyle from '../disquaire/Vinyle';
import { dureeDuProjet, formatDuree } from '../disquaire/duree';
import type { Genre, Projet } from '../disquaire/types';

interface Props {
	projets: Projet[];
	genres: Genre[];
	// Le titre de la page, écrit dans projets/index.astro
	children?: ReactNode;
}

type Vue = 'bacs' | 'tracklist';

const PAR_ETAGERE = 3;

const deuxChiffres = (n: number) => String(n).padStart(2, '0');

// « Durée » d'un morceau = temps de lecture de la page du projet.
const duree = (projet: Projet) => formatDuree(dureeDuProjet(projet));

// Anime le rangement avec l'API View Transitions quand le navigateur la connaît.
function ranger(changement: () => void) {
	const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (!document.startViewTransition || reduit) return changement();
	document.startViewTransition(() => flushSync(changement));
}

export default function Discotheque({ projets, genres, children }: Props) {
	const [vue, setVue] = useState<Vue>('bacs');
	const [filtre, setFiltre] = useState<string | null>(null);

	// Genres non vides, avec leurs projets et leur lettre de face (A, B, C…)
	const rayons = genres
		.map((genre) => ({ genre, liste: projets.filter((p) => p.genre === genre.slug) }))
		.filter((r) => r.liste.length > 0)
		.map((r, i) => ({ ...r, face: String.fromCharCode(65 + i) }));
	const affiches = filtre ? rayons.filter((r) => r.genre.slug === filtre) : rayons;

	const basculerFiltre = (slug: string) => ranger(() => setFiltre((f) => (f === slug ? null : slug)));

	return (
		<div className="overflow-x-clip pb-4">
			<div className="flex flex-wrap items-start justify-between gap-6 pt-14">
				{children}

				<div className="flex flex-col items-start gap-[15px] pt-2 xl:items-end">
					<p className="text-sm font-medium text-brun-clair">
						{projets.length} disques · {rayons.length} genres
					</p>
					<div role="group" aria-label="Affichage" className="flex gap-1 rounded-full border border-[#cdbfae] p-1">
						{(['bacs', 'tracklist'] as const).map((v) => (
							<button
								key={v}
								type="button"
								aria-pressed={vue === v}
								onClick={() => ranger(() => setVue(v))}
								className={`m-0 cursor-pointer rounded-full border-0 px-[18px] py-[7px] text-sm font-semibold transition-colors ${vue === v ? 'bg-encre text-creme' : 'text-brun-clair hover:text-encre'}`}
							>
								{v === 'bacs' ? 'Bacs' : 'Tracklist'}
							</button>
						))}
					</div>
					{filtre && (
						<button
							type="button"
							onClick={() => ranger(() => setFiltre(null))}
							className="m-0 cursor-pointer border-0 p-0 text-sm font-medium text-encre hover:underline"
						>
							← Tous les genres
						</button>
					)}
				</div>
			</div>

			{vue === 'bacs' ? (
				<div className="mt-16 flex flex-col gap-[78px] md:mt-[89px]">
					{affiches.map(({ genre, liste }) => {
						// Sans filtre, une seule étagère par genre : au-delà de 3, on montre 2 pochettes + un lien.
						const replie = !filtre && liste.length > PAR_ETAGERE;
						const visibles = replie ? liste.slice(0, PAR_ETAGERE - 1) : liste;
						const etageres: Projet[][] = [];
						for (let i = 0; i < visibles.length; i += PAR_ETAGERE) etageres.push(visibles.slice(i, i + PAR_ETAGERE));

						return etageres.map((etagere, numero) => (
							<section key={`${genre.slug}-${numero}`} aria-label={numero === 0 ? genre.nom : undefined}>
								<div className="grid items-end gap-6 md:grid-cols-[242px_1fr] md:gap-0">
									<div className="flex flex-col items-start gap-2.5 md:pb-[3px]">
										{numero === 0 && (
											<>
												<p className="text-[13px] font-medium text-brun-clair">{deuxChiffres(liste.length)} disques</p>
												<button
													type="button"
													onClick={() => basculerFiltre(genre.slug)}
													aria-pressed={filtre === genre.slug}
													title={filtre === genre.slug ? 'Afficher tous les genres' : `Ne garder que ${genre.nom}`}
													className={`m-0 cursor-pointer rounded-t-lg border-0 px-4 py-3 text-sm font-bold uppercase transition-transform hover:-translate-y-1 ${genre.texte === 'clair' ? 'text-creme' : 'text-encre'}`}
													style={{ backgroundColor: genre.couleur, viewTransitionName: `intercalaire-${genre.slug}` }}
												>
													{genre.nom}
												</button>
											</>
										)}
									</div>

									<ul className="flex flex-wrap items-end gap-x-6 gap-y-8 md:gap-x-[70px]">
										{etagere.map((projet) => (
											<li key={projet.slug} style={{ viewTransitionName: `pochette-${projet.slug}` }}>
												<PochetteRayon projet={projet} />
											</li>
										))}
										{replie && (
											<li className="self-center">
												<button
													type="button"
													onClick={() => basculerFiltre(genre.slug)}
													className="m-0 cursor-pointer border-0 p-0 text-base font-semibold text-encre hover:underline"
												>
													+ {liste.length - visibles.length} autres pochettes →
												</button>
											</li>
										)}
									</ul>
								</div>
								{/* L'étagère */}
								<div className="mt-[2px] h-[10px] rounded-[2px] bg-bois" />
							</section>
						));
					})}
				</div>
			) : (
				<div className="mt-16 flex flex-col gap-14">
					{affiches.map(({ genre, liste, face }) => (
						<section key={genre.slug} style={{ viewTransitionName: `intercalaire-${genre.slug}` }}>
							<h2 className="flex flex-wrap items-center gap-3 border-b-2 border-encre pb-3 text-sm font-bold uppercase">
								<span>Face {face}</span>
								<button
									type="button"
									onClick={() => basculerFiltre(genre.slug)}
									aria-pressed={filtre === genre.slug}
									className={`m-0 cursor-pointer rounded-full border-0 px-3 py-1 text-xs font-bold uppercase ${genre.texte === 'clair' ? 'text-creme' : 'text-encre'}`}
									style={{ backgroundColor: genre.couleur }}
								>
									{genre.nom}
								</button>
								<span className="ml-auto text-[13px] font-medium normal-case text-brun-clair">
									{deuxChiffres(liste.length)} disques
								</span>
							</h2>
							<ol>
								{liste.map((projet, i) => (
									<li key={projet.slug}>
										<a
											href={`/projets/${projet.slug}`}
											className="grid grid-cols-[40px_1fr_auto] items-center gap-4 border-b border-[#cdbfae] px-3 py-4 text-encre transition-colors hover:bg-encre/5 hover:no-underline sm:grid-cols-[40px_1fr_auto_56px]"
										>
											<span className="text-sm font-semibold text-brun-clair">
												{face}
												{i + 1}
											</span>
											<span className="flex items-center gap-3 text-lg font-semibold">
												<span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: projet.couleur }} />
												{projet.name}
											</span>
											<span className="hidden text-xs font-medium uppercase text-brun-clair sm:block">{projet.tag}</span>
											<span className="text-right text-sm font-medium text-brun-clair tabular-nums" title="Temps de lecture">
												{duree(projet)}
											</span>
										</a>
									</li>
								))}
							</ol>
						</section>
					))}
				</div>
			)}
		</div>
	);
}

// Pochette posée sur l'étagère : au survol, le disque glisse hors de la pochette et tourne.
function PochetteRayon({ projet }: { projet: Projet }) {
	return (
		<a
			href={`/projets/${projet.slug}`}
			aria-label={`${projet.name} — ${projet.tag}`}
			className="group relative block size-[220px] outline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-orange"
		>
			<div className="absolute top-[5px] left-[5px] transition-[translate] duration-500 ease-out group-hover:translate-x-[120px] group-focus-visible:translate-x-[120px]">
				<div className="motion-safe:group-hover:animate-[tourne_1.8s_linear_infinite] motion-safe:group-focus-visible:animate-[tourne_1.8s_linear_infinite]">
					<Vinyle projet={projet} taille={210} />
				</div>
			</div>
			<div className="relative">
				<Pochette projet={projet} taille={220} />
			</div>
		</a>
	);
}
