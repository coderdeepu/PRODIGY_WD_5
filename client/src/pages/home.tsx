import { useState } from "react";
import Header from "@/components/header";
import HeroSearch from "@/components/hero-search";
import HotelCard from "@/components/hotel-card";
import SearchModal from "@/components/search-modal";
import BookingModal from "@/components/booking-modal";
import AuthModal from "@/components/auth-modal";
import HostDashboard from "@/components/host-dashboard";
import Footer from "@/components/footer";
import { useQuery } from "@tanstack/react-query";
import { Hotel } from "@shared/schema";

export default function Home() {
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isHostDashboardOpen, setIsHostDashboardOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);

  const { data: hotels, isLoading } = useQuery<Hotel[]>({
    queryKey: ["/api/hotels"],
  });

  const handleSearch = () => {
    setIsSearchModalOpen(true);
  };

  const handleViewHotel = (hotel: Hotel) => {
    setSelectedHotel(hotel);
    setIsSearchModalOpen(true);
  };

  const handleBookNow = (hotel: Hotel) => {
    setSelectedHotel(hotel);
    setIsBookingModalOpen(true);
    setIsSearchModalOpen(false);
  };

  const handleShowAuth = (mode: "login" | "register") => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header 
        onShowAuth={handleShowAuth}
        onShowHostDashboard={() => setIsHostDashboardOpen(true)}
      />
      
      <HeroSearch onSearch={handleSearch} />
      
      {/* Featured Hotels Section */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-featured-title">
              Featured Hotels
            </h2>
            <p className="text-muted-foreground" data-testid="text-featured-subtitle">
              Handpicked accommodations for unforgettable stays
            </p>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-card rounded-lg shadow-md h-80 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {hotels?.map((hotel) => (
                <HotelCard
                  key={hotel.id}
                  hotel={hotel}
                  onView={() => handleViewHotel(hotel)}
                  onBook={() => handleBookNow(hotel)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />

      {/* Modals */}
      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onBookNow={handleBookNow}
      />

      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        hotel={selectedHotel}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        mode={authMode}
        onSwitchMode={(mode) => setAuthMode(mode)}
      />

      <HostDashboard
        isOpen={isHostDashboardOpen}
        onClose={() => setIsHostDashboardOpen(false)}
      />
    </div>
  );
}
