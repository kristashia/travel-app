import { Calendar, MapPin, Plane, DollarSign, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";

interface TripCardProps {
  trip: {
    id: string;
    name: string;
    destination: string;
    startDate: string;
    endDate: string;
    budget: number;
    spent: number;
    travelers: number;
    image?: string;
    status: "upcoming" | "ongoing" | "completed";
  };
}

export const TripCard = ({ trip }: TripCardProps) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "upcoming":
        return "bg-accent/20 text-accent";
      case "ongoing":
        return "bg-teal/20 text-teal";
      case "completed":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusEmoji = (status: string) => {
    switch (status) {
      case "upcoming":
        return "🧳";
      case "ongoing":
        return "✈️";
      case "completed":
        return "📸";
      default:
        return "🗺️";
    }
  };

  const budgetUsed = (trip.spent / trip.budget) * 100;

  return (
    <div className="trip-card group cursor-pointer">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold text-card-foreground group-hover:text-primary transition-colors">
              {trip.name}
            </h3>
            <span className="text-lg">{getStatusEmoji(trip.status)}</span>
          </div>
          <div className="flex items-center space-x-1 text-muted-foreground">
            <MapPin size={14} />
            <span className="text-sm">{trip.destination}</span>
          </div>
        </div>
        <Badge className={`${getStatusColor(trip.status)} border-0 capitalize`}>
          {trip.status}
        </Badge>
      </div>

      {/* Trip Image Placeholder */}
      <div className="w-full h-32 bg-gradient-to-r from-primary/10 to-teal/10 rounded-xl mb-4 flex items-center justify-center group-hover:scale-[1.02] transition-transform duration-300">
        <span className="text-4xl opacity-50">🏝️</span>
      </div>

      {/* Trip Details */}
      <div className="space-y-3 mb-4">
        {/* Dates */}
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Calendar size={14} />
          <span>
            {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
          </span>
        </div>

        {/* Travelers */}
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Users size={14} />
          <span>{trip.travelers} traveler{trip.travelers > 1 ? "s" : ""}</span>
        </div>

        {/* Budget */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2 text-muted-foreground">
              <DollarSign size={14} />
              <span>Budget</span>
            </div>
            <span className="font-medium">
              ${trip.spent} / ${trip.budget}
            </span>
          </div>
          <div className="w-full bg-secondary rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                budgetUsed > 90
                  ? "bg-destructive"
                  : budgetUsed > 70
                  ? "bg-yellow-500"
                  : "bg-teal"
              }`}
              style={{ width: `${Math.min(budgetUsed, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Action Button */}
      <Link to={`/trip/${trip.id}`}>
        <Button
          variant="ghost"
          className="w-full justify-between group-hover:bg-primary/5 transition-colors"
        >
          <span>View Trip</span>
          <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </Button>
      </Link>
    </div>
  );
};