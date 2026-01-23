import { useState, useEffect, useRef } from 'react';
import TutorLayout from './TutorLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { User, BookOpen, Award, MapPin, Clock, Phone, Camera } from 'lucide-react';
import { toast } from 'sonner';
import Avatar from 'react-avatar';
import { getUserById, updateUserProfile, getProfileImageUrl } from '../../api/userApi';

export default function TutorProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subjects: '',
    experience: '',
    qualification: '',
    area: '',
    bio: '',
    phone: ''
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const currentUser = localStorage.getItem('currentUser');
        if (!currentUser) {
          toast.error('Please login to view your profile');
          return;
        }

        const parsed = JSON.parse(currentUser);
        const userId = parsed.id;

        // Fetch fresh data from API
        const userData = await getUserById(userId);
        console.log('Fetched user data:', userData);

        // Map API response to component state
        const mappedUser = {
          ...userData,
          subjects: userData.tutorInfo?.subjects?.join(', ') || '',
          experience: userData.tutorInfo?.experienceInYears ? `${userData.tutorInfo.experienceInYears} Years` : '',
          qualification: userData.tutorInfo?.qualifications?.join(', ') || '',
          area: userData.tutorInfo?.availableAreas?.join(', ') || '',
          bio: userData.bio || '',
          phone: userData.phoneNumber || '',
          profilePic: userData.profilePicPath || ''
        };

        setUser(mappedUser);
        setFormData({
          name: mappedUser.name || '',
          email: mappedUser.email || '',
          subjects: mappedUser.subjects || '',
          experience: mappedUser.experience || '',
          qualification: mappedUser.qualification || '',
          area: mappedUser.area || '',
          bio: mappedUser.bio || '',
          phone: mappedUser.phone || ''
        });
      } catch (error: any) {
        console.error('Error fetching user data:', error);
        toast.error(error.message || 'Failed to load profile data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const validatePhoneNumber = (phone: string): boolean => {
    if (!phone) return true; // Phone is optional in profile update
    // Bangladesh phone number pattern: +880 followed by 10 digits
    const phoneRegex = /^\+880\s?1[3-9]\d{8}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    // Validate phone number if provided
    if (formData.phone && !validatePhoneNumber(formData.phone)) {
      toast.error('Please enter a valid Bangladesh phone number (e.g., +880 1712345678)');
      return;
    }

    try {
      setIsLoading(true);

      const currentUser = localStorage.getItem('currentUser');
      if (!currentUser) {
        toast.error('Please login to update your profile');
        return;
      }

      const parsed = JSON.parse(currentUser);
      const userId = parsed.id;

      // Prepare payload
      const payload: any = {
        name: formData.name,
        phoneNumber: formData.phone,
        bio: formData.bio,
        role: 'TUTOR',
        tutorInfo: {
          subjects: formData.subjects.split(',').map(s => s.trim()).filter(s => s),
          experienceInYears: parseInt(formData.experience) || 0,
          qualifications: formData.qualification.split(',').map(q => q.trim()).filter(q => q),
          availableAreas: formData.area.split(',').map(a => a.trim()).filter(a => a),
        }
      };

      // Call API with image file
      const updatedData = await updateUserProfile(userId, payload, imageFile);
      console.log('Profile updated:', updatedData);

      // Update localStorage with new data
      const updatedUser = {
        ...parsed,
        ...updatedData,
        subjects: updatedData.tutorInfo?.subjects?.join(', ') || '',
        experience: updatedData.tutorInfo?.experienceInYears ? `${updatedData.tutorInfo.experienceInYears} Years` : '',
        qualification: updatedData.tutorInfo?.qualifications?.join(', ') || '',
        area: updatedData.tutorInfo?.availableAreas?.join(', ') || '',
        bio: updatedData.bio || '',
        phone: updatedData.phoneNumber || '',
        profilePic: updatedData.profilePicPath || ''
      };

      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setIsEditing(false);
      setImagePreview(null); // Clear preview after save
      toast.success('Profile updated successfully!');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    // Reset form to current user data
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        subjects: user.subjects || '',
        experience: user.experience || '',
        qualification: user.qualification || '',
        area: user.area || '',
        bio: user.bio || '',
        phone: user.phone || ''
      });
    }
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <TutorLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </TutorLayout>
    );
  }

  if (!user) return null;

  return (
    <TutorLayout>
      <div className="space-y-6 max-w-4xl">
        <div className="flex justify-between items-center">
          <div>
            <h1>My Profile</h1>
            <p className="text-muted-foreground mt-2">
              Manage your teaching profile and credentials
            </p>
          </div>
          {!isEditing && (
            <Button onClick={() => setIsEditing(true)} className="bg-blue-600 hover:bg-blue-700">
              Edit Profile
            </Button>
          )}
        </div>

        {isEditing ? (
          <Card>
            <CardHeader>
              <CardTitle>Edit Profile Information</CardTitle>
              <CardDescription>Update your details below</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-6">
                <div className="flex flex-col items-center gap-4 mb-6">
                  <div className="relative group">
                    <Avatar
                      name={formData.name || user.name}
                      src={imagePreview || getProfileImageUrl(user.profilePic)}
                      size="100"
                      round={true}
                      className="cursor-pointer shadow-md transition-opacity group-hover:opacity-90"
                      onClick={() => fileInputRef.current?.click()}
                    />
                    <div className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full text-white cursor-pointer hover:bg-blue-700 transition-colors shadow-sm" onClick={() => fileInputRef.current?.click()}>
                      <Camera className="size-4" />
                    </div>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                  <p className="text-sm text-muted-foreground">Click image to upload new picture</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      placeholder="+880 1712345678"
                      value={formData.phone}
                      onChange={(e) => {
                        const value = e.target.value;
                        // Ensure +880 prefix is always present if user is typing
                        if (value.startsWith('+880') || value === '') {
                          setFormData({ ...formData, phone: value });
                        } else if (value.length < 5 && formData.phone.startsWith('+880')) {
                          // If user tries to delete prefix, reset to +880 
                          setFormData({ ...formData, phone: '+880 ' });
                        }
                      }}
                      onFocus={(e) => {
                        // If empty, set to +880 prefix
                        if (!e.target.value) {
                          setFormData({ ...formData, phone: '+880 ' });
                          setTimeout(() => e.target.setSelectionRange(5, 5), 0);
                        } else if (e.target.value === '+880 ') {
                          setTimeout(() => e.target.setSelectionRange(5, 5), 0);
                        }
                      }}
                      pattern="^\+880\s?1[3-9]\d{8}$"
                      title="Please enter a valid Bangladesh phone number (e.g., +880 1712345678)"
                    />
                    <p className="text-xs text-muted-foreground">Format: +880 1XXXXXXXXX</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="area">Area</Label>
                    <Input
                      id="area"
                      value={formData.area}
                      onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="subjects">Subjects (comma-separated)</Label>
                    <Input
                      id="subjects"
                      placeholder="e.g., Mathematics, Physics"
                      value={formData.subjects}
                      onChange={(e) => setFormData({ ...formData, subjects: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="experience">Experience</Label>
                    <Input
                      id="experience"
                      placeholder="e.g., 5 Years"
                      value={formData.experience}
                      onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="qualification">Qualification</Label>
                  <Input
                    id="qualification"
                    placeholder="e.g., B.Sc in Mathematics"
                    value={formData.qualification}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio / About Me</Label>
                  <Textarea
                    id="bio"
                    placeholder="Tell students about your teaching approach and experience..."
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={4}
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="button" onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
                    Save Changes
                  </Button>
                  <Button type="button" variant="outline" onClick={handleCancel}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Profile Overview */}
            <Card>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="rounded-full flex items-center justify-center flex-shrink-0">
                    <Avatar
                      name={user.name}
                      src={getProfileImageUrl(user.profilePic)}
                      size="80"
                      round={true}
                    />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-2xl">{user.name}</CardTitle>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {user.subjects?.split(',').map((subject: string, index: number) => (
                        <Badge key={index} className="bg-blue-100 text-blue-700">
                          {subject.trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {user.bio && (
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm">{user.bio}</p>
                  </div>
                )}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                      <Clock className="size-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Experience</p>
                      <p className="font-medium">{user.experience}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-lg bg-purple-100 flex items-center justify-center">
                      <Award className="size-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Qualification</p>
                      <p className="font-medium">{user.qualification}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-lg bg-green-100 flex items-center justify-center">
                      <MapPin className="size-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Area</p>
                      <p className="font-medium">{user.area}</p>
                    </div>
                  </div>

                  {user.phone && (
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-lg bg-blue-100 flex items-center justify-center">
                        <Phone className="size-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Phone</p>
                        <p className="font-medium">{user.phone}</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

          </>
        )}
      </div>
    </TutorLayout>
  );
}
