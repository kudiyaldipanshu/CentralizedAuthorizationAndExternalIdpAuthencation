import { useAuth } from "react-oidc-context";
import { useEffect } from "react";

const Home = () => {
  const auth = useAuth();

  useEffect(() => {
    // If already logged in → go to dashboard
    if (auth.isAuthenticated) {
      window.location.href = "/dashboard";
    }
  }, [auth.isAuthenticated]);

  if (auth.isLoading) return <div>Loading...</div>;

  return (
    <div>
      <h1>Home Page</h1>

      <button onClick={() => auth.signinRedirect()}>
        Login
      </button>
    </div>
  );
};

export default Home;