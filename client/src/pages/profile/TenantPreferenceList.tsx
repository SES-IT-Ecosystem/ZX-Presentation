import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authFetch } from '../../lib/api';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Edit2, Plus, MapPin, Loader2, Trash2 } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';

export default function TenantPreferencesList() {
  const [preferences, setPreferences] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = async () => {
    try {
      const data = await authFetch('/tenant-requirements');
      setPreferences(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-4 flex justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Living Preferences</h2>
        <Button onClick={() => navigate('/tenant-requirements/add')} size="sm">
          <Plus className="w-4 h-4 mr-2" /> Add New
        </Button>
      </div>

      {preferences.length === 0 ? (
        <div className="text-center p-8 border border-dashed rounded-lg text-gray-500 bg-slate-50">
          No preferences saved. Add one to see matches!
        </div>
      ) : (
        <div className="grid gap-4">
          {preferences.map((pref) => (
            <Card key={pref.id} className="group hover:border-slate-400 transition-all">
              <CardContent className="p-5 flex justify-between items-start">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge className={pref.intent === 'buy' ? 'bg-purple-600' : 'bg-blue-600'}>
                      {pref.intent.toUpperCase()}
                    </Badge>
                    <span className="font-bold text-lg">
                      ₹{Number(pref.budget_min).toLocaleString()} - ₹{Number(pref.budget_max).toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1 text-gray-700">
                    <MapPin className="w-4 h-4 text-red-500" />
                    <span className="font-medium">
                      {pref.preferred_locations?.join(', ') || 'Any Location'}
                    </span>
                  </div>

                  <div className="text-sm text-gray-500">
                    Looking for: <span className="font-medium text-gray-800">{pref.property_types?.join(', ') || 'Any'}</span>
                  </div>
                </div>

                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => navigate(`/tenant-requirements/edit/${pref.id}`)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Edit2 className="w-4 h-4 mr-2" /> Edit
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}