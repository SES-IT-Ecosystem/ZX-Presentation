import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authFetch } from '../lib/api';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardContent } from '../components/ui/card';
import { MapPin, Home, IndianRupee, User, ArrowLeft, Loader2, Calendar } from 'lucide-react';
import { useToast } from '../hooks/use-toast';

export default function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchProperty();
  }, [id]);

  const fetchProperty = async () => {
    try {
      const data = await authFetch(`/properties/${id}`);
      setProperty(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Could not load property details', variant: 'destructive' });
      navigate('/marketplace');
    } finally {
      setLoading(false);
    }
  };

  const handleContactOwner = () => {
    toast({ title: 'Request Sent', description: 'The owner has been notified of your interest!' });
    // We will build the actual "Chat/Request" logic in the next step
  };

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin w-8 h-8" /></div>;
  if (!property) return null;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Back Button */}
      <Button variant="ghost" className="mb-4 pl-0" onClick={() => navigate('/marketplace')}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Search
      </Button>

      <div className="grid md:grid-cols-3 gap-8">
        
        {/* Left Column: Images & Key Info */}
        <div className="md:col-span-2 space-y-6">
          {/* Hero Image Placeholder */}
          <div className="h-64 md:h-96 bg-slate-200 rounded-xl flex items-center justify-center text-slate-400">
            <Home className="w-20 h-20" />
            <span className="ml-4 text-lg">No Images Uploaded</span>
          </div>

          <div>
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{property.title}</h1>
                <div className="flex items-center text-gray-600 mt-2">
                  <MapPin className="w-4 h-4 mr-1 text-red-500" /> 
                  {property.location}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-700 flex items-center justify-end">
                  <IndianRupee className="w-6 h-6" /> {Number(property.price).toLocaleString()}
                </div>
                <span className="text-sm text-gray-500">per month</span>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Badge variant="secondary" className="text-sm px-3 py-1 uppercase">{property.type}</Badge>
              <Badge variant={property.status === 'available' ? 'default' : 'destructive'} className="text-sm px-3 py-1 uppercase">
                {property.status}
              </Badge>
            </div>
          </div>

          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold text-lg">Description</h3>
              <p className="text-gray-600">
                This is a beautiful {property.type} located in the heart of {property.location}. 
                Perfect for families or professionals looking for a verified, secure home.
                {/* We will add a real 'description' field to the DB later */}
              </p>
              
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" /> Posted on {new Date(property.createdAt).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <User className="w-4 h-4" /> Verified Owner
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Action Box */}
        <div className="space-y-6">
          <Card className="sticky top-24 shadow-lg border-t-4 border-t-orange-500">
            <CardContent className="p-6 space-y-6">
              <div>
                <span className="text-gray-500 text-sm">Rent per month</span>
                <div className="text-3xl font-bold flex items-center">
                   <IndianRupee className="w-6 h-6" /> {Number(property.price).toLocaleString()}
                </div>
              </div>

              <div className="space-y-3">
                <Button size="lg" className="w-full bg-orange-600 hover:bg-orange-700" onClick={handleContactOwner}>
                  Request Visit
                </Button>
                <Button variant="outline" size="lg" className="w-full">
                  Chat with Owner
                </Button>
              </div>

              <p className="text-xs text-gray-400 text-center">
                Your contact details are shared only after you confirm interest.
              </p>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}