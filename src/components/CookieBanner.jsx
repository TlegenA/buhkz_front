import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("cookieConsent")) {
      setVisible(true);
    }
  }, []);

  const accept = () => {
    localStorage.setItem("cookieConsent", "accepted");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-2xl shadow-slate-950/15 backdrop-blur-xl md:left-auto md:right-6 md:max-w-md">
      <p className="text-sm text-muted-foreground leading-relaxed">
        Мы используем cookies для аналитики и корректной работы сайта. Подробнее в{" "}
        <Link to="/privacy" className="underline hover:text-foreground">
          Политике конфиденциальности
        </Link>
        .
      </p>
      <Button size="sm" className="mt-4" onClick={accept}>
        Принять
      </Button>
    </div>
  );
}
