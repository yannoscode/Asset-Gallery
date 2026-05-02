import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Layout } from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import Ledger from "@/pages/ledger";
import Governance from "@/pages/governance";
import Members from "@/pages/members";
import AddTransaction from "@/pages/add-transaction";
import { BlockchainProvider } from "@/hooks/BlockchainContext";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/ledger" component={Ledger} />
        <Route path="/governance" component={Governance} />
        <Route path="/members" component={Members} />
        <Route path="/add-transaction" component={AddTransaction} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BlockchainProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </BlockchainProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
