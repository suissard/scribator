/// <reference path="../pb_data/types.d.ts" />

// Inscription libre : n'importe qui peut créer un compte `users`.
// Les champs d'administration restent hors de portée du client :
// * `role` et `monthly_budget_usd` sont posés par pb_hooks/defaults.pb.js (member / 10 $) ;
// * `accepted_terms_at` se remplit après coup via POST /api/me/accept-terms (client admin côté serveur).
// La règle de mise à jour de 1730000000_init_schema.js protège déjà ces trois champs en écriture.

const noneSet = (fields) => fields.map((f) => `@request.body.${f}:isset = false`).join(" && ");
const PROTECTED = ["role", "monthly_budget_usd", "accepted_terms_at"];

migrate(
  (app) => {
    const users = app.findCollectionByNameOrId("users");
    users.createRule = noneSet(PROTECTED);
    app.save(users);
  },
  (app) => {
    const users = app.findCollectionByNameOrId("users");
    users.createRule = null; // retour à « pas d'inscription publique »
    app.save(users);
  }
);
