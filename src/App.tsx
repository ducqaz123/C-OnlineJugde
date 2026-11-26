import { useState } from 'react';
import { Toaster } from './components/ui/sonner';
import { LoginPage } from './components/LoginPage';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ProblemsPage } from './components/ProblemsPage';
import { ProblemDetailPage } from './components/ProblemDetailPage';
import { AdminProblemDetailPage } from './components/AdminProblemDetailPage';
import { OrganizationsPage } from './components/OrganizationsPage';
import { LearningPathPage } from './components/LearningPathPage';
import { LearningPathDetailPage } from './components/LearningPathDetailPage';
import { CheatDetectionPage } from './components/CheatDetectionPage';
import { CheatDetectionTeacherPage } from './components/CheatDetectionTeacherPage';
import { CreateProblemPage } from './components/CreateProblemPage';
import { ProfilePage } from './components/ProfilePage';
import { SettingsPage } from './components/SettingsPage';
import { UsersManagementPage } from './components/UsersManagementPage';
import { NotificationsPage } from './components/NotificationsPage';
import { SubmissionsPage } from './components/SubmissionsPage';
import { ContestsPage } from './components/ContestsPage';
import { CreateContestPage } from './components/CreateContestPage';
import { ContestDetailPage } from './components/ContestDetailPage';
import { ContestProblemPage } from './components/ContestProblemPage';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { OrganizationsProvider } from './contexts/OrganizationsContext';
import { SubmissionProvider } from './contexts/SubmissionContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { ProblemsProvider, useProblems } from './contexts/ProblemsContext';
import { ContestsProvider } from './contexts/ContestsContext';
import { LearningProgressProvider } from './contexts/LearningProgressContext';
import { ActivityProvider } from './contexts/ActivityContext';
import { Problem, Contest } from './types';
import { LearningPathData } from './lib/learningPathsData';

