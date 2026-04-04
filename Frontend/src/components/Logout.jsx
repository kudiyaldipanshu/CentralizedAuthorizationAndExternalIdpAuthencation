import { useEffect, useRef } from "react";
import { useAuth } from "react-oidc-context";

const Logout = () => {
  const auth = useAuth();
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const urlParams = new URLSearchParams(window.location.search);
    const stage = urlParams.get("stage");

    const clientId = "le1g7udb6js42bs0p0otfeu1e";
    const cognitoDomain =
      "https://us-east-1mpdzoyjz9.auth.us-east-1.amazoncognito.com";

    const auth0Domain = "https://dev-c3uic8m7dycj6r7e.us.auth0.com";
    const auth0ClientId = "FaDjkI2gdr50ksduSo5S9nkXAUVRnQD5";

    const baseUrl = window.location.origin;

    // Step 1: Logout Cognito
    if (!stage) {
      auth.removeUser();

      const redirectUrl = `${baseUrl}/logout?stage=auth0`;

      const cognitoLogout = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(
        redirectUrl,
      )}`;

      window.location.href = cognitoLogout;
      return;
    }

    // Step 2: Logout Auth0
    if (stage === "auth0") {
      const auth0Logout = `${auth0Domain}/v2/logout?client_id=${auth0ClientId}&returnTo=${encodeURIComponent(
        baseUrl,
      )}`;

      window.location.href = auth0Logout;
    }
  }, [auth]);

  return <h2>Logging out...</h2>;
};

export default Logout;
