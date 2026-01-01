# SAV Flash ⚡

Application de gestion de Service Après-Vente (SAV) avec une architecture microservices .NET et un frontend React.

## 📋 Description

SAV Flash est une solution complète de gestion de SAV permettant de :
- Gérer les clients et leurs réclamations
- Suivre les interventions des techniciens
- Gérer les articles et pièces détachées
- Planifier les rendez-vous
- Évaluer les interventions

## 🏗️ Architecture

Le projet utilise une architecture **microservices** avec :

```
SAV-Flash/
├── Frontend-SAV-Flash/          # Application React (Vite + TypeScript)
├── SAV_Flash/
│   ├── Gateway/                 # API Gateway (Ocelot)
│   ├── Services/
│   │   ├── Auth/                # Service d'authentification
│   │   ├── Clients/             # Service de gestion des clients
│   │   ├── Interventions/       # Service de gestion des interventions
│   │   ├── Articles/            # Service de gestion des articles
│   │   └── Payments/            # Service de paiements
│   └── Shared/
│       ├── SAV_Flash.Shared.DTOs/      # DTOs partagés
│       └── SAV_Flash.Shared.Common/    # Utilitaires communs
```

### Structure des Services (Clean Architecture)

Chaque service suit le pattern **Clean Architecture** :
- **API** : Controllers, endpoints REST
- **Application** : Logique métier, handlers, services
- **Domain** : Entités, interfaces, règles métier
- **Infrastructure** : Accès données, services externes

## 🛠️ Technologies

### Backend
- **.NET 8** - Framework principal
- **Ocelot** - API Gateway
- **JWT** - Authentification
- **Entity Framework Core** - ORM

### Frontend
- **React 18** - Librairie UI
- **TypeScript** - Typage statique
- **Vite** - Build tool
- **Tailwind CSS** - Framework CSS
- **React Query** - Gestion des états serveur
- **Zustand** - State management
- **React Router** - Routing
- **React Hook Form** - Gestion des formulaires
- **Axios** - Client HTTP

## 🚀 Démarrage

