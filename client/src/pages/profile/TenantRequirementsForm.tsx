import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { authFetch } from '../../lib/api';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Checkbox } from '../../components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Loader2, Home, Wallet, MapPin, Users } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';

export default function TenantRequirementsForm() {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode); // Loading state for fetching data

  // Initialize form
  const { register, handleSubmit, setValue, watch, reset } = useForm<any>({
    defaultValues: {
      intent: 'rent',
      property_types: [],
      pets_allowed: false,
      roommate_openness: false,
      budget_min: '',
      budget_max: '',
      preferred_locations: '',
    },
  });

  // Watch values to update UI state (This fixes the "Not Populating" issue)
  const currentIntent = watch('intent');
  const currentFamily = watch('family_structure');
  const currentEmployment = watch('employment_type');
  const currentFurnishing = watch('furnishing_preference');
  const currentFacing = watch('facing_preference');
  const isPets = watch('pets_allowed');
  const isRoommate = watch('roommate_openness');
  const selectedPropertyTypes = watch('property_types') || [];

  // 1. Fetch Data if Editing
  useEffect(() => {
    if (isEditMode) {
      setFetching(true);
      authFetch(`/tenant-requirements/${id}`)
        .then((data) => {
          console.log("Fetched Data:", data); // Debugging
          reset({
            ...data,
            // Ensure numbers are converted to strings for Input fields
            budget_min: data.budget_min.toString(),
            budget_max: data.budget_max.toString(),
            max_commute_time: data.max_commute_time?.toString(),
            occupants_count: data.occupants_count?.toString(),
            // Convert Array -> String for Input
            preferred_locations: Array.isArray(data.preferred_locations) 
              ? data.preferred_locations.join(', ') 
              : data.preferred_locations || '',
            // Format Date for Input type="date"
            move_in_date: data.move_in_date ? data.move_in_date.split('T')[0] : '',
          });
        })
        .catch((err) => {
          console.error(err);
          toast({ title: 'Error', description: 'Could not load preference', variant: 'destructive' });
        })
        .finally(() => setFetching(false));
    }
  }, [id, isEditMode, reset, toast]);

  const handlePropertyTypeChange = (type: string, checked: boolean) => {
    const current = new Set(selectedPropertyTypes);
    if (checked) current.add(type);
    else current.delete(type);
    setValue('property_types', Array.from(current));
  };

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const payload = {
        ...data,
        // Convert "10,000" string -> 10000 number
        budget_min: Number(data.budget_min),
        budget_max: Number(data.budget_max),
        max_commute_time: Number(data.max_commute_time),
        occupants_count: Number(data.occupants_count),
        // Convert String Input -> Array
        preferred_locations: typeof data.preferred_locations === 'string' 
          ? data.preferred_locations.split(',').map((l: string) => l.trim()).filter(Boolean)
          : data.preferred_locations,
      };

      if (isEditMode) {
        await authFetch(`/tenant-requirements/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Success', description: 'Preferences updated!' });
      } else {
        await authFetch('/tenant-requirements', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Success', description: 'New preference added!' });
      }
      navigate('/profile');
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="flex justify-center p-20"><Loader2 className="animate-spin h-8 w-8" /></div>;

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-2">
        {isEditMode ? 'Edit Living Profile' : 'Build Your Living Profile'}
      </h1>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        
        {/* SECTION 1: INTENT & BUDGET */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Wallet className="w-5 h-5"/> Intent & Budget</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>I want to...</Label>
              {/* ✅ FIX: Added value={currentIntent} */}
              <Select value={currentIntent} onValueChange={(val) => setValue('intent', val)}>
                <SelectTrigger><SelectValue placeholder="Select Intent" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="rent">Rent a Home</SelectItem>
                  <SelectItem value="buy">Buy a Property</SelectItem>
                  <SelectItem value="share">Find a Shared Flat</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Move-in Date</Label>
              <Input type="date" {...register('move_in_date')} />
            </div>

            <div className="space-y-2">
              <Label>Min Budget (₹)</Label>
              <Input type="number" {...register('budget_min')} placeholder="10000" required onWheel={(e) => e.currentTarget.blur()} />
            </div>

            <div className="space-y-2">
              <Label>Max Budget (₹)</Label>
              <Input type="number" {...register('budget_max')} placeholder="50000" required onWheel={(e) => e.currentTarget.blur()} />
            </div>
          </CardContent>
        </Card>

        {/* SECTION 2: LOCATION & COMMUTE */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="w-5 h-5"/> Location & Commute</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Preferred Locations (comma separated)</Label>
              <Input {...register('preferred_locations')} placeholder="Indiranagar, Koramangala" required />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Work Location (Area)</Label>
                <Input {...register('work_location')} placeholder="e.g. Whitefield" />
              </div>
              <div className="space-y-2">
                <Label>Max Commute (Mins)</Label>
                <Input type="number" {...register('max_commute_time')} placeholder="45" onWheel={(e) => e.currentTarget.blur()} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* SECTION 3: PROPERTY PREFERENCES */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Home className="w-5 h-5"/> Property Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="mb-2 block">Property Type</Label>
              <div className="flex gap-4 flex-wrap">
                {['Apartment', 'Villa', 'Independent House', 'Gated Society'].map((type) => (
                  <div key={type} className="flex items-center space-x-2">
                    {/* ✅ FIX: Added checked={...} */}
                    <Checkbox 
                      id={type} 
                      checked={selectedPropertyTypes.includes(type)}
                      onCheckedChange={(c) => handlePropertyTypeChange(type, c as boolean)}
                    />
                    <label htmlFor={type} className="text-sm font-medium leading-none cursor-pointer">
                      {type}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
               <div className="space-y-2">
                <Label>Furnishing</Label>
                {/* ✅ FIX: Added value={currentFurnishing} */}
                <Select value={currentFurnishing} onValueChange={(val) => setValue('furnishing_preference', val)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full">Fully Furnished</SelectItem>
                    <SelectItem value="semi">Semi Furnished</SelectItem>
                    <SelectItem value="none">Unfurnished</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Facing</Label>
                {/* ✅ FIX: Added value={currentFacing} */}
                <Select value={currentFacing} onValueChange={(val) => setValue('facing_preference', val)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="east">East</SelectItem>
                    <SelectItem value="west">West</SelectItem>
                    <SelectItem value="north">North</SelectItem>
                    <SelectItem value="south">South</SelectItem>
                    <SelectItem value="dont_care">Don't Care</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* SECTION 4: LIFESTYLE */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Users className="w-5 h-5"/> Lifestyle & Stability</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Family Structure</Label>
              {/* ✅ FIX: Added value={currentFamily} */}
              <Select value={currentFamily} onValueChange={(val) => setValue('family_structure', val)}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">Single</SelectItem>
                  <SelectItem value="couple">Couple</SelectItem>
                  <SelectItem value="family_kids">Family w/ Kids</SelectItem>
                  <SelectItem value="family_parents">Family w/ Parents</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Employment Type</Label>
              {/* ✅ FIX: Added value={currentEmployment} */}
              <Select value={currentEmployment} onValueChange={(val) => setValue('employment_type', val)}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="salaried">Salaried</SelectItem>
                  <SelectItem value="business">Self-Employed / Business</SelectItem>
                  <SelectItem value="freelance">Freelance</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2 pt-8">
              {/* ✅ FIX: Added checked={isPets} */}
              <Checkbox 
                id="pets" 
                checked={isPets}
                onCheckedChange={(c) => setValue('pets_allowed', c as boolean)} 
              />
              <Label htmlFor="pets">I have Pets 🐾</Label>
            </div>

            <div className="flex items-center space-x-2 pt-8">
              {/* ✅ FIX: Added checked={isRoommate} */}
              <Checkbox 
                id="roommates" 
                checked={isRoommate}
                onCheckedChange={(c) => setValue('roommate_openness', c as boolean)} 
              />
              <Label htmlFor="roommates">Open to Roommates</Label>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" className="w-full text-lg" disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {isEditMode ? 'Update Profile' : 'Create Living Profile'}
        </Button>
      </form>
    </div>
  );
}