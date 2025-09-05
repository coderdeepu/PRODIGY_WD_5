import { useState, useEffect } from "react";
import { X, SlidersHorizontal, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { Hotel } from "@shared/schema";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookNow: (hotel: Hotel) => void;
}

export default function SearchModal({ isOpen, onClose, onBookNow }: SearchModalProps) {
  const [searchCriteria, setSearchCriteria] = useState({
    location: "",
    checkIn: "",
    checkOut: "",
    guests: 1,
    minPrice: undefined as number | undefined,
    maxPrice: undefined as number | undefined,
  });

  const { data: searchResults, isLoading } = useQuery<Hotel[]>({
    queryKey: ["/api/hotels/search", searchCriteria],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchCriteria.location) params.append("location", searchCriteria.location);
      if (searchCriteria.checkIn) params.append("checkIn", searchCriteria.checkIn);
      if (searchCriteria.checkOut) params.append("checkOut", searchCriteria.checkOut);
      if (searchCriteria.guests) params.append("guests", searchCriteria.guests.toString());
      if (searchCriteria.minPrice) params.append("minPrice", searchCriteria.minPrice.toString());
      if (searchCriteria.maxPrice) params.append("maxPrice", searchCriteria.maxPrice.toString());

      const response = await fetch(`/api/hotels/search?${params}`);
      if (!response.ok) throw new Error("Search failed");
      return response.json();
    },
    enabled: isOpen,
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-auto" data-testid="modal-search">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle className="text-2xl font-bold text-foreground" data-testid="text-search-title">
              Search Results
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              data-testid="button-close-search"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        {/* Filters */}
        <div className="border-b border-border pb-4">
          <div className="flex flex-wrap gap-4">
            <Button
              variant="outline"
              size="sm"
              className="flex items-center space-x-2"
              data-testid="button-filters"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
            </Button>
            <Button variant="outline" size="sm" data-testid="button-price-filter">
              Price: $0 - $500+
            </Button>
            <Button variant="outline" size="sm" data-testid="button-amenities-filter">
              Amenities
            </Button>
            <Button variant="outline" size="sm" data-testid="button-property-type-filter">
              Property type
            </Button>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="flex bg-card border border-border rounded-lg overflow-hidden h-32 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {searchResults?.map((hotel) => (
                <div
                  key={hotel.id}
                  className="flex bg-card border border-border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                  data-testid={`search-result-${hotel.id}`}
                >
                  <img
                    src={hotel.imageUrl}
                    alt={hotel.name}
                    className="w-48 h-32 object-cover"
                    data-testid={`search-img-${hotel.id}`}
                  />
                  <div className="flex-1 p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-foreground" data-testid={`search-name-${hotel.id}`}>
                          {hotel.name}
                        </h3>
                        <p className="text-sm text-muted-foreground" data-testid={`search-location-${hotel.id}`}>
                          {hotel.location}
                        </p>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-sm font-medium" data-testid={`search-rating-${hotel.id}`}>
                          {hotel.rating}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3" data-testid={`search-amenities-${hotel.id}`}>
                      {hotel.amenities?.slice(0, 3).join(" • ")}
                    </p>
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-lg font-bold text-foreground" data-testid={`search-price-${hotel.id}`}>
                          ${hotel.pricePerNight}
                        </span>
                        <span className="text-sm text-muted-foreground">/ night</span>
                      </div>
                      <Button
                        onClick={() => onBookNow(hotel)}
                        className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                        data-testid={`search-book-${hotel.id}`}
                      >
                        Book Now
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
