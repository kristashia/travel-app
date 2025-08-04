import { useState } from "react";
import { Plus, Search, Calendar, MapPin, Users, DollarSign, Clock, Plane, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TripCard } from "@/components/trips/TripCard";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";

export const UpcomingAdventures = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const upcomingTrips = [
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

  const nextTrip = upcomingTrips[0];
  const totalBudget = upcomingTrips.reduce((acc, trip) => acc + trip.budget, 0);
  const totalSpent = upcomingTrips.reduce((acc, trip) => acc + trip.spent, 0);

  const filteredTrips = upcomingTrips.filter(trip => 
    trip.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    trip.destination.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getDaysUntilText = (days: number) => {
    if (days <= 7) return "This week";
    if (days <= 30) return "This month";
    return "Later";
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return "bg-green-500";
    if (progress >= 50) return "bg-yellow-500";
    return "bg-orange-500";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative hero-gradient text-white py-16 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/60 via-primary/40 to-teal/60"></div>
        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-4">
              <Plane size={16} className="mr-2" />
              <span className="text-sm font-medium">Next Adventure in {nextTrip?.daysUntil} days</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Upcoming Adventures
              <span className="emoji-bounce ml-2">🌟</span>
            </h1>
            <p className="text-xl text-white/90 mb-8">
              Get ready for your amazing journeys ahead! ✈️
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/add-trip">
                <Button className="bg-white text-primary hover:bg-white/90 px-8 py-3 text-lg rounded-full font-medium hover:scale-105 transition-all duration-300">
                  <Plus size={20} className="mr-2" />
                  Plan New Adventure
                </Button>
              </Link>
              <Link to="/trips">
                <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 px-8 py-3 text-lg rounded-full">
                  <span className="mr-2">📋</span>
                  View All Trips
                </Button>
              </Link>
            </div>
          </div>
        </div>
        <div className="floating-animation absolute top-10 right-10 text-4xl opacity-30">🏖️</div>
        <div className="floating-animation absolute bottom-20 left-20 text-3xl opacity-20" style={{animationDelay: '2s'}}>🗺️</div>
        <div className="floating-animation absolute top-32 left-1/4 text-2xl opacity-25" style={{animationDelay: '4s'}}>🧳</div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-primary" />
              <div className="text-2xl font-bold">{upcomingTrips.length}</div>
              <div className="text-sm text-muted-foreground">Trips Planned</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Clock className="h-8 w-8 mx-auto mb-2 text-teal" />
              <div className="text-2xl font-bold">{nextTrip?.daysUntil}</div>
              <div className="text-sm text-muted-foreground">Days to Next Trip</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <DollarSign className="h-8 w-8 mx-auto mb-2 text-accent" />
              <div className="text-2xl font-bold">${totalBudget.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">Total Budget</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Star className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
              <div className="text-2xl font-bold">{Math.round((totalSpent / totalBudget) * 100)}%</div>
              <div className="text-sm text-muted-foreground">Budget Used</div>
            </CardContent>
          </Card>
        </div>

        {/* Next Trip Highlight */}
        {nextTrip && (
          <Card className="mb-8 overflow-hidden">
            <div className="bg-gradient-to-r from-primary/10 to-teal/10 p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="bg-primary/20 text-primary">
                      Next Adventure
                    </Badge>
                    <Badge variant="outline">
                      {getDaysUntilText(nextTrip.daysUntil)}
                    </Badge>
                  </div>
                  <h2 className="text-2xl font-bold mb-1">{nextTrip.name}</h2>
                  <div className="flex items-center text-muted-foreground mb-2">
                    <MapPin size={16} className="mr-1" />
                    {nextTrip.destination}
                    <Separator orientation="vertical" className="mx-2 h-4" />
                    <Users size={16} className="mr-1" />
                    {nextTrip.travelers} {nextTrip.travelers === 1 ? 'traveler' : 'travelers'}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {new Date(nextTrip.startDate).toLocaleDateString()} - {new Date(nextTrip.endDate).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">{nextTrip.daysUntil}</div>
                    <div className="text-sm text-muted-foreground">days to go</div>
                  </div>
                  <Button>View Details</Button>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Preparation Progress</span>
                  <span className="text-sm text-muted-foreground">{nextTrip.preparationProgress}%</span>
                </div>
                <Progress value={nextTrip.preparationProgress} className="h-2" />
              </div>
            </div>
          </Card>
        )}

        {/* Search */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search upcoming trips... 🔍"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 rounded-full"
            />
          </div>
        </div>

        {/* All Upcoming Trips */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center">
              <span className="mr-2">🧳</span>
              All Upcoming Adventures
            </h2>
            <Badge variant="outline" className="text-sm">
              {filteredTrips.length} {filteredTrips.length === 1 ? 'trip' : 'trips'}
            </Badge>
          </div>

          {filteredTrips.length > 0 ? (
            <div className="space-y-6">
              {/* Enhanced Trip Cards with additional info */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredTrips.map((trip) => (
                  <div key={trip.id} className="relative">
                    <TripCard trip={trip} />
                    <div className="absolute top-4 right-4">
                      <Badge 
                        variant="secondary" 
                        className={`${trip.daysUntil <= 14 ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'}`}
                      >
                        {trip.daysUntil} days
                      </Badge>
                    </div>
                    <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Preparation</span>
                        <span className="text-sm text-muted-foreground">{trip.preparationProgress}%</span>
                      </div>
                      <div className="w-full bg-background rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${getProgressColor(trip.preparationProgress)}`}
                          style={{ width: `${trip.preparationProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 glass-card">
              <div className="text-6xl mb-4">🗺️</div>
              <h3 className="text-xl font-semibold mb-2">No upcoming trips found</h3>
              <p className="text-muted-foreground mb-6">
                {searchQuery ? "Try adjusting your search" : "Time to plan your next adventure!"}
              </p>
              {!searchQuery && (
                <Link to="/add-trip">
                  <Button className="btn-travel">
                    <Plus size={16} className="mr-2" />
                    Plan Your Next Adventure
                  </Button>
                </Link>
              )}
            </div>
          )}
        </section>

        {/* Preparation Checklist */}
        {nextTrip && (
          <section className="mt-12">
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <span className="mr-2">✅</span>
              Trip Preparation
            </h2>
            <Card>
              <CardHeader>
                <CardTitle>Ready for {nextTrip.name}?</CardTitle>
                <CardDescription>
                  Make sure you're all set for your trip to {nextTrip.destination}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-green-500"></div>
                    <span className="text-sm">Flight tickets booked</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-green-500"></div>
                    <span className="text-sm">Accommodation confirmed</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
                    <span className="text-sm">Travel insurance</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-muted"></div>
                    <span className="text-sm text-muted-foreground">Packing list</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-muted"></div>
                    <span className="text-sm text-muted-foreground">Local currency</span>
                  </div>
                </div>
                <Button variant="outline" className="mt-4 w-full">
                  View Full Checklist
                </Button>
              </CardContent>
            </Card>
          </section>
        )}
      </div>
    </div>
  );
};