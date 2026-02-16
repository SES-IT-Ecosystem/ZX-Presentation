import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authFetch } from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Loader2, Home, Search, MapPin, Wallet } from 'lucide-react';

export default function TenantDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch the Living Profile we just created
    authFetch('/tenant-requirements/me')
      .then((data) => {
        setProfile(data);
        setLoading(false);
      })
      .catch(() => {
        // If no profile, redirect to create one
        setLoading(false);
        navigate('/tenant-requirements');
      });
  }, [navigate]);

  if (loading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 space-y-8">
      
      {/* 1. Header Section */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Welcome Home</h1>
          <p className="text-gray-500">Your living journey starts here.</p>
        </div>
        <Button onClick={() => navigate('/search')}>
          <Search className="w-4 h-4 mr-2" /> Find Homes
        </Button>
      </div>

      {/* 2. Living Profile Summary Card */}
      {profile && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-medium">Your Living Profile</CardTitle>
            <Badge variant="outline" className="uppercase">{profile.intent}</Badge>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              
              <div className="flex items-center space-x-4 border p-4 rounded-lg">
                <Wallet className="w-8 h-8 text-blue-500" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Budget</p>
                  <p className="text-lg font-bold">₹{profile.budget_min} - ₹{profile.budget_max}</p>
                </div>
              </div>

              <div className="flex items-center space-x-4 border p-4 rounded-lg">
                <Home className="w-8 h-8 text-green-500" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Looking For</p>
                  <p className="text-lg font-bold">{profile.property_types?.join(', ') || 'Any'}</p>
                </div>
              </div>

              <div className="flex items-center space-x-4 border p-4 rounded-lg">
                <MapPin className="w-8 h-8 text-red-500" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Preferred Locations</p>
                  <p className="text-sm font-bold truncate max-w-[200px]">
                    {profile.preferred_locations?.join(', ')}
                  </p>
                </div>
              </div>

            </div>
          </CardContent>
        </Card>
      )}

      {/* 3. Recommended Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="hover:bg-slate-50 cursor-pointer transition" onClick={() => navigate('/rent-vs-buy')}>
          <CardHeader>
            <CardTitle>Rent vs Buy Calculator</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-500">Not sure if you should rent or buy? Run our AI analysis.</p>
          </CardContent>
        </Card>

        <Card className="hover:bg-slate-50 cursor-pointer transition">
          <CardHeader>
            <CardTitle>Matches</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-500">0 New properties match your Living Profile.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}