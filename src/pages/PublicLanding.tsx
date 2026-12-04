import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicHeroGallery } from "@/components/public/PublicHeroGallery";
import { ContactModal } from "@/components/public/ContactModal";
import type { PublicService } from "@/lib/contactValidation";

export const PUBLIC_SERVICES = ["weddings", "events", "teaching"] as const;
type Service = PublicService;

const SERVICE_COPY: Record<Service, { label: string; note: string }> = {
  weddings: { label: "Weddings", note: "Ceremony piano & sound" },
  events: { label: "Events", note: "Private & corporate gatherings" },
  teaching: { label: "Teaching", note: "Personal piano mentorship" },
};

export default function PublicLanding() {
  const [modalOpen, setModalOpen] = useState(false);
  const [service, setService] = useState<Service | null>(null);

  useEffect(() => {
    document.title = "Gawryletz Music Services | Pianist in Cochrane & Calgary";
    document.querySelector('meta[name="description"]')?.setAttribute("content", "Live piano for weddings and events, plus personal piano teaching in Cochrane, Calgary, Canmore and Banff. Start a conversation with Gawryletz Music Services.");
  }, []);

  const openContact = (next: Service | null) => {
    setService(next);
    setModalOpen(true);
  };

  return (
    <div className="public-site">
      <PublicHeader onContact={() => openContact(null)} />
      <main id="main-content">
        <section className="public-hero" aria-labelledby="public-title">
          <PublicHeroGallery />
          <div className="public-hero__veil" aria-hidden="true" />
          <div className="public-hero__content">
            <p className="public-kicker">Pianist · Cochrane, Alberta</p>
            <h1 id="public-title">Music for the moments<br />that stay with you.</h1>
            <p className="public-hero__lede">Weddings, events, and one-to-one piano teaching across Cochrane, Calgary, Canmore, and Banff.</p>
            <button type="button" className="public-hero-cta" onClick={() => openContact(null)}>
              Start a conversation <ArrowRight aria-hidden="true" />
            </button>
          </div>
          <Link to="/gallery" className="public-hero__gallery">View the gallery <ArrowRight aria-hidden="true" /></Link>
        </section>

        <section id="inquiry" className="public-inquiry" aria-labelledby="inquiry-title">
          <div className="public-inquiry__intro">
            <p className="public-kicker">Start here</p>
            <h2 id="inquiry-title">What are you planning?</h2>
            <p>Choose the path that fits. Parker reads and responds to every message personally.</p>
          </div>

          <div className="public-service-grid" role="group" aria-label="Choose an inquiry type">
            {PUBLIC_SERVICES.map((item, index) => (
              <Button
                key={item}
                type="button"
                variant="ghost-light"
                className="public-service"
                onClick={() => openContact(item)}
              >
                <span className="public-service__number">0{index + 1}</span>
                <span className="public-service__copy"><strong>{SERVICE_COPY[item].label}</strong><small>{SERVICE_COPY[item].note}</small></span>
                <ArrowRight aria-hidden="true" />
              </Button>
            ))}
          </div>

          <div className="public-inquiry__cta">
            <button type="button" className="public-cta-btn" onClick={() => openContact(null)}>
              Start a conversation <ArrowRight aria-hidden="true" />
            </button>
          </div>
        </section>

        <footer className="public-footer">
          <p>Gawryletz Music Services</p>
          <a href="mailto:parker@veepo.ca">parker@veepo.ca</a>
          <p>Cochrane · Calgary · The Bow Valley</p>
        </footer>
      </main>

      <ContactModal open={modalOpen} service={service} onOpenChange={setModalOpen} />
    </div>
  );
}