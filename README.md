Plateforme digitale de gestion des incidents de sûreté
Application web destinée à déclarer, suivre, traiter et analyser les incidents de sûreté.
Architecture : 5 microservices + API Gateway | React.js | Node.js/Express.js | Python/FastAPI | PostgreSQL | MongoDB | RabbitMQ

1. Objectifs
Digitaliser la déclaration des incidents.
Centraliser le suivi et l'historique.
Notifier les responsables.
Gérer les actions correctives.
Fournir des tableaux de bord et des KPI.
Proposer une classification IA contrôlée par un responsable.
2. Acteurs
Acteur	Fonctions
Ouvrier	Déclarer un incident, ajouter une pièce jointe et suivre ses déclarations.
Responsable de sûreté	Consulter, qualifier, traiter, clôturer les incidents et consulter les KPI.
Administrateur	Gérer les comptes, rôles, permissions et sites.
3. Architecture
React.js Frontend | v API Gateway (Node.js + Express.js) | +--> Users Service (Node.js + Express.js) -------- PostgreSQL: users_db | +--> Incidents Service (Node.js + Express.js) ---- PostgreSQL: incidents_db | | | +---- REST ----> AI Classification Service (Python + FastAPI) | +--> Notifications Service (Node.js + Express.js) - MongoDB: notifications_db | +--> Statistics Service (Node.js + Express.js) ---- MongoDB: statistics_db

               RabbitMQ
   Événements entre les services (incident.created, incident.updated,
   incident.status_changed, incident.closed, incident.classification_validated)

L'API Gateway est un composant d'entrée, pas un microservice métier supplémentaire. Le système contient cinq microservices : quatre services Node.js/Express et un service Python/FastAPI.

4. Technologies
Composant	Technologie
Frontend	React.js + JavaScript
API Gateway	Node.js + Express.js
Users Service	Node.js + Express.js
Incidents Service	Node.js + Express.js
Notifications Service	Node.js + Express.js
Statistics Service	Node.js + Express.js
AI Classification Service	Python + FastAPI
Bases relationnelles	PostgreSQL
Bases documentaires	MongoDB
Messagerie	RabbitMQ
Authentification	JWT + bcrypt
IA / ML	Scikit-learn, Pandas, NLP
Déploiement	Docker + Docker Compose
Tests	Postman
5. Répartition des bases de données
Service	Stockage	Données
Users Service	PostgreSQL users_db	users, roles, permissions
Incidents Service	PostgreSQL incidents_db	incidents, sites, actions, historique, propositions IA
Notifications Service	MongoDB notifications_db	notifications, notification_logs
Statistics Service	MongoDB statistics_db	kpi_snapshots, incident_statistics, agrégats
AI Classification Service	Aucun stockage métier dédié au départ	Modèle ML et artefacts versionnés
Chaque service est propriétaire de ses données. Les services ne doivent pas accéder directement aux tables ou collections d'un autre service. Les identifiants inter-services sont échangés par API REST ou messages RabbitMQ.

6. Structure d'un service Node.js/Express
users-service/
├── controllers/
├── db/
├── domain/
├── middlewares/
├── models/
├── repositories/
├── routes/
├── security/
├── services/
├── app.js
├── config.js
├── server.js
├── package.json
└── .env.example

Utiliser la même structure générale pour Users, Incidents, Notifications et Statistics Services.

7. Structure du service Python/FastAPI
ai-classification-service/
├── controllers/
├── domain/
├── middlewares/
├── models/
├── routes/
├── security/
├── services/
├── ml/
│   ├── datasets/
│   ├── models/
│   ├── preprocessing/
│   └── training/
├── app.py
├── config.py
├── main.py
├── requirements.txt
├── Dockerfile
└── .env.example

Le service IA expose une API REST interne utilisée par Incidents Service.

8. Fonctionnalités principales
Gestion des incidents
Formulaire : titre, description, date/heure, site, lieu et pièce jointe facultative.
Catégories : Intrusion, Vol, Dégradation, Colis suspect, Autres.
Gravités : Faible, Moyenne, Critique.
Statuts : Nouveau, En cours, Traité, Clôturé.
Actions correctives et historique horodaté.
Classification IA
Le service Python analyse la description et propose :

une catégorie ;
un niveau de gravité ;
un score de confiance si le modèle le fournit.
Le responsable de sûreté vérifie et valide ou corrige obligatoirement le résultat. La suggestion IA n'est jamais une décision finale.

Notifications et RabbitMQ
Exemple de flux :

Incidents Service enregistre un incident dans PostgreSQL.
Il publie incident.created dans RabbitMQ.
Notifications Service consomme l'événement et enregistre une notification dans MongoDB.
Statistics Service consomme le même événement pour actualiser les agrégats.
Prévoir acknowledgements, retry, DLQ et idempotence. Utiliser Transactional Outbox si nécessaire pour éviter la perte d'événements après un enregistrement métier.

KPI
Nombre total d'incidents.
Incidents par catégorie, gravité, statut et site.
Évolution par période.
Délai moyen de traitement.
Pourcentage d'incidents clôturés.
Les KPI doivent être basés sur des données réelles et les agrégats doivent pouvoir être reconstruits.

9. API – exemples indicatifs
Les routes sont indicatives et doivent être alignées sur les routes réellement développées.

Service	Méthode	Route
Users	POST	/api/auth/login
Users	GET	/api/users
Incidents	POST	/api/incidents
Incidents	GET	/api/incidents
Incidents	PATCH	/api/incidents/:id/status
Incidents	POST	/api/incidents/:id/classification
Notifications	GET	/api/notifications
Statistics	GET	/api/statistics/dashboard
AI (interne)	POST	/internal/classify
10. Prérequis
Git
Node.js et npm
Python 3 et pip
PostgreSQL
MongoDB
RabbitMQ
Docker et Docker Compose
11. Installation et lancement
Les commandes exactes dépendent des fichiers et ports définis dans le dépôt. Exemple de démarrage :

git clone <URL_DU_DEPOT>
cd <DOSSIER_DU_PROJET>

Créer les fichiers .env à partir de .env.example pour chaque service. Ne jamais publier de secrets réels.

Lancer les dépendances et services via la configuration Docker Compose lorsqu'elle est fournie :

docker compose up -d --build
docker compose ps

Pour un lancement local sans Docker, installer les dépendances dans chaque service Node.js (npm install) et les dépendances Python (pip install -r requirements.txt), démarrer PostgreSQL, MongoDB et RabbitMQ, puis démarrer chaque API selon son script documenté.

12. Sécurité
JWT et contrôle des rôles côté serveur.
Mots de passe hachés avec bcrypt.
Validation des données et protection SQL.
Secrets dans les variables d'environnement.
Limitation et validation des pièces jointes.
Communication interne protégée.
Journalisation des actions importantes.
13. Tests
Tests unitaires et d'intégration de chaque service.
Tests PostgreSQL et MongoDB.
Tests des événements RabbitMQ.
Tests REST avec Postman.
Tests d'authentification et d'autorisation.
Tests de bout en bout du cycle de vie d'un incident.
Évaluation du modèle IA sur un jeu de données identifié.
14. Méthodologie Agile
Scrum avec des sprints courts et une livraison incrémentale.

Sprint	Objectif
1	Conception, infrastructure, API Gateway et Users Service
2	Incidents Service, historique, actions et première intégration RabbitMQ
3	Notifications, Statistics/KPI, service IA Python, frontend et tests
15. Statut du document
Ce README décrit l'architecture cible. Les ports, scripts, variables d'environnement et routes définitives doivent correspondre à l'implémentation réelle du dépôt.