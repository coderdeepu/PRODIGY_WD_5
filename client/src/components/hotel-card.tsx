import { Heart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Hotel } from "@shared/schema";

interface HotelCardProps {
  hotel: Hotel;
  onView: () => void;
  onBook: () => void;
}

export default function HotelCard({ hotel, onView, onBook }: HotelCardProps) {
  return (
    <div className="bg-card rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden group" data-testid={`card-hotel-${hotel.id}`}>
      <div className="relative overflow-hidden">
        <img
          src={hotel.imageUrl}
          alt={hotel.name}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          data-testid={`img-hotel-${hotel.id}`}
        />
        <button
          className="absolute top-3 right-3 p-2 bg-card/80 rounded-full hover:bg-card transition-colors"
          data-testid={`button-favorite-${hotel.id}`}
        >
          <Heart className="w-4 h-4 text-muted-foreground hover:text-destructive" />
        </button>
      </div>
      
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground" data-testid={`text-location-${hotel.id}`}>
            {hotel.location}
          </span>
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-sm font-medium" data-testid={`text-rating-${hotel.id}`}>
              {hotel.rating}
            </span>
          </div>
        </div>
        
        <h3 className="font-semibold text-foreground mb-2" data-testid={`text-name-${hotel.id}`}>
          {hotel.name}
        </h3>
        
        <p className="text-sm text-muted-foreground mb-3" data-testid={`text-description-${hotel.id}`}>
          {hotel.description}
        </p>
        
        <div className="flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-foreground" data-testid={`text-price-${hotel.id}`}>
              ${hotel.pricePerNight}
            </span>
            <span className="text-sm text-muted-foreground">/ night</span>
          </div>
          <Button
            onClick={onView}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
            data-testid={`button-view-${hotel.id}`}
          >
            View
          </Button>
        </div>
      </div>
    </div>
  );
}
