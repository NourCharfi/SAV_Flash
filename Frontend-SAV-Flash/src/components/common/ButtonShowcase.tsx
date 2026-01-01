import Button from './Button';
import { Card, CardHeader, CardBody } from './Card';
import DataTable from './DataTable';
import { Icons } from './Icon';

const ButtonShowcase = () => {
  return (
    <div className="p-6 space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-4 text-black">Variantes de Boutons</h2>
        <p className="text-gray-600 mb-6">
          Aperçu de toutes les variantes de boutons disponibles avec leurs couleurs.
        </p>
      </div>

      {/* Variantes principales */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-black">Variantes Principales</h3>
        <div className="flex flex-wrap gap-4">
          <Button variant="primary">Primary (Accent)</Button>
          <Button variant="accent">Accent</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="success">Success</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="warning">Warning</Button>
          <Button variant="info">Info</Button>
          <Button variant="purple">Purple</Button>
          <Button variant="pink">Pink</Button>
          <Button variant="sidebar">Sidebar</Button>
        </div>
      </div>

      {/* Variantes avec gradients */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-black">Variantes avec Gradients</h3>
        <div className="flex flex-wrap gap-4">
          <Button variant="gradient-blue">Gradient Blue</Button>
          <Button variant="gradient-green">Gradient Green</Button>
          <Button variant="gradient-purple">Gradient Purple</Button>
        </div>
      </div>

      {/* Variantes secondaires */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-black">Variantes Secondaires</h3>
        <div className="flex flex-wrap gap-4">
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
      </div>

      {/* Tailles */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-black">Tailles</h3>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="primary" size="sm">Small</Button>
          <Button variant="primary" size="md">Medium</Button>
          <Button variant="primary" size="lg">Large</Button>
        </div>
      </div>

      {/* États */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-black">États</h3>
        <div className="flex flex-wrap gap-4">
          <Button variant="primary" loading>Loading</Button>
          <Button variant="primary" disabled>Disabled</Button>
          <Button variant="primary" icon={<span>🚀</span>}>Avec Icône</Button>
        </div>
      </div>

      {/* Boutons avec badges */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-black">Boutons avec Badges</h3>
        <div className="flex flex-wrap gap-4">
          <Button variant="primary" badge="3">Notifications</Button>
          <Button variant="success" badge="99+">Messages</Button>
          <Button variant="danger" badge="1">Alertes</Button>
          <Button variant="warning" badge="5">Tâches</Button>
          <Button variant="info" badge="12">Mises à jour</Button>
        </div>
      </div>

      {/* Icônes */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-black">Icônes Modernes</h3>
        <div className="flex flex-wrap gap-6">
          <div className="flex flex-col items-center gap-2">
            <Icons.Home size="lg" color="accent" animated />
            <span className="text-xs text-accent-600">Home</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Icons.User size="lg" color="primary" animated />
            <span className="text-xs text-accent-600">User</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Icons.Settings size="lg" color="secondary" animated />
            <span className="text-xs text-accent-600">Settings</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Icons.Edit size="lg" color="success" animated />
            <span className="text-xs text-accent-600">Edit</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Icons.Delete size="lg" color="danger" animated />
            <span className="text-xs text-accent-600">Delete</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Icons.Add size="lg" color="warning" animated />
            <span className="text-xs text-accent-600">Add</span>
          </div>
        </div>
      </div>

      {/* Cartes */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-black">Cartes Modernes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader
              title="Carte Moderne"
              subtitle="Avec effets visuels avancés"
              action={<Button variant="accent" size="sm">Action</Button>}
            />
            <CardBody>
              <p className="mb-4">Cette carte utilise des couleurs accent modernes avec des effets de brillance et des transitions fluides.</p>
              <div className="flex gap-2">
                <Button variant="primary" size="sm">Primaire</Button>
                <Button variant="outline" size="sm">Contour</Button>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Carte Simple" />
            <CardBody>
              <p>Carte avec en-tête minimaliste et contenu stylisé.</p>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Tableaux */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-black">Tableaux de Données Modernes</h3>
        <DataTable
          columns={[
            { key: 'name', label: 'Nom' },
            { key: 'role', label: 'Rôle' },
            { key: 'status', label: 'Statut' },
            { key: 'actions', label: 'Actions', render: () => (
              <div className="flex gap-2">
                <Icons.Edit size="sm" color="accent" animated />
                <Icons.Delete size="sm" color="danger" animated />
              </div>
            )}
          ]}
          data={[
            { id: 1, name: 'Alice Dupont', role: 'Développeur', status: 'Actif' },
            { id: 2, name: 'Bob Martin', role: 'Designer', status: 'Actif' },
            { id: 3, name: 'Claire Bernard', role: 'Manager', status: 'Inactif' },
          ]}
          keyExtractor={(item) => item.id}
        />
      </div>

      {/* Palette de couleurs */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-black">Palette de Couleurs Utilisée</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="space-y-2">
            <div className="w-full h-8 bg-accent-500 rounded"></div>
            <span className="text-gray-600">Accent (Primary) #0A54CF</span>
          </div>
          <div className="space-y-2">
            <div className="w-full h-8 bg-accent-600 rounded"></div>
            <span className="text-gray-600">Accent Hover #0948b8</span>
          </div>
          <div className="space-y-2">
            <div className="w-full h-8 bg-success rounded"></div>
            <span className="text-gray-600">Success</span>
          </div>
          <div className="space-y-2">
            <div className="w-full h-8 bg-danger rounded"></div>
            <span className="text-gray-600">Danger</span>
          </div>
          <div className="space-y-2">
            <div className="w-full h-8 bg-warning rounded"></div>
            <span className="text-gray-600">Warning</span>
          </div>
          <div className="space-y-2">
            <div className="w-full h-8 bg-sidebar rounded"></div>
            <span className="text-gray-600">Sidebar (#000000)</span>
          </div>
          <div className="space-y-2">
            <div className="w-full h-8 bg-sidebar-text rounded"></div>
            <span className="text-gray-600">Sidebar Text (#0A54CF)</span>
          </div>
          <div className="space-y-2">
            <div className="w-full h-8 bg-graydark rounded"></div>
            <span className="text-gray-600">Gray Dark</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ButtonShowcase;