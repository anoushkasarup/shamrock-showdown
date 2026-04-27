import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { TournamentProvider } from "@/context/TournamentContext";
import SetupPage from "./pages/SetupPage";
import BracketPage from "./pages/BracketPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <TournamentProvider>
          <Routes>
            <Route path="/" element={<BracketPage />} />
            <Route path="/create" element={<SetupPage />} />
            <Route path="/bracket" element={<BracketPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </TournamentProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
