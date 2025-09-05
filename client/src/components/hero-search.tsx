import { useState } from "react";
import { MapPin, Calendar, Users, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface HeroSearchProps {
  onSearch: () => void;
}

export default function HeroSearch({ onSearch }: HeroSearchProps) {
  const [searchData, setSearchData] = useState({
    location: "",
    checkIn: "",
    checkOut: "",
    guests: "1",
  });

  const handleInputChange = (field: string, value: string) => {
    setSearchData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <section className="bg-gradient-to-br from-primary/10 to-accent/10 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-4" data-testid="text-hero-title">
            Find your perfect stay
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-hero-subtitle">
            Discover amazing hotels around the world with StayBooker
          </p>
        </div>
        
        {/* Search Form */}
        <div className="bg-card rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location" className="text-sm font-medium text-foreground">
                  Where
                </Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="location"
                    type="text"
                    placeholder="Search destinations"
                    className="pl-10"
                    value={searchData.location}
                    onChange={(e) => handleInputChange("location", e.target.value)}
                    data-testid="input-location"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="checkIn" className="text-sm font-medium text-foreground">
                  Check-in
                </Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="checkIn"
                    type="date"
                    className="pl-10"
                    value={searchData.checkIn}
                    onChange={(e) => handleInputChange("checkIn", e.target.value)}
                    data-testid="input-check-in"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="checkOut" className="text-sm font-medium text-foreground">
                  Check-out
                </Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="checkOut"
                    type="date"
                    className="pl-10"
                    value={searchData.checkOut}
                    onChange={(e) => handleInputChange("checkOut", e.target.value)}
                    data-testid="input-check-out"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="guests" className="text-sm font-medium text-foreground">
                  Guests
                </Label>
                <div className="relative">
                  <Users className="absolute left-3 top-3 h-4 w-4 text-muted-foreground z-10" />
                  <Select
                    value={searchData.guests}
                    onValueChange={(value) => handleInputChange("guests", value)}
                  >
                    <SelectTrigger className="pl-10" data-testid="select-guests">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 guest</SelectItem>
                      <SelectItem value="2">2 guests</SelectItem>
                      <SelectItem value="3">3 guests</SelectItem>
                      <SelectItem value="4">4+ guests</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            
            <div className="mt-6 flex justify-center">
              <Button
                type="submit"
                className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors flex items-center space-x-2"
                data-testid="button-search"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </Button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
