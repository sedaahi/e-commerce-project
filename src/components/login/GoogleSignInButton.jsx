import { useEffect, useRef, useState } from "react";

const GSI_SRC = "https://accounts.google.com/gsi/client";

// Google Identity Services script'ini yalnızca bir kez yükler.
let gsiPromise;
const loadGsi = () => {
  if (window.google?.accounts?.id) return Promise.resolve();

  if (!gsiPromise) {
    gsiPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = GSI_SRC;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => {
        gsiPromise = undefined;
        reject(new Error("Google script could not be loaded."));
      };
      document.head.appendChild(script);
    });
  }

  return gsiPromise;
};

// Google'ın resmi "Sign in with Google" butonunu çizer.
// Başarılı olursa onCredential(idToken) çağrılır.
export default function GoogleSignInButton({ clientId, onCredential, disabled }) {
  const containerRef = useRef(null);
  const callbackRef = useRef(onCredential);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    callbackRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    let cancelled = false;

    loadGsi()
      .then(() => {
        if (cancelled || !containerRef.current) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => callbackRef.current?.(response.credential),
        });

        window.google.accounts.id.renderButton(containerRef.current, {
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          width: 340,
        });
      })
      .catch(() => !cancelled && setFailed(true));

    return () => {
      cancelled = true;
    };
  }, [clientId]);

  if (failed) {
    return (
      <p className="rounded-[5px] bg-red-50 px-4 py-3 text-[13px] text-red-600">
        Google sign-in could not be loaded. Please use e-mail login or try
        again later.
      </p>
    );
  }

  return (
    <div
      className={`flex justify-center ${
        disabled ? "pointer-events-none opacity-60" : ""
      }`}
    >
      <div ref={containerRef} />
    </div>
  );
}
