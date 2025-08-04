import { useState } from "react";
import { Calendar, MapPin, Plane, Hotel, DollarSign, Users, ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

export const AddTrip = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    destination: "",
    country: "",
    startDate: "",
    endDate: "",
    budget: "",
    hotelName: "",
    hotelAddress: "",
    flightNumber: "",
    airline: "",
    travelers: "1",
    notes: "",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name || !formData.destination || !formData.startDate || !formData.endDate) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields ✋",
        variant: "destructive",
      });
      return;
    }

    // Simulate trip creation
    toast({
      title: "Trip Created! 🎉",
      description: `${formData.name} has been added to your trips!`,
    });

    // Navigate back to dashboard
    setTimeout(() => {
      navigate("/");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link to="/">
            <Button variant="ghost" size="icon" className="mr-4 rounded-full">
              <ArrowLeft size={20} />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold flex items-center">
              <span className="mr-3">🧳</span>
              Plan New Adventure
            </h1>
            <p className="text-muted-foreground mt-1">
              Let's organize your next amazing trip! ✨
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Trip Info */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="mr-2" size={20} />
                Trip Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Trip Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Summer Beach Getaway 🏖️"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="travelers">Number of Travelers</Label>
                  <Input
                    id="travelers"
                    type="number"
                    min="1"
                    placeholder="1"
                    value={formData.travelers}
                    onChange={(e) => handleInputChange("travelers", e.target.value)}
                    className="rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="destination">City/Destination *</Label>
                  <Input
                    id="destination"
                    placeholder="e.g., Bali"
                    value={formData.destination}
                    onChange={(e) => handleInputChange("destination", e.target.value)}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    placeholder="e.g., Indonesia"
                    value={formData.country}
                    onChange={(e) => handleInputChange("country", e.target.value)}
                    className="rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleInputChange("startDate", e.target.value)}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date *</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => handleInputChange("endDate", e.target.value)}
                    className="rounded-xl"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Accommodation */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Hotel className="mr-2" size={20} />
                Accommodation 🏨
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="hotelName">Hotel/Accommodation Name</Label>
                <Input
                  id="hotelName"
                  placeholder="e.g., Paradise Resort & Spa"
                  value={formData.hotelName}
                  onChange={(e) => handleInputChange("hotelName", e.target.value)}
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hotelAddress">Address</Label>
                <Input
                  id="hotelAddress"
                  placeholder="e.g., 123 Beach Road, Paradise Island"
                  value={formData.hotelAddress}
                  onChange={(e) => handleInputChange("hotelAddress", e.target.value)}
                  className="rounded-xl"
                />
              </div>
            </CardContent>
          </Card>

          {/* Flight Information */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Plane className="mr-2" size={20} />
                Flight Details ✈️
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="airline">Airline</Label>
                  <Input
                    id="airline"
                    placeholder="e.g., Emirates"
                    value={formData.airline}
                    onChange={(e) => handleInputChange("airline", e.target.value)}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="flightNumber">Flight Number</Label>
                  <Input
                    id="flightNumber"
                    placeholder="e.g., EK123"
                    value={formData.flightNumber}
                    onChange={(e) => handleInputChange("flightNumber", e.target.value)}
                    className="rounded-xl"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Budget */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="mr-2" size={20} />
                Budget Planning 💰
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="budget">Total Budget</Label>
                <Input
                  id="budget"
                  type="number"
                  placeholder="e.g., 3500"
                  value={formData.budget}
                  onChange={(e) => handleInputChange("budget", e.target.value)}
                  className="rounded-xl"
                />
              </div>
            </CardContent>
          </Card>

          {/* Additional Notes */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <span className="mr-2">📝</span>
                Additional Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="notes">Trip Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Any special notes, dietary requirements, or reminders for this trip..."
                  value={formData.notes}
                  onChange={(e) => handleInputChange("notes", e.target.value)}
                  className="rounded-xl min-h-[100px]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button
              type="submit"
              className="btn-travel flex-1 py-3 text-lg"
            >
              <Save className="mr-2" size={20} />
              Create Trip 🎉
            </Button>
            <Link to="/" className="flex-1">
              <Button
                type="button"
                variant="outline"
                className="w-full py-3 text-lg rounded-full"
              >
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};