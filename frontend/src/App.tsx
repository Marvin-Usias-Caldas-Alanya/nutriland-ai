import { AuthProvider } from "./features/auth/auth-context.tsx";
import { AppQueryProvider } from "./config/query-client.tsx";
import { AppRouter } from "./routes/AppRouter.tsx";

export default function App() {
  return (
    <AppQueryProvider>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </AppQueryProvider>
  );
}