### Prérequis
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/)
- [SQL Server](https://www.microsoft.com/sql-server) (ou autre base de données configurée)

### Backend

1. **Cloner le repository**
   ```bash
   git clone <repository-url>
   cd SAV-Flash
   ```

2. **Restaurer les dépendances**
   ```bash
   dotnet restore
   ```

3. **Configurer les bases de données**
   
   Mettre à jour les chaînes de connexion dans les fichiers `appsettings.json` de chaque service.

4. **Appliquer les migrations**
   ```bash
   # Pour chaque service avec une base de données
   cd SAV_Flash/Services/Auth/SAV_Flash.Auth.API
   dotnet ef database update
   ```

5. **Lancer les services**
   
   Démarrer chaque service dans un terminal séparé :
   ```bash
   # Gateway (Port 5000)
   cd SAV_Flash/Gateway/SAV_Flash.Gateway
   dotnet run

   # Auth Service (Port 5001)
   cd SAV_Flash/Services/Auth/SAV_Flash.Auth.API
   dotnet run

   # Clients Service (Port 5002)
   cd SAV_Flash/Services/Clients/SAV_Flash.Clients.API
   dotnet run

   # Interventions Service (Port 5003)
   cd SAV_Flash/Services/Interventions/SAV_Flash.Interventions.API
   dotnet run

   # Articles Service (Port 5004)
   cd SAV_Flash/Services/Articles/SAV_Flash.Articles.API
   dotnet run
   ```

### Frontend

1. **Installer les dépendances**
   ```bash
   cd Frontend-SAV-Flash
   npm install
   ```

2. **Lancer en développement**
   ```bash
   npm run dev
   ```

3. **Build de production**
   ```bash
   npm run build
   ```

## 🌐 Ports des Services

| Service       | Port  | Description                  |
|---------------|-------|------------------------------|
| Gateway       | 5000  | Point d'entrée API           |
| Auth          | 5001  | Authentification & JWT       |
| Clients       | 5002  | Gestion clients & réclamations |
| Interventions | 5003  | Interventions & RDV          |
| Articles      | 5004  | Gestion des articles         |
| Frontend      | 3000  | Application React            |

## 📡 Endpoints API

Toutes les requêtes passent par la Gateway (`http://localhost:5000`).

### Authentification
- `POST /api/auth/login` - Connexion
- `POST /api/auth/register` - Inscription

### Clients
- `GET /api/clients` - Liste des clients
- `GET /api/clients/{id}` - Détails d'un client
- `POST /api/clients` - Créer un client
- `PUT /api/clients/{id}` - Modifier un client

### Réclamations
- `GET /api/reclamations` - Liste des réclamations
- `POST /api/reclamations` - Créer une réclamation

### Interventions
- `GET /api/interventions` - Liste des interventions
- `POST /api/interventions` - Créer une intervention
- `PATCH /api/interventions/{id}` - Mettre à jour le statut

### Rendez-vous
- `GET /api/rdv` - Liste des RDV
- `POST /api/rdv` - Planifier un RDV

### Articles
- `GET /api/articles` - Liste des articles
- `POST /api/articles` - Ajouter un article

## 👥 Rôles Utilisateurs

### 🧑‍💼 Client

Le client est l'utilisateur final qui bénéficie des services SAV.

| Fonctionnalité | Description |
|----------------|-------------|
| **Dashboard personnel** | Vue d'ensemble avec graphiques (réclamations par statut, historique mensuel) |
| **Gestion du profil** | Consulter et modifier ses informations personnelles |
| **Mes articles** | Visualiser tous les articles achetés et leur statut de garantie |
| **Créer une réclamation** | Soumettre une nouvelle réclamation pour un article défectueux |
| **Suivi des réclamations** | Consulter l'historique et le statut de toutes ses réclamations |
| **Demande de RDV** | Planifier un rendez-vous avec un technicien |
| **Évaluation** | Noter et commenter les interventions terminées |
| **Paiement** | Régler les interventions hors garantie (intégration paiement) |

**Indicateurs visibles :**
- Nombre d'articles sous garantie
- Réclamations en cours
- Historique des réclamations sur 6 mois

---

### 🔧 Technicien

Le technicien réalise les interventions sur le terrain.

| Fonctionnalité | Description |
|----------------|-------------|
| **Dashboard technicien** | Statistiques personnelles avec graphiques de performance |
| **Mes interventions** | Liste de toutes les interventions assignées |
| **Détails intervention** | Consulter les informations complètes d'une intervention |
| **Gestion de statut** | Mettre à jour le statut (En cours, Terminée, Reportée, Annulée) |
| **Pièces utilisées** | Enregistrer les pièces/articles utilisés lors de l'intervention |
| **Profil technicien** | Modifier ses informations et sa disponibilité |

**Indicateurs visibles :**
- Total des interventions
- Interventions en cours / terminées / planifiées / reportées
- Taux de réussite (%)
- Montant total des interventions
- Nombre de pièces utilisées

---

### 👨‍💻 Responsable (Administrateur)

Le responsable supervise l'ensemble du système SAV.

| Fonctionnalité | Description |
|----------------|-------------|
| **Dashboard analytique** | Vue globale avec KPIs et graphiques avancés |
| **Gestion des clients** | CRUD complet (créer, lire, modifier, supprimer) |
| **Gestion des techniciens** | CRUD + suivi de disponibilité et performance |
| **Gestion des réclamations** | Visualiser, traiter et affecter les réclamations |
| **Gestion des interventions** | Créer, assigner, modifier et suivre les interventions |
| **Gestion des articles** | CRUD des articles et pièces détachées |
| **Gestion des catégories** | Organiser les articles par catégories |
| **Gestion du stock** | Suivre les niveaux de stock des pièces |
| **Gestion des RDV** | Planifier et gérer les rendez-vous clients/techniciens |
| **Gestion des paiements** | Visualiser et valider les paiements |
| **Évaluations** | Consulter les évaluations clients sur les interventions |
| **Statistiques avancées** | Rapports détaillés et analyses de performance |

**Indicateurs visibles :**
- Réclamations par statut (graphique circulaire)
- Articles les plus réclamés (top 10)
- Performance des techniciens (taux de réussite)
- Interventions par statut
- Tendances mensuelles
- Techniciens disponibles

---

### Tableau récapitulatif des accès

| Fonctionnalité | Client | Technicien | Responsable |
|----------------|:------:|:----------:|:-----------:|
| Dashboard personnel | ✅ | ✅ | ✅ |
| Créer réclamation | ✅ | ❌ | ✅ |
| Voir ses réclamations | ✅ | ❌ | ✅ (toutes) |
| Demander un RDV | ✅ | ❌ | ✅ |
| Évaluer intervention | ✅ | ❌ | ✅ (lecture) |
| Payer intervention | ✅ | ❌ | ✅ (gestion) |
| Voir interventions assignées | ❌ | ✅ | ✅ (toutes) |
| Modifier statut intervention | ❌ | ✅ | ✅ |
| Créer intervention | ❌ | ❌ | ✅ |
| Gérer clients | ❌ | ❌ | ✅ |
| Gérer techniciens | ❌ | ❌ | ✅ |
| Gérer articles/stock | ❌ | ❌ | ✅ |
| Voir statistiques globales | ❌ | ❌ | ✅ |

## 🔒 Authentification

L'application utilise **JWT (JSON Web Tokens)** pour l'authentification :
- Les tokens sont générés par le service Auth
- La Gateway valide les tokens pour les routes protégées
- Durée de validité configurable dans `appsettings.json`

## 📁 Structure Frontend

```
Frontend-SAV-Flash/src/
├── api/                    # Services API (Axios)
├── components/
│   ├── common/             # Composants réutilisables
│   └── layout/             # Composants de mise en page
├── pages/
│   ├── auth/               # Pages d'authentification
│   ├── client/             # Pages espace client
│   ├── responsable/        # Pages espace responsable
│   └── technicien/         # Pages espace technicien
├── store/                  # State management (Zustand)
├── types/                  # Types TypeScript
└── utils/                  # Fonctions utilitaires
```

## 🧪 Tests

```bash
# Backend
dotnet test

# Frontend
npm run lint
```

## 📝 Scripts NPM

| Script      | Description                    |
|-------------|--------------------------------|
| `dev`       | Lancer le serveur de dev       |
| `build`     | Build de production            |
| `preview`   | Prévisualiser le build         |
| `lint`      | Vérifier le code               |

## 🤝 Contribution

1. Fork le projet
2. Créer une branche (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Commit les changements (`git commit -m 'Ajout nouvelle fonctionnalité'`)
4. Push la branche (`git push origin feature/nouvelle-fonctionnalite`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT - voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

Développé avec ❤️ pour SAV Flash
