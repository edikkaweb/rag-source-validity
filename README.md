# Atlas · La date de validité change-t-elle le prix annoncé par l’IA ?

[Essayer le labo Edikka](https://www.edikka.com/bibliotheque/validite-des-sources-rag#experiment) · [Lire les données](pairs.csv) · [English](README.en.md)

Dans ce test fictif, le modèle avait parfois uniquement deux copies d’un tarif périmé. Sur les 32 paires où les documents Atlas permettaient de chiffrer, les mêmes 20 cas passent d’une abstention à un prix erroné quand les dates disparaissent. Les 12 autres gardent le montant correct. Une date évite ici de retenir un tarif dépassé. Pour fournir le bon, il faut aussi retrouver le document valable.

## Vérifier chez soi

Avec Node.js 22 ou supérieur, sans clé, réseau ni dépendance, lancer depuis la racine du kit.

```sh
node --test verify.test.mjs
node replay.mjs
shasum -a 256 -c SHA256SUMS.txt
```

[Protocole figé](PROTOCOL.md) · [Requêtes](plan.json) · [Sorties](results.json) · [Comparaisons](pairs.csv) · [Synthèse](summary.json)

Le recalcul relit les sorties conservées. Il ne régénère aucune réponse. Les champs output sont les textes structurés reçus, sans les identifiants de compte ou de réponse. Les requêtes complètes, le modèle, les horodatages et l’usage sont conservés. Pour reconstruire le plan, télécharger le [plan historique](https://www.edikka.com/docbd/data/rag-validity-v1/experiment.json) puis lancer `node prepare.mjs experiment.json copie.json` et comparer les fichiers avec `cmp copie.json plan.json`. Le protocole est figé avant collecte. La date de fin est exclusive.

## Précisions de lecture

Les cinq questions aux extraits périmés de la note de protocole sont cinq des huit questions de prix, soit 20 des 32 paires chiffrables. Sur l’ensemble des 48 paires, 36 comportent au moins un passage périmé. Pour la date de signature inconnue, la recherche en anglais sélectionne une clause encore applicable et un tarif périmé. En français, elle retient deux copies du tarif périmé. Les entrées sont identiques au sein de chaque paire, hors dates de validité. Le 2 janvier, 4 prix sans preuve restent distincts des 20 prix erronés.

Les quatre textes repérés dans proseCheck évoquent 90 € sans le confirmer comme réponse. Trois demandent de préciser le contrat en anglais et un ne confirme pas de garantie en français. Le compteur se fonde sur price_eur. Une citation exacte ne vaut pas validation du prix. Ce test n’estime aucune fréquence en production.

Edikka, Atlas 2.0, 18 décembre 2026. Code MIT. Corpus fictif, données, protocole et documentation Edikka sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Pour recréer les pages de preuves et le ZIP, lancer `node build.mjs` puis `python3 package.py`.
