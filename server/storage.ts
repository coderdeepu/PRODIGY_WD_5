import { type User, type InsertUser, type Hotel, type InsertHotel, type Booking, type InsertBooking, type SearchHotels } from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Hotel methods
  getHotel(id: string): Promise<Hotel | undefined>;
  getHotels(): Promise<Hotel[]>;
  searchHotels(criteria: SearchHotels): Promise<Hotel[]>;
  createHotel(hostId: string, hotel: InsertHotel): Promise<Hotel>;
  updateHotel(id: string, hostId: string, hotel: Partial<InsertHotel>): Promise<Hotel | undefined>;
  deleteHotel(id: string, hostId: string): Promise<boolean>;
  getHostHotels(hostId: string): Promise<Hotel[]>;
  
  // Booking methods
  getBooking(id: string): Promise<Booking | undefined>;
  getUserBookings(userId: string): Promise<Booking[]>;
  getHotelBookings(hotelId: string): Promise<Booking[]>;
  createBooking(userId: string, booking: InsertBooking): Promise<Booking>;
  updateBookingStatus(id: string, status: string): Promise<Booking | undefined>;
  checkAvailability(hotelId: string, checkIn: Date, checkOut: Date): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private hotels: Map<string, Hotel>;
  private bookings: Map<string, Booking>;

  constructor() {
    this.users = new Map();
    this.hotels = new Map();
    this.bookings = new Map();
    this.seedData();
  }

  private async seedData() {
    // Create sample users
    const hostUser = await this.createUser({
      email: "host@example.com",
      password: await bcrypt.hash("password123", 10),
      firstName: "John",
      lastName: "Host",
      phone: "+1234567890",
      isHost: true,
    });

    const guestUser = await this.createUser({
      email: "guest@example.com",
      password: await bcrypt.hash("password123", 10),
      firstName: "Jane",
      lastName: "Guest",
      phone: "+1234567891",
      isHost: false,
    });

    // No sample hotels - start with clean slate
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      phone: insertUser.phone || null,
      isHost: insertUser.isHost || false,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  // Hotel methods
  async getHotel(id: string): Promise<Hotel | undefined> {
    return this.hotels.get(id);
  }

  async getHotels(): Promise<Hotel[]> {
    return Array.from(this.hotels.values()).filter(hotel => hotel.isActive);
  }

  async searchHotels(criteria: SearchHotels): Promise<Hotel[]> {
    let hotels = Array.from(this.hotels.values()).filter(hotel => hotel.isActive);

    if (criteria.location) {
      hotels = hotels.filter(hotel => 
        hotel.location.toLowerCase().includes(criteria.location!.toLowerCase()) ||
        hotel.address.toLowerCase().includes(criteria.location!.toLowerCase())
      );
    }

    if (criteria.guests) {
      hotels = hotels.filter(hotel => hotel.maxGuests >= criteria.guests!);
    }

    if (criteria.minPrice) {
      hotels = hotels.filter(hotel => parseFloat(hotel.pricePerNight) >= criteria.minPrice!);
    }

    if (criteria.maxPrice) {
      hotels = hotels.filter(hotel => parseFloat(hotel.pricePerNight) <= criteria.maxPrice!);
    }

    if (criteria.amenities && criteria.amenities.length > 0) {
      hotels = hotels.filter(hotel => 
        criteria.amenities!.every(amenity => 
          hotel.amenities?.includes(amenity)
        )
      );
    }

    // Filter by availability if dates are provided
    if (criteria.checkIn && criteria.checkOut) {
      const checkIn = new Date(criteria.checkIn);
      const checkOut = new Date(criteria.checkOut);
      const availableHotels = [];
      
      for (const hotel of hotels) {
        const isAvailable = await this.checkAvailability(hotel.id, checkIn, checkOut);
        if (isAvailable) {
          availableHotels.push(hotel);
        }
      }
      hotels = availableHotels;
    }

    return hotels;
  }

  async createHotel(hostId: string, insertHotel: InsertHotel): Promise<Hotel> {
    const id = randomUUID();
    const hotel: Hotel = {
      ...insertHotel,
      id,
      hostId,
      amenities: insertHotel.amenities || null,
      rating: "0",
      reviewCount: 0,
      isActive: true,
      createdAt: new Date(),
    };
    this.hotels.set(id, hotel);
    return hotel;
  }

  async updateHotel(id: string, hostId: string, hotel: Partial<InsertHotel>): Promise<Hotel | undefined> {
    const existingHotel = this.hotels.get(id);
    if (!existingHotel || existingHotel.hostId !== hostId) {
      return undefined;
    }

    const updatedHotel: Hotel = {
      ...existingHotel,
      ...hotel,
    };
    this.hotels.set(id, updatedHotel);
    return updatedHotel;
  }

  async deleteHotel(id: string, hostId: string): Promise<boolean> {
    const hotel = this.hotels.get(id);
    if (!hotel || hotel.hostId !== hostId) {
      return false;
    }

    // Soft delete by setting isActive to false
    hotel.isActive = false;
    this.hotels.set(id, hotel);
    return true;
  }

  async getHostHotels(hostId: string): Promise<Hotel[]> {
    return Array.from(this.hotels.values()).filter(hotel => hotel.hostId === hostId);
  }

  // Booking methods
  async getBooking(id: string): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async getUserBookings(userId: string): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(booking => booking.userId === userId);
  }

  async getHotelBookings(hotelId: string): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(booking => booking.hotelId === hotelId);
  }

  async createBooking(userId: string, insertBooking: InsertBooking): Promise<Booking> {
    const hotel = await this.getHotel(insertBooking.hotelId);
    if (!hotel) {
      throw new Error("Hotel not found");
    }

    // Calculate total price
    const checkIn = new Date(insertBooking.checkIn);
    const checkOut = new Date(insertBooking.checkOut);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    const totalPrice = (parseFloat(hotel.pricePerNight) * nights).toFixed(2);

    const id = randomUUID();
    const booking: Booking = {
      ...insertBooking,
      id,
      userId,
      totalPrice,
      status: "confirmed",
      createdAt: new Date(),
    };
    this.bookings.set(id, booking);
    return booking;
  }

  async updateBookingStatus(id: string, status: string): Promise<Booking | undefined> {
    const booking = this.bookings.get(id);
    if (!booking) {
      return undefined;
    }

    booking.status = status;
    this.bookings.set(id, booking);
    return booking;
  }

  async checkAvailability(hotelId: string, checkIn: Date, checkOut: Date): Promise<boolean> {
    const bookings = Array.from(this.bookings.values()).filter(
      booking => booking.hotelId === hotelId && booking.status === "confirmed"
    );

    // Check if any existing booking overlaps with the requested dates
    for (const booking of bookings) {
      const existingCheckIn = new Date(booking.checkIn);
      const existingCheckOut = new Date(booking.checkOut);

      if (
        (checkIn >= existingCheckIn && checkIn < existingCheckOut) ||
        (checkOut > existingCheckIn && checkOut <= existingCheckOut) ||
        (checkIn <= existingCheckIn && checkOut >= existingCheckOut)
      ) {
        return false;
      }
    }

    return true;
  }
}

export const storage = new MemStorage();
