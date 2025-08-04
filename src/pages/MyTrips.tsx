import { useState } from "react";
import { Plus, Search, Filter, Calendar, MapPin, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TripCard } from "@/components/trips/TripCard";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


export const MyTrips = () => {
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
  const allTrips = trips;

  const filteredTrips = (tripList: typeof trips) => 
    tripList.filter(trip => 
      trip.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.destination.toLowerCase().includes(searchQuery.toLowerCase())
    );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/10 via-background to-teal/10 py-12 px-4">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold flex items-center">
                My Trips
              </h1>
              <p className="text-muted-foreground mt-2">
                Manage and explore all your travel adventures
              </p>
            </div>
            <Link to="/add-trip">
              <Button className="bg-primary hover:bg-primary/90">
                <Plus size={16} className="mr-2" />
                Add A New Trip
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Search and Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-2">
            <div className="relative">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search trips..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="flex gap-4">
              <div className="flex items-center gap-2 bg-card p-3 rounded-lg border flex-1">
                <Calendar size={16} className="text-primary" />
                <div>
                  <div className="text-sm font-medium">{upcomingTrips.length}</div>
                  <div className="text-xs text-muted-foreground">Upcoming</div>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-card p-3 rounded-lg border flex-1">
                <MapPin size={16} className="text-teal" />
                <div>
                  <div className="text-sm font-medium">{completedTrips.length}</div>
                  <div className="text-xs text-muted-foreground">Completed</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trips Tabs */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="all">All Trips ({allTrips.length})</TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming ({upcomingTrips.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({completedTrips.length})</TabsTrigger>
          </TabsList>
          
          <TabsContent value="all">
            {filteredTrips(allTrips).length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredTrips(allTrips).map((trip) => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 glass-card">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold mb-2">No trips found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search query
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="upcoming">
            {filteredTrips(upcomingTrips).length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredTrips(upcomingTrips).map((trip) => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 glass-card">
                <div className="text-6xl mb-4">🗺️</div>
                <h3 className="text-xl font-semibold mb-2">No upcoming trips</h3>
                <p className="text-muted-foreground mb-6">
                  Time to plan your next adventure!
                </p>
                <Link to="/add-trip">
                  <Button>
                    <Plus size={16} className="mr-2" />
                    Plan New Trip
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed">
            {filteredTrips(completedTrips).length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredTrips(completedTrips).map((trip) => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 glass-card">
                <div className="text-6xl mb-4">📸</div>
                <h3 className="text-xl font-semibold mb-2">No completed trips</h3>
                <p className="text-muted-foreground">
                  Your travel memories will appear here
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};