function AppContent() {
  const { user } = useAuth();
  const { problems } = useProblems();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);
  const [editProblem, setEditProblem] = useState<Problem | null>(null);
  const [selectedContest, setSelectedContest] = useState<Contest | null>(null);
  const [editContest, setEditContest] = useState<Contest | null>(null);
  const [contestProblem, setContestProblem] = useState<{ problem: Problem; contest: Contest } | null>(null);
  const [createProblemForOrg, setCreateProblemForOrg] = useState<string | null>(null);
  const [selectedOrganization, setSelectedOrganization] = useState<any>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [selectedLearningPath, setSelectedLearningPath] = useState<LearningPathData | null>(null);
  const [returnToLearningPath, setReturnToLearningPath] = useState(false);

  if (!user) {
    return <LoginPage />;
  }

  const renderPage = () => {
    // Contest problem view (for doing problems in a contest)
    if (contestProblem) {
      return (
        <ContestProblemPage
          problem={contestProblem.problem}
          contest={contestProblem.contest}
          onBack={() => setContestProblem(null)}
        />
      );
    }

    // Problem detail view - CHECK THIS BEFORE selectedLearningPath
    if (selectedProblem) {
      // Admin sees AdminProblemDetailPage with submissions tab
      if (user.role === 'admin') {
        return (
          <AdminProblemDetailPage
            problem={selectedProblem}
            onBack={() => setSelectedProblem(null)}
            onEdit={(problem) => {
              setEditProblem(problem);
              setSelectedProblem(null);
              setCurrentPage('create-problem');
            }}
          />
        );
      }
      
      // Students and teachers see regular ProblemDetailPage with code editor
      return (
        <ProblemDetailPage
          problem={selectedProblem}
          onBack={() => {
            setSelectedProblem(null);
            // If we came from learning path detail, go back to it
            // selectedLearningPath is still set, so it will show when selectedProblem becomes null
          }}
        />
      );
    }

    // Learning path detail view - CHECK THIS AFTER selectedProblem
    if (selectedLearningPath) {
      return (
        <LearningPathDetailPage
          path={selectedLearningPath}
          onBack={() => {
            setSelectedLearningPath(null);
            setReturnToLearningPath(true);
          }}
          onSelectProblem={(problem) => {
            setSelectedProblem(problem);
          }}
        />
      );
    }

    // Contest detail view
    if (selectedContest) {
      return (
        <ContestDetailPage
          contest={selectedContest}
          onBack={() => setSelectedContest(null)}
          onSelectProblem={(problem) => {
            setContestProblem({ problem, contest: selectedContest });
          }}
        />
      );
    }

    // Create/Edit contest view
    if (currentPage === 'create-contest') {
      return (
        <CreateContestPage
          onBack={() => {
            setCurrentPage('contests');
            setEditContest(null);
          }}
          editContest={editContest}
        />
      );
    }

    // Create/Edit problem view
    if (currentPage === 'create-problem') {
      return (
        <CreateProblemPage
          onBack={() => {
            // Check if editing a problem that belongs to an organization
            if (editProblem?.organizationId && selectedOrganization) {
              // Stay on organizations page, the detail will show because selectedOrganization is set
              setCurrentPage('organizations');
            } else if (editProblem?.organizationId) {
              // If editing org problem but selectedOrganization is not set, still go to organizations
              setCurrentPage('organizations');
            } else if (createProblemForOrg && selectedOrganization) {
              // If creating problem for organization, show that organization's detail page
              setCurrentPage('organizations');
            } else if (createProblemForOrg) {
              setCurrentPage('organizations');
            } else {
              setCurrentPage('problems');
            }
            setEditProblem(null);
            setCreateProblemForOrg(null);
          }}
          editProblem={editProblem}
          preselectedOrganizationId={createProblemForOrg || undefined}
        />
      );
    }

    // Regular pages
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      
      case 'problems':
        return (
          <ProblemsPage
            onSelectProblem={setSelectedProblem}
            onCreateProblem={() => {
              setEditProblem(null);
              setCreateProblemForOrg(null);
              setCurrentPage('create-problem');
            }}
            onEditProblem={(problem) => {
              setEditProblem(problem);
              setCurrentPage('create-problem');
            }}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
          />
        );
      
      case 'organizations':
        return (
          <OrganizationsPage 
            onCreateProblem={(organizationId, organization) => {
              setCreateProblemForOrg(organizationId);
              setSelectedOrganization(organization);
              setEditProblem(null);
              setCurrentPage('create-problem');
            }}
            onEditProblem={(problem) => {
              setEditProblem(problem);
              setCurrentPage('create-problem');
            }}
            onSelectProblem={setSelectedProblem}
            selectedOrganization={selectedOrganization}
            onOrganizationChange={setSelectedOrganization}
            onSelectContest={setSelectedContest}
          />
        );
      
      case 'learning-path':
        return <LearningPathPage 
          onNavigateToProblems={(category) => {
            setCategoryFilter(category);
            setCurrentPage('problems');
          }}
          onNavigateToPathDetail={setSelectedLearningPath}
          returnToGenerated={returnToLearningPath}
        />; 
      
      case 'cheat-detection':
        return user.role === 'teacher' ? <CheatDetectionTeacherPage /> : <CheatDetectionPage />;
      
      case 'profile':
        return <ProfilePage />;
      
      case 'settings':
        return <SettingsPage />;
      
      case 'submissions':
        return <SubmissionsPage />;
      
      case 'contests':
        return (
          <ContestsPage
            onCreateContest={() => {
              setEditContest(null);
              setCurrentPage('create-contest');
            }}
            onEditContest={(contest) => {
              setEditContest(contest);
              setCurrentPage('create-contest');
            }}
            onViewContest={(contest) => {
              setSelectedContest(contest);
            }}
            onJoinContest={(contest) => {
              // Show contest detail page so user can choose which problem to solve
              setSelectedContest(contest);
            }}
          />
        );
      
      case 'users':
        return <UsersManagementPage />;
      
      case 'notifications':
        return <NotificationsPage />;
      
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={(page) => {
      setCurrentPage(page);
      // Reset returnToLearningPath when navigating away from learning path
      if (page !== 'learning-path') {
        setReturnToLearningPath(false);
      }
    }}>
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ActivityProvider>
        <ProblemsProvider>
          <OrganizationsProvider>
            <ContestsProvider>
              <SubmissionProvider>
                <LearningProgressProvider>
                  <NotificationProvider>
                    <AppContent />
                    <Toaster />
                  </NotificationProvider>
                </LearningProgressProvider>
              </SubmissionProvider>
            </ContestsProvider>
          </OrganizationsProvider>
        </ProblemsProvider>
      </ActivityProvider>
    </AuthProvider>
  );
}