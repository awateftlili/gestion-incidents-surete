# Plateforme Digitale de Gestion des Incidents de Sûreté

## 1. Présentation du projet

La plateforme digitale de gestion des incidents de sûreté est une solution informatique destinée à digitaliser et optimiser le processus de déclaration, de suivi et de traitement des incidents de sûreté au sein d'une entreprise.

Elle permet aux employés de déclarer rapidement les incidents, aux responsables de sûreté de suivre leur traitement et aux administrateurs de superviser l'ensemble de la plateforme.

La solution intègre également un module d'intelligence artificielle pour proposer une classification automatique des incidents selon leur catégorie et leur niveau de gravité.

## 2. Objectifs du projet

- Digitaliser le processus de déclaration des incidents.
- Centraliser les informations relatives aux incidents.
- Faciliter le suivi et le traitement des incidents.
- Automatiser les notifications.
- Améliorer la prise de décision grâce aux tableaux de bord et aux KPI.
- Exploiter l'intelligence artificielle pour assister la classification des incidents.

## 3. Fonctionnalités principales

### Gestion des utilisateurs
- Authentification et gestion des comptes.
- Gestion des rôles et des permissions.
- Gestion des profils utilisateurs.
- Affectation des utilisateurs aux différents sites.
- Création des comptes par l'administrateur.

### Gestion des incidents
- Déclaration d'un nouvel incident.
- Ajout d'une description et de pièces jointes.
- Classification par catégorie et gravité.
- Suivi des statuts : Nouveau, En cours, Traité et Clôturé.
- Consultation de l'historique des incidents.
- Affectation et suivi des incidents.

### Intelligence artificielle
- Analyse automatique de la description d'un incident.
- Proposition d'une catégorie.
- Proposition d'un niveau de gravité.
- Validation ou correction de la classification par le responsable de sûreté.

### Notifications
- Notifications lors de la création d'un incident.
- Notifications lors des changements de statut.
- Alertes destinées aux responsables concernés.

### Statistiques et tableaux de bord
- Nombre total d'incidents.
- Répartition par catégorie et gravité.
- Répartition par site.
- Suivi des incidents selon leur statut.
- Délai moyen de traitement.
- Taux de clôture des incidents.

## 4. Architecture technique

Le projet adopte une architecture basée sur les microservices afin de garantir la modularité, la maintenabilité et l'évolutivité de la solution.

### 4.1 Diagramme d'architecture globale

Le diagramme suivant présente l'architecture globale de la plateforme, les différents microservices, les bases de données et les mécanismes de communication.

![Architecture détaillée des microservices](docs/architecture/architecture-microservices.png)

### 4.2 Description des microservices

| Service | Responsabilité |
|---|---|
| API Gateway | Point d'entrée unique des requêtes, routage et sécurisation des communications |
| Users Service | Authentification, gestion des utilisateurs, rôles et sites |
| Incidents Service | Déclaration, consultation, suivi, historique et pièces jointes des incidents |
| Notifications Service | Gestion et envoi des notifications |
| Statistics Service | Calcul et agrégation des indicateurs KPI |
| AI Classification Service | Analyse des descriptions et proposition de catégorie et de gravité |

### 4.3 Technologies utilisées

**Frontend**
- React.js
- JavaScript
- HTML5 / CSS3

**Backend**
- Node.js
- Express.js
- Python
- FastAPI

**Bases de données**
- PostgreSQL
- MongoDB

**Communication et infrastructure**
- RabbitMQ
- Docker
- Docker Compose

**Sécurité et tests**
- JWT
- bcrypt
- Postman
- Git / GitHub

## 5. Architecture de communication

La communication entre les composants repose sur deux mécanismes principaux :

### Communication synchrone (REST API)

- Le frontend communique avec la plateforme à travers l'API Gateway.
- L'API Gateway redirige les requêtes vers les services concernés.
- L'Incidents Service communique avec l'AI Classification Service pour obtenir une proposition de classification.
- Chaque service gère ses propres données.

### Communication asynchrone (RabbitMQ)

RabbitMQ assure l'échange des événements entre les microservices sans nécessiter une communication directe permanente.

Exemples d'événements :
- `incident.created`
- `incident.updated`
- `incident.status_changed`
- `incident.closed`
- `incident.classification_validated`

Les événements peuvent être consommés par le Notifications Service pour générer des notifications et par le Statistics Service pour actualiser les indicateurs.

## 6. Acteurs du système

| Acteur | Rôle |
|---|---|
| Ouvrier | Déclarer et consulter ses incidents |
| Responsable de sûreté | Suivre, analyser et traiter les incidents |
| Administrateur | Gérer les utilisateurs, les sites et superviser la plateforme |

## 7. Catégories des incidents

- Intrusion
- Vol
- Dégradation
- Colis suspect
- Autres

### Niveaux de gravité

- Faible
- Moyenne
- Critique

### Cycle de vie d'un incident

`Nouveau → En cours → Traité → Clôturé`

La classification proposée par l'intelligence artificielle doit être vérifiée et validée ou corrigée par le responsable de sûreté.

## 8. Structure du projet

```text
gestion-incidents-surete/
│
├── frontend/
│
├── api-gateway/
│
├── services/
│   ├── users-service/
│   ├── incidents-service/
│   ├── notifications-service/
│   ├── statistics-service/
│   └── ai-classification-service/
│
├── infra/
│   ├── postgres/
│   ├── mongodb/
│   └── rabbitmq/
│
├── docs/
│   ├── uml/
│   ├── api/
│   └── architecture/
│       └── architecture-microservices.png
│
├── postman/
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## 9. Installation et lancement

### Prérequis

- Node.js 20+
- Python 3.10+
- Docker Desktop
- Git

### Cloner le projet

```bash
git clone git@github.com:awateftlili/gestion-incidents-surete.git
cd gestion-incidents-surete
```

### Configuration

Créer les fichiers `.env` nécessaires à partir des fichiers `.env.example` de chaque service et configurer les variables d'environnement.

Ne jamais publier les fichiers `.env` contenant des informations sensibles.

### Lancement avec Docker Compose

```bash
docker compose up -d --build
```

### Vérifier les conteneurs

```bash
docker compose ps
```

### Arrêter les services

```bash
docker compose down
```

*Remarque : les commandes de lancement seront adaptées à la configuration finale de Docker Compose.*

## 10. Tests

Les API REST sont testées avec Postman afin de vérifier :

- L'authentification.
- La gestion des utilisateurs.
- La création et la consultation des incidents.
- La modification des statuts.
- Les permissions selon les rôles.
- La communication entre les microservices.
- Les notifications.
- La classification par intelligence artificielle.

## 11. Gestion du code source

Le projet utilise Git et GitHub pour la gestion des versions et le travail collaboratif.

- `main` : branche principale.
- `feature/*` : branches dédiées aux nouvelles fonctionnalités.
- Pull Requests : validation des modifications avant leur intégration.

## 12. Perspectives d'évolution

- Amélioration du modèle d'intelligence artificielle.
- Ajout de nouveaux indicateurs de performance.
- Extension à plusieurs sites.
- Amélioration du système de notifications.
- Renforcement de la sécurité et de la traçabilité.
- Mise en place d'un mécanisme de reprise et de traitement des événements RabbitMQ.

---

**Projet :** Plateforme Digitale de Gestion des Incidents de Sûreté

**Architecture :** Microservices

**Version :** 1.0.0

**Dépôt GitHub :** https://github.com/awateftlili/gestion-incidents-surete