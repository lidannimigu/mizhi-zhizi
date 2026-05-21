import { Routes, Route } from "react-router";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

// AI 对话首页
import AIChatPage from "./pages/chat/AIChatPage";

// 云盘
import CloudProjectsPage from "./pages/cloud/ProjectsPage";
import CloudKnowledgePage from "./pages/cloud/KnowledgePage";

// Dashboard
import DashboardPage from "./pages/dashboard/DashboardPage";

// Policy
import PolicyPage from "./pages/policy/PolicyPage";
import PolicyDetailPage from "./pages/policy/PolicyDetailPage";
import PolicyMatchPage from "./pages/policy/PolicyMatchPage";

// Engineering
import EngineeringPage from "./pages/engineering/EngineeringPage";
import NewProjectPage from "./pages/engineering/NewProjectPage";
import ProjectEditorPage from "./pages/engineering/ProjectEditorPage";
import FinancePage from "./pages/engineering/FinancePage";

// Planning
import PlanningPage from "./pages/planning/PlanningPage";
import PlanningResearchPage from "./pages/planning/PlanningResearchPage";
import PPTSimulationPage from "./pages/planning/tools/PPTSimulationPage";
import DrawingPage from "./pages/planning/tools/DrawingPage";
import MapMarkingPage from "./pages/planning/tools/MapMarkingPage";

// Bidding
import ProposalPage from "./pages/bidding/ProposalPage";
import ContractPage from "./pages/bidding/ContractPage";

// Expert
import ExpertPage from "./pages/expert/ExpertPage";

// Knowledge
import KnowledgePage from "./pages/knowledge/KnowledgePage";

// Projects (项目台账)
import ProjectsPage from "./pages/projects/ProjectsPage";

// Membership
import MembershipPage from "./pages/membership/MembershipPage";

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      {/* AI 对话首页 */}
      <Route path="/chat" element={<DashboardLayout><AIChatPage /></DashboardLayout>} />

      {/* 我的云盘 */}
      <Route path="/cloud" element={<DashboardLayout><CloudProjectsPage /></DashboardLayout>} />
      <Route path="/cloud/projects" element={<DashboardLayout><CloudProjectsPage /></DashboardLayout>} />
      <Route path="/cloud/knowledge" element={<DashboardLayout><CloudKnowledgePage /></DashboardLayout>} />

      {/* 项目台账 */}
      <Route path="/projects" element={<DashboardLayout><ProjectsPage /></DashboardLayout>} />

      {/* Dashboard (控制台 - 挪到最下方) */}
      <Route path="/dashboard" element={<DashboardLayout><DashboardPage /></DashboardLayout>} />

      {/* Policy */}
      <Route path="/policy" element={<DashboardLayout><PolicyPage /></DashboardLayout>} />
      <Route path="/policy/:id" element={<DashboardLayout><PolicyDetailPage /></DashboardLayout>} />
      <Route path="/policy/match" element={<DashboardLayout><PolicyMatchPage /></DashboardLayout>} />

      {/* Engineering */}
      <Route path="/engineering" element={<DashboardLayout><EngineeringPage /></DashboardLayout>} />
      <Route path="/engineering/new" element={<DashboardLayout><NewProjectPage /></DashboardLayout>} />
      <Route path="/engineering/:id" element={<DashboardLayout><ProjectEditorPage /></DashboardLayout>} />
      <Route path="/engineering/:id/finance" element={<DashboardLayout><FinancePage /></DashboardLayout>} />

      {/* Planning */}
      <Route path="/planning" element={<DashboardLayout><PlanningPage /></DashboardLayout>} />
      <Route path="/planning/research" element={<DashboardLayout><PlanningResearchPage /></DashboardLayout>} />
      <Route path="/planning/tools/ppt" element={<DashboardLayout><PPTSimulationPage /></DashboardLayout>} />
      <Route path="/planning/tools/draw" element={<DashboardLayout><DrawingPage /></DashboardLayout>} />
      <Route path="/planning/tools/mapmark" element={<DashboardLayout><MapMarkingPage /></DashboardLayout>} />

      {/* Bidding */}
      <Route path="/bidding/proposal" element={<DashboardLayout><ProposalPage /></DashboardLayout>} />
      <Route path="/bidding/contract" element={<DashboardLayout><ContractPage /></DashboardLayout>} />

      {/* Expert */}
      <Route path="/expert" element={<DashboardLayout><ExpertPage /></DashboardLayout>} />

      {/* Knowledge - redirect to new cloud route */}
      <Route path="/knowledge" element={<DashboardLayout><CloudKnowledgePage /></DashboardLayout>} />

      {/* Membership */}
      <Route path="/membership" element={<DashboardLayout><MembershipPage /></DashboardLayout>} />

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
