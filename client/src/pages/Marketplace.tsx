import { useEffect, useState } from 'react';
import { authFetch } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { MapPin, Home, IndianRupee, Loader2 } from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { useNavigate } from 'react-router-dom';


export default function Marketplace() {
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadSmartMatches();
  }, []);

  const loadSmartMatches = async () => {
    try {
      // 1. Get User's Living Profile
      const profile = await authFetch('/tenant-requirements/me');
      
      if (!profile) {
        toast({ title: 'Profile Missing', description: 'Please create a profile first.' });
        setLoading(false);
        return;
      }

      // 2. Build Query Params from Profile
      const params = new URLSearchParams();
      
      // Use the first preferred location for initial search
      if (profile.preferred_locations) {
        // Handle if it comes as Array or String from DB
        const loc = Array.isArray(profile.preferred_locations) 
          ? profile.preferred_locations[0] 
          : profile.preferred_locations.split(',')[0];
        if (loc) params.append('location', loc.trim());
      }
      
      if (profile.budget_min) params.append('min_price', profile.budget_min);
      if (profile.budget_max) params.append('max_price', profile.budget_max);
      
      // 3. Search Properties
      console.log('Searching with:', params.toString());
      const results = await authFetch(`/properties/search?${params.toString()}`);
      setProperties(Array.isArray(results) ? results : []);

    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Failed to load matches' });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin w-8 h-8" /></div>;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Recommended for You</h1>
          <p className="text-gray-500">Homes matching your Living Profile</p>
        </div>
        <Button variant="outline">Adjust Filters</Button>
      </div>

      {properties.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-lg border border-dashed">
          <Home className="w-12 h-12 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold">No exact matches found</h3>
          <p className="text-gray-500">Try adjusting your budget or location in your profile.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((prop) => (
            <Card key={prop.id} className="hover:shadow-lg transition overflow-hidden group">
              {/* Placeholder Image Area */}
              <div className="h-48 bg-slate-100 w-full flex items-center justify-center text-slate-300 group-hover:bg-slate-200 transition">
                <Home className="h-12 w-12" />
              </div>
              
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <Badge variant="secondary" className="mb-2 uppercase text-xs">{prop.type}</Badge>
                  <span className="text-green-700 font-bold flex items-center text-lg">
                    <IndianRupee className="w-4 h-4" /> {Number(prop.price).toLocaleString()}
                  </span>
                </div>
                <CardTitle className="line-clamp-1 text-lg">{prop.title}</CardTitle>
              </CardHeader>
              
              <CardContent className="pb-4">
                <div className="flex items-center text-gray-500 text-sm">
                  <MapPin className="w-4 h-4 mr-1 text-red-500" /> {prop.location}
                </div>
              </CardContent>

                  <Button className="w-full" onClick={() => navigate(`/properties/${prop.id}`)}>
                      View Details
                  </Button>
            </Card>

          ))}
        </div>
      )}
    </div>
  );
}