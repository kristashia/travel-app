import { useState } from "react";
import { Plus, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TripCard } from "@/components/trips/TripCard";
import { Link } from "react-router-dom";

export const Dashboard = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const trips = [
    {
      id: "1",
      name: "Beach Paradise Getaway",
      destination: "St. Lucia",
      startDate: "2026-06-15",
      endDate: "2026-06-30",
      budget: 5500,
      spent: 2100,
      travelers: 3,
      status: "upcoming" as const,
    },
    {
      id: "2",
      name: "European Adventure",
      destination: "Athens, Greece",
      startDate: "2027-09-10",
      endDate: "2027-09-20",
      budget: 10200,
      spent: 3800,
      travelers: 1,
      status: "upcoming" as const,
    },
    {
      id: "3",
      name: "Christmas in New York",
      destination: "Colorado",
      startDate: "2025-12-22",
      endDate: "2025-12-27",
      budget: 3000,
      spent: 3000,
      travelers: 2,
      status: "upcoming" as const,
    },
    {
      id: "4",
      name: "Ski Retreat",
      destination: "Colorado",
      startDate: "2024-07-15",
      endDate: "2024-07-22",
      budget: 2800,
      spent: 2800,
      travelers: 4,
      status: "completed" as const,
    },
  ];

  const upcomingTrips = trips.filter(trip => trip.status === "upcoming");
  const completedTrips = trips.filter(trip => trip.status === "completed");

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative hero-gradient text-white py-16 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/50 via-primary/30 to-teal/50"></div>
        <div className="container mx-auto text-center relative z-10">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Hey there! Ready for your next adventure? 
              <span className="emoji-bounce ml-2">✈️</span>
            </h1>
            <p className="text-xl text-white/90 mb-8">
              Your trips, organized beautifully in one place 🗺️
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/add-trip">
                <Button className="bg-white text-primary hover:bg-white/90 px-8 py-3 text-lg rounded-full font-medium hover:scale-105 transition-all duration-300">
                  <Plus size={20} className="mr-2" />
                  Plan A New Trip
                </Button>
              </Link>
              <Button variant="outline" className="border-white/30 text-black hover:bg-white/10 px-8 py-3 text-lg rounded-full">
                <span className="mr-2">📤</span>
                Share Trip
              </Button>
            </div>
          </div>
        </div>
        <div className="floating-animation absolute top-10 right-10 text-4xl opacity-30">🏝️</div>
        <div className="floating-animation absolute bottom-20 left-20 text-3xl opacity-20" style={{animationDelay: '2s'}}>🛫</div>
        <div className="floating-animation absolute top-32 left-1/3 text-2xl opacity-25" style={{animationDelay: '4s'}}>🗺️</div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search your trips..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 rounded-full"
            />
          </div>
          <Button variant="outline" className="rounded-full px-6">
            <Filter size={16} className="mr-2" />
            Filter
          </Button>
        </div>

        {/* Quick Stats - moved up */}
        <section className="mb-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 text-center">
              <div className="text-3xl mb-2">🌍</div>
              <div className="text-2xl font-bold text-primary">{trips.length}</div>
              <div className="text-muted-foreground">Total Trips</div>
            </div>
            <div className="glass-card p-6 text-center">
              <div className="text-3xl mb-2">💰</div>
              <div className="text-2xl font-bold text-teal">
                ${trips.reduce((acc, trip) => acc + trip.spent, 0).toLocaleString()}
              </div>
              <div className="text-muted-foreground">Total Spent</div>
            </div>
            <div className="glass-card p-6 text-center">
              <div className="text-3xl mb-2">📍</div>
              <div className="text-2xl font-bold text-accent">
                {new Set(trips.map(trip => trip.destination.split(',')[0])).size}
              </div>
              <div className="text-muted-foreground">Countries Visited</div>
            </div>
          </div>
        </section>

        {/* Upcoming Trips */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center">
              Upcoming Adventures
            </h2>
            {upcomingTrips.length > 3 && (
              <Button variant="ghost" className="text-primary">
                View All
              </Button>
            )}
          </div>

          {upcomingTrips.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {upcomingTrips.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 glass-card">
              <div className="text-6xl mb-4">🗺️</div>
              <h3 className="text-xl font-semibold mb-2">No trips planned yet</h3>
              <p className="text-muted-foreground mb-6">
                Time to plan your next adventure! ✨
              </p>
              <Link to="/add-trip">
                <Button className="btn-travel">
                  <Plus size={16} className="mr-2" />
                  Plan Your First Trip
                </Button>
              </Link>
            </div>
          )}
        </section>

        {/* Past Trips */}
        {completedTrips.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <span className="mr-2">📸</span>
              Travel Memories
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {completedTrips.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};