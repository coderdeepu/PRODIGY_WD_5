import { useState } from "react";
import { X, Plus, BarChart3, Settings, Home, DollarSign, Calendar, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { Hotel } from "@shared/schema";
import { authenticatedRequest } from "@/lib/auth";

interface HostDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HostDashboard({ isOpen, onClose }: HostDashboardProps) {
  const { data: hostHotels, isLoading } = useQuery<Hotel[]>({
    queryKey: ["/api/host/hotels"],
    queryFn: async () => {
      const response = await authenticatedRequest("GET", "/api/host/hotels");
      if (!response.ok) throw new Error("Failed to fetch host hotels");
      return response.json();
    },
    enabled: isOpen,
  });

  const totalListings = hostHotels?.length || 0;
  const totalRevenue = hostHotels?.reduce((sum, hotel) => sum + parseFloat(hotel.pricePerNight) * 30, 0) || 0;
  const averageRating = hostHotels && hostHotels.length > 0 ? hostHotels.reduce((sum, hotel) => sum + parseFloat(hotel.rating || "0"), 0) / hostHotels.length : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-auto" data-testid="modal-host-dashboard">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle className="text-2xl font-bold text-foreground" data-testid="text-host-dashboard-title">
              Host Dashboard
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              data-testid="button-close-host-dashboard"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-8">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-primary/10 rounded-lg p-4" data-testid="stat-total-listings">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Listings</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-listings">
                    {totalListings}
                  </p>
                </div>
                <Home className="text-primary text-2xl" />
              </div>
            </div>
            
            <div className="bg-accent/10 rounded-lg p-4" data-testid="stat-monthly-revenue">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Est. Monthly Revenue</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-monthly-revenue">
                    ${Math.round(totalRevenue).toLocaleString()}
                  </p>
                </div>
                <DollarSign className="text-accent text-2xl" />
              </div>
            </div>
            
            <div className="bg-green-100 rounded-lg p-4" data-testid="stat-bookings">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Hotels</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-active-hotels">
                    {hostHotels?.filter(h => h.isActive).length || 0}
                  </p>
                </div>
                <Calendar className="text-green-600 text-2xl" />
              </div>
            </div>
            
            <div className="bg-blue-100 rounded-lg p-4" data-testid="stat-average-rating">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Average Rating</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-average-rating">
                    {averageRating.toFixed(1)}
                  </p>
                </div>
                <Star className="text-yellow-500 text-2xl" />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4">
            <Button
              className="bg-primary text-primary-foreground hover:bg-primary/90 flex items-center space-x-2"
              data-testid="button-add-listing"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Listing</span>
            </Button>
            <Button
              variant="secondary"
              className="flex items-center space-x-2"
              data-testid="button-view-analytics"
            >
              <BarChart3 className="w-4 h-4" />
              <span>View Analytics</span>
            </Button>
            <Button
              variant="outline"
              className="flex items-center space-x-2"
              data-testid="button-settings"
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </Button>
          </div>

          {/* Listings Table */}
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-border">
              <h3 className="text-lg font-semibold text-foreground" data-testid="text-listings-title">
                Your Listings
              </h3>
            </div>
            
            {isLoading ? (
              <div className="p-6">
                <div className="animate-pulse space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-muted rounded" />
                  ))}
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium text-foreground">Property</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-foreground">Location</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-foreground">Price/Night</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-foreground">Status</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {hostHotels?.map((hotel) => (
                      <tr key={hotel.id} data-testid={`listing-row-${hotel.id}`}>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <img
                              src={hotel.imageUrl}
                              alt={hotel.name}
                              className="w-16 h-12 object-cover rounded"
                              data-testid={`listing-img-${hotel.id}`}
                            />
                            <div>
                              <p className="font-medium text-foreground" data-testid={`listing-name-${hotel.id}`}>
                                {hotel.name}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {hotel.bedrooms} bed • {hotel.bathrooms} bath
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-foreground" data-testid={`listing-location-${hotel.id}`}>
                          {hotel.location}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-foreground" data-testid={`listing-price-${hotel.id}`}>
                          ${hotel.pricePerNight}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              hotel.isActive
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                            data-testid={`listing-status-${hotel.id}`}
                          >
                            {hotel.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex space-x-2">
                            <button
                              className="text-primary hover:text-primary/80 text-sm"
                              data-testid={`button-edit-${hotel.id}`}
                            >
                              Edit
                            </button>
                            <button
                              className="text-muted-foreground hover:text-foreground text-sm"
                              data-testid={`button-view-${hotel.id}`}
                            >
                              View
                            </button>
                            <button
                              className="text-destructive hover:text-destructive/80 text-sm"
                              data-testid={`button-delete-${hotel.id}`}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {hostHotels?.length === 0 && (
                  <div className="p-8 text-center">
                    <p className="text-muted-foreground" data-testid="text-no-listings">
                      You haven't created any listings yet. Get started by adding your first property!
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
